"""Optional user-installed offline speech engine. No audio is retained."""
import io, json, os, pathlib, re, subprocess, tempfile, threading, wave, queue, base64, atexit
ROOT=pathlib.Path(__file__).resolve().parent
PACK=ROOT/'voice_runtime'
LOCK=threading.Semaphore(1)
JARVIS_PACK=ROOT/'jarvis_voice_runtime'
JARVIS_VOICES={'jarvis-prime','jarvis-classic','jarvis-deep'}
def jarvis_python():return JARVIS_PACK/'venv'/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
def jarvis_ready():
    try:
        from install_jarvis_voice import ASSETS,REV
        return (jarvis_python().is_file() and (JARVIS_PACK/'READY.txt').read_text(encoding='ascii')==REV and all((JARVIS_PACK/name).is_file() and (JARVIS_PACK/name).stat().st_size==size for name,(size,_) in ASSETS.items()))
    except (OSError,ValueError):return False
class JarvisWorker:
    """Keep one CPU model warm across sequential user-enabled replies."""
    def __init__(self):self.process=None;self.messages=None
    def stop(self):
        p=self.process;self.process=None;self.messages=None
        if p:
            try:p.terminate();p.wait(timeout=2)
            except (OSError,subprocess.SubprocessError):
                try:p.kill()
                except OSError:pass
    def receive(self,timeout=90):
        try:
            raw=self.messages.get(timeout=timeout)
            if raw is None:raise RuntimeError('JARVIS voice process stopped.')
            return json.loads(raw)
        except (queue.Empty,ValueError,TypeError) as e:
            self.stop();raise RuntimeError('JARVIS voice process failed or timed out.') from e
    def start(self):
        if self.process and self.process.poll() is None:return
        self.stop()
        p=subprocess.Popen([str(jarvis_python()),'-I',str(ROOT/'jarvis_voice_worker.py'),'--serve'],cwd=ROOT,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True,encoding='utf-8',bufsize=1)
        q=queue.Queue();self.process=p;self.messages=q
        def reader():
            try:
                for line in p.stdout:q.put(line)
            finally:q.put(None)
        threading.Thread(target=reader,daemon=True).start()
        if not self.receive().get('ready'):
            self.stop();raise RuntimeError('JARVIS voice worker could not start.')
    def speak(self,text,voice):
        if not LOCK.acquire(blocking=False):raise RuntimeError('Speech engine is busy. Try again shortly.')
        try:
            self.start();self.process.stdin.write(json.dumps({'text':text,'voice':voice},ensure_ascii=True)+'\n');self.process.stdin.flush()
            reply=self.receive()
            if reply.get('error'):raise RuntimeError(reply['error'])
            wav=base64.b64decode(reply['wav'],validate=True)
            if not 44<len(wav)<=12_000_000:raise RuntimeError('Invalid speech response.')
            return wav
        except (OSError,ValueError,KeyError,RuntimeError):
            self.stop();raise
        finally:LOCK.release()
JARVIS_WORKER=JarvisWorker()
atexit.register(JARVIS_WORKER.stop)
def binary(name):
    if not PACK.is_dir(): return None
    suffix='.exe' if os.name=='nt' else ''
    return next((p for p in PACK.glob('engine/**/'+name+suffix) if p.is_file()),None)
def model_files():
    k=PACK/'kokoro-en-v0_19'; w=PACK/'sherpa-onnx-whisper-tiny.en'
    return k,w
def status():
    k,w=model_files()
    return {'jarvis':jarvis_ready(),'tts':jarvis_ready() or bool(binary('sherpa-onnx-offline-tts') and all((k/f).exists() for f in ['model.onnx','voices.bin','tokens.txt','espeak-ng-data'])),
            'asr':bool(binary('sherpa-onnx-offline') and all((w/f).is_file() for f in ['tiny.en-encoder.int8.onnx','tiny.en-decoder.int8.onnx','tiny.en-tokens.txt'])),
            'engine':'JARVIS LVM local' if jarvis_ready() else 'sherpa-onnx local','voice':'JARVIS Prime / Classic / Deep' if jarvis_ready() else 'Kokoro British fallback'}
def run(executable,args):
    if not LOCK.acquire(blocking=False): raise RuntimeError('Speech engine is busy. Try again shortly.')
    try:
        p=subprocess.run([str(executable),*map(str,args)],cwd=executable.parent,capture_output=True,encoding='utf-8',errors='replace',timeout=100,check=False)
        if p.returncode: raise RuntimeError('The offline speech engine failed. Check the voice pack installation.')
        return p.stdout+'\n'+p.stderr
    finally: LOCK.release()
def speak(text,voice='jarvis-prime'):
    if not status()['tts']: raise RuntimeError('Offline voice pack not installed.')
    text=str(text).strip()
    if not 1<=len(text)<=700 or '\x00' in text: raise ValueError('Speech text must contain 1–700 characters.')
    if not isinstance(voice,(int,str)) or (voice not in (9,10) and voice not in JARVIS_VOICES): raise ValueError('Unknown voice.')
    if jarvis_ready() and voice in JARVIS_VOICES:
        return JARVIS_WORKER.speak(text,voice)
    if voice in JARVIS_VOICES:voice=9 if voice=='jarvis-classic' else 10
    # Prevent a user string being interpreted as a command-line option.
    text=re.sub(r'^[-\s]+','',text)
    if not text:raise ValueError('Empty speech text.')
    k,_=model_files()
    with tempfile.TemporaryDirectory(prefix='atlas-voice-') as d:
        out=pathlib.Path(d)/'reply.wav'
        run(binary('sherpa-onnx-offline-tts'),[f'--kokoro-model={k/"model.onnx"}',f'--kokoro-voices={k/"voices.bin"}',f'--kokoro-tokens={k/"tokens.txt"}',f'--kokoro-data-dir={k/"espeak-ng-data"}','--num-threads=2',f'--sid={voice}',f'--output-filename={out}',text])
        if not out.is_file() or out.stat().st_size>12_000_000:raise RuntimeError('No valid speech returned.')
        return out.read_bytes()
def validate_wav(raw):
    if not 44<len(raw)<=1_000_044: raise ValueError('Recording must be under 30 seconds.')
    try:
        with wave.open(io.BytesIO(raw),'rb') as f:
            if f.getnchannels()!=1 or f.getsampwidth()!=2 or f.getframerate()!=16000 or not 1600<=f.getnframes()<=480000:raise ValueError('Expected 16 kHz mono 16-bit WAV, 0.1 to 30 seconds.')
            if len(f.readframes(f.getnframes())) != f.getnframes()*2:raise ValueError('Incomplete audio.')
    except (wave.Error,EOFError) as e:raise ValueError('Invalid WAV recording.') from e
def parse_transcript(output):
    for line in reversed(output.splitlines()):
        start=line.find('{"text"')
        if start<0:continue
        try:
            obj,_=json.JSONDecoder().raw_decode(line[start:])
            if isinstance(obj.get('text'),str):return obj['text'].strip()[:4000]
        except (ValueError,TypeError):continue
    raise RuntimeError('No transcript returned by the local recognizer.')
def transcribe(raw):
    validate_wav(raw)
    if not status()['asr']:raise RuntimeError('Offline microphone pack not installed.')
    _,w=model_files()
    with tempfile.TemporaryDirectory(prefix='atlas-mic-') as d:
        src=pathlib.Path(d)/'input.wav';src.write_bytes(raw)
        result=run(binary('sherpa-onnx-offline'),[f'--whisper-encoder={w/"tiny.en-encoder.int8.onnx"}',f'--whisper-decoder={w/"tiny.en-decoder.int8.onnx"}',f'--tokens={w/"tiny.en-tokens.txt"}','--num-threads=2',src])
        return parse_transcript(result)
