import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C, display, useUnit} from '../theme';
import {Background, Caption, Card, Center, StepLabel, press, useIn} from '../components/ui';
import type {Content} from '../content';

const Field: React.FC<{label: string; children: React.ReactNode}> = ({label, children}) => {
  const {u} = useUnit();
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 14 * u}}>
      <span style={{fontSize: 24 * u, color: C.muted, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase'}}>
        {label}
      </span>
      {children}
    </div>
  );
};

export const Create: React.FC<{c: Content; bare?: boolean}> = ({c, bare}) => {
  const frame = useCurrentFrame();
  const {u, vertical} = useUnit();
  const enter = useIn(0);

  const typed = Math.floor(interpolate(frame, [10, 40], [0, c.quinielaName.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const caret = frame < 44 && Math.floor(frame / 8) % 2 === 0;
  const pickAt = (i: number) => 50 + c.picked.indexOf(i) * 10;
  const btnAt = 80;
  const btnPress = press(frame, btnAt);
  const done = frame >= btnAt + 2;
  const cardW = (bare ? 900 : vertical ? 920 : 1000) * u;

  return (
    <Background>
      {!bare && <StepLabel n="01" text="Crea tu quiniela" />}
      <Center offsetY={bare ? 0 : (vertical ? -40 : 10) * u}>
        <div style={{transform: `scale(${0.9 + enter * 0.1})`, opacity: enter}}>
          <Card width={cardW}>
            <div style={{fontFamily: display, fontSize: 52 * u, letterSpacing: '-0.03em', marginBottom: 36 * u}}>
              NUEVA QUINIELA
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 34 * u}}>
              <Field label="Nombre">
                <div
                  style={{
                    border: `${3 * u}px solid ${frame < 46 ? C.lime : C.border}`,
                    borderRadius: 18 * u,
                    padding: `${22 * u}px ${26 * u}px`,
                    fontSize: 40 * u,
                    fontWeight: 600,
                    minHeight: 96 * u,
                    background: C.bg,
                  }}
                >
                  {c.quinielaName.slice(0, typed)}
                  <span style={{opacity: caret ? 1 : 0, color: C.lime}}>|</span>
                </div>
              </Field>
              <Field label="Competencias">
                <div style={{display: 'flex', flexWrap: 'wrap', gap: 14 * u}}>
                  {c.competitions.map((name, i) => {
                    const on = c.picked.includes(i) && frame >= pickAt(i);
                    const pop = c.picked.includes(i) ? press(frame, pickAt(i)) : 0;
                    return (
                      <span
                        key={name}
                        style={{
                          padding: `${14 * u}px ${24 * u}px`,
                          borderRadius: 999,
                          fontSize: 30 * u,
                          fontWeight: 600,
                          border: `${2 * u}px solid ${on ? C.lime : C.border}`,
                          background: on ? C.lime : 'transparent',
                          color: on ? C.limeInk : C.ink,
                          transform: `scale(${1 + pop * 0.12})`,
                        }}
                      >
                        {on ? '✓ ' : ''}
                        {name}
                      </span>
                    );
                  })}
                </div>
              </Field>
              <div
                style={{
                  marginTop: 8 * u,
                  background: C.lime,
                  color: C.limeInk,
                  borderRadius: 18 * u,
                  padding: `${26 * u}px`,
                  textAlign: 'center',
                  fontSize: 36 * u,
                  fontWeight: 800,
                  transform: `scale(${1 - btnPress * 0.05})`,
                  boxShadow: done ? `0 0 ${60 * u}px rgba(182,255,60,0.45)` : 'none',
                }}
              >
                {done ? '✓ ¡Quiniela creada!' : 'Crear quiniela'}
              </div>
            </div>
          </Card>
        </div>
      </Center>
      {!bare && vertical && <Caption delay={12}>{c.captions.create}</Caption>}
    </Background>
  );
};
