import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scenes,FPS,getSceneCue} from '../src/storyboard';
const manifest=JSON.parse(readFileSync('public/audio/manifest.json','utf8'));

test('every scene fits measured narration and leaves a gap before music',()=>{
  assert.equal(manifest.scenes.length,17);
  for(const scene of scenes){
    const audio=manifest.scenes.find((s:{id:string})=>s.id===scene.id);
    assert.equal(audio.narration,scene.narration);
    const end=scene.audioStartFrame+Math.ceil(audio.voiceDurationSeconds*FPS);
    assert.ok(scene.durationInFrames>=end+9,scene.id+' cuts off speech');
    if(scene.events.length) assert.ok(scene.events[0].frame>=end+9,scene.id+' music overlaps speech');
    assert.equal(getSceneCue(scene,end).speaking,false,scene.id+' lips continue after recorded voice');
  }
});

test('mouth cues track recorded silence rather than an estimated word count',()=>{
  for(const scene of scenes){
    const audio=manifest.scenes.find((s:{id:string})=>s.id===scene.id);
    assert.equal(getSceneCue(scene,0).mouthOpen,0);
    for(const relative of [0,20,40]){
      assert.equal(getSceneCue(scene,scene.audioStartFrame+relative).mouthOpen,audio.mouthCues[relative]??0);
    }
  }
});
