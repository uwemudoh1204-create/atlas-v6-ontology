import io, wave, unittest, struct, tempfile, pathlib
from unittest.mock import patch
import voice_service as v, local_model
class VoiceTests(unittest.TestCase):
 def wav(self,n=3200,rate=16000):
    # Silent test fixture; no speech generated.
    b=io.BytesIO()
    with wave.open(b,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(bytes(n*2))
    return b.getvalue()
 def test_wav_validation(self):
    v.validate_wav(self.wav())
    for bad in [b'not audio',self.wav(rate=8000),self.wav(n=100),self.wav()[:-12]]:
      with self.assertRaises(ValueError):v.validate_wav(bad)
 def test_parse_transcript(self):
    self.assertEqual(v.parse_transcript('Recognizing\n{"text":" Hello, Uwem. ","tokens":[]}\nDone'),'Hello, Uwem.')
    with self.assertRaises(RuntimeError):v.parse_transcript('no valid json')
 def test_missing_pack(self):
    with patch.object(v,'PACK',pathlib.Path('/nonexistent-test-pack')), patch.object(v,'jarvis_ready',return_value=False):
      self.assertFalse(v.status()['tts']);self.assertFalse(v.status()['asr'])
      with self.assertRaises(RuntimeError):v.speak('Hello')
      with self.assertRaises(RuntimeError):v.transcribe(self.wav())
 def test_speech_argument_rejection(self):
    with patch.object(v,'status',return_value={'tts':True}):
      for text in ['', 'a'*701,'\x00']:
        with self.assertRaises(ValueError):v.speak(text)
      with self.assertRaises(ValueError):v.speak('Hello',100)
 def test_named_jarvis_preset_is_passed_to_isolated_worker(self):
    # Silent fixture tests the subprocess boundary without generating speech.
    with patch.object(v,'status',return_value={'tts':True}), patch.object(v,'jarvis_ready',return_value=True),patch.object(v.JARVIS_WORKER,'speak',return_value=self.wav()) as worker:
        self.assertEqual(v.speak('Hello','jarvis-prime'),self.wav())
        worker.assert_called_once_with('Hello','jarvis-prime')
 def test_lite_direct(self):
    self.assertTrue(local_model.is_direct(local_model.LITE_MODEL))
    self.assertFalse(local_model.is_direct('qwen3:4b'))
