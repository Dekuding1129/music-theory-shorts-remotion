import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Character} from '../src/Character';

// In each forearm's local space +Y runs from shoulder through cuff to fingers.
// Absolute M/L/Q hand coordinates must not extend back up into the sleeve.
function handPaths(action:string) {
  const svg=renderToStaticMarkup(React.createElement(Character,{action,frame:30,speaking:false}));
  const hands=[...svg.matchAll(/<g transform="translate\(10 116\)"[^>]*>([\s\S]*?)<\/g>/g)];
  assert.equal(hands.length,2,'both hands must share the wrist-local attachment');
  return hands.map(h=>h[1].match(/<path d="([^"]+)"/)![1]);
}
test('open and pointing fingers extend beyond the wrist, never back over the sleeve',()=>{
  for(const action of ['wave','introduce','point','play','conduct','tap','listen','rise','home']){
    for(const path of handPaths(action)){
      const numbers=path.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
      const ys=numbers.filter((_,i)=>i%2===1);
      assert.ok(Math.min(...ys)>=-4,`${action}: fingers fold back into the sleeve (minY=${Math.min(...ys)})`);
      assert.ok(Math.max(...ys)>=32,`${action}: fingertips must extend outward from the wrist`);
    }
  }
});
