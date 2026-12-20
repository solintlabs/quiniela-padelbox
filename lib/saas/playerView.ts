import { prisma } from '@/lib/db';
import { requireTenantRolePage } from '@/lib/saas/permissions';
import { competitionScope, fixtureScope } from '@/lib/saas/scope';
import { lockTimeFor, roundKey, roundsOf, survivorStatus } from '@/lib/saas/scoring';
import { sportInfo } from '@/lib/saas/sports';
import { computeCompetitionRanking } from '@/lib/saas/ranking';
import { hasAtLeastRole } from '@/lib/saas/roles';
import { formatDateTime } from '@/lib/format';
import type { Tenant, SaasCompetition } from '@prisma/client';
import type { FixtureVM, GameVM } from '@/app/saas/[tenant]/TenantFixtures';

/**
 * Cargadores compartidos por las pantallas del jugador (inicio, partidos,
 * ranking, reglas). Cada pantalla pide solo lo que necesita, todo scopeado al
 * tenant. Vive aquí para no duplicar las consultas en cada page.
 */

export interface TenantPlayerCtx {
  tenant: Tenant;
  membershipId: string;
  memberSince: Date;
  isAdmin: boolean;
  /** Dueño del tenant: el único que puede contratar el plan. */
  isOwner: boolean;
  hasPaid: boolean;
  canPredict: boolean;
}

/** Resuelve tenant + membresía y los permisos básicos del jugador. */
export async function loadTenantPlayer(slug: string): Promise<TenantPlayerCtx> {
  const ctx = await requireTenantRolePage(slug, 'PLAYER');
  const isAdmin = hasAtLeastRole(ctx.membership.role, 'ADMIN');
  return {
    tenant: ctx.tenant,
    membershipId: ctx.membership.id,
    memberSince: ctx.membership.createdAt,
    isAdmin,
    isOwner: ctx.membership.role === 'OWNER',
    hasPaid: ctx.membership.hasPaid,
    // Sin cuota la quiniela es "por diversión" y juega todo el mundo (igual que
    // la API de la app). Con cuota, el jugador cuando le confirman el pago; el
    // organizador siempre. Antes la web exigía el pago también sin cuota y los
    // jugadores de quinielas gratis no podían pronosticar.
    canPredict: !ctx.tenant.entryFee || ctx.membership.hasPaid || isAdmin,
  };
}

/** La competición activa (la más reciente abierta/cerrada/terminada). */
export async function loadActiveCompetition(tenantId: string): Promise<SaasCompetition | null> {
  return prisma.saasCompetition.findFirst({
    where: competitionScope(tenantId, { status: { in: ['OPEN', 'LOCKED', 'FINISHED'] } }),
    orderBy: { createdAt: 'desc' },
  });
}

/** Partidos de la competición con mi pronóstico, ya en forma de VM para la UI. */
export async function loadFixtureVMs(
  tenantId: string,
  competition: SaasCompetition,
  membershipId: string,
  take: number,
): Promise<FixtureVM[]> {
  const now = new Date();
  const fixtures = await prisma.saasFixture.findMany({
    where: fixtureScope(tenantId, {
      competitionId: competition.id,
      kickoff: { gte: new Date(now.getTime() - 3 * 86_400_000) },
    }),
    orderBy: { kickoff: 'asc' },
    take,
    include: { homeTeam: true, awayTeam: true },
  });

  const myEntries = await prisma.saasEntry.findMany({
    where: { membershipId, fixtureId: { in: fixtures.map((f) => f.id) } },
    select: {
      fixtureId: true,
      homeScore: true,
      awayScore: true,
      pick: true,
      confidence: true,
      points: true,
    },
  });
  const entryByFixture = new Map(myEntries.map((e) => [e.fixtureId, e]));

  return fixtures.map((f) => {
    const closed =
      f.lockedAt !== null ||
      lockTimeFor(f.kickoff, competition.lockOffsetMin).getTime() <= now.getTime();
    const e = entryByFixture.get(f.id);
    return {
      id: f.id,
      home: f.homeTeam.name,
      away: f.awayTeam.name,
      homeLogo: f.homeTeam.logoUrl,
      awayLogo: f.awayTeam.logoUrl,
      kickoff: formatDateTime(f.kickoff),
      round: f.round,
      closed,
      homeScore: f.homeScore,
      awayScore: f.awayScore,
      myHome: e?.homeScore ?? null,
      myAway: e?.awayScore ?? null,
      myPick: e?.pick ?? null,
      myConfidence: e?.confidence ?? null,
      points: e?.points ?? null,
      homeTeamId: f.homeTeamId,
      awayTeamId: f.awayTeamId,
    };
  });
}

/**
 * Cómo se juega la competición, para que la lista de partidos pinte el control
 * adecuado (marcador, elegir ganador, survivor) y sepa los límites.
 */
export async function loadGameInfo(
  competition: SaasCompetition,
  membershipId: string,
  memberSince: Date,
): Promise<GameVM> {
  const base: GameVM = {
    pickType: competition.pickType,
    useConfidence: competition.useConfidence,
    allowsDraw: sportInfo(competition.sport).allowsDraw,
    roundSizes: {},
    survivor: null,
  };
  if (competition.pickType === 'SCORE') return base;

  const fixtures = await prisma.saasFixture.findMany({
    where: { competitionId: competition.id },
    select: { id: true, round: true, kickoff: true },
  });
  for (const f of fixtures) {
    const k = roundKey(f.round);
    base.roundSizes[k] = (base.roundSizes[k] ?? 0) + 1;
  }
  if (competition.pickType !== 'SURVIVOR') return base;

  const mine = await prisma.saasEntry.findMany({
    where: { membershipId, fixture: { competitionId: competition.id } },
    select: {
      fixtureId: true,
      points: true,
      pick: true,
      fixture: { select: { homeTeamId: true, awayTeamId: true } },
    },
  });
  const since = memberSince > competition.createdAt ? memberSince : competition.createdAt;
  const status = survivorStatus(roundsOf(fixtures, competition.lockOffsetMin), mine, since, new Date());
  return {
    ...base,
    survivor: {
      alive: status.alive,
      eliminatedIn: status.eliminatedIn,
      survived: status.survived,
      usedTeams: mine.map((e) => ({
        fixtureId: e.fixtureId,
        teamId: e.pick === 'HOME' ? e.fixture.homeTeamId : e.fixture.awayTeamId,
      })),
    },
  };
}

/** Clasificación completa de la competición. */
export async function loadRanking(tenantId: string, competitionId: string) {
  return computeCompetitionRanking(tenantId, competitionId);
}

/** Datos del pick de campeón (equipos, mi pick, si está cerrado). */
export async function loadChampionData(competition: SaasCompetition, membershipId: string) {
  const [teams, myPick, firstFixture] = await Promise.all([
    prisma.saasTeam.findMany({
      where: { competitionId: competition.id },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, logoUrl: true },
    }),
    prisma.saasChampionPick.findFirst({
      where: { membershipId, competitionId: competition.id },
      select: { teamId: true },
    }),
    prisma.saasFixture.findFirst({
      where: { competitionId: competition.id },
      orderBy: { kickoff: 'asc' },
      select: { kickoff: true },
    }),
  ]);
  const locked = !!firstFixture && firstFixture.kickoff.getTime() <= Date.now();
  return { teams, myTeamId: myPick?.teamId ?? null, locked };
}
