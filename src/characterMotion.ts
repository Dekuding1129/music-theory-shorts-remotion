export function motionFor(action: string, frame: number, speaking: boolean, beat = 0, progress = 0, mouthOpen?: number) {
  const t = frame / 30;
  const gentle = Math.sin(t * 2.4);
  const gesture = Math.sin(t * 4.8);
  const reach = Math.sin(Math.min(1, Math.max(0, t / .55)) * Math.PI / 2);
  let armLeft = 9 + gentle * 3;
  let armRight = -10 - gentle * 4;
  if (action === 'wave') { armLeft = 145 + gesture * 19; armRight = -18 + gentle * 6; }
  if (action === 'introduce') { armLeft = 30 + gentle * 12; armRight = -68 * reach + gesture * 9; }
  if (action === 'point') { armRight = -104 * reach + gentle * 6; armLeft = 18 + gesture * 3; }
  if (action === 'play') { armRight = -74 + beat * 18 + gentle * 3; armLeft = 42 + beat * 12; }
  if (action === 'conduct') { armRight = -82 + gesture * 20 + beat * 10; armLeft = 56 - gesture * 14; }
  if (action === 'tap') { armRight = -60 + beat * 25 + gentle * 3; armLeft = 34 + beat * 8; }
  if (action === 'listen') { armLeft = 142 + gentle * 4; armRight = -24 + gentle * 9; }
  if (action === 'rise') { armRight = -50 - progress * 78 + gentle * 3; armLeft = 21 + gentle * 4; }
  if (action === 'home') { armRight = -90 + progress * 60 + gentle * 4; armLeft = 35 + gentle * 5; }
  return {armLeft, armRight, head: gentle * 2.3 + (action === 'listen' ? -6 : 0),
    breath: Math.sin(t * 2) * 1.8, foot: action === 'tap' || action === 'conduct' ? -beat * 11 : Math.sin(t*1.6)*1.1,
    blink: frame % 113 >= 104 && frame % 113 <= 109,
    mouth: speaking ? (mouthOpen === undefined ? 2 + Math.abs(Math.sin(t*17)) * 7 : Math.max(0, Math.min(1, mouthOpen)) * 10) : 0};
}
