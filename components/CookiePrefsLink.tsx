'use client';

/**
 * Reabre el aviso de cookies de Google (AdSense → Privacidad y mensajes, un
 * CMP certificado por Google). Si el aviso no está activo o aún no cargó,
 * lleva a la sección de cookies de la política de privacidad.
 */

interface GoogleFc {
  callbackQueue: Array<() => void>;
  showRevocationMessage: () => void;
}

export function CookiePrefsLink({ className }: { className?: string }) {
  return (
    <a
      href="/privacy#cookies"
      className={className}
      onClick={(e) => {
        const fc = (window as unknown as { googlefc?: GoogleFc }).googlefc;
        if (fc?.callbackQueue) {
          e.preventDefault();
          fc.callbackQueue.push(() => fc.showRevocationMessage());
        }
      }}
    >
      Cookies
    </a>
  );
}
