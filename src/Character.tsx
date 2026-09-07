import React from 'react';
import {staticFile} from 'remotion';
import {motionFor} from './characterMotion';

const ink = '#161616';
const skin = '#FFC995';
function Arm({side, angle, point}: {side: 'left'|'right'; angle:number; point:boolean}) {
  const x=side==='left'?86:200;
  return <g transform={`rotate(${angle} ${x} 238)`} data-limb={side}>
    <g transform={`translate(${x} 238) scale(${side==='left'?-1:1} 1)`} stroke={ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-10 -5 Q14 -12 26 15 L33 86 Q35 105 15 112 L-5 105 Q2 75 -11 32Z" fill="#242426"/>
      {/* +Y follows the forearm outward. Wrist first, palm next, fingertips last.
          Both hands inherit the arm mirror/rotation instead of pointing back into it. */}
      <g transform="translate(10 116)" data-hand={point?'point':'open'}>
        {point ? <>
          <path d="M-9 -3 L9 -3 L12 10 L15 15 Q19 20 15 24 L8 28 L8 47 Q8 53 3 53 Q-2 53 -2 47 L-2 28 L-10 28 Q-18 26 -18 18 L-19 10 Q-18 6 -14 8 L-9 13 Z" fill={skin}/>
          <path d="M-10 18 L1 20 M-10 24 L0 25" fill="none" strokeWidth={2.5}/>
        </> : <>
          <path d="M-9 -3 L9 -3 L12 11 L19 23 Q22 28 18 30 Q15 32 12 27 L10 23 L11 37 Q11 42 7 42 Q3 42 3 37 L2 27 L2 42 Q2 47 -2 47 Q-6 47 -6 42 L-6 27 L-8 39 Q-9 44 -13 42 Q-16 41 -15 36 L-13 20 L-20 16 Q-24 13 -23 9 Q-21 5 -18 7 L-11 12 Z" fill={skin}/>
          <path d="M-9 18 Q-3 13 5 18" fill="none" strokeWidth={2.5}/>
        </>}
      </g>
      {/* Draw the cuff over the wrist seam, never over the fingers. */}
      <path d="M-3 98 L29 104 L25 117 L-5 112Z" fill="#292929"/>
    </g>
  </g>;
}

/** Original reference pixels for head/hoodie/trousers/shoes, independently rigged.
 * No whole-PNG bounce: shoulder pivots, head tilt, eyelids, mouth and foot are distinct. */
export function Character({action, frame, speaking, beat=0, progress=0, mouthOpen}: {action:string;frame:number;speaking:boolean;beat?:number;progress?:number;mouthOpen?:number}) {
  const m=motionFor(action,frame,speaking,beat,progress,mouthOpen);
  const part=(name:string,x:number,y:number,w:number,h:number)=><image href={staticFile(`character-rig/${name}.png`)} x={x} y={y} width={w} height={h}/>;
  return <svg viewBox="0 0 360 580" width="360" height="580" aria-label={`Original hoodie character ${action}`} style={{overflow:'visible'}}>
    <ellipse cx="181" cy="548" rx="93" ry="13" fill="#E5D9C2"/>
    <g transform="translate(72 24) scale(.76)">
      <g transform={`rotate(${m.foot} 92 435)`}>{part('leg-left',30,413,113,262)}</g>
      {part('leg-right',142,413,110,262)}
      <g transform={`translate(0 ${m.breath})`}>
        {/* Original torso extends beneath pivoting sleeves so no shoulder gaps appear. */}
        <path d="M84 234 Q140 198 203 232 L204 407 L76 407Z" fill="#242426" stroke={ink} strokeWidth={5}/>
        <Arm side="left" angle={m.armLeft} point={false}/>
        <Arm side="right" angle={m.armRight} point={action==='point'||action==='rise'}/>
        {part('torso',73,195,139,230)}
        <g transform={`rotate(${m.head} 143 195)`}>
          {part('head',40,12,205,193)}
          {m.blink ? <g fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round"><path d="M105 138 Q112 141 119 138"/><path d="M165 138 Q172 141 179 138"/></g> : <g fill={ink}><ellipse cx="113" cy="137" rx="7.5" ry="12"/><ellipse cx="173" cy="137" rx="7.5" ry="12"/></g>}
          {m.mouth>0 ? <g><ellipse cx="143" cy="175" rx="12" ry={m.mouth} fill={ink}/><ellipse cx="143" cy={177+m.mouth/3} rx="6" ry={m.mouth*.25} fill="#F28D73"/></g> : <path d="M128 171 Q143 184 158 171" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round"/>}
        </g>
      </g>
    </g>
  </svg>;
}
