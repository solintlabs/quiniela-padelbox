'use client';

import { useEffect, useRef } from 'react';

/**
 * Bloque de anuncio de AdSense ya cargado por el script del layout raíz.
 *
 * Un `<ins class="adsbygoogle">` por sí solo NO pide anuncio: hace falta
 * `adsbygoogle.push({})` una vez por bloque. Sin ese push el hueco se quedaba
 * sin procesar (sin `data-adsbygoogle-status`) y nunca se servía nada.
 */
export function AdsenseUnit({
  client,
  slot,
  className,
}: {
  client: string;
  slot: string;
  className?: string;
}) {
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    const el = ref.current;
    // Evita el error "All ins elements already have ads" en re-montajes.
    if (!el || el.getAttribute('data-adsbygoogle-status')) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      /* script de AdSense bloqueado o aún no cargado: se queda vacío */
    }
  }, []);

  return (
    <ins
      ref={ref}
      className={`adsbygoogle${className ? ` ${className}` : ''}`}
      style={{ display: 'block' }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
