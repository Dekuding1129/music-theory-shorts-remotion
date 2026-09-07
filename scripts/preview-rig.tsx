import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {Character} from '../src/Character';
function RigPreview() { const frame=useCurrentFrame(); return <AbsoluteFill style={{background:'#FFF8E8',display:'flex',alignItems:'center',justifyContent:'center'}}><Character action="wave" frame={frame} speaking={frame<80}/></AbsoluteFill>; }
registerRoot(()=> <Composition id="RigPreview" component={RigPreview} width={540} height={800} fps={30} durationInFrames={120}/>);
