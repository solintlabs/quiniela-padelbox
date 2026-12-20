import { prisma } from '@/lib/db';
import { sendBulkEmail } from '@/lib/email';

/**
 * Salud de la sincronización con ESPN y aviso cuando algo se rompe.
 *
 * ESPN es una API no oficial: puede cambiar o caerse sin avisar (desde
 * septiembre de 2026 da 400 a los rangos de fechas y se tardó en verlo). Aquí
 * se cuenta cuántas pasadas SEGUIDAS falla cada competición y, si pasa del
 * umbral, se manda un correo al equipo. Los datos ya guardados no se pierden
 * nunca por un fallo: los jugadores siguen viendo los últimos partidos buenos.
 *
 * Usa la tabla RateLimit (ya existe) como almacén clave/contador: sin migración.
 */

/** Pasadas seguidas con fallo antes de avisar. El cron corre cada pocos minutos. */
export const FAIL_THRESHOLD = 3;
/** Como mucho un correo de alerta cada tantas horas. */
export const ALERT_COOLDOWN_MS = 6 * 60 * 60_000;
const KEEP_MS = 7 * 24 * 60 * 60_000;
const ALERT_KEY = 'alert:espn:last';

const failKey = (competitionId: string) => `espn:fail:${competitionId}`;

/** Puro: ¿toca mandar alerta? */
export function shouldAlert(
  failing: Array<{ consecutive: number }>,
  lastAlertAt: Date | null,
  now: Date,
): boolean {
  if (!failing.some((f) => f.consecutive >= FAIL_THRESHOLD)) return false;
  return !lastAlertAt || now.getTime() - lastAlertAt.getTime() >= ALERT_COOLDOWN_MS;
}

/** Apunta el resultado de una pasada. Devuelve los fallos seguidos que lleva. */
export async function recordSyncOutcome(competitionId: string, ok: boolean): Promise<number> {
  const key = failKey(competitionId);
  try {
    if (ok) {
      await prisma.rateLimit.deleteMany({ where: { key } });
      return 0;
    }
    const windowEnd = new Date(Date.now() + KEEP_MS);
    const row = await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, windowEnd },
      update: { count: { increment: 1 }, windowEnd },
      select: { count: true },
    });
    return row.count;
  } catch (e) {
    // La contabilidad de salud nunca puede tumbar el sync.
    console.error('[saas/health] no se pudo registrar:', e);
    return 0;
  }
}

export interface FailingCompetition {
  id: string;
  name: string;
  consecutive: number;
  error: string;
}

function alertRecipients(): string[] {
  const raw = process.env.ALERT_EMAIL ?? process.env.EMAIL_REPLY_TO ?? 'info@solint.cloud';
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}

/**
 * Manda UN correo con todas las competiciones que llevan fallando, respetando
 * el periodo de espera. Nunca lanza.
 */
export async function alertIfNeeded(failing: FailingCompetition[], now = new Date()): Promise<boolean> {
  try {
    const last = await prisma.rateLimit.findUnique({ where: { key: ALERT_KEY } });
    const lastAlertAt = last ? new Date(last.updatedAt) : null;
    if (!shouldAlert(failing, lastAlertAt, now)) return false;

    const rows = failing.filter((f) => f.consecutive >= FAIL_THRESHOLD);
    const list = rows
      .map((f) => `• ${f.name} — ${f.consecutive} pasadas seguidas: ${f.error}`)
      .join('\n');
    const text =
      `La sincronización con ESPN está fallando.\n\n${list}\n\n` +
      'Los jugadores siguen viendo los últimos datos buenos, pero los resultados nuevos no ' +
      'entran ni se puntúan. Revisa los logs de Vercel ([saas/espn], [saas/sync]) o pon los ' +
      'resultados a mano desde el panel de la quiniela.';
    const html = `<p>La sincronización con ESPN está fallando.</p><ul>${rows
      .map(
        (f) =>
          `<li><b>${escapeHtml(f.name)}</b>: ${f.consecutive} pasadas seguidas — ${escapeHtml(f.error)}</li>`,
      )
      .join('')}</ul><p>Los jugadores siguen viendo los últimos datos buenos, pero los resultados nuevos no entran ni se puntúan. Revisa los logs de Vercel o pon los resultados a mano desde el panel.</p>`;

    await sendBulkEmail(alertRecipients(), '⚠️ QuinielaBOX: ESPN no sincroniza', html, text);
    await prisma.rateLimit.upsert({
      where: { key: ALERT_KEY },
      create: { key: ALERT_KEY, count: 1, windowEnd: new Date(now.getTime() + KEEP_MS) },
      update: { count: { increment: 1 }, windowEnd: new Date(now.getTime() + KEEP_MS) },
    });
    return true;
  } catch (e) {
    console.error('[saas/health] no se pudo avisar:', e);
    return false;
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
