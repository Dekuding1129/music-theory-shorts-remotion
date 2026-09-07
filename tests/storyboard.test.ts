import test from 'node:test';
import assert from 'node:assert/strict';

import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFile} from 'node:fs/promises';

test('rendered scenes isolate terms, show the character and replace active keys', async () => {
  const views = await import('../src/Scenes').catch(() => null);
  assert.ok(views, 'scene renderer required');
  const {scenes} = await load();
  assert.deepEqual(Object.keys(views.sceneComponents), ids);
  for (const scene of scenes) {
    const html = renderToStaticMarkup(createElement(views.SceneContent, {scene, frame: scene.events[0]?.frame ?? 45}));
    assert.ok(html.includes('data-character="prominent"'), scene.id);
    assert.ok(html.includes('data-caption="true"'), scene.id);
    assert.equal(html.includes('data-lesson="true"'), scene.kind === 'lesson', scene.id);
    if (scene.kind === 'pair') assert.ok(!html.includes('data-piano'));
  }
  const note = scenes.find(s => s.id === 'note')!;
  const before = renderToStaticMarkup(createElement(views.SceneContent,{scene: note, frame: note.events[0].frame-1}));
  const during = renderToStaticMarkup(createElement(views.SceneContent,{scene: note, frame: note.events[0].frame}));
  assert.equal(before.includes('data-active="true"'), false);
  assert.equal((during.match(/data-active="true"/g) ?? []).length, 1);
  const root = await import('../src/Root');
  const tree = root.RemotionRoot({}) as any;
  const compositions = tree.props.children.flat();
  assert.equal(compositions.length, 19);
  assert.equal(compositions[0].props.durationInFrames, scenes.reduce((n,s) => n+s.durationInFrames,0));
  const video = root.MusicTheoryVideo();
  let cursor = 0;
  for (const sequence of video.props.children) {
    assert.equal(sequence.props.from,cursor);
    cursor += sequence.props.durationInFrames;
  }
  const source = await readFile(new URL('../src/Scenes.tsx', import.meta.url),'utf8');
  assert.ok(source.includes('-voice.mp3'));
  assert.ok(source.includes('-demo.wav'));
});

test('pair titles use vs. and rhythm includes a visibly longer sound', async () => {
  const {scenes} = await load();
  assert.ok(scenes.filter(s => s.kind === 'pair').every(s => s.title.includes(' vs. ')));
  assert.ok(scenes.find(s => s.id === 'rhythm')!.events.some(e => e.duration >= 0.4));
  const {SceneContent} = await import('../src/Scenes');
  const rhythm = scenes.find(s => s.id === 'rhythm')!;
  assert.ok(renderToStaticMarkup(createElement(SceneContent,{scene:rhythm,frame:45})).includes('LONG'));
});

test('character scales to each scene role and frame zero retains the heading', async () => {
  const {scenes} = await load();
  const {SceneContent} = await import('../src/Scenes');
  for (const [id,scale,top] of [['opening',1.4,850],['ending',1.4,850],['note-chord',1.15,1000],['note',1.12,1040]] as const) {
    const html = renderToStaticMarkup(createElement(SceneContent,{scene:scenes.find(s=>s.id===id)!,frame:0}));
    assert.ok(html.includes(`transform:scale(${scale})`), id);
    assert.ok(html.includes(`top:${top}px`), id);
    assert.ok(html.includes('opacity:0.15'), id);
  }
});

const ids = ['opening','note-chord','note','chord','melody-harmony','melody','harmony','rhythm-tempo','rhythm','tempo','major-minor','major','minor','scale-key','scale','key','ending'];
const load = () => import('../src/storyboard');

test('musical demos follow speech and preserve pitch, rest and tempo timing', async () => {
  const {scenes, FPS} = await load();
  const scene = (id: string) => scenes.find(s => s.id === id)!;
  for (const s of scenes.filter(s => s.kind === 'lesson')) {
    assert.ok(s.events.length > 0, `${s.id} needs a demo`);
    const speechEnd = s.audioStartFrame + (await import('../src/audioTiming')).narrationFrames(s,FPS);
    assert.ok(s.events[0].frame >= speechEnd + 8);
    assert.ok(Math.max(...s.events.map(e => e.frame + e.duration * FPS)) < s.durationInFrames);
  }
  assert.deepEqual(scene('note').events[0].midi, [60]);
  assert.deepEqual(scene('chord').events[0].midi, [60,64,67]);
  assert.deepEqual(scene('major').events[0].midi, [60,64,67]);
  assert.deepEqual(scene('minor').events[0].midi, [60,63,67]);
  assert.equal(scene('major').events[0].duration, scene('minor').events[0].duration);
  assert.deepEqual(scene('scale').events.map(e => e.midi[0]), [60,62,64,65,67,69,71,72]);
  const tempo = scene('tempo').events;
  assert.deepEqual(tempo.slice(1).map((e,i) => e.frame - tempo[i].frame), [30,30,30,15,15,15]);
  const rhythm = scene('rhythm').events;
  assert.ok(rhythm.some((e,i) => i > 0 && e.frame - rhythm[i-1].frame > 20), 'audible rest');
  assert.deepEqual(scene('key').events.at(-1)!.midi, [60]);
});

test('motion cues use actual event windows and replace tempo at the shared boundary', async () => {
  const module = await load();
  assert.equal(typeof module.getSceneCue, 'function', 'shared motion cue function required');
  const note = module.scenes.find(s => s.id === 'note')!;
  const start = note.events[0].frame;
  assert.deepEqual(module.getSceneCue(note,start-1).activeMidi, []);
  assert.deepEqual(module.getSceneCue(note,start).activeMidi, [60]);
  assert.deepEqual(module.getSceneCue(note,start+36).activeMidi, []);
  assert.equal(module.getSceneCue(note,12).speaking, true);
  assert.equal(module.getSceneCue(note,start).speaking, false);
  const rhythm = module.scenes.find(s => s.id === 'rhythm')!;
  assert.equal(module.getSceneCue(rhythm,rhythm.events[0].frame+30).beat, 0);
  const tempo = module.scenes.find(s => s.id === 'tempo')!;
  const boundary = tempo.events[3].frame;
  assert.equal(module.getSceneCue(tempo,boundary-1).tempo, 60);
  assert.equal(module.getSceneCue(tempo,boundary).tempo, 120);
  assert.equal(module.getSceneCue(tempo,boundary).beat, 1);
  assert.equal(module.getSceneCue(tempo,boundary+15).beat, 1);
  const scale = module.scenes.find(s => s.id === 'scale')!;
  assert.equal(module.getSceneCue(scale,scale.events[7].frame).progress, 1);
});

test('storyboard follows all 17 approved single-term scenes', async () => {
  const module = await load().catch(() => null);
  assert.ok(module, 'The revised storyboard module must exist');
  assert.equal(module.FPS, 30);
  assert.deepEqual(module.scenes.map(s => s.id), ids);
  assert.equal(module.scenes.filter(s => s.kind === 'pair').length, 5);
  for (const scene of module.scenes) {
    assert.ok(scene.narration.length > 0);
    assert.equal(scene.audioStartFrame, 12);
    assert.ok(scene.durationInFrames >= 120 && scene.durationInFrames <= 330, scene.id);
    if (scene.kind === 'pair') { assert.equal(scene.subtitle, ''); assert.deepEqual(scene.events, []); }
  }
});
