import {mouthCue, narrationFrames} from './audioTiming';
export const FPS = 30;
export type MusicalEvent = {frame: number; midi: number[]; duration: number; kind?: 'tone' | 'click' | 'drum'};
export type Scene = {id: string; title: string; subtitle: string; narration: string; durationInFrames: number; audioStartFrame: number; events: MusicalEvent[]; action: string; kind: 'opening' | 'pair' | 'lesson' | 'ending'};
const card = (id: string, title: string, subtitle: string, narration: string, action: string, kind: Scene['kind'] = 'lesson'): Scene => ({id, title, subtitle, narration, action, kind, durationInFrames: Math.max(120, 12 + narrationFrames({id,narration},FPS) + 18), audioStartFrame: 12, events: []});
export const scenes: Scene[] = [
  card('opening', '5 Music Theory Pairs', 'Learn the difference', 'Let’s clear up five music theory pairs—one idea at a time.', 'wave', 'opening'),
  card('note-chord', 'Note vs. Chord', '', 'First: note and chord.', 'introduce', 'pair'),
  card('note', 'Note', 'One musical pitch', 'A note represents a musical pitch. Here’s one C.', 'point'),
  card('chord', 'Chord', 'Notes sounding together', 'A chord combines notes. These three notes sound together.', 'play'),
  card('melody-harmony', 'Melody vs. Harmony', '', 'Next: melody and harmony.', 'introduce', 'pair'),
  card('melody', 'Melody', 'A tune, one note at a time', 'A melody is a sequence of notes that forms a tune.', 'conduct'),
  card('harmony', 'Harmony', 'Support and color', 'Harmony is how pitches combine. Chords can give a tune support and color.', 'conduct'),
  card('rhythm-tempo', 'Rhythm vs. Tempo', '', 'Now: rhythm and tempo.', 'introduce', 'pair'),
  card('rhythm', 'Rhythm', 'A pattern of sounds and silences', 'Rhythm is the pattern of sounds and silences over time.', 'tap'),
  card('tempo', 'Tempo', 'The speed of the beat', 'Tempo tells us how fast the beat moves.', 'tap'),
  card('major-minor', 'Major vs. Minor', '', 'Next: major and minor.', 'introduce', 'pair'),
  card('major', 'Major', 'Listen to this C-major chord', 'This major chord often sounds bright, though musical mood depends on context.', 'listen'),
  card('minor', 'Minor', 'The middle note moves down', 'This minor chord has a lower middle note and often sounds darker.', 'listen'),
  card('scale-key', 'Scale vs. Key', '', 'Finally: scale and key.', 'introduce', 'pair'),
  card('scale', 'Scale', 'Notes in pitch order', 'A scale arranges notes in pitch order, like this C-major scale.', 'rise'),
  card('key', 'Key', 'A musical home', 'A key organizes music around a home note and its relationships. Here, C feels like home.', 'home'),
  card('ending', 'More Music Basics?', 'Part 2', 'Want more music basics? Let’s keep going in part two.', 'wave', 'ending'),
];

export function getSceneCue(scene: Scene, frame: number) {
  const active = scene.events.filter(e => frame >= e.frame && frame < e.frame + e.duration*FPS);
  const index = scene.events.reduce((latest,e,i) => frame >= e.frame ? i : latest, -1);
  const latest = scene.events[index];
  const speechEnd = scene.audioStartFrame + narrationFrames(scene,FPS);
  return {
    activeMidi: [...new Set(active.flatMap(e => e.midi))],
    speaking: frame >= scene.audioStartFrame && frame < speechEnd,
    mouthOpen: mouthCue(scene,frame),
    beat: latest ? Math.max(0,1-(frame-latest.frame)/8) : 0,
    progress: index < 0 ? 0 : (index+1)/scene.events.length,
    eventIndex: index,
    tempo: scene.id === 'tempo' && frame >= scene.events[3].frame ? 120 : 60,
    // Each pendulum swing reaches its extreme at an audible click.
    pendulum: scene.id === 'tempo' && latest ? Math.cos((frame-latest.frame)/(scene.events[index+1]?.frame-latest.frame || 15)*Math.PI) * (index%2 ? -1 : 1) : 0,
  };
}

// Relative event frames become the single source for sound and visual cues.
const demos: Record<string, MusicalEvent[]> = {
  note: [{frame: 0, midi: [60], duration: 1.2}],
  chord: [{frame: 0, midi: [60,64,67], duration: 1.5}],
  melody: [60,64,67,65,64].map((midi,i) => ({frame: i*15, midi: [midi], duration: 0.42})),
  harmony: [[60,64,67],[57,60,64],[53,57,60]].map((midi,i) => ({frame: i*24, midi, duration: 0.65})),
  rhythm: [0,15,45,60,75].map(frame => ({frame, midi: [36], duration: frame === 15 ? 0.4 : 0.13, kind: 'drum'})),
  tempo: [0,30,60,90,105,120,135].map(frame => ({frame, midi: [76], duration: 0.08, kind: 'click'})),
  major: [{frame: 0, midi: [60,64,67], duration: 1.5}],
  minor: [{frame: 0, midi: [60,63,67], duration: 1.5}],
  scale: [60,62,64,65,67,69,71,72].map((midi,i) => ({frame: i*12, midi: [midi], duration: 0.32})),
  key: [67,64,62,60].map((midi,i) => ({frame: i*15, midi: [midi], duration: i === 3 ? 0.65 : 0.38})),
};
for (const scene of scenes) {
  const relative = demos[scene.id];
  if (!relative) continue;
  const demoStart = scene.audioStartFrame + narrationFrames(scene,FPS) + 12;
  scene.events = relative.map(event => ({...event, frame: event.frame + demoStart}));
  scene.durationInFrames = Math.max(scene.durationInFrames, Math.ceil(Math.max(...scene.events.map(event => event.frame + event.duration*FPS))) + 18);
}
