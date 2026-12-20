/**
 * Deportes del SaaS: qué se puede jugar, con qué catálogo y cómo se agrupan
 * las jornadas.
 *
 * Puro (sin red, sin prisma): se importa desde el servidor, desde el cliente
 * (el selector de deporte del alta) y desde los tests.
 *
 * El id de deporte es el mismo segmento que usa ESPN en sus URLs
 * (`/sports/{sport}/{league}/scoreboard`), así no hace falta traducirlo.
 */

export const SPORT_IDS = ['soccer', 'football', 'basketball', 'hockey', 'baseball'] as const;
export type SportId = (typeof SPORT_IDS)[number];

export type PickType = 'SCORE' | 'WINNER' | 'SURVIVOR';
export type PickSide = 'HOME' | 'AWAY' | 'DRAW';

export interface SportInfo {
  id: SportId;
  label: string;
  emoji: string;
  /** ¿Puede acabar un partido en empate? Decide si se ofrece "Empate" en pick'em. */
  allowsDraw: boolean;
  /**
   * Cómo se piden los partidos a ESPN. `ranges` = tramos mensuales (fútbol, con
   * caída a día suelto si ESPN da 400). `daily` = un día por llamada: ESPN no
   * acepta rangos en estos deportes y en algunos hay muchos partidos al día.
   */
  fetchMode: 'ranges' | 'daily';
  /** Tipo de pronóstico que se propone por defecto al crear. */
  defaultPickType: PickType;
  /** Días hacia delante del primer import. Los deportes diarios van más cortos. */
  initialDaysAhead: number;
  /** Días hacia delante que mira el cron en cada pasada. */
  syncDaysAhead: number;
}

export const SPORTS: Record<SportId, SportInfo> = {
  soccer: {
    id: 'soccer',
    label: 'Fútbol',
    emoji: '⚽',
    allowsDraw: true,
    fetchMode: 'ranges',
    defaultPickType: 'SCORE',
    initialDaysAhead: 210,
    syncDaysAhead: 45,
  },
  football: {
    id: 'football',
    label: 'Fútbol americano',
    emoji: '🏈',
    // La NFL admite empate tras la prórroga, pero es rarísimo: no se ofrece
    // como pick; si ocurre, nadie acierta ese partido.
    allowsDraw: false,
    fetchMode: 'daily',
    defaultPickType: 'WINNER',
    initialDaysAhead: 60,
    syncDaysAhead: 21,
  },
  basketball: {
    id: 'basketball',
    label: 'Baloncesto',
    emoji: '🏀',
    allowsDraw: false,
    fetchMode: 'daily',
    defaultPickType: 'WINNER',
    initialDaysAhead: 21,
    syncDaysAhead: 10,
  },
  hockey: {
    id: 'hockey',
    label: 'Hockey',
    emoji: '🏒',
    allowsDraw: false,
    fetchMode: 'daily',
    defaultPickType: 'WINNER',
    initialDaysAhead: 21,
    syncDaysAhead: 10,
  },
  baseball: {
    id: 'baseball',
    label: 'Béisbol',
    emoji: '⚾',
    allowsDraw: false,
    fetchMode: 'daily',
    defaultPickType: 'WINNER',
    initialDaysAhead: 21,
    syncDaysAhead: 10,
  },
};

export function isSportId(value: string | null | undefined): value is SportId {
  return !!value && (SPORT_IDS as readonly string[]).includes(value);
}

/** Info del deporte; cualquier valor raro cae en fútbol, que es lo que había. */
export function sportInfo(sport: string | null | undefined): SportInfo {
  return isSportId(sport) ? SPORTS[sport] : SPORTS.soccer;
}

export interface CuratedLeague {
  sport: Exclude<SportId, 'soccer'>;
  slug: string;
  name: string;
  /** Parámetros extra del scoreboard (p. ej. `groups=80` para toda la FBS). */
  params?: string;
}

/**
 * Ligas de los deportes que no son fútbol. Curadas a mano en vez del catálogo
 * entero de ESPN: son pocas, la gente busca siempre las mismas y así el alta
 * no depende de un catálogo de 500 KB que a veces falla.
 */
export const CURATED_LEAGUES: readonly CuratedLeague[] = [
  { sport: 'football', slug: 'nfl', name: 'NFL' },
  { sport: 'football', slug: 'college-football', name: 'NCAA Football (FBS)', params: 'groups=80' },
  { sport: 'basketball', slug: 'nba', name: 'NBA' },
  { sport: 'basketball', slug: 'wnba', name: 'WNBA' },
  {
    sport: 'basketball',
    slug: 'mens-college-basketball',
    name: 'NCAA Basketball (masculino)',
    params: 'groups=50',
  },
  { sport: 'hockey', slug: 'nhl', name: 'NHL' },
  { sport: 'baseball', slug: 'mlb', name: 'MLB' },
];

export function curatedLeague(sport: string, slug: string): CuratedLeague | undefined {
  return CURATED_LEAGUES.find((l) => l.sport === sport && l.slug === slug);
}

/**
 * Ligas de fútbol más buscadas, con su nombre. Dos usos:
 *  - se enseñan antes de que el organizador escriba nada (los tres usuarios
 *    reales que se registraron se quedaron delante de un buscador vacío);
 *  - son el catálogo de reserva si ESPN no responde, para que el alta nunca
 *    se quede sin opciones.
 * Los slugs son los de ESPN (comprobados en su catálogo).
 */
export const POPULAR_SOCCER_LEAGUES: ReadonlyArray<{ slug: string; name: string }> = [
  { slug: 'uefa.champions', name: 'UEFA Champions League' },
  { slug: 'eng.1', name: 'English Premier League' },
  { slug: 'esp.1', name: 'Spanish LALIGA' },
  { slug: 'usa.1', name: 'MLS' },
  { slug: 'mex.1', name: 'Mexican Liga BBVA MX' },
  { slug: 'arg.1', name: 'Argentine Liga Profesional de Fútbol' },
  { slug: 'conmebol.libertadores', name: 'CONMEBOL Libertadores' },
  { slug: 'ita.1', name: 'Italian Serie A' },
  { slug: 'ger.1', name: 'German Bundesliga' },
  { slug: 'fra.1', name: 'French Ligue 1' },
  { slug: 'uefa.europa', name: 'UEFA Europa League' },
  { slug: 'col.1', name: 'Colombian Primera A' },
  { slug: 'ven.1', name: 'Venezuelan Primera División' },
  { slug: 'bra.1', name: 'Brazilian Serie A' },
  { slug: 'por.1', name: 'Portuguese Primeira Liga' },
  { slug: 'fifa.world', name: 'FIFA World Cup' },
];

// -----------------------------------------------------------------
// Jornadas
// -----------------------------------------------------------------

// Semanas de la postemporada NFL según el calendario de ESPN (2026-27:
// Wild Card, Divisional, Conference, Super Bowl = 4). En temporadas antiguas
// la 4 era la Pro Bowl y la 5 la Super Bowl: el Pro Bowl se descarta por
// equipos (AFC/NFC), no por número de semana.
const NFL_POSTSEASON: Record<number, string> = {
  1: 'Ronda de comodines',
  2: 'Ronda divisional',
  3: 'Finales de conferencia',
  4: 'Super Bowl',
  5: 'Super Bowl',
};

const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/**
 * Lunes de la semana del partido, en hora de la costa este de EE. UU. (UTC-5,
 * sin horario de verano: basta para no partir la noche del domingo en dos).
 */
export function weekStartEt(kickoff: Date): Date {
  const et = new Date(kickoff.getTime() - 5 * 3_600_000);
  const day = (et.getUTCDay() + 6) % 7; // 0 = lunes
  return new Date(Date.UTC(et.getUTCFullYear(), et.getUTCMonth(), et.getUTCDate() - day));
}

export function weekLabel(kickoff: Date): string {
  const monday = weekStartEt(kickoff);
  return `Semana del ${monday.getUTCDate()} ${MONTHS_ES[monday.getUTCMonth()]}`;
}

export interface RoundHints {
  /** `event.week.number` de ESPN (fútbol americano). */
  week?: number | null;
  /** `event.season.type`: 1 pretemporada, 2 regular, 3 postemporada. */
  seasonType?: number | null;
  /** Nota del partido en fútbol ("Group A", "Quarterfinals"…). */
  note?: string | null;
}

/**
 * Nombre de la jornada de un partido. Es lo que agrupa los partidos en la
 * pantalla y, en survivor y en pick'em con confianza, la unidad de juego: un
 * pick por jornada, o un reparto de confianza por jornada.
 *
 * Puro: depende solo de los datos del evento.
 */
export function roundLabel(sport: string, kickoff: Date, hints: RoundHints): string | null {
  if (sport === 'soccer' || !isSportId(sport)) return hints.note?.trim() || null;

  if (sport === 'football' && hints.week) {
    if (hints.seasonType === 1) return `Pretemporada ${hints.week}`;
    if (hints.seasonType === 3) return NFL_POSTSEASON[hints.week] ?? `Playoffs ${hints.week}`;
    return `Semana ${hints.week}`;
  }

  // Deportes con partidos casi a diario: se agrupan por semana natural.
  return weekLabel(kickoff);
}

/**
 * ¿Se descarta este evento? El Pro Bowl (AFC contra NFC) no es un partido
 * entre equipos de la liga: en survivor o pick'em solo confundiría.
 */
export function skipEvent(sport: string, slug: string, teamNames: readonly string[]): boolean {
  if (sport !== 'football' || slug !== 'nfl') return false;
  return teamNames.some((n) => /^(AFC|NFC)$/i.test(n.trim()));
}
