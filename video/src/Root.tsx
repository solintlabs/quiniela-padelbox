import React from 'react';
import {Composition, Folder} from 'remotion';
import {Explainer, EXPLAINER_FRAMES, LOOP_FRAMES, StepLoop} from './Explainer';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Web">
        <Composition id="Explainer" component={Explainer} durationInFrames={EXPLAINER_FRAMES} fps={30} width={1920} height={1080} defaultProps={{variant: 'futbol' as const}} />
        <Composition id="StepCrea" component={StepLoop} durationInFrames={LOOP_FRAMES.crea} fps={30} width={1080} height={1080} defaultProps={{variant: 'multideporte' as const, scene: 'crea' as const}} />
        <Composition id="StepInvita" component={StepLoop} durationInFrames={LOOP_FRAMES.invita} fps={30} width={1080} height={1080} defaultProps={{variant: 'multideporte' as const, scene: 'invita' as const}} />
        <Composition id="StepJuega" component={StepLoop} durationInFrames={LOOP_FRAMES.juega} fps={30} width={1080} height={1080} defaultProps={{variant: 'futbol' as const, scene: 'juega' as const}} />
        <Composition id="ModoPickem" component={StepLoop} durationInFrames={LOOP_FRAMES.pickem} fps={30} width={1080} height={1080} defaultProps={{variant: 'multideporte' as const, scene: 'pickem' as const}} />
        <Composition id="ModoSurvivor" component={StepLoop} durationInFrames={LOOP_FRAMES.survivor} fps={30} width={1080} height={1080} defaultProps={{variant: 'multideporte' as const, scene: 'survivor' as const}} />
        <Composition id="StepTabla" component={StepLoop} durationInFrames={LOOP_FRAMES.tabla} fps={30} width={1080} height={1080} defaultProps={{variant: 'futbol' as const, scene: 'tabla' as const}} />
      </Folder>
      <Folder name="Redes">
        <Composition id="ExplainerVertical" component={Explainer} durationInFrames={EXPLAINER_FRAMES} fps={30} width={1080} height={1920} defaultProps={{variant: 'futbol' as const}} />
        <Composition id="MultideporteVertical" component={Explainer} durationInFrames={EXPLAINER_FRAMES} fps={30} width={1080} height={1920} defaultProps={{variant: 'multideporte' as const}} />
        <Composition id="Multideporte" component={Explainer} durationInFrames={EXPLAINER_FRAMES} fps={30} width={1920} height={1080} defaultProps={{variant: 'multideporte' as const}} />
      </Folder>
    </>
  );
};
