import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Character} from './Character';
import {narrationFrames} from './audioTiming';
import {getSceneCue, scenes, type Scene} from './storyboard';

const C = {cream:'#FFF8E8', ink:'#161616', coral:'#F28D73', yellow:'#F5C85B', blue:'#8DBED0', lilac:'#B8A5D6', white:'#FFFDF7', shadow:'#E5D9C2'};
const accents = [C.coral,C.yellow,C.blue,C.lilac];
const box: React.CSSProperties = {border:`6px solid ${C.ink}`,borderRadius:32,background:C.white,boxShadow:`0 10px 0 ${C.shadow}`};
const pitch = (m: number) => ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'][m%12];

function Piano({active}: {active: number[]}) {
  const white = [60,62,64,65,67,69,71,72];
  return <div data-piano="true" style={{position:'relative',width:840,height:230,margin:'30px auto 0',display:'flex'}}>
    {white.map(m => <div key={m} data-active={active.includes(m)} style={{flex:1,border:`4px solid ${C.ink}`,borderRadius:'0 0 18px 18px',background:active.includes(m)?C.yellow:C.white,transform:`translateY(${active.includes(m)?7:0}px)`,display:'flex',alignItems:'end',justifyContent:'center',paddingBottom:18,fontSize:34,fontWeight:800}}>{pitch(m)}</div>)}
    {[{m:61,x:1},{m:63,x:2},{m:66,x:4},{m:68,x:5},{m:70,x:6}].map(({m,x}) => <div key={m} data-active={active.includes(m)} style={{position:'absolute',left:x*105-30,top:0,width:60,height:134,border:`4px solid ${C.ink}`,borderRadius:'0 0 12px 12px',background:active.includes(m)?C.lilac:C.ink,color:C.white,display:'flex',alignItems:'end',justifyContent:'center',paddingBottom:12,fontSize:22,fontWeight:800}}>{active.includes(m)?pitch(m):''}</div>)}
  </div>;
}

function LessonVisual({scene,frame}: {scene:Scene;frame:number}) {
  const cue = getSceneCue(scene,frame);
  const shell: React.CSSProperties = {position:'absolute',top:440,left:66,right:66,height:560,...box,padding:'32px 20px',boxSizing:'border-box',textAlign:'center'};
  if (scene.id === 'tempo') return <div data-lesson="true" style={shell}>
    <div style={{fontSize:58,fontWeight:900}}>{cue.tempo} BPM</div>
    <svg width="330" height="330" viewBox="0 0 330 330" style={{display:'block',margin:'0 auto'}}>
      <path d="M115 42 Q165 4 215 42 L266 294 Q165 320 64 294 Z" fill={C.blue} stroke={C.ink} strokeWidth="7"/>
      <g transform={`rotate(${cue.pendulum*27} 165 265)`}><path d="M165 265V57" stroke={C.ink} strokeWidth="10" strokeLinecap="round"/><rect x="143" y="93" width="44" height="48" rx="9" fill={C.coral} stroke={C.ink} strokeWidth="6"/></g>
      <circle cx="165" cy="265" r="16" fill={C.yellow} stroke={C.ink} strokeWidth="6"/>
    </svg>
    <div style={{fontSize:32}}>Same beat. A different speed.</div>
  </div>;
  if (scene.id === 'rhythm') {
    const start = scene.events[0].frame;
    const slot = Math.floor((frame-start)/15);
    return <div data-lesson="true" style={shell}>
      <div style={{fontSize:36,fontWeight:800,marginTop:36}}>TAP · LONG · REST · TAP · TAP · TAP</div>
      <div style={{display:'flex',gap:16,justifyContent:'center',alignItems:'center',height:220}}>{[0,1,2,3,4,5].map(i => <div key={i} style={{width:116,height:i===2?82:116,border:`5px ${i===2?'dashed':'solid'} ${C.ink}`,borderRadius:28,background:i===2?C.cream:slot===i?C.coral:C.yellow,transform:`translateY(${slot===i&&i!==2?-cue.beat*18:0}px)`,display:'grid',placeItems:'center',fontSize:46,fontWeight:900}}>{i===2?'—':'●'}</div>)}</div>
      <div style={{fontSize:34}}>Silence is part of the pattern.</div>
    </div>;
  }
  if (scene.id === 'scale') return <div data-lesson="true" style={shell}>
    <div style={{display:'flex',alignItems:'end',gap:12,height:310,padding:'0 12px'}}>{scene.events.map((e,i) => <div key={i} style={{flex:1,height:90+i*27,background:cue.eventIndex>=i?accents[i%4]:C.cream,border:`5px solid ${C.ink}`,borderRadius:'18px 18px 6px 6px',position:'relative'}}><div style={{position:'absolute',top:-50,width:'100%',fontSize:36,fontWeight:900,transform:`translateY(${cue.eventIndex===i?-cue.beat*12:0}px)`}}>{pitch(e.midi[0])}</div></div>)}</div>
    <div style={{fontSize:36,fontWeight:800,marginTop:48}}>C major · low to high</div>
  </div>;
  if (scene.id === 'melody' || scene.id === 'harmony' || scene.id === 'key') return <div data-lesson="true" style={shell}>
    <svg width="840" height="340" viewBox="0 0 840 340">
      {[110,150,190,230,270].map(y => <line key={y} x1="30" x2="810" y1={y} y2={y} stroke={C.shadow} strokeWidth="4"/>)}
      {scene.events.map((e,i) => {
        const x = 100+i*(640/Math.max(1,scene.events.length-1));
        return <g key={i} opacity={cue.eventIndex < i ? 0.4 : 1} transform={`translate(0 ${cue.eventIndex===i?-cue.beat*10:0})`}>
          {e.midi.map(m => <g key={m}><ellipse cx={x} cy={270-(m-53)*10} rx="29" ry="21" transform={`rotate(-14 ${x} ${270-(m-53)*10})`} fill={cue.eventIndex===i?C.coral:accents[i%4]} stroke={C.ink} strokeWidth="6"/><path d={`M${x+25} ${270-(m-53)*10}v-72`} stroke={C.ink} strokeWidth="7"/></g>)}
          <text x={x} y="325" textAnchor="middle" fontSize="32" fontWeight="800" fill={C.ink}>{scene.id==='harmony'?['C','Am','F'][i]:pitch(e.midi[0])}</text>
        </g>;
      })}
    </svg>
    <div style={{fontSize:36,fontWeight:800,marginTop:10}}>{scene.id==='key'?<span style={{...box,display:'inline-block',padding:'10px 36px',background:cue.eventIndex===3?C.yellow:C.cream}}>⌂ C · home</span>:scene.id==='harmony'?'Chords support a tune':'Follow the musical line'}</div>
  </div>;
  const labels = scene.events[0].midi.map(pitch).join(' + ');
  return <div data-lesson="true" style={shell}>
    <div style={{fontSize:68,fontWeight:900,marginTop:18,letterSpacing:2}}>{labels}</div>
    <Piano active={cue.activeMidi}/>
    <div style={{fontSize:31,marginTop:25,fontWeight:700}}>{scene.id==='note'?'One key. One pitch.':scene.id==='minor'?'E♭ is one semitone below E.':scene.id==='major'?'A bright color—not a rule for mood.':'Press these keys together.'}</div>
  </div>;
}

export function SceneContent({scene,frame}: {scene:Scene;frame:number}) {
  const cue = getSceneCue(scene,frame);
  const index = scenes.indexOf(scene);
  const pair = scene.kind==='pair';
  const hero = scene.kind==='opening'||scene.kind==='ending';
  const enter = Math.min(1, Math.max(0,frame/12));
  const words = scene.narration.split(/\s+/);
  const chunkCount = Math.ceil(words.length/8);
  const speechFrames = narrationFrames(scene);
  const chunk = Math.max(0,Math.min(chunkCount-1,Math.floor((frame-scene.audioStartFrame)/speechFrames*chunkCount)));
  return <AbsoluteFill style={{background:C.cream,color:C.ink,fontFamily:'Arial, Helvetica, sans-serif',overflow:'hidden'}}>
    <div style={{position:'absolute',top:76,left:72,right:72,display:'flex',justifyContent:'space-between',fontSize:25,fontWeight:800,letterSpacing:3}}><span>MUSIC THEORY / BASICS</span><span>{String(index+1).padStart(2,'0')} / 17</span></div>
    <div style={{position:'absolute',top:132,left:72,right:72,height:5,background:C.ink,borderRadius:5}}/>
    <div style={{position:'absolute',top:pair?430:hero?270:202,left:70,right:70,textAlign:'center',opacity:0.15+0.85*enter,transform:`translateY(${(1-enter)*22}px)`}}>
      {pair?<div style={{...box,background:accents[Math.floor(index/3)%4],padding:'62px 30px',fontSize:94,fontWeight:900,lineHeight:1.12,letterSpacing:-4}}>{scene.title.split(' vs. ').map((term,i)=><React.Fragment key={term}>{i>0&&<div style={{fontSize:62,margin:'8px 0'}}> vs. </div>}{term}</React.Fragment>)}</div>:<><h1 style={{fontSize:hero?110:106,fontWeight:900,lineHeight:1.02,letterSpacing:-5,margin:0}}>{scene.title}</h1><div style={{fontSize:hero?47:37,fontWeight:700,marginTop:24,color:C.ink}}>{scene.subtitle}</div>{hero&&<div style={{display:'flex',gap:18,justifyContent:'center',marginTop:55}}>{accents.map((color,i)=><div key={color} style={{width:84,height:84,background:color,border:`5px solid ${C.ink}`,borderRadius:24,display:'grid',placeItems:'center',fontSize:54,transform:`rotate(${i%2?8:-8}deg)`}}>♪</div>)}</div>}</>}
    </div>
    {scene.kind==='lesson'&&<LessonVisual scene={scene} frame={frame}/>}
    <div data-character="prominent" style={{position:'absolute',left:hero?288:pair?333:338.4,top:hero?850:pair?1000:1040,width:360,height:580,transform:`scale(${hero?1.4:pair?1.15:1.12})`,transformOrigin:'top left'}}><Character action={scene.action} frame={frame} speaking={cue.speaking} beat={cue.beat} progress={cue.progress} mouthOpen={cue.mouthOpen}/></div>
    <div data-caption="true" style={{position:'absolute',top:1720,left:76,right:76,minHeight:106,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',fontSize:36,fontWeight:700,lineHeight:1.28}}>{words.slice(chunk*8,(chunk+1)*8).join(' ')}</div>
    <div style={{position:'absolute',left:76,right:76,bottom:54,height:7,borderRadius:8,background:C.shadow}}><div style={{height:'100%',width:`${Math.min(100,100*(frame+1)/scene.durationInFrames)}%`,background:C.ink,borderRadius:8}}/></div>
  </AbsoluteFill>;
}

function TimedScene({scene}: {scene:Scene}) {
  const frame = useCurrentFrame();
  return <><SceneContent scene={scene} frame={frame}/><Sequence from={scene.audioStartFrame} layout="none"><Audio src={staticFile(`audio/${scene.id}-voice.mp3`)}/></Sequence>{scene.events.length>0&&<Audio src={staticFile(`audio/${scene.id}-demo.wav`)}/>}</>;
}

// Each independently previewable scene gets a stable component identity.
export const sceneComponents: Record<string,React.FC> = Object.fromEntries(scenes.map(scene => [scene.id, function StoryboardScene(){return <TimedScene scene={scene}/>;}]));
