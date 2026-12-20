// Todo el texto y los datos de los videos viven aquí. Para relanzar con otros
// deportes basta con añadir una variante: las escenas no saben de fútbol.
// Regla de AdSense / tiendas: nada de botes, inscripciones ni premios en dinero.

export type SportKind = 'soccer' | 'football' | 'basketball' | 'baseball' | 'hockey';

export type Team = {name: string; short: string; color: string};

export type Content = {
  sports: SportKind[];
  intro: [string, string, string];
  quinielaName: string;
  competitions: string[];
  /** Índices de `competitions` que se marcan al crear. */
  picked: number[];
  inviteUrl: string;
  players: string[];
  match: {
    label: string;
    home: Team;
    away: Team;
    pick: [number, number];
    final: [number, number];
  };
  points: {value: number; reason: string};
  /** Tabla antes del partido. La fila "Tú" sube con los puntos ganados. */
  ranking: {name: string; pts: number}[];
  /** Subtítulos de la versión vertical, escena a escena. */
  captions: {create: string; invite: string; predict: string; result: string; table: string};
  ctaTitle: string;
  ctaSub: string;
  url: string;
};

const futbol: Content = {
  sports: ['soccer'],
  intro: ['Pronostica.', 'Compite.', 'Sube en la tabla.'],
  quinielaName: 'Quiniela de la oficina',
  competitions: ['Mundial', 'LaLiga', 'Premier', 'Champions', 'Liga MX', 'Libertadores'],
  picked: [0, 1],
  inviteUrl: 'quinielabox.com/q/oficina',
  players: ['Marta', 'Javi', 'Nico', 'Ana', 'Luis', 'Sofi', 'Pedro', 'Caro', 'Dani', 'Vale', 'Tomás'],
  match: {
    label: 'Jornada 1',
    home: {name: 'Uruguay', short: 'URU', color: '#5AA9E6'},
    away: {name: 'España', short: 'ESP', color: '#E63946'},
    pick: [2, 1],
    final: [2, 1],
  },
  points: {value: 5, reason: 'Marcador exacto'},
  ranking: [
    {name: 'Marta R.', pts: 26},
    {name: 'Javi', pts: 25},
    {name: 'Nico', pts: 24},
    {name: 'Tú', pts: 23},
    {name: 'Ana', pts: 19},
  ],
  captions: {
    create: 'Lista en un minuto',
    invite: 'Un enlace por WhatsApp',
    predict: 'Dos toques por partido',
    result: 'Sin hojas de cálculo',
    table: 'La tabla se mueve sola',
  },
  ctaTitle: 'Crea la quiniela de tu grupo',
  ctaSub: 'Gratis · web, iPhone y Android',
  url: 'quinielabox.com',
};

// Variante pensada para el relanzamiento multideporte. No se usa en la web
// actual (hoy el catálogo es de fútbol), pero queda lista para renderizar.
const multideporte: Content = {
  sports: ['soccer', 'football', 'basketball', 'baseball', 'hockey'],
  intro: ['Cualquier deporte.', 'Tu grupo.', 'Una sola tabla.'],
  quinielaName: 'Pronósticos del finde',
  competitions: ['NFL', 'NBA', 'Champions', 'MLB', 'NHL', 'Liga MX'],
  picked: [0, 1],
  inviteUrl: 'quinielabox.com/q/finde',
  players: ['Marta', 'Javi', 'Nico', 'Ana', 'Luis', 'Sofi', 'Pedro', 'Caro', 'Dani', 'Vale', 'Tomás'],
  match: {
    label: 'Semana 12',
    home: {name: 'Halcones', short: 'HAL', color: '#2EC4B6'},
    away: {name: 'Toros', short: 'TOR', color: '#F4A261'},
    pick: [24, 21],
    final: [24, 21],
  },
  points: {value: 5, reason: 'Marcador exacto'},
  ranking: [
    {name: 'Marta R.', pts: 26},
    {name: 'Javi', pts: 25},
    {name: 'Nico', pts: 24},
    {name: 'Tú', pts: 23},
    {name: 'Ana', pts: 19},
  ],
  captions: {
    create: 'Elige deporte y liga',
    invite: 'Un enlace por WhatsApp',
    predict: 'Tu marcador, en segundos',
    result: 'Los puntos llegan solos',
    table: 'La tabla se mueve sola',
  },
  ctaTitle: 'Tu quiniela, el deporte que quieras',
  ctaSub: 'Gratis · web, iPhone y Android',
  url: 'quinielabox.com',
};

export const CONTENT = {futbol, multideporte};
export type Variant = keyof typeof CONTENT;

// ---- Modos de juego (pick'em con confianza y survivor) ----

export type PickemGame = {home: Team; away: Team; pick: 'home' | 'away'; winner: 'home' | 'away'; confidence: number};

export const PICKEM: {label: string; games: PickemGame[]} = {
  label: 'NFL · Semana 12',
  games: [
    {home: {name: 'Halcones', short: 'HAL', color: '#2EC4B6'}, away: {name: 'Toros', short: 'TOR', color: '#F4A261'}, pick: 'home', winner: 'home', confidence: 4},
    {home: {name: 'Lobos', short: 'LOB', color: '#9B5DE5'}, away: {name: 'Piratas', short: 'PIR', color: '#E63946'}, pick: 'away', winner: 'away', confidence: 3},
    {home: {name: 'Osos', short: 'OSO', color: '#8D6E63'}, away: {name: 'Rayos', short: 'RAY', color: '#FEE440'}, pick: 'home', winner: 'away', confidence: 1},
    {home: {name: 'Águilas', short: 'AGU', color: '#00BBF9'}, away: {name: 'Tiburones', short: 'TIB', color: '#5AA9E6'}, pick: 'away', winner: 'away', confidence: 2},
  ],
};

export const SURVIVOR: {total: number; weeks: {label: string; team: Team; alive: number}[]} = {
  total: 48,
  weeks: [
    {label: 'S1', team: {name: 'Halcones', short: 'HAL', color: '#2EC4B6'}, alive: 39},
    {label: 'S2', team: {name: 'Lobos', short: 'LOB', color: '#9B5DE5'}, alive: 27},
    {label: 'S3', team: {name: 'Rayos', short: 'RAY', color: '#FEE440'}, alive: 16},
    {label: 'S4', team: {name: 'Toros', short: 'TOR', color: '#F4A261'}, alive: 8},
    {label: 'S5', team: {name: 'Águilas', short: 'AGU', color: '#00BBF9'}, alive: 3},
  ],
};
