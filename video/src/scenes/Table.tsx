import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, display, useUnit} from '../theme';
import {Background, Caption, Card, Center, StepLabel, useIn} from '../components/ui';
import type {Content} from '../content';

/** Paso 5: la fila "Tú" suma los puntos y sube en la tabla. */
export const Table: React.FC<{c: Content; bare?: boolean}> = ({c, bare}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, vertical} = useUnit();
  const enter = useIn(0);
  const moveAt = 30;
  const move = spring({frame: frame - moveAt, fps, config: {damping: 15, mass: 1.1}});

  const meIdx = c.ranking.findIndex((r) => r.name === 'Tú');
  const after = c.ranking.map((r, i) => ({...r, pts: i === meIdx ? r.pts + c.points.value : r.pts, i}));
  const sorted = [...after].sort((a, b) => b.pts - a.pts);
  const newPos = (i: number) => sorted.findIndex((r) => r.i === i);

  const rowH = (vertical ? 120 : 112) * u;
  const cardW = (vertical ? 920 : 980) * u;
  const mePts = Math.round(interpolate(frame, [moveAt - 12, moveAt + 6], [c.ranking[meIdx].pts, after[meIdx].pts], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));

  return (
    <Background>
      {!bare && <StepLabel n="05" text="Sube en la tabla" />}
      <Center offsetY={bare ? 0 : (vertical ? -40 : 40) * u}>
        <div style={{opacity: enter, transform: `translateY(${(1 - enter) * 50 * u}px)`}}>
          <Card width={cardW} style={{padding: 30 * u}}>
            <div style={{display: 'flex', justifyContent: 'space-between', padding: `${6 * u}px ${24 * u}px ${18 * u}px`, fontSize: 24 * u, color: C.muted, fontWeight: 800, letterSpacing: '0.16em'}}>
              <span>JUGADOR</span>
              <span>PUNTOS</span>
            </div>
            <div style={{position: 'relative', height: rowH * c.ranking.length}}>
              {c.ranking.map((r, i) => {
                const me = i === meIdx;
                const y = interpolate(move, [0, 1], [i, newPos(i)]) * rowH;
                const pos = move > 0.5 ? newPos(i) : i;
                // Empatados comparten puesto, como en la app.
                const shown = me ? mePts : r.pts;
                const lift = me ? Math.sin(Math.min(1, move) * Math.PI) * 18 * u : 0;
                return (
                  <div
                    key={r.name}
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: y - lift,
                      height: rowH - 12 * u,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 26 * u,
                      padding: `0 ${24 * u}px`,
                      borderRadius: 20 * u,
                      background: me ? 'rgba(182,255,60,0.12)' : C.surface2,
                      border: `${3 * u}px solid ${me ? C.lime : 'transparent'}`,
                      zIndex: me ? 2 : 1,
                      boxShadow: me ? `0 ${16 * u}px ${50 * u}px rgba(0,0,0,0.5)` : 'none',
                    }}
                  >
                    <span
                      style={{
                        width: 64 * u,
                        height: 64 * u,
                        borderRadius: '50%',
                        background: pos === 0 ? C.lime : 'transparent',
                        color: pos === 0 ? C.limeInk : C.muted,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: display,
                        fontSize: 32 * u,
                      }}
                    >
                      {pos + 1}
                    </span>
                    <span style={{flex: 1, fontSize: 40 * u, fontWeight: me ? 800 : 600, color: me ? C.lime : C.ink}}>{r.name}</span>
                    <span style={{fontFamily: display, fontSize: 48 * u, fontVariantNumeric: 'tabular-nums', color: me ? C.lime : C.ink}}>
                      {shown}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </Center>
      {!bare && vertical && <Caption delay={40}>La tabla se mueve sola</Caption>}
    </Background>
  );
};
