import { z } from 'zod';
import { prisma } from '@/lib/db';
import { rateLimit, tooManyRequests } from '@/lib/ratelimit';
import { requireTenantMemberApi } from '@/lib/saas/permissions';
import { entryScope, fixtureScope } from '@/lib/saas/scope';
import { canSubmitEntry, roundKey, roundsOf, survivorStatus } from '@/lib/saas/scoring';
import { sportInfo } from '@/lib/saas/sports';
import { hasAtLeastRole } from '@/lib/saas/roles';

/**
 * Pronósticos del jugador que hace la petición.
 *   GET  — los suyos en una competición
 *   POST — guardar/actualizar uno
 *
 * Un jugador solo puede tocar SUS pronósticos: el membershipId sale del
 * contexto autenticado, nunca del body. Aunque mande otro, se ignora.
 */
export const dynamic = 'force-dynamic';

const MAX_GOALS = 20;

// Marcador (SCORE) o pick (WINNER / SURVIVOR). Lo que vale depende del tipo
// de juego de la competición y se comprueba más abajo.
const submitSchema = z.object({
  fixtureId: z.string().min(1),
  homeScore: z.number().int().min(0).max(MAX_GOALS).optional(),
  awayScore: z.number().int().min(0).max(MAX_GOALS).optional(),
  pick: z.enum(['HOME', 'AWAY', 'DRAW']).optional(),
  confidence: z.number().int().min(1).max(99).nullable().optional(),
});

export async function GET(
  req: Request,
  { params }: { params: { tenant: string } },
): Promise<Response> {
  const ctx = await requireTenantMemberApi(params.tenant, req);
  if (ctx instanceof Response) return ctx;

  const competitionId = new URL(req.url).searchParams.get('competitionId');
  if (!competitionId) {
    return Response.json({ error: 'Falta competitionId.' }, { status: 400 });
  }

  const entries = await prisma.saasEntry.findMany({
    where: entryScope(ctx.tenant.id, {
      membershipId: ctx.membership.id,
      fixture: { competitionId },
    }),
    select: {
      id: true,
      fixtureId: true,
      homeScore: true,
      awayScore: true,
      pick: true,
      confidence: true,
      points: true,
    },
  });

  return Response.json({ entries });
}

export async function POST(
  req: Request,
  { params }: { params: { tenant: string } },
): Promise<Response> {
  const ctx = await requireTenantMemberApi(params.tenant, req);
  if (ctx instanceof Response) return ctx;

  // Generoso para jugar (una jornada entera de golpe cabe), corta el spam.
  const rl = await rateLimit(`saas-entry:${ctx.userId}`, 60, 60);
  if (!rl.allowed) return tooManyRequests(rl.resetAt);

  // Con cuota: sin pagar la entrada al bote no se pronostica (lo marca el
  // organizador a mano; el dinero nunca pasa por la app). SIN cuota la
  // quiniela es "por diversión" y juega todo el mundo. El organizador
  // (ADMIN/OWNER) siempre puede — no se paga a sí mismo.
  if (
    ctx.tenant.entryFee &&
    !ctx.membership.hasPaid &&
    !hasAtLeastRole(ctx.membership.role, 'ADMIN')
  ) {
    return Response.json(
      {
        error: 'Inscripción pendiente',
        message: 'El organizador aún no ha confirmado tu inscripción.',
      },
      { status: 403 },
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return Response.json({ error: 'Cuerpo de la petición inválido.' }, { status: 400 });
  }

  const parsed = submitSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' },
      { status: 400 },
    );
  }
  const { fixtureId } = parsed.data;

  // El partido tiene que ser de ESTE tenant: si no, un jugador podría
  // pronosticar en la quiniela de otro comercio conociendo un id.
  const fixture = await prisma.saasFixture.findFirst({
    where: fixtureScope(ctx.tenant.id, { id: fixtureId }),
    select: {
      id: true,
      kickoff: true,
      lockedAt: true,
      status: true,
      round: true,
      homeTeamId: true,
      awayTeamId: true,
      competition: {
        select: {
          id: true,
          status: true,
          lockOffsetMin: true,
          pickType: true,
          useConfidence: true,
          sport: true,
          createdAt: true,
        },
      },
    },
  });
  if (!fixture) return Response.json({ error: 'Partido no encontrado.' }, { status: 404 });

  if (fixture.competition.status !== 'OPEN') {
    return Response.json(
      { error: 'La competición no admite pronósticos ahora mismo.' },
      { status: 409 },
    );
  }

  const gate = canSubmitEntry(fixture, fixture.competition.lockOffsetMin, new Date());
  if (!gate.allowed) {
    return Response.json(
      {
        error:
          gate.reason === 'started'
            ? 'El partido ya ha empezado.'
            : 'Los pronósticos de este partido ya están cerrados.',
      },
      { status: 409 },
    );
  }

  const competition = fixture.competition;
  const now = new Date();

  // ---- Marcador clásico ----
  if (competition.pickType === 'SCORE') {
    const { homeScore, awayScore } = parsed.data;
    if (homeScore === undefined || awayScore === undefined) {
      return Response.json({ error: 'Falta el marcador.' }, { status: 400 });
    }
    const entry = await prisma.saasEntry.upsert({
      where: {
        membershipId_fixtureId: { membershipId: ctx.membership.id, fixtureId: fixture.id },
      },
      create: { membershipId: ctx.membership.id, fixtureId: fixture.id, homeScore, awayScore },
      // Al cambiar el pronóstico se limpian los puntos: si ya los tuviera por
      // un recálculo, quedarían desfasados respecto al nuevo marcador.
      update: { homeScore, awayScore, points: null },
      select: { id: true, fixtureId: true, homeScore: true, awayScore: true },
    });
    return Response.json({ ok: true, entry });
  }

  // ---- Pick'em y survivor: se elige un lado ----
  const pick = parsed.data.pick;
  if (!pick) return Response.json({ error: 'Elige quién gana.' }, { status: 400 });
  if (pick === 'DRAW' && (competition.pickType === 'SURVIVOR' || !sportInfo(competition.sport).allowsDraw)) {
    return Response.json({ error: 'En este juego no se puede elegir empate.' }, { status: 400 });
  }

  // Partidos de la misma jornada: la unidad de survivor y del reparto de confianza.
  const round = roundKey(fixture.round);
  const roundFixtures = await prisma.saasFixture.findMany({
    where: {
      competitionId: competition.id,
      ...(fixture.round ? { round: fixture.round } : { round: null }),
    },
    select: { id: true, kickoff: true, lockedAt: true, status: true },
  });
  const roundIds = roundFixtures.map((f) => f.id);
  const isOpen = (f: (typeof roundFixtures)[number]) =>
    canSubmitEntry(f, competition.lockOffsetMin, now).allowed;

  if (competition.pickType === 'SURVIVOR') {
    const myEntries = await prisma.saasEntry.findMany({
      where: { membershipId: ctx.membership.id, fixture: { competitionId: competition.id } },
      select: {
        id: true,
        fixtureId: true,
        points: true,
        pick: true,
        fixture: { select: { round: true, homeTeamId: true, awayTeamId: true } },
      },
    });

    // ¿Sigue vivo?
    const allFixtures = await prisma.saasFixture.findMany({
      where: { competitionId: competition.id },
      select: { id: true, round: true, kickoff: true },
    });
    const since =
      ctx.membership.createdAt > competition.createdAt ? ctx.membership.createdAt : competition.createdAt;
    const status = survivorStatus(
      roundsOf(allFixtures, competition.lockOffsetMin),
      myEntries,
      since,
      now,
    );
    if (!status.alive) {
      return Response.json(
        { error: `Estás eliminado (cayó en ${status.eliminatedIn}).` },
        { status: 409 },
      );
    }

    // Un pick por jornada: si ya había otro en esta jornada, se sustituye
    // mientras su partido no haya cerrado.
    const sameRound = myEntries.filter(
      (e) => roundKey(e.fixture.round) === round && e.fixtureId !== fixture.id,
    );
    const lockedSameRound = sameRound.find((e) => {
      const f = roundFixtures.find((rf) => rf.id === e.fixtureId);
      return f ? !isOpen(f) : true;
    });
    if (lockedSameRound) {
      return Response.json(
        { error: 'Tu pick de esta jornada ya está cerrado.' },
        { status: 409 },
      );
    }

    // Sin repetir equipo en toda la temporada.
    const teamId = pick === 'HOME' ? fixture.homeTeamId : fixture.awayTeamId;
    const used = myEntries.some(
      (e) =>
        roundKey(e.fixture.round) !== round &&
        (e.pick === 'HOME' ? e.fixture.homeTeamId : e.fixture.awayTeamId) === teamId,
    );
    if (used) {
      return Response.json(
        { error: 'Ya usaste a ese equipo en otra jornada. En survivor no se repite.' },
        { status: 409 },
      );
    }

    const entry = await prisma.$transaction(async (tx) => {
      if (sameRound.length > 0) {
        await tx.saasEntry.deleteMany({ where: { id: { in: sameRound.map((e) => e.id) } } });
      }
      return tx.saasEntry.upsert({
        where: {
          membershipId_fixtureId: { membershipId: ctx.membership.id, fixtureId: fixture.id },
        },
        create: { membershipId: ctx.membership.id, fixtureId: fixture.id, pick },
        update: { pick, points: null },
        select: { id: true, fixtureId: true, pick: true },
      });
    });
    return Response.json({ ok: true, entry, replaced: sameRound.map((e) => e.fixtureId) });
  }

  // ---- Pick'em ----
  let confidence: number | null = null;
  let swapped: { fixtureId: string; confidence: number | null } | null = null;
  if (competition.useConfidence) {
    const wanted = parsed.data.confidence ?? null;
    if (wanted !== null && wanted > roundIds.length) {
      return Response.json(
        { error: `En esta jornada la confianza va de 1 a ${roundIds.length}.` },
        { status: 400 },
      );
    }
    confidence = wanted;
    if (wanted !== null) {
      const clash = await prisma.saasEntry.findFirst({
        where: {
          membershipId: ctx.membership.id,
          fixtureId: { in: roundIds.filter((id) => id !== fixture.id) },
          confidence: wanted,
        },
        select: { id: true, fixtureId: true },
      });
      if (clash) {
        const clashFixture = roundFixtures.find((f) => f.id === clash.fixtureId);
        if (!clashFixture || !isOpen(clashFixture)) {
          return Response.json(
            { error: `Ya usaste el ${wanted} en un partido cerrado de esta jornada.` },
            { status: 409 },
          );
        }
        // Intercambio: el otro partido se queda con la confianza que tenía este.
        const mine = await prisma.saasEntry.findUnique({
          where: {
            membershipId_fixtureId: { membershipId: ctx.membership.id, fixtureId: fixture.id },
          },
          select: { confidence: true },
        });
        swapped = { fixtureId: clash.fixtureId, confidence: mine?.confidence ?? null };
        await prisma.saasEntry.update({
          where: { id: clash.id },
          data: { confidence: swapped.confidence },
        });
      }
    }
  }

  const entry = await prisma.saasEntry.upsert({
    where: {
      membershipId_fixtureId: { membershipId: ctx.membership.id, fixtureId: fixture.id },
    },
    create: { membershipId: ctx.membership.id, fixtureId: fixture.id, pick, confidence },
    update: { pick, confidence, points: null },
    select: { id: true, fixtureId: true, pick: true, confidence: true },
  });

  return Response.json({ ok: true, entry, swapped });
}
