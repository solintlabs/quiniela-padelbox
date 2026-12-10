import { describe, it, expect } from 'vitest';
import { isLikelyBot } from '@/lib/antispam';

describe('isLikelyBot', () => {
  it('una persona que tarda unos segundos pasa', () => {
    expect(isLikelyBot({ website: '', elapsedMs: 12_000 })).toBe(false);
  });

  it('el campo trampa relleno delata al bot', () => {
    expect(isLikelyBot({ website: 'http://spam.example', elapsedMs: 12_000 })).toBe(true);
  });

  it('enviar al instante delata al bot', () => {
    expect(isLikelyBot({ website: '', elapsedMs: 300 })).toBe(true);
  });

  it('sin señales (otras fuentes) no se bloquea', () => {
    expect(isLikelyBot({})).toBe(false);
  });
});
