import importlib.util
from pathlib import Path
import unittest
import numpy as np

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts/generate-audio.py'

class AudioTests(unittest.TestCase):
    def load(self):
        self.assertTrue(SCRIPT.exists(), 'audio generator must exist')
        spec = importlib.util.spec_from_file_location('generate_audio', SCRIPT)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return module

    def test_tone_is_deterministic_bounded_and_faded(self):
        audio = self.load()
        samples = audio.synthesize([60, 64, 67], 0.8)
        self.assertEqual(len(samples), 38400)
        self.assertEqual(samples[0], 0)
        self.assertAlmostEqual(samples[-1], 0, places=7)
        self.assertLess(np.max(np.abs(samples)), 0.9)
        self.assertGreater(np.sqrt(np.mean(samples**2)), 0.02)
        np.testing.assert_array_equal(samples, audio.synthesize([60, 64, 67], 0.8))

    def test_demo_wav_preserves_local_silence_and_trims_tail(self):
        import tempfile
        import wave
        audio = self.load()
        self.assertTrue(hasattr(audio, 'render_demo'), 'demo renderer missing')
        events = [{'frame': 30, 'midi': [60], 'duration': .25}]
        samples = audio.render_demo(events, 30)
        self.assertEqual(len(samples), 60000)
        self.assertTrue(np.all(samples[:48000] == 0))
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / 'test.wav'
            audio.write_wav(path, samples)
            with wave.open(str(path)) as wav:
                self.assertEqual((wav.getnchannels(), wav.getsampwidth(), wav.getframerate(), wav.getnframes()), (1, 2, 48000, 60000))

    def test_percussion_is_distinct_and_deterministic(self):
        audio = self.load()
        tone = audio.synthesize([60], .4)
        for kind in ['click', 'drum']:
            samples = audio.synthesize([60], .4, kind)
            self.assertFalse(np.array_equal(tone, samples), 'percussion must not use piano')
            np.testing.assert_array_equal(samples, audio.synthesize([60], .4, kind))
            self.assertLess(np.max(np.abs(samples)), .95)
            self.assertAlmostEqual(samples[-1], 0, places=7)

    def test_timing_reports_exact_scene_and_required_frames(self):
        audio = self.load()
        self.assertTrue(hasattr(audio, 'timing_report'), 'timing validation missing')
        scene = {'id': 'late', 'audioStartFrame': 12, 'durationInFrames': 90, 'events': [{'frame': 60, 'duration': 1, 'midi': [60]}]}
        report = audio.timing_report(scene, 2, 30)
        self.assertEqual(report['requiredFirstDemoFrame'], 81)
        self.assertEqual(report['requiredDurationInFrames'], 99)
        self.assertTrue(report['warnings'])
        self.assertIn('late', report['warnings'][0])
        scene['events'][0]['frame'] = 81
        scene['durationInFrames'] = 120
        self.assertEqual(audio.timing_report(scene, 2, 30)['warnings'], [])

    def test_decode_produces_real_duration_and_silence_cues(self):
        import tempfile
        audio = self.load()
        self.assertTrue(hasattr(audio, 'decode_voice'), 'PCM voice measurement missing')
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / 'voice.wav'
            samples = np.concatenate([np.zeros(4800), audio.synthesize([60], .2), np.zeros(4800)])
            audio.write_wav(path, samples)
            duration, cues = audio.decode_voice(path, 30)
            self.assertAlmostEqual(duration, .4)
            self.assertEqual(len(cues), 12)
            self.assertEqual(cues[:3], [0, 0, 0])
            self.assertEqual(cues[-3:], [0, 0, 0])
            self.assertGreater(max(cues), .9)

if __name__ == '__main__':
    unittest.main()
