import React from 'react';
import {AbsoluteFill, Composition, Sequence} from 'remotion';
import {sceneComponents} from './Scenes';
import {FPS, scenes} from './storyboard';

export function MusicTheoryVideo() {
  let from = 0;
  return <AbsoluteFill>{scenes.map(scene => {
    const start = from;
    from += scene.durationInFrames;
    const Component = sceneComponents[scene.id];
    return <Sequence key={scene.id} name={scene.title} from={start} durationInFrames={scene.durationInFrames}><Component/></Sequence>;
  })}</AbsoluteFill>;
}

export const RemotionRoot: React.FC = () => <>
  <Composition id="MusicTheoryShorts" component={MusicTheoryVideo} durationInFrames={scenes.reduce((sum,scene) => sum+scene.durationInFrames,0)} fps={FPS} width={1080} height={1920}/>
  <Composition id="Scene1" component={sceneComponents.opening} durationInFrames={scenes[0].durationInFrames} fps={FPS} width={1080} height={1920}/>
  {scenes.map(scene => <Composition key={scene.id} id={scene.id} component={sceneComponents[scene.id]} durationInFrames={scene.durationInFrames} fps={FPS} width={1080} height={1920}/>)}
</>;
