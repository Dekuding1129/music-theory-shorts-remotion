import React from 'react';
import {staticFile} from 'remotion';
import {motionFor} from './characterMotion';

const ink = '#161616';
const skin = '#FFC995';
function Arm({side, angle}: {side: 'left'|'right'; angle:number}) {
  const x=side==='left'?86:200;
  return <g transform={`rotate(${angle} ${x} 238)`} data-limb={side}>
    <g transform={`translate(${x} 238) scale(${side==='left'?-1:1} 1)`} stroke={ink} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-10 -5 Q14 -12 26 15 L33 86 Q35 105 15 112 L-5 105 Q2 75 -11 32Z" fill="#242426"/>
      {/* Every gesture uses the same closed fist; only the arm moves. */}
      <g transform="translate(10 116)" data-hand="fist" strokeWidth={3.5}>
        {/* Four rounded knuckles define the outline, not a featureless oval. */}
        <path d="M-10 -3 L10 -3 L12 7 Q19 9 19 16 L19 25 Q19 31 14 31 Q10 31 10 28 Q10 33 5 33 Q1 33 1 29 Q1 34 -4 34 Q-9 34 -9 30 Q-9 33 -14 31 Q-19 29 -18 24 L-18 13 Q-18 7 -11 7 Z" fill={skin}/>
        <path d="M-9 30 L-9 26 M1 29 L1 24 M10 28 L10 23" fill="none" strokeWidth={2.5}/>
      </g>
      <path d="M-3 98 L29 104 L25 117 L-5 112Z" fill="#292929" data-cuff="true"/>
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
        <Arm side="left" angle={m.armLeft}/>
        <Arm side="right" angle={m.armRight}/>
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
