#!/usr/bin/env python3
"""Generate deterministic piano/percussion demos and cached Edge narration."""
import numpy as np

SAMPLE_RATE = 48000


def synthesize(midi, duration, kind='tone'):
    if duration <= 0:
        raise ValueError('duration must be positive')
    n = round(duration * SAMPLE_RATE)
    t = np.arange(n) / SAMPLE_RATE
    attack = np.minimum(t / 0.008, 1)
    release = np.clip((duration - t - 1 / SAMPLE_RATE) / min(0.08, duration / 3), 0, 1)
    envelope = attack * release * np.exp(-2.3 * t / duration)
    sound = np.zeros(n)
    if kind in ('click', 'drum'):
        noise = np.random.default_rng(1977).uniform(-1, 1, n)
        if kind == 'click':
            sound = .75 * np.sin(2 * np.pi * 1800 * t) + .25 * noise
            envelope = np.minimum(t / .001, 1) * release * np.exp(-t / .015)
        else:
            # Decaying low body with a restrained noisy transient; longer hits
            # retain an audible longer body for the rhythm duration contrast.
            phase = 2 * np.pi * (70 * t + 12 * (1 - np.exp(-t / .018)))
            sound = .85 * np.sin(phase) + .15 * noise * np.exp(-t / .025)
            envelope = np.minimum(t / .002, 1) * release * np.exp(-3 * t / duration)
        return sound * envelope * .65
    if kind != 'tone':
        raise ValueError(f'unknown kind: {kind}')
    for note in midi:
        frequency = 440 * 2 ** ((note - 69) / 12)
        for harmonic, amplitude in [(1, 1), (2, .30), (3, .12), (4, .04)]:
            sound += amplitude * np.sin(2 * np.pi * frequency * harmonic * t) / max(len(midi), 1)
    return sound * envelope * .52


def render_demo(events, fps):
    end = max((round(e['frame'] / fps * SAMPLE_RATE) + round(e['duration'] * SAMPLE_RATE) for e in events), default=0)
    samples = np.zeros(end)
    for event in events:
        start = round(event['frame'] / fps * SAMPLE_RATE)
        tone = synthesize(event['midi'], event['duration'], event.get('kind', 'tone'))
        samples[start:start + len(tone)] += tone
    peak = np.max(np.abs(samples)) if len(samples) else 0
    if peak > .95:
        samples *= .95 / peak
    return samples


def timing_report(scene, voice_duration, fps):
    import math
    voice_end = scene['audioStartFrame'] / fps + voice_duration
    first = min((e['frame'] for e in scene['events']), default=None)
    demo_end = max((e['frame'] / fps + e['duration'] for e in scene['events']), default=0)
    required_first = math.ceil((voice_end + .3) * fps - 1e-9)
    required_end = math.ceil((max(voice_end, demo_end) + .3) * fps - 1e-9)
    warnings = []
    if first is not None and first < required_first:
        warnings.append(f"{scene['id']}: first demo frame {first}; needs >= {required_first} (voice ends {voice_end:.3f}s + 0.300s gap)")
    if scene['durationInFrames'] < required_end:
        warnings.append(f"{scene['id']}: duration {scene['durationInFrames']} frames; needs >= {required_end}")
    return {'voiceEndSeconds': voice_end, 'firstDemoFrame': first,
            'gapBeforeDemoSeconds': None if first is None else first / fps - voice_end,
            'requiredFirstDemoFrame': required_first, 'requiredDurationInFrames': required_end,
            'warnings': warnings}


def decode_voice(path, fps):
    import subprocess
    import imageio_ffmpeg
    pcm = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-i', str(path),
                          '-f', 's16le', '-ac', '1', '-ar', str(SAMPLE_RATE), 'pipe:1'],
                         check=True, capture_output=True).stdout
    samples = np.frombuffer(pcm, dtype='<i2').astype(np.float64) / 32768
    if not len(samples):
        raise ValueError(f'Empty decoded voice: {path}')
    step = SAMPLE_RATE / fps
    rms = np.array([np.sqrt(np.mean(samples[round(i * step):min(round((i + 1) * step), len(samples))] ** 2))
                    for i in range(int(np.ceil(len(samples) / step)))])
    scale = max(float(np.percentile(rms, 90)), .001)
    cues = np.where(rms < .004, 0, np.clip(rms / scale, 0, 1))
    return len(samples) / SAMPLE_RATE, np.round(cues, 4).tolist()


def write_wav(path, samples):
    import wave
    with wave.open(str(path), 'wb') as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(SAMPLE_RATE)
        output.writeframes(np.round(np.clip(samples, -1, 1) * 32767).astype('<i2').tobytes())


async def generate(args):
    import asyncio
    import hashlib
    import json
    import subprocess
    from pathlib import Path
    import edge_tts

    root = Path(__file__).resolve().parents[1]
    if args.storyboard_json:
        data = json.loads(Path(args.storyboard_json).read_text())
    else:
        result = subprocess.run(['npx', 'tsx', '-e',
            'import {scenes,FPS} from "./src/storyboard.ts"; console.log(JSON.stringify({scenes,FPS}))'],
            cwd=root, capture_output=True, text=True, check=True)
        data = json.loads(result.stdout)
    fps = data['FPS']
    output = root / 'public/audio'
    output.mkdir(parents=True, exist_ok=True)
    manifest_path = output / 'manifest.json'
    old = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    cached = {s['id']: s for s in old.get('scenes', [])}
    gate = asyncio.Semaphore(3)

    async def one(scene):
        sid = scene['id']
        if not sid or any(c not in 'abcdefghijklmnopqrstuvwxyz0123456789-_' for c in sid):
            raise ValueError(f'Unsafe scene ID: {sid}')
        voice_path = output / f'{sid}-voice.mp3'
        key = hashlib.sha256(json.dumps({'narration': scene['narration'], 'voice': args.voice,
                                        'rate': args.rate}, sort_keys=True).encode()).hexdigest()
        prior = cached.get(sid, {})
        reused = voice_path.exists() and prior.get('cacheKey') == key and not args.force
        if not reused:
            async with gate:
                temporary = voice_path.with_suffix('.partial.mp3')
                for attempt in range(4):
                    try:
                        await edge_tts.Communicate(scene['narration'], args.voice, rate=args.rate).save(str(temporary))
                        await asyncio.to_thread(decode_voice, temporary, fps)
                        temporary.replace(voice_path)
                        break
                    except Exception:
                        temporary.unlink(missing_ok=True)
                        if attempt == 3:
                            raise
                        await asyncio.sleep(2 ** attempt)
        duration, cues = await asyncio.to_thread(decode_voice, voice_path, fps)
        demo_path = output / f'{sid}-demo.wav'
        demo = render_demo(scene['events'], fps)
        if scene['events']:
            write_wav(demo_path, demo)
        else:
            demo_path.unlink(missing_ok=True)
        record = {'id': sid, 'narration': scene['narration'], 'voice': args.voice, 'rate': args.rate,
                  'cacheKey': key, 'voiceFile': f'audio/{voice_path.name}',
                  'voiceDurationSeconds': duration, 'audioStartFrame': scene['audioStartFrame'],
                  'durationInFrames': scene['durationInFrames'], 'mouthCues': cues, 'mouthCuesFps': fps,
                  'demoFile': f'audio/{demo_path.name}' if scene['events'] else None,
                  'demoDurationSeconds': len(demo) / SAMPLE_RATE, 'events': scene['events'],
                  **timing_report(scene, duration, fps)}
        # Incremental cache survives a later network failure. Final order is restored below.
        cached[sid] = record
        manifest_path.write_text(json.dumps({'version': 1, 'FPS': fps, 'sampleRate': SAMPLE_RATE,
            'mouthCuesOrigin': 'voice-relative; index=floor(sceneFrame-audioStartFrame)',
            'scenes': list(cached.values())}, indent=2) + '\n')
        print(f'{sid}: {duration:.3f}s voice, {len(demo) / SAMPLE_RATE:.3f}s demo' + (' [cached]' if reused else ''), flush=True)
        return record

    records = await asyncio.gather(*(one(s) for s in data['scenes']))
    warnings = [warning for record in records for warning in record['warnings']]
    manifest_path.write_text(json.dumps({'version': 1, 'FPS': fps, 'sampleRate': SAMPLE_RATE,
        'mouthCuesOrigin': 'voice-relative; index=floor(sceneFrame-audioStartFrame)',
        'scenes': records, 'warnings': warnings}, indent=2) + '\n')
    for warning in warnings:
        print('TIMING WARNING: ' + warning, flush=True)
    print(f'Generated/verified {len(records)} voices, {sum(bool(s["events"]) for s in records)} demos; {len(warnings)} timing warnings.', flush=True)
    return 2 if warnings and args.strict else 0


if __name__ == '__main__':
    import argparse
    import asyncio
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--storyboard-json', help='Optional standalone JSON input with scenes and FPS')
    parser.add_argument('--voice', default='en-US-GuyNeural')
    parser.add_argument('--rate', default='+0%')
    parser.add_argument('--force', action='store_true', help='Regenerate even unchanged narration')
    parser.add_argument('--strict', action='store_true', help='Exit 2 for timing conflicts; never truncate audio')
    raise SystemExit(asyncio.run(generate(parser.parse_args())))
