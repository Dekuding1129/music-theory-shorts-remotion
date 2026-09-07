import React from 'react';
import {AbsoluteFill, Composition, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const C = {
  cream: '#FFF8E8', ink: '#161616', hoodie: '#242426', pants: '#343438', skin: '#FFC995', white: '#FFFDF7',
  coral: '#F28D73', yellow: '#F5C85B', blue: '#8DBED0', lilac: '#B8A5D6', green: '#9FC39B', shadow: '#E5D9C2',
};
const font = 'Arial, Helvetica, sans-serif';
const center: React.CSSProperties = {display: 'flex', alignItems: 'center', justifyContent: 'center'};

const pop = (frame: number, fps: number, delay = 0) => spring({frame: Math.max(0, frame - delay), fps, config: {damping: 14, stiffness: 160, mass: 0.65}});
const fade = (frame: number, start: number, end: number) => interpolate(frame, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

function Text({children, size = 54, color = C.ink, weight = 800, style}: {children: React.ReactNode; size?: number; color?: string; weight?: number; style?: React.CSSProperties}) {
  return <div style={{fontFamily: font, fontSize: size, lineHeight: 1.05, fontWeight: weight, color, letterSpacing: -1, ...style}}>{children}</div>;
}

function MusicalNote({x, y, color = C.coral, scale = 1, rotate = 0, delay = 0}: {x: number; y: number; color?: string; scale?: number; rotate?: number; delay?: number}) {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const s = pop(frame, fps, delay);
  return <div style={{position: 'absolute', left: x, top: y, width: 78 * scale, height: 110 * scale, transform: `rotate(${rotate}deg) scale(${s})`, transformOrigin: 'bottom left'}}>
    <div style={{position: 'absolute', left: 50 * scale, top: 0, width: 11 * scale, height: 78 * scale, background: C.ink, borderRadius: 8 * scale, transform: 'rotate(8deg)'}} />
    <div style={{position: 'absolute', left: 55 * scale, top: -3 * scale, width: 38 * scale, height: 12 * scale, background: C.ink, borderRadius: 8 * scale, transform: 'rotate(8deg)'}} />
    <div style={{position: 'absolute', left: 7 * scale, top: 72 * scale, width: 49 * scale, height: 31 * scale, borderRadius: '50%', background: color, border: `${7 * scale}px solid ${C.ink}`, transform: 'rotate(-10deg)'}} />
  </div>;
}

function Character({x = 100, y = 1270, scale = 1, pose = 'point', expression = 'happy'}: {x?: number; y?: number; scale?: number; pose?: 'point'|'explain'|'think'|'wave'|'excited'|'neutral'; expression?: string}) {
  const frame = useCurrentFrame(); const bob = Math.sin(frame / 12) * 2;
  const hand = pose === 'point' ? {transform: 'rotate(-16deg)', right: -115, top: 235, width: 150} : pose === 'explain' ? {transform: 'rotate(-35deg)', right: -110, top: 275, width: 130} : pose === 'wave' ? {transform: 'rotate(-48deg)', left: -72, top: 220, width: 120} : pose === 'excited' ? {transform: 'rotate(-65deg)', right: -84, top: 210, width: 100} : pose === 'think' ? {transform: 'rotate(-35deg)', right: 28, top: 230, width: 55} : {right: -40, top: 295, width: 65};
  const mouth = expression === 'sad' ? '⌣' : expression === 'surprised' ? 'o' : expression === 'think' ? '—' : '⌣';
  const motion = pose === 'point'
    ? `translateX(${Math.sin(frame / 9) * 4}px) rotate(${Math.sin(frame / 14) * 1.5}deg)`
    : pose === 'explain'
      ? `translateY(${Math.sin(frame / 8) * 4}px) rotate(${Math.sin(frame / 18) * 1.2}deg)`
      : pose === 'wave'
        ? `translateX(${Math.sin(frame / 5) * 5}px) rotate(${Math.sin(frame / 7) * 2.5}deg)`
        : pose === 'excited'
          ? `translateY(${Math.abs(Math.sin(frame / 6)) * -9}px) scale(${1 + Math.abs(Math.sin(frame / 6)) * 0.025})`
          : `translateY(${Math.sin(frame / 15) * 2}px) rotate(${Math.sin(frame / 20) * 1}deg)`;
  return <div style={{position: 'absolute', left: x, top: y + bob, width: 300 * scale, height: 560 * scale, transform: `scale(${scale})`, transformOrigin: 'top left'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 285, height: 560, overflow: 'hidden', zIndex: 20, pointerEvents: 'none'}}><img src={staticFile('character.png')} alt="Animated character" style={{position: 'absolute', width: 228, maxWidth: 'none', left: 22, top: 0, transform: motion, transformOrigin: '50% 90%'}} /></div>
    <div style={{opacity: 0}}>
      <div style={{position: 'absolute', left: -8, top: 24, width: 165, height: 58, background: C.ink, borderRadius: '55% 45% 42% 35%', transform: 'rotate(-5deg)'}} />
      <div style={{position: 'absolute', left: 18, top: 34, width: 125, height: 48, background: C.ink, borderRadius: '45% 55% 35% 50%', transform: 'rotate(5deg)'}} />
      <div style={{position: 'absolute', left: 32, top: 82, width: 14, height: 28, borderRadius: 10, background: C.ink}} />
      <div style={{position: 'absolute', right: 32, top: 82, width: 14, height: 28, borderRadius: 10, background: C.ink}} />
      <div style={{position: 'absolute', left: 57, top: 126, fontFamily: font, fontSize: 31, fontWeight: 700, color: C.ink}}>{mouth}</div>
    <div style={{position: 'absolute', left: 48, top: 180, width: 210, height: 220, borderRadius: '35px 35px 50px 50px', background: C.hoodie, border: `8px solid ${C.ink}`, zIndex: 2}}>
      <div style={{position: 'absolute', left: 72, top: 0, width: 65, height: 42, borderRadius: '50%', border: `8px solid ${C.ink}`, borderBottom: 0}} />
      <div style={{position: 'absolute', left: 70, top: 45, width: 7, height: 57, background: C.ink, borderRadius: 5}} />
      <div style={{position: 'absolute', right: 70, top: 45, width: 7, height: 57, background: C.ink, borderRadius: 5}} />
      <div style={{position: 'absolute', left: 63, bottom: 36, width: 84, height: 30, borderRadius: 8, border: `5px solid ${C.ink}`}} />
    </div>
    <div style={{position: 'absolute', left: 66, top: 365, width: 82, height: 155, background: C.pants, border: `8px solid ${C.ink}`, borderRadius: '8px 8px 20px 20px', zIndex: 1}} />
    <div style={{position: 'absolute', left: 155, top: 365, width: 82, height: 155, background: C.pants, border: `8px solid ${C.ink}`, borderRadius: '8px 8px 20px 20px', zIndex: 1}} />
    <div style={{position: 'absolute', left: 44, top: 498, width: 107, height: 42, background: C.white, border: `7px solid ${C.ink}`, borderRadius: '40% 20% 45% 35%', transform: 'rotate(-4deg)'}} />
    <div style={{position: 'absolute', left: 151, top: 498, width: 107, height: 42, background: C.white, border: `7px solid ${C.ink}`, borderRadius: '20% 40% 35% 45%', transform: 'rotate(4deg)'}} />
    <div style={{position: 'absolute', left: 37, height: 30, borderRadius: 22, background: C.hoodie, border: `8px solid ${C.ink}`, ...hand}} />
    {pose === 'point' && <div style={{position: 'absolute', right: -118, top: 231, width: 34, height: 34, borderRadius: '50%', background: C.skin, border: `7px solid ${C.ink}`, zIndex: 4}} />}
    {pose === 'wave' && <div style={{position: 'absolute', left: -90, top: 195, width: 47, height: 50, borderRadius: '45%', background: C.skin, border: `7px solid ${C.ink}`, zIndex: 4}} />}
    </div>
  </div>;
}

function Bubble({children, x, y, color = C.white, width = 360}: {children: React.ReactNode; x: number; y: number; color?: string; width?: number}) {
  return <div style={{position: 'absolute', left: x, top: y, width, minHeight: 100, padding: '26px 24px', borderRadius: 28, background: color, border: `7px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.shadow}`, textAlign: 'center'}}>{children}</div>;
}

function Header({kicker}: {kicker: string}) { return <Text size={27} weight={800} style={{position: 'absolute', top: 80, left: 74, letterSpacing: 3, color: C.coral}}>{kicker}</Text>; }
function SceneFrame({children}: {children: React.ReactNode}) { return <AbsoluteFill style={{background: C.cream, fontFamily: font, overflow: 'hidden'}}>{children}</AbsoluteFill>; }

function TitleScene() {
  const f = useCurrentFrame();
  return <SceneFrame><Header kicker="MUSIC THEORY • 01"/><div style={{position: 'absolute', top: 180, left: 70, right: 70, textAlign: 'center', transform: `translateY(${interpolate(f,[0,20],[30,0],{extrapolateRight:'clamp'})}px)`, opacity: fade(f,0,16)}}><Text size={72}>5 MUSIC TERMS</Text><Text size={72}>EVERY BEGINNER</Text><Text size={72} color={C.coral}>SHOULD KNOW</Text></div><Character x={355} y={770} scale={0.92} pose="explain" expression="happy"/><MusicalNote x={125} y={720} scale={0.72} color={C.yellow} rotate={-8} delay={5}/><MusicalNote x={760} y={695} scale={0.6} color={C.blue} rotate={12} delay={9}/><div style={{position: 'absolute', top: 1390, left: 170, width: 740, height: 210, borderRadius: 36, border: `7px solid ${C.ink}`, background: C.white, ...center, gap: 55}}><Text size={78} color={C.coral}>♫</Text><Text size={52}>notes • chords • rhythm</Text></div></SceneFrame>;
}

function Panel({x, title, color, children}: {x: number; title: string; color: string; children: React.ReactNode}) { return <div style={{position: 'absolute', left: x, top: 470, width: 430, height: 700, background: C.white, border: `8px solid ${C.ink}`, borderRadius: 38, boxShadow: `0 12px 0 ${C.shadow}`}}><div style={{position: 'absolute', top: 24, left: 25, right: 25, height: 78, borderRadius: 20, background: color, ...center}}><Text size={45}>{title}</Text></div>{children}</div>; }
function Explanation({children}: {children: React.ReactNode}) { return <div style={{position: 'absolute', bottom: 110, left: 60, right: 60, textAlign: 'center'}}><Text size={35} color={C.ink}>{children}</Text></div>; }

function NoteChord() { return <SceneFrame><Header kicker="MUSIC THEORY • 02"/><Text size={64} style={{position: 'absolute', top: 160, left: 70}}>ONE OR MANY?</Text><Character x={390} y={1180} scale={0.48} pose="point" expression="happy"/><Panel x={62} title="NOTE" color={C.yellow}><MusicalNote x={170} y={680} color={C.coral} scale={1.35} delay={8}/><Text size={30} style={{position: 'absolute', top: 370, left: 70, right: 70, textAlign: 'center'}}>one sound</Text></Panel><Panel x={588} title="CHORD" color={C.blue}><MusicalNote x={80} y={670} color={C.coral} scale={0.78} rotate={-8} delay={9}/><MusicalNote x={177} y={630} color={C.yellow} scale={0.78} rotate={4} delay={13}/><MusicalNote x={270} y={680} color={C.lilac} scale={0.78} rotate={15} delay={17}/><Text size={30} style={{position: 'absolute', top: 370, left: 55, right: 55, textAlign: 'center'}}>notes together</Text></Panel><Explanation>ONE SOUND <span style={{color: C.coral}}>vs.</span> NOTES TOGETHER</Explanation></SceneFrame>; }

function MelodyHarmony() { return <SceneFrame><Header kicker="MUSIC THEORY • 03"/><Text size={64} style={{position: 'absolute', top: 160, left: 70}}>THE TUNE + ITS SUPPORT</Text><Character x={390} y={1180} scale={0.48} pose="explain" expression="happy"/><Panel x={62} title="MELODY" color={C.yellow}><svg width="350" height="260" style={{position:'absolute',top:260,left:40}}><path d="M20 190 C70 90 115 210 160 100 S250 55 325 120" fill="none" stroke={C.coral} strokeWidth="15" strokeLinecap="round"/><circle cx="20" cy="190" r="18" fill={C.white} stroke={C.ink} strokeWidth="7"/><circle cx="160" cy="100" r="18" fill={C.white} stroke={C.ink} strokeWidth="7"/><circle cx="325" cy="120" r="18" fill={C.white} stroke={C.ink} strokeWidth="7"/></svg><Text size={30} style={{position:'absolute',top:500,left:40,right:40,textAlign:'center'}}>one flowing tune</Text></Panel><Panel x={588} title="HARMONY" color={C.blue}><div style={{position:'absolute',top:275,left:55,right:55}}>{[0,1,2].map(i=><div key={i} style={{height:56,borderBottom:`5px solid ${C.ink}`,position:'relative'}}><MusicalNote x={50+i*35} y={-60+i*9} color={[C.coral,C.yellow,C.lilac][i]} scale={0.44} delay={8+i*4}/></div>)}</div><Text size={30} style={{position:'absolute',top:500,left:35,right:35,textAlign:'center'}}>notes underneath</Text></Panel><Explanation>MAIN TUNE <span style={{color:C.coral}}>vs.</span> SUPPORTING NOTES</Explanation></SceneFrame>; }

function RhythmTempo() { return <SceneFrame><Header kicker="MUSIC THEORY • 04"/><Text size={64} style={{position:'absolute',top:160,left:70}}>PATTERN OR SPEED?</Text><Character x={390} y={1180} scale={0.48} pose="point" expression="happy"/><Panel x={62} title="RHYTHM" color={C.yellow}><div style={{position:'absolute',top:330,left:60,right:60,height:130,display:'flex',alignItems:'center',justifyContent:'space-between'}}>{[1,0.6,1.35,0.65,1].map((s,i)=><div key={i} style={{width:38,height:38* s,borderRadius:'50%',background:i%2?C.blue:C.coral,border:`6px solid ${C.ink}`}}/> )}</div><div style={{position:'absolute',top:480,left:65,right:65,borderTop:`8px dashed ${C.ink}`}}/><Text size={30} style={{position:'absolute',top:535,left:45,right:45,textAlign:'center'}}>the beat pattern</Text></Panel><Panel x={588} title="TEMPO" color={C.blue}><div style={{position:'absolute',top:275,left:125,width:150,height:230,border:`8px solid ${C.ink}`,borderRadius:'80% 80% 20% 20%',background:C.white}}><div style={{position:'absolute',left:68,top:35,width:8,height:160,background:C.ink,transform:'rotate(22deg)',transformOrigin:'bottom'}}/><div style={{position:'absolute',left:52,top:26,width:42,height:42,borderRadius:'50%',background:C.coral,border:`6px solid ${C.ink}`}}/><div style={{position:'absolute',bottom:-20,left:20,right:20,height:20,background:C.ink,borderRadius:10}}/></div><Text size={30} style={{position:'absolute',top:535,left:45,right:45,textAlign:'center'}}>how fast it goes</Text></Panel><Explanation>BEAT PATTERN <span style={{color:C.coral}}>vs.</span> SPEED</Explanation></SceneFrame>; }

function MajorMinor() { return <SceneFrame><Header kicker="MUSIC THEORY • 05"/><Text size={64} style={{position:'absolute',top:160,left:70}}>HOW DOES IT FEEL?</Text><Character x={390} y={1180} scale={0.48} pose="explain" expression="happy"/><Panel x={62} title="MAJOR" color={C.yellow}><div style={{position:'absolute',top:285,left:125,width:180,height:180,borderRadius:'50%',background:C.yellow,border:`8px solid ${C.ink}`,...center}}><Text size={96}>☀</Text></div><Text size={30} style={{position:'absolute',top:520,left:35,right:35,textAlign:'center'}}>bright + open</Text></Panel><Panel x={588} title="MINOR" color={C.lilac}><div style={{position:'absolute',top:285,left:125,width:180,height:180,borderRadius:'50%',background:C.ink,border:`8px solid ${C.ink}`,...center}}><Text size={90} color={C.white}>☾</Text></div><Text size={30} style={{position:'absolute',top:520,left:35,right:35,textAlign:'center'}}>calm + emotional</Text></Panel><Explanation>BRIGHTER FEEL <span style={{color:C.coral}}>vs.</span> DARKER FEEL</Explanation></SceneFrame>; }

function ScaleKey() { return <SceneFrame><Header kicker="MUSIC THEORY • 06"/><Text size={64} style={{position:'absolute',top:160,left:70}}>ORDER OR HOME?</Text><Character x={390} y={1180} scale={0.48} pose="point" expression="happy"/><Panel x={62} title="SCALE" color={C.yellow}><div style={{position:'absolute',top:330,left:48,right:48,height:200,display:'flex',alignItems:'end',justifyContent:'center',gap:6}}>{[70,100,130,160,190,160,130,100].map((h,i)=><div key={i} style={{width:30,height:h,borderRadius:'12px 12px 0 0',background:i===4?C.coral:C.blue,border:`6px solid ${C.ink}`,position:'relative'}}><div style={{position:'absolute',top:-25,left:-6,width:30,height:30,borderRadius:'50%',background:C.white,border:`5px solid ${C.ink}`}}/></div>)}</div><Text size={30} style={{position:'absolute',top:550,left:35,right:35,textAlign:'center'}}>notes in order</Text></Panel><Panel x={588} title="KEY" color={C.blue}><div style={{position:'absolute',top:335,left:55,right:55,height:150,borderTop:`6px solid ${C.ink}`,borderBottom:`6px solid ${C.ink}`}}>{[20,55,90,125].map(y=><div key={y} style={{position:'absolute',top:y,left:0,right:0,borderTop:`3px solid ${C.ink}`}}/>)}<div style={{position:'absolute',left:150,top:20,width:40,height:40,borderRadius:'50%',background:C.coral,border:`7px solid ${C.ink}`}}/></div><Text size={30} style={{position:'absolute',top:550,left:35,right:35,textAlign:'center'}}>one tonal home</Text></Panel><Explanation>ORDERED NOTES <span style={{color:C.coral}}>vs.</span> TONAL CENTER</Explanation></SceneFrame>; }

function EndCard() { return <SceneFrame><Header kicker="KEEP GOING • 07"/><div style={{position:'absolute',top:245,left:70,right:70,textAlign:'center'}}><Text size={82}>MORE MUSIC</Text><Text size={82} color={C.coral}>BASICS?</Text><div style={{margin:'35px auto 0',width:300,padding:'18px 24px',borderRadius:20,background:C.yellow,border:`7px solid ${C.ink}`}}><Text size={48}>PART 2</Text></div></div><Character x={375} y={840} scale={0.9} pose="wave" expression="happy"/><MusicalNote x={160} y={915} color={C.blue} scale={0.55} rotate={-15} delay={7}/><MusicalNote x={790} y={955} color={C.coral} scale={0.62} rotate={15} delay={11}/><div style={{position:'absolute',bottom:100,left:70,right:70,textAlign:'center'}}><Text size={28} weight={600} style={{letterSpacing:2}}>SIMPLE IDEAS • BIGGER MUSIC</Text></div></SceneFrame>; }

export const RemotionRoot: React.FC = () => <><Composition id="MusicTheoryShorts" component={MusicTheoryVideo} durationInFrames={7 * 120} fps={30} width={1080} height={1920}/><Composition id="Scene1" component={TitleScene} durationInFrames={120} fps={30} width={1080} height={1920}/></>;
function MusicTheoryVideo() { return <AbsoluteFill>{[TitleScene,NoteChord,MelodyHarmony,RhythmTempo,MajorMinor,ScaleKey,EndCard].map((Component,i)=><Sequence key={i} from={i*120} durationInFrames={120}><Component/></Sequence>)}</AbsoluteFill>; }
