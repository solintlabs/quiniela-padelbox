import type { RcSubscriber } from '@/lib/saas/iap';

/**
 * Cliente mínimo de la REST API v1 de RevenueCat. Solo se usa en el servidor
 * (la clave es secreta) y solo para UNA cosa: leer el subscriber y comprobar
 * que la compra que reclama la app existe. Nunca se confía en lo que manda
 * el cliente.
 *
 * Env:
 *  - REVENUECAT_SECRET_KEY      clave secreta v1 del proyecto (sk_...)
 *  - REVENUECAT_WEBHOOK_SECRET  valor del header Authorization que manda el webhook
 */
const RC_API = 'https://api.revenuecat.com/v1';

export function isIapConfigured(): boolean {
  return !!process.env.REVENUECAT_SECRET_KEY;
}

export async function fetchSubscriber(appUserId: string): Promise<RcSubscriber | null> {
  const key = process.env.REVENUECAT_SECRET_KEY;
  if (!key) throw new Error('REVENUECAT_SECRET_KEY no configurada');

  const res = await fetch(`${RC_API}/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
    cache: 'no-store',
  });
  // 404 = RevenueCat no conoce a ese usuario (nunca abrió la app con SDK).
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`RevenueCat ${res.status}`);
  const json = (await res.json()) as { subscriber?: RcSubscriber };
  return json.subscriber ?? null;
}

/** Comprueba el header Authorization del webhook en tiempo constante. */
export function webhookAuthorized(header: string | null): boolean {
  const secret = process.env.REVENUECAT_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  // RevenueCat manda el valor tal cual se configuró; toleramos "Bearer x".
  const value = header.startsWith('Bearer ') ? header.slice(7) : header;
  if (value.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < value.length; i++) diff |= value.charCodeAt(i) ^ secret.charCodeAt(i);
  return diff === 0;
}
