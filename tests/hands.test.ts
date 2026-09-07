import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Character} from '../src/Character';

const actions=['wave','introduce','point','play','conduct','tap','listen','rise','home'];
test('both hands remain compact closed fists throughout every gesture',()=>{
  const silhouettes=new Set<string>();
  for(const action of actions) for(const frame of [0,30,75,119]){
    const svg=renderToStaticMarkup(React.createElement(Character,{action,frame,speaking:false}));
    assert.equal((svg.match(/data-hand="fist"/g)??[]).length,2,`${action}: both hands must be fists`);
    assert.doesNotMatch(svg,/data-hand="(?:open|point)"/);
    const hands=[...svg.matchAll(/<g transform="translate\(10 116\)"[^>]*>([\s\S]*?)<\/g>/g)];
    assert.equal(hands.length,2);
    for(const hand of hands){
      const paths=[...hand[1].matchAll(/<path d="([^"]+)"/g)].map(p=>p[1]);
      assert.equal(paths.length,2,'approved fist has only an outline and knuckle separators');
      assert.doesNotMatch(hand[1],/data-thumb=/,'no separate thumb');
      assert.match(paths[1],/^[ML\d\s.\-]+$/,'knuckle separators stay straight, without curled palm lines');
      const path=paths[0];
      silhouettes.add(path);
      const values=path.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
      const ys=values.filter((_,i)=>i%2===1);
      assert.ok(Math.min(...ys)>=-4,'fist stays beyond the cuff');
      assert.ok(Math.max(...ys)<=34,'no extended fingers');
      const after=svg.slice(hand.index!+hand[0].length);
      assert.match(after,/^<path[^>]+data-cuff="true"/,'cuff overlays wrist seam');
    }
  }
  assert.equal(silhouettes.size,1,'all gestures use the same closed-fist silhouette');
});
