import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {fade} from '@remotion/transitions/fade';
import {CONTENT, type Variant} from './content';
import {Intro} from './scenes/Intro';
import {Create} from './scenes/Create';
import {Invite} from './scenes/Invite';
import {Predict, Result} from './scenes/Match';
import {Table} from './scenes/Table';
import {Outro} from './scenes/Outro';
import {Pickem, Survivor} from './scenes/Modes';

export type ExplainerProps = {variant: Variant};

const T = 12;
export const EXPLAINER_FRAMES = 80 + 100 + 90 + 100 + 90 + 110 + 100 - 6 * T;

/** Video completo: intro, los 5 pasos y cierre (~20 s a 30 fps). */
export const Explainer: React.FC<ExplainerProps> = ({variant}) => {
  const c = CONTENT[variant];
  const timing = linearTiming({durationInFrames: T});
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={80} name="Intro">
        <Intro c={c} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={100} name="Crea">
        <Create c={c} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={90} name="Invita">
        <Invite c={c} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={100} name="Pronostica">
        <Predict c={c} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={90} name="Puntos">
        <Result c={c} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={110} name="Tabla">
        <Table c={c} />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={timing} />
      <TransitionSeries.Sequence durationInFrames={100} name="Cierre">
        <Outro c={c} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};

/** Bucle corto para las tarjetas de "Cómo funciona": entra y sale en negro. */
export type LoopProps = {variant: Variant; scene: 'crea' | 'invita' | 'juega' | 'tabla' | 'pickem' | 'survivor'};

export const LOOP_FRAMES = {crea: 120, invita: 100, juega: 190, tabla: 120, pickem: 170, survivor: 150};

export const StepLoop: React.FC<LoopProps> = ({variant, scene}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const c = CONTENT[variant];
  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const timing = linearTiming({durationInFrames: 10});
  return (
    <AbsoluteFill style={{background: '#0A0A0A'}}>
      <AbsoluteFill style={{opacity: fadeOut}}>
        {scene === 'crea' && <Create c={c} bare />}
        {scene === 'invita' && <Invite c={c} bare />}
        {scene === 'tabla' && <Table c={c} bare />}
        {scene === 'pickem' && <Pickem />}
        {scene === 'survivor' && <Survivor />}
        {scene === 'juega' && (
          <TransitionSeries>
            <TransitionSeries.Sequence durationInFrames={100}>
              <Predict c={c} bare />
            </TransitionSeries.Sequence>
            <TransitionSeries.Transition presentation={fade()} timing={timing} />
            <TransitionSeries.Sequence durationInFrames={100}>
              <Result c={c} bare />
            </TransitionSeries.Sequence>
          </TransitionSeries>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
