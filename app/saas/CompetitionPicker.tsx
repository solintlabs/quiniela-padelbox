'use client';

import { useEffect, useState } from 'react';
import { SPORTS, SPORT_IDS, type PickType, type SportId } from '@/lib/saas/sports';

export interface League {
  slug: string;
  name: string;
}

export interface CompetitionChoice {
  sport: SportId;
  provider: 'ESPN' | 'MANUAL';
  league: League | null;
  name: string;
  pickType: PickType;
  useConfidence: boolean;
}

export const INITIAL_CHOICE: CompetitionChoice = {
  sport: 'soccer',
  provider: 'ESPN',
  league: null,
  name: '',
  pickType: 'SCORE',
  useConfidence: false,
};

/** ¿Está la elección lista para crear? */
export function choiceIsReady(c: CompetitionChoice): boolean {
  return c.provider === 'MANUAL' ? c.name.trim().length >= 2 : c.league !== null;
}

/** Cuerpo para POST /api/saas/[slug]/competitions (sin los puntos). */
export function choiceToBody(c: CompetitionChoice) {
  return {
    name: c.name.trim() || c.league?.name || 'Mi competición',
    provider: c.provider,
    sport: c.sport,
    espnSlug: c.provider === 'ESPN' ? c.league?.slug : undefined,
    pickType: c.pickType,
    useConfidence: c.pickType === 'WINNER' && c.useConfidence,
  };
}

interface GameOption {
  id: string;
  pickType: PickType;
  useConfidence: boolean;
  title: string;
  detail: string;
}

/** Formas de jugar que tienen sentido para cada caso. */
function gameOptions(sport: SportId, provider: 'ESPN' | 'MANUAL'): GameOption[] {
  const winner: GameOption = {
    id: 'winner',
    pickType: 'WINNER',
    useConfidence: false,
    title: sport === 'soccer' ? 'Quiniela 1X2' : "Pick'em",
    detail:
      sport === 'soccer'
        ? 'Solo se elige local, empate o visitante. Rápido de jugar.'
        : 'Eliges quién gana cada partido. Un punto por acierto.',
  };
  const confidence: GameOption = {
    id: 'confidence',
    pickType: 'WINNER',
    useConfidence: true,
    title: "Pick'em con confianza",
    detail: 'Además repartes puntos: el pick que más te fías vale más.',
  };
  const survivor: GameOption = {
    id: 'survivor',
    pickType: 'SURVIVOR',
    useConfidence: false,
    title: 'Survivor',
    detail: 'Un equipo por jornada, sin repetir. Si pierde, fuera. Gana el último en pie.',
  };
  const score: GameOption = {
    id: 'score',
    pickType: 'SCORE',
    useConfidence: false,
    title: 'Marcador exacto',
    detail: 'La porra de siempre: se pronostica el resultado. Más puntos por clavarlo.',
  };

  if (provider === 'MANUAL') return [score, winner];
  if (sport === 'soccer') return [score, winner, survivor];
  return [winner, confidence, survivor];
}

function optionId(c: CompetitionChoice): string {
  if (c.pickType === 'SCORE') return 'score';
  if (c.pickType === 'SURVIVOR') return 'survivor';
  return c.useConfidence ? 'confidence' : 'winner';
}

/**
 * Paso "Competición" del alta (y del panel): deporte → liga → cómo se juega.
 *
 * Es donde se perdieron los tres organizadores reales de 2026: un buscador
 * vacío, solo fútbol, y si la liga no salía tocaba cargar los partidos a mano.
 * Ahora las ligas principales se ven sin escribir nada, hay NFL/NBA/NHL/MLB y
 * si el catálogo falla se enseña una lista de reserva y se dice por qué.
 */
export function CompetitionPicker({
  value,
  onChange,
}: {
  value: CompetitionChoice;
  onChange: (next: CompetitionChoice) => void;
}) {
  const [query, setQuery] = useState('');
  const [leagues, setLeagues] = useState<League[]>([]);
  const [warning, setWarning] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (patch: Partial<CompetitionChoice>) => onChange({ ...value, ...patch });

  // Ligas del deporte elegido (y de la búsqueda, en fútbol).
  useEffect(() => {
    if (value.provider !== 'ESPN') return;
    let cancelled = false;
    const q = value.sport === 'soccer' ? query.trim() : '';
    if (q.length === 1) return; // una letra no filtra nada útil
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const r = await fetch(
          `/api/saas/leagues?sport=${value.sport}&q=${encodeURIComponent(q)}`,
        );
        const b = (await r.json()) as { leagues?: League[]; warning?: string };
        if (cancelled) return;
        setLeagues(b.leagues ?? []);
        setWarning(b.warning ?? null);
      } catch {
        if (cancelled) return;
        setLeagues([]);
        setWarning('No se pudo cargar el catálogo. Prueba otra vez o crea la competición a mano.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, q ? 250 : 0);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [value.sport, value.provider, query]);

  function chooseSport(sport: SportId | 'MANUAL') {
    setQuery('');
    if (sport === 'MANUAL') {
      onChange({
        ...value,
        provider: 'MANUAL',
        league: null,
        pickType: value.pickType === 'SURVIVOR' ? 'SCORE' : value.pickType,
        useConfidence: false,
      });
      return;
    }
    onChange({
      ...value,
      sport,
      provider: 'ESPN',
      league: null,
      name: '',
      pickType: SPORTS[sport].defaultPickType,
      useConfidence: false,
    });
  }

  const options = gameOptions(value.sport, value.provider);
  const current = optionId(value);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.18em] text-muted">¿Qué deporte?</p>
        <div className="flex flex-wrap gap-2">
          {SPORT_IDS.map((id) => {
            const active = value.provider === 'ESPN' && value.sport === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => chooseSport(id)}
                className={
                  'h-10 px-3 rounded-lg border text-sm transition-colors ' +
                  (active ? 'border-accent bg-accent/10 text-accent font-semibold' : 'border-line hover:bg-bg-elev')
                }
              >
                {SPORTS[id].emoji} {SPORTS[id].label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => chooseSport('MANUAL')}
            className={
              'h-10 px-3 rounded-lg border text-sm transition-colors ' +
              (value.provider === 'MANUAL'
                ? 'border-accent bg-accent/10 text-accent font-semibold'
                : 'border-line hover:bg-bg-elev')
            }
          >
            ✍️ Otra (a mano)
          </button>
        </div>
      </div>

      {value.provider === 'ESPN' ? (
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Liga</p>
          {value.sport === 'soccer' && (
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca otra liga: Liga MX, Libertadores, Eredivisie…"
              className="w-full h-11 rounded-lg border border-line bg-bg px-3 text-sm"
            />
          )}
          {loading && leagues.length === 0 ? (
            <p className="text-sm text-muted">Cargando ligas…</p>
          ) : leagues.length === 0 ? (
            <p className="text-sm text-muted">
              No encontramos esa liga. Prueba con otro nombre o créala a mano.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto">
              {leagues.map((l) => {
                const active = value.league?.slug === l.slug;
                return (
                  <button
                    key={l.slug}
                    type="button"
                    onClick={() => set({ league: l, name: l.name })}
                    className={
                      'text-left rounded-lg border px-3 py-2.5 text-sm transition-colors ' +
                      (active ? 'border-accent bg-accent/10 text-accent font-semibold' : 'border-line hover:bg-bg-elev')
                    }
                  >
                    {active ? '✓ ' : ''}
                    {l.name}
                  </button>
                );
              })}
            </div>
          )}
          {warning && <p className="text-xs text-warning">{warning}</p>}
          <p className="text-[11px] text-muted">
            Los partidos y resultados se cargan y se actualizan solos.
          </p>
        </div>
      ) : (
        <label className="block space-y-1.5">
          <span className="text-xs uppercase tracking-[0.18em] text-muted">
            ¿Cómo se llama tu competición?
          </span>
          <input
            value={value.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="Liga del barrio 2026"
            maxLength={80}
            className="w-full h-11 rounded-lg border border-line bg-bg px-3 text-sm"
          />
          <span className="text-[11px] text-muted block">
            Tú pones los partidos y los resultados desde el panel.
          </span>
        </label>
      )}

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.18em] text-muted">¿Cómo se juega?</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => set({ pickType: o.pickType, useConfidence: o.useConfidence })}
              className={
                'text-left rounded-xl border p-3 transition-colors ' +
                (current === o.id ? 'border-accent bg-accent/5' : 'border-line hover:bg-bg-elev')
              }
            >
              <p className="font-semibold text-sm">{o.title}</p>
              <p className="text-xs text-muted mt-1">{o.detail}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
