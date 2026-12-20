/**
 * Proveedor de datos deportivos del SaaS: API pública (no oficial) de ESPN.
 *
 * Módulo NUEVO e independiente de lib/providers/espn.ts. Aquel resuelve el
 * Mundial de PADELBOX y tiene las ligas y los rangos de fechas incrustados en
 * una constante de módulo; este recibe liga y temporada por parámetro porque
 * cada tenant elige la suya. No se toca el viejo ni se cambia su firma.
 *
 * Endpoints (verificados el 2026-07-19 contra el catálogo real):
 *   catálogo   GET {site}/leagues/dropdown?sport=soccer&limit=500   → 221 ligas
 *   partidos   GET {site}/sports/soccer/{slug}/scoreboard?dates=YYYYMMDD-YYYYMMDD
 *
 * Solo servidor: nunca importar desde un componente cliente.
 */

import {
  CURATED_LEAGUES,
  POPULAR_SOCCER_LEAGUES,
  curatedLeague,
  roundLabel,
  skipEvent,
  sportInfo,
} from '@/lib/saas/sports';

const SITE = 'https://site.api.espn.com/apis/site/v2';

const USER_AGENT = 'quinielabox-saas/1.0';
const TIMEOUT_MS = 8000;
const MAX_ATTEMPTS = 2;

/** ESPN devuelve como máximo ~100 eventos por llamada. */
export const ESPN_EVENT_LIMIT = 100;

export interface EspnLeague {
  slug: string;
  name: string;
  abbreviation: string | null;
  logoUrl: string | null;
  hasStandings: boolean;
}

export interface EspnTeamRef {
  espnId: string;
  name: string;
  shortName: string | null;
  logoUrl: string | null;
}

export type EspnFixtureStatus =
  | 'SCHEDULED'
  | 'LIVE'
  | 'FINISHED'
  | 'POSTPONED'
  | 'CANCELLED';

export interface EspnFixture {
  externalId: string;
  kickoff: Date;
  round: string | null;
  home: EspnTeamRef;
  away: EspnTeamRef;
  homeScore: number | null;
  awayScore: number | null;
  status: EspnFixtureStatus;
}

/** Error HTTP de ESPN con su código, para distinguir "no existe" de "caído". */
export class EspnHttpError extends Error {
  constructor(
    public readonly status: number,
    url: string,
  ) {
    super(`ESPN ${status} en ${url}`);
  }
}

/**
 * Host de respaldo. ESPN sirve la misma API en un segundo dominio
 * (site.web.api.espn.com, comprobado el 2026-12-20 con NFL y NBA): si el
 * principal se cae o tarda, se repite ahí antes de dar la llamada por perdida.
 */
const BACKUP_SITE = 'https://site.web.api.espn.com/apis/site/v2';

/** Puro: la misma URL en el host de respaldo, o null si no es del principal. */
export function backupUrlFor(url: string): string | null {
  return url.startsWith(SITE) ? BACKUP_SITE + url.slice(SITE.length) : null;
}

/**
 * GET con timeout duro y un reintento. Sin esto, una llamada lenta a ESPN
 * agota la función serverless y devuelve 500: mejor fallar rápido y reintentar.
 */
async function getJsonFrom<T>(url: string, revalidateSeconds: number): Promise<T> {
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
        next: { revalidate: revalidateSeconds },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!res.ok) {
        // 4xx no se reintenta: la petición está mal, repetirla da lo mismo.
        if (res.status < 500) throw new EspnHttpError(res.status, url);
        lastError = new EspnHttpError(res.status, url);
        if (attempt < MAX_ATTEMPTS) continue;
        break;
      }
      return (await res.json()) as T;
    } catch (e) {
      clearTimeout(timeout);
      if (e instanceof EspnHttpError && e.status < 500) throw e;
      lastError = e;
      if (attempt >= MAX_ATTEMPTS) break;
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  throw lastError instanceof Error ? lastError : new Error(`ESPN: fallo en ${url}`);
}

/**
 * GET a ESPN con respaldo: si el host principal falla por caída, timeout o
 * 5xx, se prueba el secundario. Un 4xx (p. ej. el 400 de los rangos de
 * fechas) no cambia de host: el otro respondería lo mismo.
 */
async function getJson<T>(url: string, revalidateSeconds: number): Promise<T> {
  try {
    return await getJsonFrom<T>(url, revalidateSeconds);
  } catch (e) {
    const backup = backupUrlFor(url);
    if (!backup || (e instanceof EspnHttpError && e.status < 500)) throw e;
    console.warn('[saas/espn] host principal caído, probando respaldo:', e instanceof Error ? e.message : e);
    return getJsonFrom<T>(backup, revalidateSeconds);
  }
}

// -----------------------------------------------------------------
// Catálogo de ligas
// -----------------------------------------------------------------

interface DropdownResponse {
  leagues?: Array<{
    slug?: string;
    name?: string;
    abbreviation?: string;
    hasStandings?: boolean;
    logos?: Array<{ href?: string }>;
  }>;
}

/**
 * Catálogo completo de ligas de fútbol de ESPN (221 a fecha de hoy).
 *
 * La respuesta pesa ~580 KB, así que se cachea 24 h en el fetch de Next y
 * además en memoria del proceso: el wizard de onboarding la consulta en cada
 * pulsación del buscador y no puede pedirla cada vez.
 */
let leaguesMemo: { at: number; leagues: EspnLeague[] } | null = null;
const LEAGUES_TTL_MS = 24 * 60 * 60_000;

/** Último fallo del catálogo (ms). Para que el alta avise de que es la lista corta. */
let lastCatalogFailedAt: number | null = null;

/** ¿El catálogo que se está sirviendo es la reserva? (falló hace < 10 min y no hay memo). */
export function catalogIsFallback(): boolean {
  return !leaguesMemo && lastCatalogFailedAt !== null && Date.now() - lastCatalogFailedAt < 10 * 60_000;
}

/** Catálogo de reserva: las ligas populares, con la forma del catálogo. */
export function fallbackLeagues(): EspnLeague[] {
  return POPULAR_SOCCER_LEAGUES.map((l) => ({
    slug: l.slug,
    name: l.name,
    abbreviation: null,
    logoUrl: null,
    hasStandings: true,
  }));
}

/** Ligas populares en el orden curado, sacadas del catálogo (o de la reserva). */
export function popularLeagues(all: EspnLeague[]): EspnLeague[] {
  const bySlug = new Map(all.map((l) => [l.slug, l]));
  return POPULAR_SOCCER_LEAGUES.map(
    (p) => bySlug.get(p.slug) ?? { slug: p.slug, name: p.name, abbreviation: null, logoUrl: null, hasStandings: true },
  );
}

export async function listLeagues(): Promise<EspnLeague[]> {
  if (leaguesMemo && Date.now() - leaguesMemo.at < LEAGUES_TTL_MS) {
    return leaguesMemo.leagues;
  }

  let json: DropdownResponse;
  try {
    json = await getJson<DropdownResponse>(
      `${SITE}/leagues/dropdown?sport=soccer&limit=500`,
      60 * 60 * 24,
    );
  } catch (e) {
    // ESPN no responde: mejor el último catálogo bueno (aunque haya caducado)
    // o, si no hay ninguno, las ligas populares, que un alta sin opciones.
    // No se memoriza la reserva: en la siguiente consulta se vuelve a probar.
    console.error('[saas/espn] catálogo no disponible, usando reserva:', e);
    lastCatalogFailedAt = Date.now();
    if (leaguesMemo) return leaguesMemo.leagues;
    return fallbackLeagues();
  }

  const leagues = (json.leagues ?? [])
    .filter((l): l is { slug: string; name: string } & typeof l => !!l.slug && !!l.name)
    .map((l) => ({
      slug: l.slug,
      name: l.name,
      abbreviation: l.abbreviation ?? null,
      logoUrl: l.logos?.[0]?.href ?? null,
      hasStandings: l.hasStandings ?? false,
    }));

  leaguesMemo = { at: Date.now(), leagues };
  return leagues;
}

/** Búsqueda para el wizard: por nombre, abreviatura o slug. Puro sobre la lista. */
export function filterLeagues(leagues: EspnLeague[], query: string): EspnLeague[] {
  const q = query.trim().toLowerCase();
  if (!q) return leagues;
  return leagues.filter(
    (l) =>
      l.name.toLowerCase().includes(q) ||
      l.slug.toLowerCase().includes(q) ||
      (l.abbreviation ?? '').toLowerCase().includes(q),
  );
}

/**
 * Comprueba que un slug existe de verdad antes de guardarlo en la competición.
 * En fútbol se mira el catálogo de ESPN; en los demás deportes, la lista curada.
 */
export async function isKnownLeague(slug: string, sport = 'soccer'): Promise<boolean> {
  if (sport !== 'soccer') return !!curatedLeague(sport, slug);
  const leagues = await listLeagues();
  return leagues.some((l) => l.slug === slug);
}

/** Ligas de un deporte que no es fútbol, con la forma del catálogo. */
export function curatedLeaguesFor(sport: string): EspnLeague[] {
  return CURATED_LEAGUES.filter((l) => l.sport === sport).map((l) => ({
    slug: l.slug,
    name: l.name,
    abbreviation: null,
    logoUrl: null,
    hasStandings: true,
  }));
}

// -----------------------------------------------------------------
// Fechas
// -----------------------------------------------------------------

/** Date → "YYYYMMDD" en UTC, que es como ESPN espera el parámetro. */
export function toEspnDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/**
 * Parte un rango de fechas en tramos mensuales.
 *
 * ESPN corta la respuesta del scoreboard en ~100 eventos. Una temporada
 * completa de liga son 380 partidos: pedida de una vez, se pierden tres
 * cuartos en silencio. Por tramos mensuales cada uno queda muy por debajo del
 * límite. (A PADELBOX ya le pasó: se perdieron semifinales, 3er puesto y
 * final del Mundial hasta que se partió en tramos.)
 *
 * Puro y testeable: sin red ni reloj.
 */
export function monthlyRanges(start: Date, end: Date): Array<{ start: string; end: string }> {
  if (end.getTime() < start.getTime()) return [];

  const ranges: Array<{ start: string; end: string }> = [];
  let cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));

  while (cursor.getTime() <= end.getTime()) {
    // Último día del mes del cursor.
    const monthEnd = new Date(
      Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0),
    );
    const chunkEnd = monthEnd.getTime() < end.getTime() ? monthEnd : end;
    ranges.push({ start: toEspnDate(cursor), end: toEspnDate(chunkEnd) });
    cursor = new Date(Date.UTC(chunkEnd.getUTCFullYear(), chunkEnd.getUTCMonth(), chunkEnd.getUTCDate() + 1));
  }

  return ranges;
}

// -----------------------------------------------------------------
// Partidos
// -----------------------------------------------------------------

interface ScoreboardResponse {
  events?: EspnEvent[];
}

interface EspnEvent {
  id?: string;
  date?: string;
  season?: { year?: number; slug?: string; type?: number };
  week?: { number?: number };
  status?: { type?: { name?: string; state?: string } };
  competitions?: Array<{
    competitors?: Array<{
      homeAway?: string;
      score?: string;
      team?: {
        id?: string;
        displayName?: string;
        shortDisplayName?: string;
        abbreviation?: string;
        logo?: string;
        flag?: string;
      };
    }>;
    notes?: Array<{ headline?: string }>;
  }>;
}

const FINISHED_STATUSES = new Set([
  'STATUS_FINAL',
  'STATUS_FULL_TIME',
  'STATUS_FINAL_PEN',
  'STATUS_FINAL_AET',
  'STATUS_AGGREGATE_FINAL',
]);

const LIVE_STATUSES = new Set([
  'STATUS_IN_PROGRESS',
  'STATUS_HALFTIME',
  'STATUS_END_PERIOD',
  // El fútbol en ESPN usa estos durante el juego, no STATUS_IN_PROGRESS.
  'STATUS_FIRST_HALF',
  'STATUS_SECOND_HALF',
  'STATUS_BEGINNING_OF_PERIOD',
  'STATUS_EXTRA_TIME',
  'STATUS_OVERTIME',
  'STATUS_PENALTIES',
  'STATUS_SHOOTOUT',
]);

/** Puro: nombre de estado de ESPN → estado propio. */
export function mapEspnStatus(name: string | undefined, state?: string): EspnFixtureStatus {
  if (name) {
    if (FINISHED_STATUSES.has(name)) return 'FINISHED';
    if (LIVE_STATUSES.has(name)) return 'LIVE';
    if (name === 'STATUS_SCHEDULED') return 'SCHEDULED';
    if (name === 'STATUS_POSTPONED') return 'POSTPONED';
    if (name === 'STATUS_CANCELED' || name === 'STATUS_FORFEIT') return 'CANCELLED';
  }
  // Estado desconocido: `state` (pre/in/post) es más fiable que asumir.
  if (state === 'in') return 'LIVE';
  if (state === 'post') return 'FINISHED';
  return 'SCHEDULED';
}

function toTeamRef(team: NonNullable<NonNullable<EspnEvent['competitions']>[number]['competitors']>[number]['team']): EspnTeamRef | null {
  const espnId = team?.id;
  const name = team?.displayName;
  if (!espnId || !name) return null;
  return {
    espnId,
    name,
    shortName: team.shortDisplayName ?? team.abbreviation ?? null,
    logoUrl: team.logo ?? team.flag ?? null,
  };
}

/**
 * Puro: evento crudo de ESPN → fixture normalizado, o null si no es utilizable.
 * `sport` y `slug` deciden el nombre de la jornada (semana NFL, semana natural
 * en NBA…); sin ellos se comporta como siempre (fútbol).
 */
export function normalizeEvent(
  event: EspnEvent,
  sport = 'soccer',
  slug = '',
): EspnFixture | null {
  const externalId = event.id;
  const dateRaw = event.date;
  if (!externalId || !dateRaw) return null;

  const kickoff = new Date(dateRaw);
  if (Number.isNaN(kickoff.getTime())) return null;

  const competition = event.competitions?.[0];
  const hints = {
    week: event.week?.number ?? null,
    seasonType: event.season?.type ?? null,
    note: competition?.notes?.[0]?.headline ?? null,
  };
  const competitors = competition?.competitors ?? [];
  const homeRaw = competitors.find((c) => c.homeAway === 'home') ?? competitors[0];
  const awayRaw = competitors.find((c) => c.homeAway === 'away') ?? competitors[1];

  const home = toTeamRef(homeRaw?.team);
  const away = toTeamRef(awayRaw?.team);
  if (!home || !away) return null;
  if (skipEvent(sport, slug, [homeRaw?.team?.abbreviation ?? '', awayRaw?.team?.abbreviation ?? '', home.name, away.name])) {
    return null;
  }

  const status = mapEspnStatus(event.status?.type?.name, event.status?.type?.state);
  // Antes del pitido inicial no hay marcador: un 0-0 falso confundiría al
  // jugador y, peor, podría puntuarse si el estado llega mal.
  const hasScore = status === 'LIVE' || status === 'FINISHED';

  return {
    externalId,
    kickoff,
    round: roundLabel(sport, kickoff, hints),
    home,
    away,
    homeScore: hasScore ? parseScore(homeRaw?.score) : null,
    awayScore: hasScore ? parseScore(awayRaw?.score) : null,
    status,
  };
}

function parseScore(raw: string | undefined): number | null {
  if (raw === undefined || raw === null || raw === '') return null;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : null;
}

/** Puro: todos los días "YYYYMMDD" entre dos fechas "YYYYMMDD", ambos incluidos. */
export function daysInRange(start: string, end: string): string[] {
  const parse = (d: string) =>
    new Date(Date.UTC(Number(d.slice(0, 4)), Number(d.slice(4, 6)) - 1, Number(d.slice(6, 8))));
  const days: string[] = [];
  const last = parse(end).getTime();
  for (let c = parse(start); c.getTime() <= last; c = new Date(c.getTime() + 86_400_000)) {
    days.push(toEspnDate(c));
  }
  return days;
}

/**
 * Puro: de los días con partido del calendario de ESPN ("2026-12-09T08:00Z"),
 * los que caen dentro del tramo. ESPN indexa `dates=YYYYMMDD` por la parte de
 * fecha de esas entradas, así que basta con recortar el string.
 */
export function calendarDaysInRange(calendar: string[], start: string, end: string): string[] {
  const days = new Set<string>();
  for (const entry of calendar) {
    const day = entry.slice(0, 10).replace(/-/g, '');
    if (/^\d{8}$/.test(day) && day >= start && day <= end) days.add(day);
  }
  return [...days].sort();
}

interface CalendarResponse {
  leagues?: Array<{ calendarType?: string; calendarIsWhitelist?: boolean; calendar?: unknown[] }>;
}

/**
 * Días con partido de la temporada actual de una liga (sale del scoreboard
 * sin `dates`). null si ESPN no da un calendario por días utilizable: en ese
 * caso el llamador prueba día a día.
 */
async function fetchLeagueCalendar(slug: string, sport: string): Promise<string[] | null> {
  try {
    const json = await getJson<CalendarResponse>(
      `${SITE}/sports/${sport}/${encodeURIComponent(slug)}/scoreboard`,
      60 * 60,
    );
    const league = json.leagues?.[0];
    if (!league || league.calendarType !== 'day' || !league.calendarIsWhitelist) return null;
    const entries = (league.calendar ?? []).filter((e): e is string => typeof e === 'string');
    return entries.length > 0 ? entries : null;
  } catch {
    return null;
  }
}

/** Ejecuta `fn` sobre `items` con como mucho `limit` llamadas a la vez. */
async function settledInBatches<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<PromiseSettledResult<R>[]> {
  const out: PromiseSettledResult<R>[] = [];
  for (let i = 0; i < items.length; i += limit) {
    out.push(...(await Promise.allSettled(items.slice(i, i + limit).map(fn))));
  }
  return out;
}

const DAY_FETCH_CONCURRENCY = 6;

/**
 * URL del scoreboard. En los deportes que no son fútbol se añade `limit` (un
 * sábado de NCAA pasa de 100 partidos) y los parámetros propios de la liga.
 */
export function scoreboardUrl(slug: string, dates: string, sport = 'soccer'): string {
  const base = `${SITE}/sports/${sport}/${encodeURIComponent(slug)}/scoreboard?dates=${dates}`;
  if (sport === 'soccer') return base;
  const extra = curatedLeague(sport, slug)?.params;
  return `${base}&limit=300${extra ? `&${extra}` : ''}`;
}

/**
 * Partidos de una liga entre dos fechas. Trocea en tramos mensuales, tolera
 * que algún tramo falle (ESPN caído) y deduplica por id de evento.
 *
 * Desde septiembre de 2026 ESPN responde 400 ("Failed to get events
 * endpoint") a los rangos `dates=AAAAMMDD-AAAAMMDD` de las ligas de club,
 * mientras que un día suelto sigue funcionando. Cuando un tramo falla, se
 * piden por separado los días con partido de ese tramo (según el calendario
 * de la liga) o, si no hay calendario, cada día del tramo.
 *
 * Devuelve también `partial` para que el llamador sepa que la foto está
 * incompleta y no marque la competición como sincronizada del todo.
 */
export async function fetchFixtures(
  slug: string,
  start: Date,
  end: Date,
  sport = 'soccer',
): Promise<{ fixtures: EspnFixture[]; partial: boolean }> {
  const ranges = monthlyRanges(start, end);
  if (ranges.length === 0) return { fixtures: [], partial: false };

  const byId = new Map<string, EspnFixture>();
  let partial = false;
  const addEvents = (events: EspnEvent[]) => {
    for (const event of events) {
      const fixture = normalizeEvent(event, sport, slug);
      if (fixture) byId.set(fixture.externalId, fixture);
    }
  };

  // NFL, NBA, NHL, MLB…: ESPN da 400 a los rangos de fechas (comprobado el
  // 2026-12-20 con la NFL), así que se va directo a día suelto.
  if (sportInfo(sport).fetchMode === 'daily') {
    const days = ranges.flatMap((r) => daysInRange(r.start, r.end));
    const dayResults = await settledInBatches(days, DAY_FETCH_CONCURRENCY, (day) =>
      getJson<ScoreboardResponse>(scoreboardUrl(slug, day, sport), 60),
    );
    for (const result of dayResults) {
      if (result.status !== 'fulfilled') {
        partial = true;
        console.error('[saas/espn] día fallido:', result.reason);
        continue;
      }
      addEvents(result.value.events ?? []);
    }
    const fixtures = [...byId.values()].sort((a, b) => a.kickoff.getTime() - b.kickoff.getTime());
    return { fixtures, partial };
  }

  const results = await Promise.allSettled(
    ranges.map((r) =>
      getJson<ScoreboardResponse>(scoreboardUrl(slug, `${r.start}-${r.end}`, sport), 60),
    ),
  );

  const failedRanges: Array<{ start: string; end: string }> = [];
  results.forEach((result, i) => {
    if (result.status !== 'fulfilled') {
      failedRanges.push(ranges[i]);
      return;
    }
    const events = result.value.events ?? [];
    // Si un tramo viene justo en el tope, ESPN probablemente truncó.
    if (events.length >= ESPN_EVENT_LIMIT) partial = true;
    addEvents(events);
  });

  if (failedRanges.length > 0) {
    const calendar = await fetchLeagueCalendar(slug, sport);
    const days = failedRanges.flatMap((r) =>
      calendar ? calendarDaysInRange(calendar, r.start, r.end) : daysInRange(r.start, r.end),
    );
    const dayResults = await settledInBatches(days, DAY_FETCH_CONCURRENCY, (day) =>
      getJson<ScoreboardResponse>(scoreboardUrl(slug, day, sport), 60),
    );
    for (const result of dayResults) {
      if (result.status !== 'fulfilled') {
        partial = true;
        console.error('[saas/espn] día fallido:', result.reason);
        continue;
      }
      addEvents(result.value.events ?? []);
    }
  }

  const fixtures = [...byId.values()].sort(
    (a, b) => a.kickoff.getTime() - b.kickoff.getTime(),
  );
  return { fixtures, partial };
}

/** Equipos que aparecen en un conjunto de partidos, deduplicados por espnId. */
export function teamsFromFixtures(fixtures: EspnFixture[]): EspnTeamRef[] {
  const byId = new Map<string, EspnTeamRef>();
  for (const f of fixtures) {
    if (!byId.has(f.home.espnId)) byId.set(f.home.espnId, f.home);
    if (!byId.has(f.away.espnId)) byId.set(f.away.espnId, f.away);
  }
  return [...byId.values()];
}
