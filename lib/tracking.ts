/**
 * Medición de campañas (Meta Pixel + Google Ads). Fichero único para que los
 * IDs y los eventos vivan en un sitio.
 *
 * Todo es opcional: sin las variables de entorno no se carga ningún script y
 * `track()` no hace nada. Los IDs NO son secretos (van en el HTML público).
 *
 *  NEXT_PUBLIC_META_PIXEL_ID            p. ej. 123456789012345
 *  NEXT_PUBLIC_GOOGLE_ADS_ID            p. ej. AW-1234567890
 *  NEXT_PUBLIC_GOOGLE_ADS_LABEL_LEAD    etiqueta de la conversión "Crear quiniela"
 *  NEXT_PUBLIC_GOOGLE_ADS_LABEL_PURCHASE etiqueta de la conversión "Compra Pro"
 */

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '';
export const GOOGLE_ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? '';
const LABEL_LEAD = process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_LEAD ?? '';
const LABEL_PURCHASE = process.env.NEXT_PUBLIC_GOOGLE_ADS_LABEL_PURCHASE ?? '';

export type TrackEvent =
  /** El organizador ha creado su quiniela (alta gratis). */
  | { name: 'lead'; id: string }
  /** Ha pagado el Pro. value en USD. */
  | { name: 'purchase'; id: string; value: number };

type Fbq = (...args: unknown[]) => void;
type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    fbq?: Fbq;
    gtag?: Gtag;
  }
}

/**
 * Lanza el evento a Meta y Google. Idempotente por `id` en la sesión del
 * navegador: recargar la página de "¡Listo!" no cuenta otra compra.
 */
export function track(event: TrackEvent): void {
  if (typeof window === 'undefined') return;
  const key = `qb-track:${event.name}:${event.id}`;
  try {
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Safari privado sin storage: se envía igual.
  }

  if (event.name === 'lead') {
    window.fbq?.('track', 'Lead', {}, { eventID: key });
    if (GOOGLE_ADS_ID && LABEL_LEAD) {
      window.gtag?.('event', 'conversion', {
        send_to: `${GOOGLE_ADS_ID}/${LABEL_LEAD}`,
        transaction_id: event.id,
      });
    }
    return;
  }

  window.fbq?.(
    'track',
    'Purchase',
    { value: event.value, currency: 'USD', content_name: 'QuinielaBOX Pro' },
    { eventID: key },
  );
  if (GOOGLE_ADS_ID && LABEL_PURCHASE) {
    window.gtag?.('event', 'conversion', {
      send_to: `${GOOGLE_ADS_ID}/${LABEL_PURCHASE}`,
      value: event.value,
      currency: 'USD',
      transaction_id: event.id,
    });
  }
}
