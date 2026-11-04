import { describe, it, expect } from 'vitest';
import {
  IAP_PRODUCTS,
  applyIapPurchase,
  applyIapWebhook,
  extendProUntil,
  mapRcEvent,
  verifyPurchase,
  type IapTenantState,
  type RcSubscriber,
} from '@/lib/saas/iap';
import { PLANS } from '@/lib/saas/plans';

const NOW = new Date('2026-11-03T12:00:00Z');
const USER = 'user_abc';

const FREE: IapTenantState = {
  status: 'ACTIVE',
  plan: 'FREE',
  proUntil: null,
  iapAppUserId: null,
  iapProductId: null,
};

const months = PLANS.PRO.season?.months ?? 6;

describe('extendProUntil', () => {
  it('sin Pro vigente, cuenta desde hoy', () => {
    const until = extendProUntil(null, NOW);
    const expected = new Date(NOW);
    expected.setMonth(expected.getMonth() + months);
    expect(until.toISOString()).toBe(expected.toISOString());
  });

  it('con Pro vigente, encadena (no regala ni quita días)', () => {
    const current = new Date('2027-01-01T00:00:00Z');
    const until = extendProUntil(current, NOW);
    const expected = new Date(current);
    expected.setMonth(expected.getMonth() + months);
    expect(until.toISOString()).toBe(expected.toISOString());
  });

  it('un Pro caducado no cuenta', () => {
    const until = extendProUntil(new Date('2026-01-01T00:00:00Z'), NOW);
    expect(until.getTime()).toBeGreaterThan(NOW.getTime());
  });
});

describe('applyIapPurchase', () => {
  it('temporada: Pro con fecha, sin enlazar a webhooks', () => {
    const next = applyIapPurchase(FREE, IAP_PRODUCTS.season, USER, NOW);
    expect(next.plan).toBe('PRO');
    expect(next.status).toBe('ACTIVE');
    expect(next.proUntil).not.toBeNull();
    expect(next.iapAppUserId).toBeNull();
    expect(next.iapProductId).toBeNull();
  });

  it('mensual: Pro sin fecha y enlazado al subscriber', () => {
    const next = applyIapPurchase(FREE, IAP_PRODUCTS.monthly, USER, NOW);
    expect(next.plan).toBe('PRO');
    expect(next.proUntil).toBeNull();
    expect(next.iapAppUserId).toBe(USER);
    expect(next.iapProductId).toBe(IAP_PRODUCTS.monthly);
  });

  it('mensual absorbe una temporada previa', () => {
    const withSeason = { ...FREE, plan: 'PRO' as const, proUntil: new Date('2027-03-01') };
    const next = applyIapPurchase(withSeason, IAP_PRODUCTS.monthly, USER, NOW);
    expect(next.proUntil).toBeNull();
  });
});

describe('verifyPurchase', () => {
  const subscriber: RcSubscriber = {
    non_subscriptions: {
      [IAP_PRODUCTS.season]: [
        {
          id: 'rc_1',
          store_transaction_id: '2000000123',
          purchase_date: '2026-11-03T11:59:00Z',
          store: 'app_store',
          is_sandbox: true,
        },
      ],
    },
    subscriptions: {
      [IAP_PRODUCTS.monthly]: {
        purchase_date: '2026-11-01T00:00:00Z',
        expires_date: '2026-12-01T00:00:00Z',
        store: 'app_store',
      },
    },
  };

  it('rechaza productos desconocidos', () => {
    expect(verifyPurchase(subscriber, USER, 'otra_cosa', 'x', NOW)).toBe('unknown_product');
  });

  it('temporada: encuentra la transacción por id de RevenueCat o de tienda', () => {
    const a = verifyPurchase(subscriber, USER, IAP_PRODUCTS.season, 'rc_1', NOW);
    const b = verifyPurchase(subscriber, USER, IAP_PRODUCTS.season, '2000000123', NOW);
    expect(a).toEqual(b);
    expect(a).toMatchObject({
      productId: IAP_PRODUCTS.season,
      transactionId: '2000000123',
      store: 'app_store',
      sandbox: true,
    });
  });

  it('temporada: sin transacción o con una inventada, no hay compra', () => {
    expect(verifyPurchase(subscriber, USER, IAP_PRODUCTS.season, undefined, NOW)).toBe('not_found');
    expect(verifyPurchase(subscriber, USER, IAP_PRODUCTS.season, 'nope', NOW)).toBe('not_found');
  });

  it('mensual: la clave es usuario:producto (una suscripción = una quiniela)', () => {
    const v = verifyPurchase(subscriber, USER, IAP_PRODUCTS.monthly, undefined, NOW);
    expect(v).toMatchObject({
      productId: IAP_PRODUCTS.monthly,
      transactionId: `${USER}:${IAP_PRODUCTS.monthly}`,
      sandbox: false,
    });
  });

  it('mensual caducada no vale', () => {
    const later = new Date('2027-01-01T00:00:00Z');
    expect(verifyPurchase(subscriber, USER, IAP_PRODUCTS.monthly, undefined, later)).toBe('expired');
  });

  it('subscriber vacío: nada que reclamar', () => {
    expect(verifyPurchase({}, USER, IAP_PRODUCTS.monthly, undefined, NOW)).toBe('not_found');
    expect(verifyPurchase({}, USER, IAP_PRODUCTS.season, 'rc_1', NOW)).toBe('not_found');
  });
});

describe('mapRcEvent', () => {
  const base = { app_user_id: USER, product_id: IAP_PRODUCTS.monthly };

  it('la temporada se ignora (la aplica la app al reclamar)', () => {
    const r = mapRcEvent({ ...base, type: 'NON_RENEWING_PURCHASE', product_id: IAP_PRODUCTS.season });
    expect(r.kind).toBe('ignore');
  });

  it('compra, renovación y des-cancelación activan', () => {
    for (const type of ['INITIAL_PURCHASE', 'RENEWAL', 'UNCANCELLATION', 'PRODUCT_CHANGE']) {
      expect(mapRcEvent({ ...base, type }).kind).toBe('activate');
    }
  });

  it('impago no corta; caducidad sí', () => {
    expect(mapRcEvent({ ...base, type: 'BILLING_ISSUE' }).kind).toBe('billing_issue');
    expect(mapRcEvent({ ...base, type: 'EXPIRATION' }).kind).toBe('deactivate');
  });

  it('cancelar mantiene el acceso hasta caducar; el reembolso corta ya', () => {
    expect(mapRcEvent({ ...base, type: 'CANCELLATION' }).kind).toBe('ignore');
    expect(
      mapRcEvent({ ...base, type: 'CANCELLATION', cancel_reason: 'CUSTOMER_SUPPORT' }).kind,
    ).toBe('deactivate');
  });

  it('eventos desconocidos se ignoran sin romper', () => {
    expect(mapRcEvent({ ...base, type: 'TEST' }).kind).toBe('ignore');
    expect(mapRcEvent({ ...base, type: 'ALGO_NUEVO' }).kind).toBe('ignore');
  });
});

describe('applyIapWebhook', () => {
  const pro: IapTenantState = {
    status: 'ACTIVE',
    plan: 'PRO',
    proUntil: null,
    iapAppUserId: USER,
    iapProductId: IAP_PRODUCTS.monthly,
  };

  it('billing_issue: PAYMENT_FAILED pero sigue en PRO', () => {
    const next = applyIapWebhook(pro, { kind: 'billing_issue' });
    expect(next.status).toBe('PAYMENT_FAILED');
    expect(next.plan).toBe('PRO');
  });

  it('activate tras un impago vuelve a la normalidad', () => {
    const failed = { ...pro, status: 'PAYMENT_FAILED' as const };
    expect(applyIapWebhook(failed, { kind: 'activate' }).status).toBe('ACTIVE');
  });

  it('deactivate: a FREE, quiniela abierta, enlace roto', () => {
    const next = applyIapWebhook(pro, { kind: 'deactivate' });
    expect(next).toMatchObject({ status: 'ACTIVE', plan: 'FREE', proUntil: null, iapProductId: null });
  });

  it('ignore no toca nada', () => {
    expect(applyIapWebhook(pro, { kind: 'ignore', why: 'x' })).toEqual(pro);
  });
});
