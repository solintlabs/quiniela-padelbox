/**
 * Antispam ligero para formularios públicos, sin servicios externos ni cookies.
 */

/** Menos de esto entre pintar el formulario y enviarlo no lo hace una persona. */
const MIN_HUMAN_MS = 2500;

/**
 * Honeypot + tiempo mínimo. Puro para poder testearlo. Solo aplica cuando el
 * cliente manda las señales (la landing); otras fuentes no las envían.
 */
export function isLikelyBot(data: { website?: string; elapsedMs?: number }): boolean {
  if (data.website && data.website.trim() !== '') return true;
  if (typeof data.elapsedMs === 'number' && data.elapsedMs < MIN_HUMAN_MS) return true;
  return false;
}
