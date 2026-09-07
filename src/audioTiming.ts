import manifest from '../public/audio/manifest.json';

/** Only reuse measured timing when it belongs to this exact narration.
 * This keeps regeneration possible after changing the script. */
export function voiceFor(scene: {id:string;narration:string}) {
  return manifest.scenes.find(voice => voice.id===scene.id && voice.narration===scene.narration);
}
export function narrationFrames(scene: {id:string;narration:string}, fps=30) {
  const voice=voiceFor(scene);
  return Math.ceil((voice?.voiceDurationSeconds ?? scene.narration.split(/\s+/).length/2.3)*fps);
}
export function mouthCue(scene:{id:string;narration:string;audioStartFrame:number},frame:number) {
  return voiceFor(scene)?.mouthCues[Math.floor(frame-scene.audioStartFrame)] ?? 0;
}
