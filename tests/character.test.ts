import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {motionFor} from '../src/characterMotion';

test('every requested gesture has independent limb and head motion', () => {
  for (const action of ['wave','introduce','point','play','conduct','tap','listen','rise','home']) {
    const a = motionFor(action, 14, false, 0.2, 0.2);
    const b = motionFor(action, 37, false, 0.8, 0.7);
    assert.notEqual(a.armRight, b.armRight, action);
    assert.notEqual(a.head, b.head, action);
    assert.equal(a.mouth, 0, 'silent character does not lip-sync');
  }
});
test('speech and beat drive mouth and foot independently', () => {
  assert.ok(motionFor('tap', 8, true, 1).mouth > 0);
  assert.notEqual(motionFor('tap', 8, false, 0).foot, motionFor('tap', 8, false, 1).foot);
  assert.notDeepEqual(motionFor('wave', 20, false), motionFor('point', 20, false));
});
test('decoded audio energy controls lip movement, including silent pauses', () => {
  assert.equal(motionFor('point', 8, true, 0, 0, 0).mouth, 0);
  assert.ok(motionFor('point', 8, true, 0, 0, 0.8).mouth > 0);
});

test('original artwork is segmented into transparent animation assets', () => {
  for (const part of ['head','torso','leg-left','leg-right']) {
    assert.ok(existsSync(`public/character-rig/${part}.png`), part);
  }
});
