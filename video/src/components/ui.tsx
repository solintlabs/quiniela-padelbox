import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, body, display, useUnit} from '../theme';
import type {SportKind} from '../content';

/** Spring estándar de entrada, retrasado `delay` frames. */
export const useIn = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, mass: 0.7}});
};

/** Fondo oscuro con líneas de campo que derivan despacio y un halo lima. */
export const Background: React.FC<{children?: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const {u, width, height} = useUnit();
  const drift = frame * 0.6 * u;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden', fontFamily: body, color: C.ink}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${width * 0.7}px ${height * 0.55}px at 50% 115%, rgba(182,255,60,0.16), transparent 70%)`,
        }}
      />
      <svg
        width={width}
        height={height}
        style={{position: 'absolute', inset: 0, opacity: 0.07}}
        aria-hidden
      >
        <g stroke={C.ink} strokeWidth={2 * u} fill="none" transform={`translate(${-drift % (240 * u)} 0)`}>
          {Array.from({length: Math.ceil(width / (240 * u)) + 2}).map((_, i) => (
            <line key={i} x1={i * 240 * u} y1={0} x2={i * 240 * u} y2={height} />
          ))}
        </g>
        <circle cx={width / 2} cy={height / 2} r={260 * u} stroke={C.ink} strokeWidth={2 * u} fill="none" />
        <line x1={0} y1={height / 2} x2={width} y2={height / 2} stroke={C.ink} strokeWidth={2 * u} />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** Etiqueta de paso, arriba a la izquierda: "01 · CREA". */
export const StepLabel: React.FC<{n: string; text: string}> = ({n, text}) => {
  const {u, vertical} = useUnit();
  const p = useIn(2);
  return (
    <div
      style={{
        position: 'absolute',
        top: (vertical ? 170 : 90) * u,
        left: vertical ? 0 : 110 * u,
        right: vertical ? 0 : undefined,
        display: 'flex',
        justifyContent: vertical ? 'center' : 'flex-start',
        alignItems: 'baseline',
        gap: 18 * u,
        opacity: p,
        transform: `translateY(${(1 - p) * 30 * u}px)`,
      }}
    >
      <span style={{fontFamily: display, fontSize: 64 * u, color: C.lime, letterSpacing: '-0.03em'}}>{n}</span>
      <span
        style={{
          fontFamily: body,
          fontWeight: 800,
          fontSize: 40 * u,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
        }}
      >
        {text}
      </span>
    </div>
  );
};

/** Titular grande bajo la tarjeta. */
export const Caption: React.FC<{children: React.ReactNode; delay?: number}> = ({children, delay = 8}) => {
  const {u, vertical} = useUnit();
  const p = useIn(delay);
  return (
    <div
      style={{
        position: 'absolute',
        bottom: (vertical ? 200 : 80) * u,
        left: 80 * u,
        right: 80 * u,
        textAlign: 'center',
        fontFamily: display,
        fontSize: (vertical ? 72 : 58) * u,
        lineHeight: 1,
        letterSpacing: '-0.03em',
        textTransform: 'uppercase',
        opacity: p,
        transform: `translateY(${(1 - p) * 24 * u}px)`,
      }}
    >
      {children}
    </div>
  );
};

/** Tarjeta tipo pantalla de la app. */
export const Card: React.FC<{width: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  width,
  children,
  style,
}) => {
  const {u} = useUnit();
  return (
    <div
      style={{
        width,
        background: C.surface,
        border: `${2 * u}px solid ${C.border}`,
        borderRadius: 36 * u,
        padding: 44 * u,
        boxShadow: `0 ${40 * u}px ${120 * u}px rgba(0,0,0,0.55)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Center: React.FC<{children: React.ReactNode; offsetY?: number}> = ({children, offsetY = 0}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(${offsetY}px)`}}>
    {children}
  </AbsoluteFill>
);

/** Brillo de pulsación: 1 justo al pulsar, vuelve a 0 en ~8 frames. */
export const press = (frame: number, at: number) =>
  interpolate(frame, [at - 1, at, at + 8], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Logo QuinielaBOX (copia de components/BrandMark.tsx de la web). */
export const BrandMark: React.FC<{size: number; color?: string}> = ({size, color = C.ink}) => (
  <svg viewBox="0 0 100 100" width={size} height={size} fill="none" aria-hidden>
    <circle cx="50" cy="49" r="27" stroke={color} strokeWidth="10" />
    <line x1="62" y1="61" x2="78" y2="77" stroke={color} strokeWidth="10" strokeLinecap="round" />
    <circle cx="50" cy="49" r="16" fill={C.lime} />
    <polygon points="50,41.2 57.41,46.58 54.58,55.3 45.42,55.3 42.59,46.58" fill={C.bg} />
    <g stroke={C.bg} strokeWidth="2" strokeLinecap="round">
      <line x1="50" y1="41.2" x2="50" y2="37.4" />
      <line x1="57.41" y1="46.58" x2="61.02" y2="45.41" />
      <line x1="54.58" y1="55.3" x2="56.81" y2="58.37" />
      <line x1="45.42" y1="55.3" x2="43.19" y2="58.37" />
      <line x1="42.59" y1="46.58" x2="38.98" y2="45.41" />
    </g>
  </svg>
);

/** Iconos de deporte dibujados en SVG (el Chrome de render no trae emojis). */
export const SportIcon: React.FC<{kind: SportKind; size: number}> = ({kind, size}) => {
  const s = {width: size, height: size};
  const stroke = C.bg;
  switch (kind) {
    case 'soccer': {
      // Balón clásico: pentágono central y cinco parches cortados por el borde.
      const pent = (cx: number, cy: number, r: number, rot: number) =>
        Array.from({length: 5}, (_, i) => {
          const a = rot + (i * 2 * Math.PI) / 5;
          return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`;
        }).join(' ');
      const up = -Math.PI / 2;
      const outer = Array.from({length: 5}, (_, i) => up + (i * 2 * Math.PI) / 5);
      return (
        <svg viewBox="0 0 100 100" {...s}>
          <defs>
            <clipPath id="ball-clip">
              <circle cx="50" cy="50" r="46" />
            </clipPath>
          </defs>
          <circle cx="50" cy="50" r="46" fill={C.ink} />
          <g clipPath="url(#ball-clip)" fill={stroke} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round">
            <polygon points={pent(50, 50, 15, up)} />
            {outer.map((a, i) => {
              const cx = 50 + Math.cos(a) * 46;
              const cy = 50 + Math.sin(a) * 46;
              return (
                <g key={i}>
                  <line x1={50 + Math.cos(a) * 15} y1={50 + Math.sin(a) * 15} x2={50 + Math.cos(a) * 32} y2={50 + Math.sin(a) * 32} />
                  <polygon points={pent(cx, cy, 14, a + Math.PI)} />
                </g>
              );
            })}
          </g>
        </svg>
      );
    }
    case 'football':
      return (
        <svg viewBox="0 0 100 100" {...s}>
          <ellipse cx="50" cy="50" rx="46" ry="28" transform="rotate(-35 50 50)" fill="#B5652B" />
          <g stroke={C.ink} strokeWidth="4" strokeLinecap="round" transform="rotate(-35 50 50)">
            <line x1="34" y1="50" x2="66" y2="50" />
            {[38, 44, 50, 56, 62].map((x) => (
              <line key={x} x1={x} y1="44" x2={x} y2="56" />
            ))}
          </g>
        </svg>
      );
    case 'basketball':
      return (
        <svg viewBox="0 0 100 100" {...s}>
          <circle cx="50" cy="50" r="46" fill="#F08A24" />
          <g stroke={stroke} strokeWidth="4" fill="none">
            <line x1="4" y1="50" x2="96" y2="50" />
            <line x1="50" y1="4" x2="50" y2="96" />
            <path d="M18 18 Q40 50 18 82" />
            <path d="M82 18 Q60 50 82 82" />
          </g>
        </svg>
      );
    case 'baseball':
      return (
        <svg viewBox="0 0 100 100" {...s}>
          <circle cx="50" cy="50" r="46" fill={C.ink} />
          <g stroke="#E63946" strokeWidth="4" fill="none" strokeDasharray="6 5">
            <path d="M22 14 Q42 50 22 86" />
            <path d="M78 14 Q58 50 78 86" />
          </g>
        </svg>
      );
    case 'hockey':
      return (
        <svg viewBox="0 0 100 100" {...s}>
          <circle cx="50" cy="50" r="46" fill="#5AA9E6" />
          <g stroke={C.ink} strokeWidth="7" strokeLinecap="round" fill="none">
            <path d="M30 20 L52 70 Q55 76 62 76 L74 76" />
            <path d="M70 20 L48 70 Q45 76 38 76 L26 76" />
          </g>
          <ellipse cx="50" cy="84" rx="10" ry="4" fill={C.bg} />
        </svg>
      );
  }
};
