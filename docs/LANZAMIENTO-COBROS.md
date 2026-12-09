# Lanzamiento de cobros — checklist (2026-12-09)

Estado del código: **todo construido**. Lo que falta es configuración en
tiendas/RevenueCat/Vercel y desplegar. Tests: 208/208 en verde.

## Dónde se cobra

| Canal | Cómo | Estado |
|---|---|---|
| Web (quinielabox.com) | Stripe Checkout: `PRO_MONTHLY` $9/mes y `PRO_SEASON` $29 pago único | ✅ claves, precios y webhook en Vercel (Production) |
| App iOS / Android | RevenueCat → `qb_pro_season` (consumible) y `qb_pro_monthly` (suscripción) | ⏳ código listo (web `f60e197`, app `066d205` v1.4.0), sin configurar ni desplegar |
| Bote / inscripción de jugadores | Fuera de la app, página pública `/saas/[slug]/inscripcion` | ✅ (no es ingreso de QuinielaBOX) |

## 1. Web: desplegar la compra integrada (servidor)

Producción va en `8c55a1f`; `f60e197` (RevenueCat) solo existe como preview.

- **No promover la preview**: se construyó con `VERCEL_ENV=preview`, que se
  salta `prisma migrate deploy`; el código nuevo leería `Tenant.iapAppUserId`
  sin la columna y rompería. Hay que hacer un **deploy de producción nuevo**
  (`vercel deploy --prod` desde `feat/saas`), que aplica la migración additiva
  `20261103_saas_iap`.
- Es seguro desplegarlo antes de tener RevenueCat: sin `REVENUECAT_SECRET_KEY`
  la config devuelve `iap.enabled=false` y el webhook responde 503.

## 2. App Store Connect (iOS)

1. Acuerdo **Paid Apps** firmado + datos bancarios y fiscales (Business).
2. In-App Purchases → crear:
   - `qb_pro_season` — **Consumible** — $29.99 (o $29).
   - `qb_pro_monthly` — **Suscripción auto-renovable**, grupo "QuinielaBOX Pro", 1 mes, $9.99 (o $9).
   Cada uno con nombre, descripción y captura de pantalla para la revisión.
3. Users and Access → Integrations → **In-App Purchase key** (.p8) para RevenueCat.
4. Al subir la 1.4.0, añadir los dos productos a la versión antes de mandarla a revisión.

## 3. RevenueCat

1. Proyecto "QuinielaBOX" → app iOS (bundle `cloud.solint.quinielapadelbox`, key .p8 del paso 2.3).
2. Products: importar los dos. **Offering `default` marcada como current** con
   dos packages (uno por producto) — la app lee `offerings.current`.
3. API keys:
   - Pública iOS `appl_…` → `app.json` → `extra.revenueCat.ios` (no es secreta).
   - Secreta v1 `sk_…` → Vercel `REVENUECAT_SECRET_KEY` (Production, sensible).
4. Integrations → Webhooks → URL `https://www.quinielabox.com/api/saas/billing/revenuecat`,
   Authorization = una cadena aleatoria larga → la misma en Vercel `REVENUECAT_WEBHOOK_SECRET`.
5. Redeploy de producción para que lea las env nuevas.

## 4. App 1.4.0

- Con `extra.revenueCat.ios` relleno: `eas build --platform ios --profile production --auto-submit`.
  Es build nativo (react-native-purchases), **no vale OTA**.
- Probar en TestFlight con cuenta sandbox: comprar temporada → la quiniela pasa a Pro;
  "Restaurar compras" no cobra dos veces.
- Kill switch: `MOBILE_IAP_ENABLED=false` en Vercel + redeploy → la app vuelve al link web.

## 5. Android (cuando exista la app en Play Console)

- Ojo: en Google, RevenueCat identifica las suscripciones como
  `qb_pro_monthly:<base-plan>`. El código compara con `qb_pro_monthly` exacto →
  **revisar antes de activar `extra.revenueCat.android`** (la temporada,
  producto in-app, no se ve afectada).

## 6. Riesgos conocidos

- Deploy manual desde `feat/saas` (99 commits por delante de `main`). Si alguien
  despliega `main`, pisa producción. Decidir si `feat/saas` pasa a ser `main`.
- Mientras la app publicada (1.3.x) mande "Subir a Pro" a la web, Apple puede
  rechazar una actualización por la 3.1.1. La 1.4.0 lo resuelve.
