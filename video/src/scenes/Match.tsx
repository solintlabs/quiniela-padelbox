import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, display, useUnit} from '../theme';
import {Background, Caption, Card, Center, StepLabel, press, useIn} from '../components/ui';
import type {Content, Team} from '../content';

export const Badge: React.FC<{t: Team; size: number}> = ({t, size}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: t.color,
      color: C.limeInk,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: display,
      fontSize: size * 0.3,
    }}
  >
    {t.short}
  </div>
);

const Stepper: React.FC<{value: number; flash: number; locked: boolean}> = ({value, flash, locked}) => {
  const {u} = useUnit();
  const btn = (label: string, lit: number) => (
    <div
      style={{
        width: 70 * u,
        height: 70 * u,
        borderRadius: 18 * u,
        border: `${2 * u}px solid ${C.border}`,
        background: lit > 0 ? `rgba(182,255,60,${lit})` : C.surface2,
        color: lit > 0.5 ? C.limeInk : C.ink,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 44 * u,
        fontWeight: 800,
        opacity: locked ? 0 : 1,
      }}
    >
      {label}
    </div>
  );
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18 * u}}>
      {btn('−', 0)}
      <div
        style={{
          width: 120 * u,
          textAlign: 'center',
          fontFamily: display,
          fontSize: 96 * u,
          fontVariantNumeric: 'tabular-nums',
          transform: `scale(${1 + flash * 0.25})`,
          color: flash > 0.3 ? C.lime : C.ink,
        }}
      >
        {value}
      </div>
      {btn('+', flash)}
    </div>
  );
};

/** Paso 3: el jugador pone su marcador con los botones + y −. */
export const Predict: React.FC<{c: Content; bare?: boolean}> = ({c, bare}) => {
  const frame = useCurrentFrame();
  const {u, vertical} = useUnit();
  const enter = useIn(0);
  const [ph, pa] = c.match.pick;
  // Pulsaciones repartidas entre frame 16 y 64 (sirve para 2–1 y para 24–21).
  const taps = (n: number, from: number, to: number) =>
    Array.from({length: n}, (_, i) => Math.round(from + ((to - from) * i) / Math.max(1, n - 1)));
  const homeTaps = taps(Math.min(ph, 8), 16, 40);
  const awayTaps = taps(Math.min(pa, 8), 44, 64);
  const val = (goal: number, ts: number[]) => {
    const done = ts.filter((t) => frame >= t).length;
    return done === ts.length ? goal : Math.round((goal * done) / ts.length);
  };
  const flash = (ts: number[]) => Math.max(0, ...ts.map((t) => press(frame, t)));
  const saved = frame >= 72;
  const savedP = useIn(72, 12);
  const cardW = (vertical ? 920 : 1080) * u;

  return (
    <Background>
      {!bare && <StepLabel n="03" text="Pronostica" />}
      <Center offsetY={bare ? 0 : 30 * u}>
        <div style={{opacity: enter, transform: `translateY(${(1 - enter) * 60 * u}px)`}}>
          <Card width={cardW}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 28 * u, color: C.muted, fontWeight: 600, marginBottom: 34 * u}}>
              <span style={{textTransform: 'uppercase', letterSpacing: '0.14em'}}>{c.match.label}</span>
              <span>Cierra al pitido inicial</span>
            </div>
            {[
              {t: c.match.home, v: val(ph, homeTaps), f: flash(homeTaps)},
              {t: c.match.away, v: val(pa, awayTaps), f: flash(awayTaps)},
            ].map(({t, v, f}, i) => (
              <div
                key={t.short}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: `${22 * u}px 0`,
                  borderTop: i ? `${2 * u}px solid ${C.border}` : 'none',
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 26 * u}}>
                  <Badge t={t} size={96 * u} />
                  <span style={{fontSize: 46 * u, fontWeight: 800}}>{t.name}</span>
                </div>
                <Stepper value={v} flash={f} locked={false} />
              </div>
            ))}
            <div
              style={{
                marginTop: 24 * u,
                display: 'flex',
                justifyContent: 'center',
                height: 64 * u,
              }}
            >
              {saved && (
                <span
                  style={{
                    background: 'rgba(182,255,60,0.14)',
                    color: C.lime,
                    border: `${2 * u}px solid ${C.lime}`,
                    borderRadius: 999,
                    padding: `${10 * u}px ${30 * u}px`,
                    fontSize: 30 * u,
                    fontWeight: 800,
                    transform: `scale(${savedP})`,
                  }}
                >
                  ✓ Guardado
                </span>
              )}
            </div>
          </Card>
        </div>
      </Center>
      {!bare && vertical && <Caption delay={14}>{c.captions.predict}</Caption>}
    </Background>
  );
};

/** Paso 4: termina el partido y llegan los puntos solos. */
export const Result: React.FC<{c: Content; bare?: boolean}> = ({c, bare}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u, vertical} = useUnit();
  const slam = spring({frame: frame - 6, fps, config: {damping: 12, mass: 0.6}});
  const pts = spring({frame: frame - 34, fps, config: {damping: 9, mass: 0.7}});
  const rays = interpolate(frame, [34, 70], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const [fh, fa] = c.match.final;
  const [ph, pa] = c.match.pick;
  const cardW = (vertical ? 920 : 1000) * u;

  return (
    <Background>
      {!bare && <StepLabel n="04" text="Suma puntos" />}
      <Center offsetY={bare ? 0 : (vertical ? -60 : 30) * u}>
        <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: 60 * u}}>
          <Card width={cardW * (vertical ? 1 : 0.72)}>
            <div style={{textAlign: 'center', fontSize: 28 * u, color: C.muted, fontWeight: 800, letterSpacing: '0.2em'}}>FINAL</div>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34 * u, marginTop: 20 * u}}>
              <Badge t={c.match.home} size={110 * u} />
              <div
                style={{
                  fontFamily: display,
                  fontSize: 120 * u,
                  fontVariantNumeric: 'tabular-nums',
                  transform: `scale(${interpolate(slam, [0, 1], [1.8, 1])})`,
                  opacity: slam,
                  whiteSpace: 'nowrap',
                }}
              >
                {fh}–{fa}
              </div>
              <Badge t={c.match.away} size={110 * u} />
            </div>
            <div style={{textAlign: 'center', marginTop: 30 * u, fontSize: 32 * u, color: C.muted}}>
              Tu pronóstico:{' '}
              <b style={{color: C.lime, fontVariantNumeric: 'tabular-nums'}}>
                {ph}–{pa}
              </b>
            </div>
          </Card>

          <div style={{position: 'relative', width: 420 * u, height: 420 * u, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={420 * u} height={420 * u} viewBox="0 0 420 420" style={{position: 'absolute', inset: 0, opacity: 1 - rays}}>
              {Array.from({length: 12}).map((_, i) => {
                const a = (i / 12) * Math.PI * 2;
                const r0 = 90 + rays * 70;
                const r1 = 130 + rays * 80;
                return (
                  <line
                    key={i}
                    x1={210 + Math.cos(a) * r0}
                    y1={210 + Math.sin(a) * r0}
                    x2={210 + Math.cos(a) * r1}
                    y2={210 + Math.sin(a) * r1}
                    stroke={C.lime}
                    strokeWidth={8}
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
            <div style={{textAlign: 'center', transform: `scale(${pts})`}}>
              <div style={{fontFamily: display, fontSize: 200 * u, color: C.lime, lineHeight: 0.9, letterSpacing: '-0.05em'}}>
                +{c.points.value}
              </div>
              <div style={{fontSize: 34 * u, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: 10 * u}}>
                {c.points.reason}
              </div>
            </div>
          </div>
        </div>
      </Center>
      {!bare && vertical && <Caption delay={40}>{c.captions.result}</Caption>}
    </Background>
  );
};
