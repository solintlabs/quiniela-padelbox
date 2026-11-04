import { prisma } from '@/lib/db';
import { applyIapWebhook, mapRcEvent, type RcWebhookEvent } from '@/lib/saas/iap';
import { webhookAuthorized } from '@/lib/saas/revenuecat';

/**
 * POST /api/saas/billing/revenuecat
 *
 * Webhook de RevenueCat: renovaciones, impagos, caducidades y reembolsos de la
 * suscripción mensual. La compra inicial la aplica la app vía /iap/claim (es
 * la única que sabe a qué quiniela va); aquí solo se mantiene viva o se apaga.
 *
 * Como el de Stripe: NO se gatea con SAAS_ENABLED (lo llama RevenueCat, no un
 * usuario) y responde 200 siempre que pueda para que no reintenten en bucle.
 */
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: Request): Promise<Response> {
  if (!process.env.REVENUECAT_WEBHOOK_SECRET) {
    return new Response('Webhook no configurado', { status: 503 });
  }
  if (!webhookAuthorized(req.headers.get('authorization'))) {
    return new Response('No autorizado', { status: 401 });
  }

  let event: RcWebhookEvent | undefined;
  try {
    const body = (await req.json()) as { event?: RcWebhookEvent };
    event = body.event;
  } catch {
    return new Response('JSON inválido', { status: 400 });
  }
  if (!event?.type || !event.app_user_id) return Response.json({ received: true });

  const action = mapRcEvent(event);
  if (action.kind === 'ignore') return Response.json({ received: true, ignored: action.why });

  // El tenant que sostiene esta suscripción. Se prueba también con el id
  // original por si RevenueCat fusionó identidades (alias).
  const ids = [event.app_user_id, event.original_app_user_id].filter(
    (v): v is string => typeof v === 'string' && v.length > 0,
  );
  const tenant = await prisma.tenant.findFirst({
    where: { iapAppUserId: { in: ids }, iapProductId: event.product_id },
  });
  if (!tenant) return Response.json({ received: true, ignored: 'no tenant linked' });

  const next = applyIapWebhook(
    {
      status: tenant.status,
      plan: tenant.plan,
      proUntil: tenant.proUntil,
      iapAppUserId: tenant.iapAppUserId,
      iapProductId: tenant.iapProductId,
    },
    action,
  );

  await prisma.tenant.update({
    where: { id: tenant.id },
    data: {
      status: next.status,
      plan: next.plan,
      proUntil: next.proUntil,
      iapProductId: next.iapProductId,
    },
  });

  return Response.json({ received: true, action: action.kind });
}
