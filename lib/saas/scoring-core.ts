import type { SaasCompetition } from '@prisma/client';
import { calcPoints, outcome, type Score } from '@/lib/scoring';
import type { PickSide, PickType } from '@/lib/saas/sports';

/**
 * Núcleo PURO de la puntuación del SaaS. Sin DB, sin prisma, sin red — por eso
 * vive separado de scoring.ts: así se puede importar tanto desde el servidor
 * (cron de scoring) como desde el cliente (la demo interactiva de la landing)
 * sin arrastrar `prisma` al bundle del navegador.
 *
 * El núcleo del exacto/ganador NO se reimplementa: se delega en `calcPoints`
 * de lib/scoring.ts, que sigue siendo la fuente de verdad. Aquí solo cambia de
 * dónde salen los parámetros y que el organizador puede sumar reglas extra.
 */

/**
 * Reglas de puntuación que configura el organizador.
 *
 * Con los extras a 0 —el default— el resultado es idéntico al de PADELBOX.
 * Hay un test que verifica esa equivalencia caso por caso, para que ampliar
 * el sistema no cambie por accidente lo que ya funciona.
 */
export interface SaasScoringRules {
  /** Marcador clavado. Excluyente: no acumula con los parciales. */
  pointsExact: number;
  /** Acertar quién gana (o empate). */
  pointsWinner: number;
  /** Acertar la diferencia de goles sin clavar el marcador. */
  pointsGoalDiff: number;
  /** Por CADA equipo cuyo número de goles aciertas (0, 1 o 2 veces). */
  pointsTeamScore: number;
  /** Extra por clavar un empate: es el resultado más difícil de acertar. */
  pointsDrawBonus: number;
}

export const DEFAULT_SAAS_RULES: SaasScoringRules = {
  pointsExact: 3,
  pointsWinner: 1,
  pointsGoalDiff: 0,
  pointsTeamScore: 0,
  pointsDrawBonus: 0,
};

function isExactHit(prediction: Score, actual: Score): boolean {
  return (
    prediction.homeScore === actual.homeScore && prediction.awayScore === actual.awayScore
  );
}

/**
 * Puntos de un pronóstico con las reglas de una competición.
 *
 * Orden de aplicación:
 *   1. Marcador exacto → pointsExact (+ pointsDrawBonus si además era empate).
 *      Es EXCLUYENTE: no se le suman los parciales, o clavar el resultado
 *      podría pagar menos que fallarlo con estilo.
 *   2. Si no es exacto, se SUMAN los parciales que apliquen: ganador,
 *      diferencia de goles y goles acertados por equipo.
 *
 * Puro: sin DB, sin reloj, sin red.
 */
export function calcSaasPoints(
  prediction: Score,
  actual: Score,
  rules: SaasScoringRules = DEFAULT_SAAS_RULES,
): number {
  // Entradas inválidas (NaN, Infinity): no se puntúa nada. Mismo criterio que
  // calcPoints, comprobado aquí antes de sumar extras.
  if (
    !Number.isFinite(prediction.homeScore) ||
    !Number.isFinite(prediction.awayScore) ||
    !Number.isFinite(actual.homeScore) ||
    !Number.isFinite(actual.awayScore)
  ) {
    return 0;
  }

  const core = calcPoints(prediction, actual, rules);
  const exact = isExactHit(prediction, actual);
  const drew = outcome(actual) === 'DRAW';

  if (exact) {
    return rules.pointsExact + (drew ? rules.pointsDrawBonus : 0);
  }

  let points = core; // pointsWinner si acertó el 1X2, 0 si no

  if (rules.pointsGoalDiff !== 0) {
    const predictedDiff = prediction.homeScore - prediction.awayScore;
    const actualDiff = actual.homeScore - actual.awayScore;
    if (predictedDiff === actualDiff) points += rules.pointsGoalDiff;
  }

  if (rules.pointsTeamScore !== 0) {
    if (prediction.homeScore === actual.homeScore) points += rules.pointsTeamScore;
    if (prediction.awayScore === actual.awayScore) points += rules.pointsTeamScore;
  }

  return points;
}

/** Extrae las reglas de una competición. */
export function rulesOf(
  competition: Pick<
    SaasCompetition,
    'pointsExact' | 'pointsWinner' | 'pointsGoalDiff' | 'pointsTeamScore' | 'pointsDrawBonus'
  >,
): SaasScoringRules {
  return {
    pointsExact: competition.pointsExact,
    pointsWinner: competition.pointsWinner,
    pointsGoalDiff: competition.pointsGoalDiff,
    pointsTeamScore: competition.pointsTeamScore,
    pointsDrawBonus: competition.pointsDrawBonus,
  };
}

/**
 * Explica en una frase cómo puntúa una competición. Se le muestra al jugador
 * para que sepa a qué juega sin tener que preguntar al organizador.
 */
export function describeRules(rules: SaasScoringRules): string[] {
  const lines = [
    `${rules.pointsExact} pts por marcador exacto`,
    `${rules.pointsWinner} pt${rules.pointsWinner === 1 ? '' : 's'} por acertar el ganador`,
  ];
  if (rules.pointsGoalDiff !== 0) {
    lines.push(`${rules.pointsGoalDiff} pts por acertar la diferencia de goles`);
  }
  if (rules.pointsTeamScore !== 0) {
    lines.push(`${rules.pointsTeamScore} pts por cada equipo cuyo marcador aciertes`);
  }
  if (rules.pointsDrawBonus !== 0) {
    lines.push(`${rules.pointsDrawBonus} pts extra por clavar un empate`);
  }
  return lines;
}

// -----------------------------------------------------------------
// Pick'em y survivor
// -----------------------------------------------------------------

/**
 * Cómo puntúa una competición, incluido QUÉ se pronostica. Las reglas de
 * marcador solo aplican a SCORE; pick'em usa pointsWinner (o la confianza) y
 * survivor cuenta jornadas superadas.
 */
export interface CompetitionScoring extends SaasScoringRules {
  pickType: PickType;
  useConfidence: boolean;
}

/** Lo que un jugador guardó para un partido, sea cual sea el tipo de juego. */
export interface EntryPick {
  homeScore: number | null;
  awayScore: number | null;
  pick: PickSide | null;
  confidence: number | null;
}

export function scoringOf(
  competition: Pick<
    SaasCompetition,
    | 'pointsExact'
    | 'pointsWinner'
    | 'pointsGoalDiff'
    | 'pointsTeamScore'
    | 'pointsDrawBonus'
    | 'pickType'
    | 'useConfidence'
  >,
): CompetitionScoring {
  return {
    ...rulesOf(competition),
    pickType: competition.pickType,
    useConfidence: competition.useConfidence,
  };
}

/** Quién ganó el partido, en el mismo vocabulario que el pick. */
export function sideOf(actual: Score): PickSide {
  return outcome(actual);
}

/**
 * Puntos de un pronóstico, sea marcador, pick'em o survivor. Puro.
 *
 *  - SCORE: la fórmula de siempre (calcSaasPoints). Un pick sin marcador no
 *    puntúa.
 *  - WINNER: aciertas el ganador → pointsWinner, o tus puntos de confianza si
 *    la competición los usa. Un empate en un deporte sin empates (NFL) no lo
 *    acierta nadie.
 *  - SURVIVOR: 1 si tu equipo gana (sigues vivo), 0 si pierde o empata.
 */
export function calcEntryPoints(
  entry: EntryPick,
  actual: Score,
  scoring: CompetitionScoring,
): number {
  if (!Number.isFinite(actual.homeScore) || !Number.isFinite(actual.awayScore)) return 0;

  if (scoring.pickType === 'SCORE') {
    if (entry.homeScore === null || entry.awayScore === null) return 0;
    return calcSaasPoints(
      { homeScore: entry.homeScore, awayScore: entry.awayScore },
      actual,
      scoring,
    );
  }

  if (!entry.pick || entry.pick !== sideOf(actual)) return 0;

  if (scoring.pickType === 'SURVIVOR') return entry.pick === 'DRAW' ? 0 : 1;

  if (scoring.useConfidence) return Math.max(0, entry.confidence ?? 0);
  return scoring.pointsWinner;
}

/** Reglas en lenguaje llano para cualquier tipo de juego. */
export function describeScoring(scoring: CompetitionScoring): string[] {
  if (scoring.pickType === 'SURVIVOR') {
    return [
      'Cada jornada eliges UN equipo que crees que va a ganar',
      'No puedes repetir equipo en toda la temporada',
      'Si tu equipo pierde o empata, o no eliges a tiempo, quedas eliminado',
      'Gana quien sobreviva más jornadas',
    ];
  }
  if (scoring.pickType === 'WINNER') {
    if (scoring.useConfidence) {
      return [
        'Eliges el ganador de cada partido',
        'En cada jornada repartes puntos de confianza: 1 al pick que menos te fías, el máximo al que más',
        'Cada acierto suma sus puntos de confianza',
      ];
    }
    return [
      'Eliges el ganador de cada partido',
      `${scoring.pointsWinner} pt${scoring.pointsWinner === 1 ? '' : 's'} por cada acierto`,
    ];
  }
  return describeRules(scoring);
}

export interface SurvivorRound {
  round: string;
  /** Cierre del ÚLTIMO partido de la jornada: hasta entonces se puede elegir. */
  lastLock: Date;
  /** Cierre del primer partido: desde aquí la jornada cuenta como empezada. */
  firstLock: Date;
  fixtureIds: string[];
}

export interface SurvivorStatus {
  alive: boolean;
  /** Jornadas superadas. */
  survived: number;
  /** Jornada en la que cayó, si cayó. */
  eliminatedIn: string | null;
}

/**
 * Estado de un jugador en un survivor. Puro.
 *
 * Recorre las jornadas en orden. Solo cuentan las que empiezan después de
 * `since` (alta de la competición o del jugador): no se elimina a nadie por
 * jornadas que no pudo jugar. Cae quien falla su pick o quien deja cerrar una
 * jornada entera sin elegir. Un pick aún sin puntuar no elimina.
 */
export function survivorStatus(
  rounds: SurvivorRound[],
  entries: Array<{ fixtureId: string; points: number | null }>,
  since: Date,
  now: Date,
): SurvivorStatus {
  const byFixture = new Map(entries.map((e) => [e.fixtureId, e]));
  const ordered = [...rounds].sort((a, b) => a.firstLock.getTime() - b.firstLock.getTime());
  let survived = 0;

  for (const r of ordered) {
    const entry = r.fixtureIds.map((id) => byFixture.get(id)).find((e) => e !== undefined);
    // Jornada ya empezada al apuntarse: solo cuenta si aun así eligió en ella
    // (quedaban partidos abiertos). Si no eligió, no se le puede penalizar.
    if (r.firstLock.getTime() < since.getTime() && !entry) continue;
    if (!entry) {
      if (r.lastLock.getTime() <= now.getTime()) {
        return { alive: false, survived, eliminatedIn: r.round };
      }
      continue;
    }
    if (entry.points === null) continue;
    if (entry.points <= 0) return { alive: false, survived, eliminatedIn: r.round };
    survived++;
  }
  return { alive: true, survived, eliminatedIn: null };
}

/** Agrupa partidos en jornadas de survivor/confianza. Puro. */
export function roundsOf(
  fixtures: Array<{ id: string; round: string | null; kickoff: Date }>,
  lockOffsetMin: number,
): SurvivorRound[] {
  const map = new Map<string, SurvivorRound>();
  for (const f of fixtures) {
    const key = roundKey(f.round);
    const lock = lockTimeFor(f.kickoff, lockOffsetMin);
    const r = map.get(key);
    if (!r) {
      map.set(key, { round: key, firstLock: lock, lastLock: lock, fixtureIds: [f.id] });
      continue;
    }
    r.fixtureIds.push(f.id);
    if (lock < r.firstLock) r.firstLock = lock;
    if (lock > r.lastLock) r.lastLock = lock;
  }
  return [...map.values()];
}

/** Qué lado eligió un pronóstico: el pick, o el 1X2 que implica su marcador. */
export function entrySide(entry: {
  homeScore: number | null;
  awayScore: number | null;
  pick?: PickSide | null;
}): PickSide | null {
  if (entry.pick) return entry.pick;
  if (entry.homeScore === null || entry.awayScore === null) return null;
  return outcome({ homeScore: entry.homeScore, awayScore: entry.awayScore });
}

/** Pronóstico en texto corto: "2–1", "Gana Bills", "Empate", "Gana Bills · 7". */
export function entryLabel(
  entry: {
    homeScore: number | null;
    awayScore: number | null;
    pick?: PickSide | null;
    confidence?: number | null;
  },
  home: string,
  away: string,
): string {
  if (entry.pick) {
    const base =
      entry.pick === 'DRAW' ? 'Empate' : `Gana ${entry.pick === 'HOME' ? home : away}`;
    return entry.confidence ? `${base} · ${entry.confidence}` : base;
  }
  if (entry.homeScore === null || entry.awayScore === null) return '–';
  return `${entry.homeScore}–${entry.awayScore}`;
}

/** Porcentajes 1X2 de una lista de pronósticos. */
export function trendOf(
  entries: Array<{ homeScore: number | null; awayScore: number | null; pick?: PickSide | null }>,
): { home: number; draw: number; away: number; total: number } {
  const sides = entries.map(entrySide).filter((s): s is PickSide => s !== null);
  const total = sides.length;
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);
  const home = sides.filter((s) => s === 'HOME').length;
  const draw = sides.filter((s) => s === 'DRAW').length;
  return { home: pct(home), draw: pct(draw), away: pct(total - home - draw), total };
}

/** Nombre de jornada normalizado (los partidos sin jornada van juntos). */
export function roundKey(round: string | null): string {
  return round?.trim() || 'Sin jornada';
}

/** Momento en que se cierran los pronósticos de un partido. Puro. */
export function lockTimeFor(kickoff: Date, lockOffsetMin: number): Date {
  return new Date(kickoff.getTime() - lockOffsetMin * 60_000);
}

/** ¿Está cerrado ya? Puro, sin reloj implícito: el `now` se pasa siempre. */
export function isFixtureLocked(kickoff: Date, lockOffsetMin: number, now: Date): boolean {
  return lockTimeFor(kickoff, lockOffsetMin).getTime() <= now.getTime();
}

/**
 * ¿Se puede guardar un pronóstico para este partido?
 * Puro, y es la regla que evita la trampa más obvia: pronosticar con el
 * partido empezado.
 */
export function canSubmitEntry(
  fixture: { kickoff: Date; lockedAt: Date | null; status: string },
  lockOffsetMin: number,
  now: Date,
): { allowed: boolean; reason?: 'locked' | 'started' } {
  if (fixture.lockedAt !== null) return { allowed: false, reason: 'locked' };
  if (fixture.status !== 'SCHEDULED') return { allowed: false, reason: 'started' };
  if (isFixtureLocked(fixture.kickoff, lockOffsetMin, now)) {
    return { allowed: false, reason: 'locked' };
  }
  return { allowed: true };
}
