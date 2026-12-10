'use client';

import { useRef, useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Formulario de contacto de la landing. Envía un lead real a POST /api/leads
 * (rate-limited, notifica a info@solint.cloud). No abre el cliente de correo:
 * el lead se guarda en la DB aunque el visitante no tenga email configurado.
 */
export function LeadForm() {
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Antispam: los bots rellenan el campo oculto o envían al instante.
  const renderedAt = useRef(Date.now());

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get('name') ?? '').trim();
    const email = String(fd.get('email') ?? '').trim().toLowerCase();
    if (!name) {
      setError('Escribe tu nombre.');
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setError('Revisa el email: no parece válido.');
      return;
    }
    setSending(true);
    setError(null);
    try {
      const payload = {
        email,
        name,
        clubName: String(fd.get('clubName') ?? '').trim() || undefined,
        phone: String(fd.get('phone') ?? '').trim() || undefined,
        notes: String(fd.get('notes') ?? '').trim() || undefined,
        source: 'landing',
        website: String(fd.get('website') ?? ''),
        elapsedMs: Date.now() - renderedAt.current,
      };
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'No se pudo enviar');
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="cform" style={{ textAlign: 'center', display: 'block' }}>
        <p style={{ fontSize: '2rem', margin: '0 0 .5rem' }} aria-hidden="true">✓</p>
        <h3>¡Recibido!</h3>
        <p className="small" style={{ marginTop: '.5rem' }}>
          Te escribimos en menos de 24 h al correo que nos diste.
        </p>
      </div>
    );
  }

  return (
    <form className="cform" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="f-nombre">Nombre</label>
        <input id="f-nombre" name="name" autoComplete="name" maxLength={60} required />
      </div>
      <div className="field">
        <label htmlFor="f-email">Email</label>
        <input id="f-email" name="email" type="email" autoComplete="email" maxLength={254} required />
      </div>
      <div className="field">
        <label htmlFor="f-club">Club o comunidad</label>
        <input id="f-club" name="clubName" maxLength={80} />
      </div>
      <div className="field">
        <label htmlFor="f-tel">Teléfono (opcional)</label>
        <input id="f-tel" name="phone" inputMode="tel" autoComplete="tel" maxLength={20} />
      </div>
      <div className="field full">
        <label htmlFor="f-msg">¿Qué quieres montar?</label>
        <textarea
          id="f-msg"
          name="notes"
          rows={4}
          maxLength={500}
          placeholder="Ej.: una quiniela de LaLiga para los socios del club, con premios de nuestros patrocinadores."
        />
      </div>
      {/* Trampa para bots: invisible para personas y lectores de pantalla. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="f-web">No rellenes este campo</label>
        <input id="f-web" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="cform__foot">
        <button className="btn btn--solid" type="submit" disabled={sending}>
          {sending ? 'Enviando…' : 'Enviar mensaje'}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
        {error && (
          <span className="small" role="alert" style={{ color: 'hsl(var(--danger))' }}>
            {error}
          </span>
        )}
      </div>
    </form>
  );
}
