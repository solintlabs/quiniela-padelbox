import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SAAS_RULES,
  calcEntryPoints,
  describeScoring,
  entryLabel,
  roundsOf,
  survivorStatus,
  trendOf,
  type CompetitionScoring,
} from '@/lib/saas/scoring-core';
import { roundLabel, skipEvent, weekLabel, sportInfo } from '@/lib/saas/sports';
import { backupUrlFor, normalizeEvent, scoreboardUrl } from '@/lib/saas/providers/espn';
import { rankRows } from '@/lib/saas/ranking';
import { shouldAlert, FAIL_THRESHOLD, ALERT_COOLDOWN_MS } from '@/lib/saas/health';

const pickem: CompetitionScoring = { ...DEFAULT_SAAS_RULES, pickType: 'WINNER', useConfidence: false };
const confidence: CompetitionScoring = { ...pickem, useConfidence: true };
const survivor: CompetitionScoring = { ...pickem, pickType: 'SURVIVOR' };
const score: CompetitionScoring = { ...DEFAULT_SAAS_RULES, pickType: 'SCORE', useConfidence: false };

const pick = (side: 'HOME' | 'AWAY' | 'DRAW', conf: number | null = null) => ({
  homeScore: null,
  awayScore: null,
  pick: side,
  confidence: conf,
});

describe('calcEntryPoints', () => {
  it("pick'em: acierto suma pointsWinner, fallo 0", () => {
    expect(calcEntryPoints(pick('HOME'), { homeScore: 24, awayScore: 17 }, pickem)).toBe(1);
    expect(calcEntryPoints(pick('AWAY'), { homeScore: 24, awayScore: 17 }, pickem)).toBe(0);
    expect(calcEntryPoints(pick('HOME'), { homeScore: 24, awayScore: 17 }, { ...pickem, pointsWinner: 3 })).toBe(3);
  });

  it('confianza: el acierto vale su número', () => {
    expect(calcEntryPoints(pick('AWAY', 7), { homeScore: 100, awayScore: 110 }, confidence)).toBe(7);
    expect(calcEntryPoints(pick('HOME', 7), { homeScore: 100, awayScore: 110 }, confidence)).toBe(0);
    expect(calcEntryPoints(pick('AWAY', null), { homeScore: 1, awayScore: 2 }, confidence)).toBe(0);
  });

  it('empate en NFL: nadie acierta salvo quien eligió empate', () => {
    expect(calcEntryPoints(pick('HOME'), { homeScore: 20, awayScore: 20 }, pickem)).toBe(0);
    expect(calcEntryPoints(pick('DRAW'), { homeScore: 1, awayScore: 1 }, pickem)).toBe(1);
  });

  it('survivor: 1 si gana, 0 si pierde o empata', () => {
    expect(calcEntryPoints(pick('HOME'), { homeScore: 3, awayScore: 1 }, survivor)).toBe(1);
    expect(calcEntryPoints(pick('HOME'), { homeScore: 1, awayScore: 3 }, survivor)).toBe(0);
    expect(calcEntryPoints(pick('HOME'), { homeScore: 2, awayScore: 2 }, survivor)).toBe(0);
  });

  it('marcador: igual que siempre, y un pick sin marcador no puntúa', () => {
    expect(
      calcEntryPoints({ homeScore: 2, awayScore: 1, pick: null, confidence: null }, { homeScore: 2, awayScore: 1 }, score),
    ).toBe(3);
    expect(calcEntryPoints(pick('HOME'), { homeScore: 2, awayScore: 1 }, score)).toBe(0);
  });
});

describe('survivorStatus', () => {
  const d = (s: string) => new Date(s);
  const fixtures = [
    { id: 'w1a', round: 'Semana 1', kickoff: d('2026-09-10T00:00Z') },
    { id: 'w1b', round: 'Semana 1', kickoff: d('2026-09-13T17:00Z') },
    { id: 'w2a', round: 'Semana 2', kickoff: d('2026-09-17T00:00Z') },
    { id: 'w2b', round: 'Semana 2', kickoff: d('2026-09-20T17:00Z') },
    { id: 'w3a', round: 'Semana 3', kickoff: d('2026-09-24T00:00Z') },
  ];
  const rounds = roundsOf(fixtures, 0);
  const since = d('2026-09-01T00:00Z');

  it('sigue vivo mientras gana', () => {
    const s = survivorStatus(rounds, [{ fixtureId: 'w1b', points: 1 }, { fixtureId: 'w2a', points: 1 }], since, d('2026-09-21T00:00Z'));
    expect(s).toEqual({ alive: true, survived: 2, eliminatedIn: null });
  });

  it('cae al perder', () => {
    const s = survivorStatus(rounds, [{ fixtureId: 'w1a', points: 1 }, { fixtureId: 'w2b', points: 0 }], since, d('2026-09-21T00:00Z'));
    expect(s).toEqual({ alive: false, survived: 1, eliminatedIn: 'Semana 2' });
  });

  it('cae si deja cerrar una jornada entera sin elegir', () => {
    const s = survivorStatus(rounds, [{ fixtureId: 'w1a', points: 1 }], since, d('2026-09-21T00:00Z'));
    expect(s.alive).toBe(false);
    expect(s.eliminatedIn).toBe('Semana 2');
  });

  it('no cae mientras queden partidos abiertos en la jornada', () => {
    const s = survivorStatus(rounds, [{ fixtureId: 'w1a', points: 1 }], since, d('2026-09-18T00:00Z'));
    expect(s.alive).toBe(true);
  });

  it('un pick sin puntuar no elimina', () => {
    const s = survivorStatus(rounds, [{ fixtureId: 'w1a', points: 1 }, { fixtureId: 'w2b', points: null }], since, d('2026-09-21T00:00Z'));
    expect(s.alive).toBe(true);
  });

  it('las jornadas anteriores al alta no cuentan', () => {
    const s = survivorStatus(rounds, [], d('2026-09-15T00:00Z'), d('2026-09-16T00:00Z'));
    expect(s.alive).toBe(true);
  });

  it('una jornada ya empezada al apuntarse cuenta si eligió en ella', () => {
    const since = d('2026-09-11T00:00Z'); // la semana 1 ya había empezado
    expect(survivorStatus(rounds, [{ fixtureId: 'w1b', points: 0 }], since, d('2026-09-14T00:00Z')).alive).toBe(false);
    expect(survivorStatus(rounds, [{ fixtureId: 'w1b', points: 1 }], since, d('2026-09-14T00:00Z')).survived).toBe(1);
  });
});

describe('textos y tendencia', () => {
  it('entryLabel', () => {
    expect(entryLabel(pick('HOME'), 'Bills', 'Bears')).toBe('Gana Bills');
    expect(entryLabel(pick('AWAY', 5), 'Bills', 'Bears')).toBe('Gana Bears · 5');
    expect(entryLabel({ homeScore: 2, awayScore: 0 }, 'A', 'B')).toBe('2–0');
  });

  it('trendOf mezcla marcadores y picks', () => {
    const t = trendOf([pick('HOME'), pick('HOME'), { homeScore: 0, awayScore: 1 }, { homeScore: 1, awayScore: 1 }]);
    expect(t).toEqual({ home: 50, draw: 25, away: 25, total: 4 });
  });

  it('describeScoring explica cada juego', () => {
    expect(describeScoring(survivor)[0]).toMatch(/UN equipo/);
    expect(describeScoring(pickem)[1]).toMatch(/1 pt por cada acierto/);
    expect(describeScoring(score)[0]).toMatch(/marcador exacto/);
  });
});

describe('jornadas por deporte', () => {
  it('NFL: semanas y playoffs', () => {
    const k = new Date('2026-12-21T18:00Z');
    expect(roundLabel('football', k, { week: 15, seasonType: 2 })).toBe('Semana 15');
    expect(roundLabel('football', k, { week: 1, seasonType: 3 })).toBe('Ronda de comodines');
    // Calendario 2026-27 de ESPN: la Super Bowl es la semana 4 de postemporada.
    expect(roundLabel('football', k, { week: 4, seasonType: 3 })).toBe('Super Bowl');
    expect(skipEvent('football', 'nfl', ['AFC', 'NFC'])).toBe(true);
    expect(skipEvent('football', 'nfl', ['Buffalo Bills', 'Chicago Bears'])).toBe(false);
  });

  it('NBA: semana natural, sin partir la noche del domingo', () => {
    // Domingo 20 dic a las 21:00 ET = lunes 21 a las 02:00 UTC.
    expect(weekLabel(new Date('2026-12-21T02:00Z'))).toBe('Semana del 14 dic');
    expect(weekLabel(new Date('2026-12-21T18:00Z'))).toBe('Semana del 21 dic');
    expect(roundLabel('basketball', new Date('2026-12-21T18:00Z'), {})).toBe('Semana del 21 dic');
  });

  it('fútbol: la nota de ESPN, como siempre', () => {
    expect(roundLabel('soccer', new Date(), { note: 'Round of 16' })).toBe('Round of 16');
    expect(sportInfo('raro').id).toBe('soccer');
  });
});

describe('ESPN multideporte y respaldo', () => {
  it('URL del scoreboard por deporte', () => {
    expect(scoreboardUrl('esp.1', '20261220')).toBe(
      'https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard?dates=20261220',
    );
    expect(scoreboardUrl('college-football', '20261220', 'football')).toBe(
      'https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?dates=20261220&limit=300&groups=80',
    );
  });

  it('host de respaldo', () => {
    expect(backupUrlFor('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard')).toBe(
      'https://site.web.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard',
    );
    expect(backupUrlFor('https://otra.cosa/x')).toBeNull();
  });
});

describe('ranking survivor y pick\'em', () => {
  const row = (id: string, points: number[], alive?: boolean) => ({
    membershipId: id,
    userId: id,
    displayName: id,
    joinedAt: new Date('2026-01-01'),
    entries: points.map((p) => ({ points: p })),
    bonus: 0,
    champion: null,
    survivor: alive === undefined ? undefined : { alive, eliminatedIn: alive ? null : 'Semana 2' },
  });

  it('los vivos van delante aunque tengan menos jornadas', () => {
    const r = rankRows([row('caido', [1, 1, 0], false), row('vivo', [1], true)], [], 'survivor');
    expect(r.map((x) => x.membershipId)).toEqual(['vivo', 'caido']);
    expect(r[1].alive).toBe(false);
  });

  it("pick'em cuenta aciertos en vez de exactos", () => {
    const r = rankRows([row('a', [1, 0, 1])], [3], 'hits');
    expect(r[0].exact).toBe(2);
    expect(r[0].alive).toBeNull();
  });
});

describe('alertas de ESPN', () => {
  const now = new Date('2026-12-20T12:00Z');
  it('avisa al pasar el umbral y respeta la espera', () => {
    expect(shouldAlert([{ consecutive: FAIL_THRESHOLD - 1 }], null, now)).toBe(false);
    expect(shouldAlert([{ consecutive: FAIL_THRESHOLD }], null, now)).toBe(true);
    expect(shouldAlert([{ consecutive: 9 }], new Date(now.getTime() - 60_000), now)).toBe(false);
    expect(shouldAlert([{ consecutive: 9 }], new Date(now.getTime() - ALERT_COOLDOWN_MS), now)).toBe(true);
  });
});

describe('payloads reales de ESPN (grabados el 2026-12-20)', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const nfl = require('./fixtures/espn-nfl-2026-week15.json');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const nba = require('./fixtures/espn-nba-2026-12-19.json');

  it('NFL: equipos, semana y estado', () => {
    const fixtures = nfl.events.map((e: never) => normalizeEvent(e, 'football', 'nfl'));
    expect(fixtures.every((f: unknown) => f !== null)).toBe(true);
    expect(fixtures[0].round).toBe('Semana 15');
    expect(fixtures[0].home.name).toBe('Buffalo Bills');
    expect(fixtures[0].away.name).toBe('Chicago Bears');
    expect(fixtures[0].status).toBe('LIVE');
  });

  it('NBA: resultado final y semana natural', () => {
    const f = normalizeEvent(nba.events[0], 'basketball', 'nba')!;
    expect(f.status).toBe('FINISHED');
    expect(f.homeScore).not.toBeNull();
    expect(f.round).toMatch(/^Semana del \d+ dic$/);
  });
});
