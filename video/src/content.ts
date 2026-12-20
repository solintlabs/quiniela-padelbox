// Todo el texto y los datos de los videos viven aquí. Para relanzar con otros
// deportes basta con añadir una variante: las escenas no saben de fútbol.
// Regla de AdSense / tiendas: nada de botes, inscripciones ni premios en dinero.

export type SportKind = 'soccer' | 'football' | 'basketball' | 'baseball' | 'tennis';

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
  ctaTitle: 'Crea la quiniela de tu grupo',
  ctaSub: 'Gratis · web, iPhone y Android',
  url: 'quinielabox.com',
};

// Variante pensada para el relanzamiento multideporte. No se usa en la web
// actual (hoy el catálogo es de fútbol), pero queda lista para renderizar.
const multideporte: Content = {
  sports: ['soccer', 'football', 'basketball', 'baseball', 'tennis'],
  intro: ['Cualquier deporte.', 'Tu grupo.', 'Una sola tabla.'],
  quinielaName: 'Pronósticos del finde',
  competitions: ['NFL', 'NBA', 'Champions', 'MLB', 'LaLiga', 'Grand Slam'],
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
  ctaTitle: 'Tu quiniela, el deporte que quieras',
  ctaSub: 'Gratis · web, iPhone y Android',
  url: 'quinielabox.com',
};

export const CONTENT = {futbol, multideporte};
export type Variant = keyof typeof CONTENT;
