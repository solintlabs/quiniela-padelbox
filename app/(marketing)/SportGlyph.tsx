/**
 * Iconos de deporte de la landing. Mismo dibujo que en los videos de Remotion
 * (video/src/components/ui.tsx) para que web y animaciones se vean iguales.
 */
export type Glyph = 'soccer' | 'football' | 'basketball' | 'baseball' | 'hockey';

const pent = (cx: number, cy: number, r: number, rot: number) =>
  Array.from({ length: 5 }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / 5;
    return `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`;
  }).join(' ');

const UP = -Math.PI / 2;
const OUTER = Array.from({ length: 5 }, (_, i) => UP + (i * 2 * Math.PI) / 5);

export function SportGlyph({ kind, className }: { kind: Glyph; className?: string }) {
  const ink = '#FAFAFA';
  const dark = '#0A0A0A';
  switch (kind) {
    case 'soccer':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <defs>
            <clipPath id="sg-ball">
              <circle cx="50" cy="50" r="46" />
            </clipPath>
          </defs>
          <circle cx="50" cy="50" r="46" fill={ink} />
          <g clipPath="url(#sg-ball)" fill={dark} stroke={dark} strokeWidth="2.5" strokeLinejoin="round">
            <polygon points={pent(50, 50, 15, UP)} />
            {OUTER.map((a, i) => (
              <g key={i}>
                <line x1={50 + Math.cos(a) * 15} y1={50 + Math.sin(a) * 15} x2={50 + Math.cos(a) * 32} y2={50 + Math.sin(a) * 32} />
                <polygon points={pent(50 + Math.cos(a) * 46, 50 + Math.sin(a) * 46, 14, a + Math.PI)} />
              </g>
            ))}
          </g>
        </svg>
      );
    case 'football':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <ellipse cx="50" cy="50" rx="46" ry="28" transform="rotate(-35 50 50)" fill="#B5652B" />
          <g stroke={ink} strokeWidth="4" strokeLinecap="round" transform="rotate(-35 50 50)">
            <line x1="34" y1="50" x2="66" y2="50" />
            {[38, 44, 50, 56, 62].map((x) => (
              <line key={x} x1={x} y1="44" x2={x} y2="56" />
            ))}
          </g>
        </svg>
      );
    case 'basketball':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="#F08A24" />
          <g stroke={dark} strokeWidth="4" fill="none">
            <line x1="4" y1="50" x2="96" y2="50" />
            <line x1="50" y1="4" x2="50" y2="96" />
            <path d="M18 18 Q40 50 18 82" />
            <path d="M82 18 Q60 50 82 82" />
          </g>
        </svg>
      );
    case 'baseball':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill={ink} />
          <g stroke="#E63946" strokeWidth="4" fill="none" strokeDasharray="6 5">
            <path d="M22 14 Q42 50 22 86" />
            <path d="M78 14 Q58 50 78 86" />
          </g>
        </svg>
      );
    case 'hockey':
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="#5AA9E6" />
          <g stroke={ink} strokeWidth="7" strokeLinecap="round" fill="none">
            <path d="M30 20 L52 70 Q55 76 62 76 L74 76" />
            <path d="M70 20 L48 70 Q45 76 38 76 L26 76" />
          </g>
          <ellipse cx="50" cy="84" rx="10" ry="4" fill={dark} />
        </svg>
      );
  }
}
