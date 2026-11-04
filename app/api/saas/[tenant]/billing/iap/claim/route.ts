import { z } from 'zod';
import { prisma } from '@/lib/db';
import { requireTenantRoleApi } from '@/lib/saas/permissions';
import { applyIapPurchase, verifyPurchase } from '@/lib/saas/iap';
import { fetchSubscriber, isIapConfigured } from '@/lib/saas/revenuecat';

/**
 * POST /api/saas/[tenant]/billing/iap/claim
 *
 * La app acaba de comprar un producto en App Store / Google Play (vía
 * RevenueCat) y pide aplicarlo a ESTA quiniela. El cliente solo dice qué
 * producto y qué transacción; la verdad se lee de RevenueCat con la clave
 * secreta. Idempotente: la misma transacción reclamada dos veces devuelve el
 * mismo resultado, y reclamada para OTRA quiniela se rechaza.
 *
 * Solo el OWNER paga — igual que el checkout de Stripe.
 */
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const bodySchema = z.object({
  productId: z.string().min(1).max(80),
  /** Obligatorio para la temporada (consumible); la mensual no lo necesita. */
  transactionId: z.string().min(1).max(200).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: { tenant: string } },
): Promise<Response> {
  const ctx = await requireTenantRoleApi(params.tenant, 'OWNER', req);
  if (ctx instanceof Response) return ctx;

  if (!isIapConfigured()) {
    return Response.json({ error: 'Los pagos no están disponibles ahora mismo.' }, { status: 503 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return Response.json({ error: 'Cuerpo de la petición inválido.' }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: 'Datos inválidos.' }, { status: 400 });
  }
  const { productId, transactionId } = parsed.data;
  const { tenant, userId } = ctx;

  let subscriber;
  try {
    subscriber = await fetchSubscriber(userId);
  } catch (e) {
    console.error('[iap/claim] revenuecat:', e instanceof Error ? e.message : e);
    return Response.json({ error: 'No se pudo verificar la compra. Inténtalo en un momento.' }, { status: 502 });
  }
  if (!subscriber) {
    return Response.json({ error: 'No encontramos ninguna compra en tu cuenta.' }, { status: 404 });
  }

  const verified = verifyPurchase(subscriber, userId, productId, transactionId);
  if (typeof verified === 'string') {
    const msg =
      verified === 'unknown_product'
        ? 'Producto desconocido.'
        : verified === 'expired'
          ? 'La suscripción ya no está activa.'
          : 'No encontramos esa compra. Si acabas de pagar, espera unos segundos y pulsa "Restaurar compras".';
    return Response.json({ error: msg }, { status: verified === 'unknown_product' ? 400 : 404 });
  }

  // Idempotencia: ¿ya se aplicó esta transacción?
  const existing = await prisma.saasIapPurchase.findUnique({
    where: { transactionId: verified.transactionId },
    select: { tenantId: true },
  });
  if (existing) {
    if (existing.tenantId !== tenant.id) {
      return Response.json(
        { error: 'Esa compra ya se usó en otra quiniela.' },
        { status: 409 },
      );
    }
    const fresh = await prisma.tenant.findUnique({
      where: { id: tenant.id },
      select: { plan: true, proUntil: true },
    });
    return Response.json({ ok: true, alreadyApplied: true, plan: fresh?.plan, proUntil: fresh?.proUntil });
  }

  const next = applyIapPurchase(
    {
      status: tenant.status,
      plan: tenant.plan,
      proUntil: tenant.proUntil,
      iapAppUserId: tenant.iapAppUserId,
      iapProductId: tenant.iapProductId,
    },
    verified.productId,
    userId,
  );

  try {
    await prisma.$transaction([
      prisma.saasIapPurchase.create({
        data: {
          tenantId: tenant.id,
          userId,
          store: verified.store,
          productId: verified.productId,
          transactionId: verified.transactionId,
          sandbox: verified.sandbox,
          purchasedAt: verified.purchasedAt,
        },
      }),
      prisma.tenant.update({
        where: { id: tenant.id },
        data: {
          status: next.status,
          plan: next.plan,
          proUntil: next.proUntil,
          iapAppUserId: next.iapAppUserId,
          iapProductId: next.iapProductId,
        },
      }),
    ]);
  } catch (e) {
    // Carrera: dos reclamaciones simultáneas de la misma transacción. La
    // segunda choca con el unique; para el usuario es lo mismo que "ya aplicada".
    if ((e as { code?: string }).code === 'P2002') {
      return Response.json({ ok: true, alreadyApplied: true, plan: 'PRO' });
    }
    throw e;
  }

  return Response.json({ ok: true, plan: next.plan, proUntil: next.proUntil });
}
