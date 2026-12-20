'use client';

import { useState } from 'react';
import {
  CompetitionPicker,
  INITIAL_CHOICE,
  choiceIsReady,
  choiceToBody,
  type CompetitionChoice,
} from '../../CompetitionPicker';

/**
 * Crear una competición dentro de una quiniela existente. Recupera tenants que
 * se quedaron sin competición y permite añadir varias (según el plan). Mismo
 * selector que el alta: deporte, liga y cómo se juega.
 * POST /api/saas/[slug]/competitions.
 */
export function AddCompetition({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<CompetitionChoice>(INITIAL_CHOICE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/saas/${slug}/competitions`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(choiceToBody(choice)),
      });
      const d = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(d.error ?? 'No se pudo crear');
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 h-10 px-4 rounded-lg bg-accent text-accent-fg font-display tracking-tight text-sm"
      >
        + Crear competición
      </button>
    );
  }

  return (
    <div className="mt-3 rounded-xl border border-line bg-bg-elev p-4 space-y-4">
      <CompetitionPicker value={choice} onChange={setChoice} />

      {choice.provider === 'ESPN' && (
        <input
          placeholder="Nombre de la competición"
          value={choice.name}
          onChange={(e) => setChoice({ ...choice, name: e.target.value })}
          className="w-full h-10 rounded-lg border border-line bg-bg px-3 text-sm"
        />
      )}

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={create}
          disabled={busy || !choiceIsReady(choice)}
          className="h-10 px-5 rounded-lg bg-accent text-accent-fg font-semibold text-sm disabled:opacity-50"
        >
          {busy ? 'Creando…' : 'Crear'}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="h-10 px-4 rounded-lg border border-line text-sm">
          Cancelar
        </button>
      </div>
      <p className="text-[11px] text-muted">
        Los puntos se pueden ajustar luego en «Editar puntos». Los partidos se cargan al crearla.
      </p>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
