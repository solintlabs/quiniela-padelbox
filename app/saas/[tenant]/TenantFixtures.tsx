'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type PickSide = 'HOME' | 'AWAY' | 'DRAW';

export interface FixtureVM {
  id: string;
  home: string;
  away: string;
  homeLogo: string | null;
  awayLogo: string | null;
  kickoff: string;
  round: string | null;
  closed: boolean;
  homeScore: number | null;
  awayScore: number | null;
  myHome: number | null;
  myAway: number | null;
  myPick: PickSide | null;
  myConfidence: number | null;
  points: number | null;
  homeTeamId: string;
  awayTeamId: string;
}

/** Cómo se juega la competición (lo calcula loadGameInfo en el servidor). */
export interface GameVM {
  pickType: 'SCORE' | 'WINNER' | 'SURVIVOR';
  useConfidence: boolean;
  allowsDraw: boolean;
  /** Partidos por jornada: el máximo de confianza de cada una. */
  roundSizes: Record<string, number>;
  survivor: {
    alive: boolean;
    eliminatedIn: string | null;
    survived: number;
    /** Equipos ya usados, con el partido en que se usaron. */
    usedTeams: Array<{ fixtureId: string; teamId: string }>;
  } | null;
}

const SCORE_GAME: GameVM = {
  pickType: 'SCORE',
  useConfidence: false,
  allowsDraw: true,
  roundSizes: {},
  survivor: null,
};

/** Escudo/bandera del equipo (o un punto neutro si no hay imagen). */
function Crest({ src, alt }: { src: string | null; alt: string }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className="inline-block h-4 w-4 object-contain align-[-2px] mr-1" />;
}

/**
 * Lista de partidos del jugador. Los abiertos se pueden pronosticar (steppers +
 * guardar → POST /api/saas/[slug]/entries); los cerrados se muestran de solo
 * lectura con el resultado y los puntos.
 */
export function TenantFixtures({
  slug,
  canPredict,
  fixtures,
  game = SCORE_GAME,
}: {
  slug: string;
  canPredict: boolean;
  fixtures: FixtureVM[];
  game?: GameVM;
}) {
  if (fixtures.length === 0) {
    return (
      <p className="text-sm text-muted rounded-xl border border-line p-5">
        No hay partidos todavía. Aparecerán en cuanto se sincronicen.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {game.survivor && <SurvivorBanner survivor={game.survivor} />}
      <ul className="space-y-2">
        {fixtures.map((f) =>
          game.pickType === 'SCORE' ? (
            <Row key={f.id} slug={slug} canPredict={canPredict} f={f} />
          ) : (
            <PickRow key={f.id} slug={slug} canPredict={canPredict} f={f} game={game} />
          ),
        )}
      </ul>
    </div>
  );
}

function SurvivorBanner({ survivor }: { survivor: NonNullable<GameVM['survivor']> }) {
  return (
    <p
      className={
        'rounded-xl border p-4 text-sm ' +
        (survivor.alive ? 'border-accent/40 bg-accent/5' : 'border-danger/40 bg-danger/5')
      }
    >
      {survivor.alive ? (
        <>
          <b>Sigues vivo</b> · {survivor.survived} jornada{survivor.survived === 1 ? '' : 's'}{' '}
          superada{survivor.survived === 1 ? '' : 's'}. Elige un equipo por jornada; no se repite.
        </>
      ) : (
        <>
          <b>Eliminado</b> en {survivor.eliminatedIn}. Puedes seguir la clasificación hasta el
          final.
        </>
      )}
    </p>
  );
}

/**
 * Fila de pick'em / survivor: se toca el equipo que gana y se guarda al momento.
 * Con confianza, además se elige cuánto vale el pick (1..N de la jornada).
 */
function PickRow({
  slug,
  canPredict,
  f,
  game,
}: {
  slug: string;
  canPredict: boolean;
  f: FixtureVM;
  game: GameVM;
}) {
  const router = useRouter();
  const [pick, setPick] = useState<PickSide | null>(f.myPick);
  const [confidence, setConfidence] = useState<number | null>(f.myConfidence);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const survivor = game.survivor;
  const isSurvivor = game.pickType === 'SURVIVOR';
  const editable = canPredict && !f.closed && (!isSurvivor || !!survivor?.alive);
  const roundSize = game.roundSizes[f.round?.trim() || 'Sin jornada'] ?? 0;
  const usedElsewhere = (teamId: string) =>
    !!survivor?.usedTeams.some((u) => u.teamId === teamId && u.fixtureId !== f.id);

  async function save(nextPick: PickSide, nextConfidence: number | null) {
    setStatus('saving');
    setError(null);
    try {
      const res = await fetch(`/api/saas/${slug}/entries`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          fixtureId: f.id,
          pick: nextPick,
          ...(game.useConfidence ? { confidence: nextConfidence } : {}),
        }),
      });
      const b = (await res.json().catch(() => ({}))) as {
        error?: string;
        swapped?: unknown;
        replaced?: string[];
      };
      if (!res.ok) throw new Error(b.error ?? 'No se pudo guardar');
      setPick(nextPick);
      setConfidence(nextConfidence);
      setStatus('saved');
      // Survivor sustituye el pick de la jornada y la confianza se intercambia:
      // otras filas cambian, así que se recarga la lista desde el servidor.
      if (isSurvivor || b.swapped || (b.replaced && b.replaced.length > 0)) router.refresh();
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Error');
    }
  }

  const sides: Array<{ side: PickSide; label: string; logo: string | null; teamId: string | null }> = [
    { side: 'HOME', label: f.home, logo: f.homeLogo, teamId: f.homeTeamId },
    ...(game.allowsDraw && !isSurvivor
      ? [{ side: 'DRAW' as const, label: 'Empate', logo: null, teamId: null }]
      : []),
    { side: 'AWAY', label: f.away, logo: f.awayLogo, teamId: f.awayTeamId },
  ];

  return (
    <li className="rounded-xl border border-line bg-bg-elev p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted">
          {f.kickoff}
          {f.round ? ` · ${f.round}` : ''}
        </p>
        {f.homeScore !== null && f.awayScore !== null ? (
          <p className="font-display tabular-nums">
            {f.homeScore}–{f.awayScore}
          </p>
        ) : (
          <p className="text-xs text-muted">{f.closed ? 'Cerrado' : 'Abierto'}</p>
        )}
      </div>

      <div className={`mt-3 grid gap-2 ${sides.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {sides.map((s) => {
          const chosen = pick === s.side;
          const used = s.teamId !== null && isSurvivor && usedElsewhere(s.teamId);
          return (
            <button
              key={s.side}
              type="button"
              disabled={!editable || status === 'saving' || used}
              onClick={() => save(s.side, confidence)}
              title={used ? 'Ya usaste este equipo' : undefined}
              className={
                'min-h-11 rounded-lg border px-3 py-2 text-sm text-left flex items-center gap-2 transition-colors ' +
                (chosen
                  ? 'border-accent bg-accent/10 text-accent font-semibold'
                  : 'border-line hover:bg-bg disabled:hover:bg-transparent') +
                (used ? ' opacity-40 line-through' : '') +
                (!editable && !chosen ? ' opacity-70' : '')
              }
            >
              <Crest src={s.logo} alt={s.label} />
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {game.useConfidence && editable && roundSize > 1 && (
        <label className="mt-3 flex items-center gap-2 text-xs text-muted">
          Confianza
          <select
            value={confidence ?? ''}
            disabled={!pick || status === 'saving'}
            onChange={(e) => pick && save(pick, e.target.value ? Number(e.target.value) : null)}
            className="h-8 rounded-lg border border-line bg-bg px-2 text-sm text-ink"
          >
            <option value="">—</option>
            {Array.from({ length: roundSize }, (_, i) => roundSize - i).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {!pick && <span>elige primero quién gana</span>}
        </label>
      )}

      <div className="mt-2 flex items-center gap-3 text-xs text-muted">
        {status === 'saving' && <span>Guardando…</span>}
        {status === 'saved' && <span className="text-success">✓ Guardado</span>}
        {!editable && game.useConfidence && confidence !== null && <span>Confianza {confidence}</span>}
        {f.points !== null && <span>+{f.points} pts</span>}
        {f.closed && (
          <Link href={`/saas/${slug}/partidos/${f.id}`} className="text-accent hover:underline">
            Ver qué eligieron los demás →
          </Link>
        )}
      </div>
      {error && <p className="text-xs text-danger mt-2">{error}</p>}
    </li>
  );
}

function Row({ slug, canPredict, f }: { slug: string; canPredict: boolean; f: FixtureVM }) {
  const [h, setH] = useState<number>(f.myHome ?? 0);
  const [a, setA] = useState<number>(f.myAway ?? 0);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  const editable = canPredict && !f.closed;

  async function save() {
    setStatus('saving');
    setError(null);
    try {
      const res = await fetch(`/api/saas/${slug}/entries`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fixtureId: f.id, homeScore: h, awayScore: a }),
      });
      if (!res.ok) {
        const b = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(b.error ?? 'No se pudo guardar');
      }
      setStatus('saved');
    } catch (e) {
      setStatus('error');
      setError(e instanceof Error ? e.message : 'Error');
    }
  }

  return (
    <li className="rounded-xl border border-line bg-bg-elev p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium truncate">
            <Crest src={f.homeLogo} alt={f.home} />
            {f.home} <span className="text-muted">vs</span> <Crest src={f.awayLogo} alt={f.away} />
            {f.away}
          </p>
          <p className="text-xs text-muted mt-0.5">
            {f.kickoff}
            {f.round ? ` · ${f.round}` : ''}
          </p>
        </div>
        <div className="text-right shrink-0">
          {f.homeScore !== null && f.awayScore !== null ? (
            <p className="font-display text-lg tabular-nums">
              {f.homeScore}–{f.awayScore}
            </p>
          ) : (
            <p className="text-xs text-muted">{f.closed ? 'Cerrado' : 'Abierto'}</p>
          )}
        </div>
      </div>

      {editable ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Stepper value={h} onChange={setH} label={`goles de ${f.home}`} />
            <span className="text-muted font-display">–</span>
            <Stepper value={a} onChange={setA} label={`goles de ${f.away}`} />
          </div>
          <button
            type="button"
            onClick={save}
            disabled={status === 'saving'}
            className={
              'h-9 px-4 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 ' +
              (status === 'saved'
                ? 'bg-success/15 text-success border border-success/40'
                : 'bg-accent text-accent-fg hover:brightness-95')
            }
          >
            {status === 'saving' ? 'Guardando…' : status === 'saved' ? '✓ Guardado' : 'Guardar'}
          </button>
        </div>
      ) : (
        (f.myHome !== null || f.points !== null) && (
          <p className="text-xs text-muted tabular-nums mt-2">
            Tu pronóstico: {f.myHome ?? '–'}–{f.myAway ?? '–'}
            {f.points !== null && ` · +${f.points} pts`}
          </p>
        )
      )}
      {f.closed && (
        <Link
          href={`/saas/${slug}/partidos/${f.id}`}
          className="inline-block text-xs text-accent hover:underline mt-2"
        >
          Ver cómo predijeron los demás →
        </Link>
      )}
      {error && <p className="text-xs text-danger mt-2">{error}</p>}
    </li>
  );
}

function Stepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  label: string;
}) {
  const clamp = (n: number) => Math.max(0, Math.min(20, n));
  return (
    <div className="inline-flex items-center rounded-lg border border-line overflow-hidden">
      <button
        type="button"
        aria-label={`Bajar ${label}`}
        onClick={() => onChange(clamp(value - 1))}
        className="w-8 h-9 hover:bg-bg text-muted"
      >
        −
      </button>
      <span className="w-8 text-center font-display tabular-nums">{value}</span>
      <button
        type="button"
        aria-label={`Subir ${label}`}
        onClick={() => onChange(clamp(value + 1))}
        className="w-8 h-9 hover:bg-bg text-muted"
      >
        +
      </button>
    </div>
  );
}
