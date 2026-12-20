import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, display, useUnit} from '../theme';
import {Background, BrandMark, useIn} from '../components/ui';
import type {Content} from '../content';

export const Outro: React.FC<{c: Content}> = ({c}) => {
  const frame = useCurrentFrame();
  const {u, vertical} = useUnit();
  const logo = useIn(0, 12);
  const title = useIn(10);
  const url = useIn(22);
  const glow = 0.35 + Math.sin(frame / 8) * 0.12;

  return (
    <Background>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 46 * u, padding: 100 * u, textAlign: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22 * u, transform: `scale(${logo})`}}>
          <BrandMark size={150 * u} />
          <span style={{fontFamily: display, fontSize: 96 * u, letterSpacing: '-0.04em'}}>
            QUINIELA<span style={{color: C.lime}}>BOX</span>
          </span>
        </div>
        <div
          style={{
            fontFamily: display,
            fontSize: (vertical ? 92 : 84) * u,
            lineHeight: 0.95,
            letterSpacing: '-0.035em',
            textTransform: 'uppercase',
            maxWidth: 1500 * u,
            opacity: title,
            transform: `translateY(${(1 - title) * 30 * u}px)`,
          }}
        >
          {c.ctaTitle}
        </div>
        <div style={{fontSize: 38 * u, color: C.muted, fontWeight: 600, opacity: title}}>{c.ctaSub}</div>
        <div
          style={{
            marginTop: 10 * u,
            background: C.lime,
            color: C.limeInk,
            borderRadius: 999,
            padding: `${24 * u}px ${56 * u}px`,
            fontSize: 46 * u,
            fontWeight: 800,
            transform: `scale(${url})`,
            boxShadow: `0 0 ${80 * u}px rgba(182,255,60,${glow * interpolate(url, [0, 1], [0, 1])})`,
          }}
        >
          {c.url}
        </div>
      </AbsoluteFill>
    </Background>
  );
};
