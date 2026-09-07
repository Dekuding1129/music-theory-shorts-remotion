# Music Theory Shorts — Remotion

A narrated, portrait-format introduction to five music-theory pairs. Each pair gets a **title-only card**, then two independent **single-term lessons**. Scenes cut cleanly; outgoing lessons never overlap incoming ones.

## Run, test, and render

```bash
npm ci
npm run start
npm test
npm run typecheck
npm run build
# Preview any scene independently:
npx remotion still src/index.ts note out/note.png --frame=145
```

The master composition is `MusicTheoryShorts`, rendered to `out/music-theory-shorts.mp4`. `Scene1` aliases the opening. Each ID below is also an individual composition. Narration, musical examples, and transparent character parts are committed: a fresh clone can render without a Python installation or a speech-service account. Generated video output stays in ignored `out/`.

## Scene order

| # | Composition ID | Content |
|---|---|---|
| 1 | `opening` | 5 Music Theory Pairs — Learn the difference |
| 2 | `note-chord` | Note vs. Chord — title only |
| 3 | `note` | One musical pitch; C |
| 4 | `chord` | Simultaneous C–E–G |
| 5 | `melody-harmony` | Melody vs. Harmony — title only |
| 6 | `melody` | A single-note tune |
| 7 | `harmony` | Supporting chord progression |
| 8 | `rhythm-tempo` | Rhythm vs. Tempo — title only |
| 9 | `rhythm` | Short and long percussion sounds, including a rest |
| 10 | `tempo` | One metronome changes from 60 to 120 BPM |
| 11 | `major-minor` | Major vs. Minor — title only |
| 12 | `major` | C–E–G, with context-sensitive mood language |
| 13 | `minor` | C–E♭–G; the middle pitch is lower |
| 14 | `scale-key` | Scale vs. Key — title only |
| 15 | `scale` | Ascending C-major scale |
| 16 | `key` | A phrase resolves to C as home |
| 17 | `ending` | More Music Basics? Part 2 |

## Structure and timing

- `src/storyboard.ts`: narration, duration, character action and musical events. `FPS = 30`; master length is the sum of scene durations, not a hardcoded short runtime.
- `src/Scenes.tsx`: exported `sceneComponents` map, scene-independent visual rendering, captions, narration and demo audio.
- `src/Root.tsx`: master timeline plus all 17 individual scenes and `Scene1`.
- `src/Character.tsx`: original artwork segmented into head, torso, legs and shoes; matching vector sleeves/hands pivot independently. Eyes blink, the head tilts, and the mouth follows recorded audio energy.
- `src/audioTiming.ts`: measured narration durations and frame-by-frame lip cues from `public/audio/manifest.json`.
- `tests/storyboard.test.ts`: structure, ordered cuts, render isolation, active keys, rest, tempo boundary, character prominence, pitch content, and speech/demo scheduling.

Each scene starts narration at frame 12, using `public/audio/<id>-voice.mp3`. Lessons additionally play `public/audio/<id>-demo.wav` from frame zero: demo WAVs include leading silence to match the event schedule. Musical event `frame` is scene-local, `duration` is in seconds, and `midi` lists simultaneous pitches. Major/minor use matching demo durations; audio generation must use identical instrument and gain.

`getSceneCue(scene, frame)` drives pressed keys, event progress, beat pulses, and the metronome from those same events. Speaking and caption timing use decoded audio duration. The mouth uses voice-relative RMS cues sampled at 30 fps, closing during silence. Demos begin after measured narration plus 12 frames. Timing estimates are used only when editing narration that has not yet been regenerated.

### Regenerate narration or artwork (optional)

The narration uses Microsoft Edge TTS `en-US-GuyNeural`. Generating new speech sends the public narration text to that service and needs a network connection; rendering existing committed assets does not. Musical demonstrations are synthesized locally with consistent instrument/gain and tapered envelopes.

With Python 3.11+ in an activated virtual environment:

```bash
python -m pip install -r scripts/requirements-audio.txt
python scripts/rig-character.py
python scripts/generate-audio.py --strict
# After changing narration, run again so demo offsets use newly measured durations:
python scripts/generate-audio.py --strict
python -m unittest discover -s tests -p 'test_*.py' -v
npm test
```

If the first audio pass exits with timing warnings, it has retained the generated speech rather than truncating it. The second pass reuses cached narration and rebuilds demonstration offsets from the new measured durations. The final pass must report zero warnings. Tests cover audio envelopes, leading silence, scene isolation, pitch content, timing, and character movement. `npm run render:rig` renders an isolated character preview.

## Visual system

1080×1920 at 30 fps. Warm `#FFF8E8` cream, `#161616` ink, flat coral/yellow/blue/lilac accents, rounded outlined cards, and large typography. Lessons reserve the middle for a single explanation. The prominent character occupies the lower area in every scene; captions sit at y=1720. Hero, pair, and lesson character scales are 1.4, 1.15, and 1.12 respectively.

The supplied character reference is preserved at `public/character-reference.png`.

### Minimal WSL rendering

If Chrome reports missing `libnspr4.so` or NSS libraries, supply the user-space libraries before rendering (when installed at this location):

```bash
export LD_LIBRARY_PATH=/tmp/remotion-libs/root/usr/lib/x86_64-linux-gnu:${LD_LIBRARY_PATH:-}
npm run build
```
