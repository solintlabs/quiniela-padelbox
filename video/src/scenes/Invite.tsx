import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, display, useUnit} from '../theme';
import {Background, Caption, Center, StepLabel, press, useIn} from '../components/ui';
import type {Content} from '../content';

const AV_COLORS = ['#5AA9E6', '#E63946', '#F4A261', '#2EC4B6', '#9B5DE5', '#F15BB5', '#FEE440', '#00BBF9', '#00F5D4'];

export const Invite: React.FC<{c: Content; bare?: boolean}> = ({c, bare}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, vertical} = useUnit();
  const enter = useIn(0);
  const copyAt = 16;
  const copied = frame >= copyAt;
  const copyPress = press(frame, copyAt);
  const firstAvatar = 26;
  const step = 4;
  const joined = Math.max(0, Math.min(c.players.length, Math.floor((frame - firstAvatar) / step) + 1));
  const perRow = vertical ? 4 : 6;
  const av = (vertical ? 150 : 130) * u;

  return (
    <Background>
      {!bare && <StepLabel n="02" text="Invita a tu gente" />}
      <Center offsetY={(vertical ? -30 : 20) * u}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 60 * u}}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18 * u,
              background: C.surface,
              border: `${2 * u}px solid ${C.border}`,
              borderRadius: 999,
              padding: `${16 * u}px ${16 * u}px ${16 * u}px ${40 * u}px`,
              opacity: enter,
              transform: `translateY(${(1 - enter) * 40 * u}px)`,
            }}
          >
            <span style={{fontSize: (vertical ? 34 : 40) * u, fontWeight: 600}}>{c.inviteUrl}</span>
            <span
              style={{
                background: copied ? C.lime : C.ink,
                color: C.limeInk,
                borderRadius: 999,
                padding: `${18 * u}px ${32 * u}px`,
                fontSize: 30 * u,
                fontWeight: 800,
                transform: `scale(${1 - copyPress * 0.08})`,
                whiteSpace: 'nowrap',
              }}
            >
              {copied ? '✓ Copiado' : 'Copiar enlace'}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${perRow}, ${av}px)`,
              gap: 26 * u,
              justifyContent: 'center',
            }}
          >
            {c.players.slice(0, perRow * 2).map((name, i) => {
              const p = spring({frame: frame - firstAvatar - i * step, fps, config: {damping: 11, mass: 0.6}});
              return (
                <div key={name} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * u, transform: `scale(${p})`, opacity: Math.min(1, p * 2)}}>
                  <div
                    style={{
                      width: av,
                      height: av,
                      borderRadius: '50%',
                      background: AV_COLORS[i % AV_COLORS.length],
                      color: C.limeInk,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: display,
                      fontSize: av * 0.42,
                      border: `${4 * u}px solid ${C.bg}`,
                    }}
                  >
                    {name[0]}
                  </div>
                  <span style={{fontSize: 26 * u, color: C.muted, fontWeight: 600}}>{name}</span>
                </div>
              );
            })}
          </div>

          <div
            style={{
              fontFamily: display,
              fontSize: 56 * u,
              letterSpacing: '-0.03em',
              opacity: interpolate(frame, [firstAvatar, firstAvatar + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
            }}
          >
            <span style={{color: C.lime, fontVariantNumeric: 'tabular-nums'}}>{Math.min(joined, perRow * 2)}</span> JUGADORES DENTRO
          </div>
        </div>
      </Center>
      {!bare && vertical && <Caption delay={14}>Un enlace por WhatsApp</Caption>}
    </Background>
  );
};
