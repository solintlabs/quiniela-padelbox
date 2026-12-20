import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, display, useUnit} from '../theme';
import {Background, Card, Center, press, useIn} from '../components/ui';
import {Badge} from './Match';
import {PICKEM, SURVIVOR, type Team} from '../content';

/** Pick'em con confianza: eliges ganador, repartes 4-3-2-1 y llegan los resultados. */
export const Pickem: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u} = useUnit();
  const enter = useIn(0);
  const g = PICKEM.games;
  const pickAt = (i: number) => 14 + i * 10;
  const confAt = (i: number) => 60 + i * 6;
  const resAt = (i: number) => 100 + i * 10;
  const total = g.reduce((acc, x, i) => acc + (frame >= resAt(i) + 4 && x.pick === x.winner ? x.confidence : 0), 0);
  const totalP = spring({frame: frame - resAt(g.length - 1) - 10, fps, config: {damping: 10}});

  const TeamBtn: React.FC<{t: Team; on: boolean; flash: number; result: 'win' | 'lose' | null}> = ({t, on, flash, result}) => (
    <div
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 16 * u,
        padding: `${12 * u}px ${18 * u}px`,
        borderRadius: 18 * u,
        border: `${3 * u}px solid ${on ? (result === 'lose' ? '#E63946' : C.lime) : C.border}`,
        background: on ? (result === 'lose' ? 'rgba(230,57,70,0.14)' : 'rgba(182,255,60,0.12)') : C.surface2,
        transform: `scale(${1 + flash * 0.06})`,
        opacity: result === 'lose' && on ? 0.75 : 1,
      }}
    >
      <Badge t={t} size={64 * u} />
      <span style={{fontSize: 34 * u, fontWeight: 800}}>{t.name}</span>
    </div>
  );

  return (
    <Background>
      <Center>
        <div style={{opacity: enter, transform: `translateY(${(1 - enter) * 50 * u}px)`}}>
          <Card width={960 * u} style={{padding: 36 * u}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 24 * u}}>
              <span style={{fontSize: 28 * u, color: C.muted, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase'}}>{PICKEM.label}</span>
              <span style={{fontFamily: display, fontSize: 44 * u, color: C.lime, transform: `scale(${1 + totalP * 0.15 * (1 - totalP)})`}}>
                {total} PTS
              </span>
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 16 * u}}>
              {g.map((x, i) => {
                const picked = frame >= pickAt(i);
                const flash = press(frame, pickAt(i));
                const conf = frame >= confAt(i);
                const confP = spring({frame: frame - confAt(i), fps, config: {damping: 12}});
                const done = frame >= resAt(i);
                const ok = x.pick === x.winner;
                const res = (side: 'home' | 'away') => (done && picked && x.pick === side ? (ok ? 'win' : 'lose') : null);
                return (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14 * u}}>
                    <TeamBtn t={x.home} on={picked && x.pick === 'home'} flash={x.pick === 'home' ? flash : 0} result={res('home')} />
                    <TeamBtn t={x.away} on={picked && x.pick === 'away'} flash={x.pick === 'away' ? flash : 0} result={res('away')} />
                    <div
                      style={{
                        width: 92 * u,
                        height: 92 * u,
                        borderRadius: 18 * u,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: display,
                        fontSize: 40 * u,
                        background: done ? (ok ? C.lime : 'transparent') : conf ? C.ink : 'transparent',
                        color: done && !ok ? '#E63946' : C.limeInk,
                        border: `${3 * u}px ${conf ? 'solid' : 'dashed'} ${done && !ok ? '#E63946' : conf ? 'transparent' : C.border}`,
                        transform: `scale(${conf ? confP : 1})`,
                      }}
                    >
                      {conf ? (done ? (ok ? `+${x.confidence}` : '✗') : x.confidence) : ''}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{marginTop: 22 * u, textAlign: 'center', fontSize: 28 * u, color: C.muted, fontWeight: 600}}>
              Elige ganador y reparte tu confianza: 4 · 3 · 2 · 1
            </div>
          </Card>
        </div>
      </Center>
    </Background>
  );
};

/** Survivor: un equipo por semana sin repetir; quien falla, fuera. */
export const Survivor: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {u} = useUnit();
  const enter = useIn(0);
  const w = SURVIVOR.weeks;
  const at = (i: number) => 18 + i * 24;
  const passed = w.filter((_, i) => frame >= at(i) + 8).length;
  const from = passed === 0 ? SURVIVOR.total : w[passed - 1].alive;
  const to = passed < w.length && frame >= at(passed) ? w[passed].alive : from;
  const alive = Math.round(
    passed < w.length && frame >= at(passed)
      ? interpolate(frame, [at(passed), at(passed) + 8], [from, to], {extrapolateRight: 'clamp'})
      : from,
  );
  const dots = 48;

  return (
    <Background>
      <Center>
        <div style={{opacity: enter, transform: `translateY(${(1 - enter) * 50 * u}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 * u}}>
          <div style={{textAlign: 'center'}}>
            <div style={{fontSize: 30 * u, color: C.muted, fontWeight: 800, letterSpacing: '0.2em'}}>SIGUEN VIVOS</div>
            <div style={{fontFamily: display, fontSize: 190 * u, lineHeight: 1, color: C.lime, fontVariantNumeric: 'tabular-nums'}}>
              {alive}
              <span style={{fontSize: 70 * u, color: C.muted}}> / {SURVIVOR.total}</span>
            </div>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: `repeat(12, ${34 * u}px)`, gap: 12 * u}}>
            {Array.from({length: dots}).map((_, i) => {
              const out = i >= alive;
              return (
                <div
                  key={i}
                  style={{
                    width: 34 * u,
                    height: 34 * u,
                    borderRadius: '50%',
                    background: out ? 'transparent' : C.lime,
                    border: `${3 * u}px solid ${out ? C.border : C.lime}`,
                    opacity: out ? 0.6 : 1,
                  }}
                />
              );
            })}
          </div>
          <div style={{display: 'flex', gap: 18 * u}}>
            {w.map((x, i) => {
              const p = spring({frame: frame - at(i), fps, config: {damping: 12}});
              const ok = frame >= at(i) + 8;
              return (
                <div key={x.label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * u, opacity: 0.3 + p * 0.7}}>
                  <span style={{fontSize: 26 * u, color: C.muted, fontWeight: 800}}>{x.label}</span>
                  <div style={{position: 'relative', transform: `scale(${0.8 + p * 0.2})`}}>
                    <Badge t={x.team} size={120 * u} />
                    {ok && (
                      <span
                        style={{
                          position: 'absolute',
                          right: -6 * u,
                          bottom: -6 * u,
                          width: 46 * u,
                          height: 46 * u,
                          borderRadius: '50%',
                          background: C.lime,
                          color: C.limeInk,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 30 * u,
                          fontWeight: 800,
                          border: `${4 * u}px solid ${C.bg}`,
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{fontSize: 30 * u, color: C.muted, fontWeight: 600}}>Un equipo por semana, sin repetir. Si pierde, fuera.</div>
        </div>
      </Center>
    </Background>
  );
};
