import type { TenantPlan, TenantStatus } from '@prisma/client';
import { PLANS } from '@/lib/saas/plans';

/**
 * Compra integrada (IAP) del plan Pro desde la app: App Store y Google Play a
 * través de RevenueCat. Apple obliga a vender bienes digitales con IAP (guía
 * 3.1.1), así que el checkout de Stripe queda solo para la web.
 *
 * Todo lo de aquí es PURO (sin DB ni red) para poder testearlo. Las rutas
 * `/api/saas/[tenant]/billing/iap/claim` y `/api/saas/billing/revenuecat`
 * hacen la E/S y delegan aquí las decisiones.
 *
 * Dos productos, los mismos de la web:
 *  - `qb_pro_season`  consumible, pago único: Pro N meses para UNA quiniela.
 *    Se puede comprar varias veces (otra quiniela, otra temporada).
 *  - `qb_pro_monthly` suscripción auto-renovable: Pro mientras dure, para UNA
 *    quiniela. Un Apple ID solo tiene una suscripción activa por producto, así
 *    que una suscripción sostiene exactamente un tenant.
 */
export const IAP_PRODUCTS = {
  season: 'qb_pro_season',
  monthly: 'qb_pro_monthly',
} as const;

export type IapProductId = (typeof IAP_PRODUCTS)[keyof typeof IAP_PRODUCTS];

export function isIapProduct(id: string): id is IapProductId {
  return id === IAP_PRODUCTS.season || id === IAP_PRODUCTS.monthly;
}

export interface IapTenantState {
  status: TenantStatus;
  plan: TenantPlan;
  proUntil: Date | null;
  iapAppUserId: string | null;
  iapProductId: string | null;
}

/**
 * Hasta cuándo dura el Pro de temporada: si ya había uno vigente, se encadena
 * (comprar dos temporadas seguidas no regala ni quita días). Misma regla que
 * el webhook de Stripe.
 */
export function extendProUntil(current: Date | null, now: Date, months?: number): Date {
  const m = months ?? PLANS.PRO.season?.months ?? 6;
  const from = current && current.getTime() > now.getTime() ? current : now;
  const next = new Date(from);
  next.setMonth(next.getMonth() + m);
  return next;
}

/**
 * Estado del tenant tras aplicar una compra verificada.
 *  - Temporada: Pro hasta proUntil; el cron lo baja a FREE al vencer.
 *  - Mensual: Pro sin fecha; vive de los webhooks (renovación/caducidad).
 */
export function applyIapPurchase(
  current: IapTenantState,
  productId: IapProductId,
  appUserId: string,
  now = new Date(),
): IapTenantState {
  if (productId === IAP_PRODUCTS.season) {
    return {
      status: 'ACTIVE',
      plan: 'PRO',
      proUntil: extendProUntil(current.proUntil, now),
      // Una temporada no es suscripción: no se enlaza a webhooks.
      iapAppUserId: current.iapAppUserId,
      iapProductId: current.iapProductId,
    };
  }
  return {
    status: 'ACTIVE',
    plan: 'PRO',
    // La suscripción manda; una temporada previa queda absorbida.
    proUntil: null,
    iapAppUserId: appUserId,
    iapProductId: productId,
  };
}

// ---- Verificación contra el subscriber de RevenueCat (GET /v1/subscribers) ----

/** Subconjunto del payload de RevenueCat que necesitamos. */
export interface RcSubscriber {
  subscriptions?: Record<
    string,
    {
      expires_date: string | null;
      purchase_date: string;
      store: string;
      is_sandbox?: boolean;
      unsubscribe_detected_at?: string | null;
      billing_issues_detected_at?: string | null;
    }
  >;
  non_subscriptions?: Record<
    string,
    Array<{
      id: string;
      store_transaction_id?: string;
      purchase_date: string;
      store: string;
      is_sandbox?: boolean;
    }>
  >;
}

export interface VerifiedPurchase {
  productId: IapProductId;
  /** Clave única de la compra: transacción de tienda (temporada) o
   *  `<appUserId>:<productId>` (mensual, una suscripción = un tenant). */
  transactionId: string;
  store: string;
  sandbox: boolean;
  purchasedAt: Date;
}

export type VerifyFailure =
  | 'unknown_product'
  | 'not_found'
  | 'expired';

/**
 * Comprueba en el subscriber (que viene de RevenueCat, no del cliente) que la
 * compra que reclama la app existe de verdad.
 *
 * Se aceptan compras SANDBOX a propósito: el revisor de Apple compra en
 * sandbox y, si no se le activara el Pro, rechazaría la app.
 */
export function verifyPurchase(
  subscriber: RcSubscriber,
  appUserId: string,
  productId: string,
  transactionId: string | undefined,
  now = new Date(),
): VerifiedPurchase | VerifyFailure {
  if (!isIapProduct(productId)) return 'unknown_product';

  if (productId === IAP_PRODUCTS.season) {
    const list = subscriber.non_subscriptions?.[productId] ?? [];
    const hit = transactionId
      ? list.find((t) => t.id === transactionId || t.store_transaction_id === transactionId)
      : undefined;
    if (!hit) return 'not_found';
    return {
      productId,
      // Preferimos el id de tienda (estable entre dispositivos y restauraciones).
      transactionId: hit.store_transaction_id ?? hit.id,
      store: hit.store,
      sandbox: hit.is_sandbox ?? false,
      purchasedAt: new Date(hit.purchase_date),
    };
  }

  const sub = subscriber.subscriptions?.[productId];
  if (!sub) return 'not_found';
  if (sub.expires_date && new Date(sub.expires_date).getTime() <= now.getTime()) return 'expired';
  return {
    productId,
    transactionId: `${appUserId}:${productId}`,
    store: sub.store,
    sandbox: sub.is_sandbox ?? false,
    purchasedAt: new Date(sub.purchase_date),
  };
}

// ---- Webhooks de RevenueCat ----

/** Tipos de evento de RevenueCat que nos importan. */
export type RcEventType =
  | 'INITIAL_PURCHASE'
  | 'RENEWAL'
  | 'UNCANCELLATION'
  | 'PRODUCT_CHANGE'
  | 'CANCELLATION'
  | 'BILLING_ISSUE'
  | 'EXPIRATION'
  | 'NON_RENEWING_PURCHASE'
  | 'TRANSFER'
  | 'TEST';

export interface RcWebhookEvent {
  type: RcEventType | string;
  app_user_id: string;
  original_app_user_id?: string;
  product_id?: string;
  store?: string;
  environment?: 'SANDBOX' | 'PRODUCTION';
  cancel_reason?: string;
  expiration_at_ms?: number | null;
}

export type IapWebhookAction =
  | { kind: 'activate' }
  | { kind: 'billing_issue' }
  | { kind: 'deactivate' }
  | { kind: 'ignore'; why: string };

/**
 * Qué hacer con un evento de suscripción. Misma filosofía que Stripe: un
 * impago NO suspende (PAYMENT_FAILED sigue sirviendo la quiniela); se baja a
 * FREE solo cuando la suscripción caduca de verdad o hay reembolso.
 */
export function mapRcEvent(event: RcWebhookEvent): IapWebhookAction {
  if (event.product_id !== IAP_PRODUCTS.monthly) {
    // La temporada se aplica en la reclamación desde la app, no aquí: el
    // evento no dice a qué quiniela va.
    return { kind: 'ignore', why: 'not a subscription product' };
  }
  switch (event.type) {
    case 'INITIAL_PURCHASE':
    case 'RENEWAL':
    case 'UNCANCELLATION':
    case 'PRODUCT_CHANGE':
      return { kind: 'activate' };
    case 'BILLING_ISSUE':
      return { kind: 'billing_issue' };
    case 'EXPIRATION':
      return { kind: 'deactivate' };
    case 'CANCELLATION':
      // Cancelar = apagar la renovación; sigue activo hasta expiration. El
      // reembolso (CUSTOMER_SUPPORT) sí corta en el acto.
      return event.cancel_reason === 'CUSTOMER_SUPPORT'
        ? { kind: 'deactivate' }
        : { kind: 'ignore', why: 'cancellation keeps access until expiration' };
    default:
      return { kind: 'ignore', why: `unhandled ${event.type}` };
  }
}

/** Estado del tenant tras un evento de suscripción. */
export function applyIapWebhook(current: IapTenantState, action: IapWebhookAction): IapTenantState {
  switch (action.kind) {
    case 'activate':
      return { ...current, status: 'ACTIVE', plan: 'PRO', proUntil: null };
    case 'billing_issue':
      return { ...current, status: 'PAYMENT_FAILED' };
    case 'deactivate':
      // La quiniela sigue abierta (ACTIVE); solo pierde las ventajas.
      return { ...current, status: 'ACTIVE', plan: 'FREE', proUntil: null, iapProductId: null };
    case 'ignore':
      return current;
  }
}
