'use client';

import { useEffect } from 'react';
import { track, type TrackEvent } from '@/lib/tracking';

/** Lanza una conversión al montar (páginas de "quiniela creada" / "Pro activo"). */
export function TrackConversion({ event }: { event: TrackEvent }) {
  useEffect(() => {
    // Los scripts de los píxeles cargan "afterInteractive": se espera un poco
    // para que fbq/gtag existan. fbq encola aunque aún no haya cargado.
    const t = window.setTimeout(() => track(event), 1500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
