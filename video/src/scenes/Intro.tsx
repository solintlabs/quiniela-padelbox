import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame} from 'remotion';
import {C, display, useUnit} from '../theme';
import {Background, SportIcon, useIn} from '../components/ui';
import type {Content} from '../content';

const Word: React.FC<{text: string; delay: number; color: string; size: number}> = ({text, delay, color, size}) => {
  const p = useIn(delay, 16);
  return (
    <div style={{overflow: 'hidden', paddingBottom: size * 0.08}}>
      <div
        style={{
          fontFamily: display,
          fontSize: size,
          lineHeight: 0.95,
          letterSpacing: '-0.04em',
          textTransform: 'uppercase',
          color,
          transform: `translateY(${(1 - p) * 110}%)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Intro: React.FC<{c: Content}> = ({c}) => {
  const frame = useCurrentFrame();
  const {u, vertical} = useUnit();
  const one = c.sports.length === 1;
  const iconSize = (one ? 220 : 170) * u;
  const size = (vertical ? 118 : 132) * u;

  return (
    <Background>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 70 * u,
          padding: 100 * u,
        }}
      >
        <div style={{display: 'flex', gap: 34 * u, height: iconSize}}>
          {c.sports.map((s, i) => {
            const p = springAt(frame, i * 4);
            // Un solo balón entra rodando desde la izquierda; varios, en cascada.
            const x = one ? interpolate(p, [0, 1], [-900 * u, 0]) : 0;
            const rot = one ? interpolate(p, [0, 1], [-540, 0]) : (frame - i * 4) * 1.2;
            return (
              <div
                key={s}
                style={{
                  transform: `translateX(${x}px) scale(${one ? 1 : p}) rotate(${rot}deg)`,
                  opacity: Math.min(1, p * 1.5),
                }}
              >
                <SportIcon kind={s} size={iconSize} />
              </div>
            );
          })}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
          <Word text={c.intro[0]} delay={14} color={C.ink} size={size} />
          <Word text={c.intro[1]} delay={24} color={C.ink} size={size} />
          <Word text={c.intro[2]} delay={34} color={C.lime} size={size} />
        </div>
      </AbsoluteFill>
    </Background>
  );
};

// Spring sin hook para usarlo dentro de un map.
const springAt = (frame: number, delay: number) =>
  spring({frame: frame - delay, fps: 30, config: {damping: 13, mass: 0.8}});
