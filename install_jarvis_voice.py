"""Optional original JARVIS LVM package, pinned assets with checksum verification."""
import hashlib, pathlib, sys, os, shutil, subprocess, urllib.request, tempfile
ROOT=pathlib.Path(__file__).resolve().parent
PACK=ROOT/'jarvis_voice_runtime'
VENDOR=ROOT/'vendor'/'jarvis_lvm'
REV='9f93cee11e4b2420b13f80858be1ebb14274490c'
BASE='https://huggingface.co/broduer/Jarvis/resolve/'+REV+'/'
ASSETS={
'models/kokoro-v1.0.int8.onnx':(92361271,'6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb'),
'voices/voices-v1.0.bin':(28214398,'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d'),
'voices/jarvis-prime.npy':(522368,'02cb0c7f09527a3e6f6fc8d1fdbce4dd8b51c0cb309e536d2247a7cd36bed0bd'),
'voices/jarvis-classic.npy':(522368,'3dfb704fed377720ae0c75c8f3122330a3973181ed7cfb5494d7fbe69a2bff50'),
'voices/jarvis-deep.npy':(522368,'13b1e8f3c82d1ed28c59ad0490ccf509c2d41ada576f8fef70f49cb64d0f7050'),
}
DEPS=['kokoro-onnx==0.6.1','numpy==2.2.6','onnxruntime==1.32.0','psutil==7.2.2']
def executable():
    return PACK/'venv'/('Scripts/python.exe' if os.name=='nt' else 'bin/python')
def is_312(command):
    try:
        p=subprocess.run([*command,'-c','import sys; print(sys.version_info[:2])'],capture_output=True,text=True,timeout=15)
        return p.returncode==0 and '(3, 12)' in p.stdout
    except (OSError,subprocess.SubprocessError):return False
def find_python():
    paths=[[sys.executable]]
    if os.name=='nt':
        if shutil.which('py'):paths.append(['py','-3.12'])
        paths.append([str(pathlib.Path(os.environ.get('LOCALAPPDATA',''))/'Programs'/'Python'/'Python312'/'python.exe')])
    elif shutil.which('python3.12'):paths.append(['python3.12'])
    return next((cmd for cmd in paths if is_312(cmd)),None)
def digest(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        while block:=f.read(1024*1024):h.update(block)
    return h.hexdigest()
def get_asset(name,size,expected):
    target=PACK/name;target.parent.mkdir(parents=True,exist_ok=True)
    if target.is_file() and target.stat().st_size==size and digest(target)==expected:return
    print('Downloading verified JARVIS asset:',name,flush=True)
    fd,tmp=tempfile.mkstemp(dir=target.parent,prefix='.download-');os.close(fd);part=pathlib.Path(tmp)
    try:
        h=hashlib.sha256();total=0
        with urllib.request.urlopen(BASE+name,timeout=90) as response,part.open('wb') as f:
            while chunk:=response.read(1024*1024):
                total+=len(chunk)
                if total>size:raise ValueError('Unexpected asset size.')
                f.write(chunk);h.update(chunk)
                if total%(16*1024*1024)==0:print(f'  {total//1024//1024} MB',flush=True)
        if total!=size or h.hexdigest()!=expected:raise ValueError('Voice package checksum failed.')
        part.replace(target)
    finally:part.unlink(missing_ok=True)
def install(prompt=True):
    PACK.mkdir(exist_ok=True);ready=PACK/'READY.txt';ready.unlink(missing_ok=True)
    cmd=find_python()
    if not cmd and os.name=='nt' and shutil.which('winget') and prompt:
        print('JARVIS needs an isolated Python 3.12 environment; it will not replace your current Python.')
        if input('Install official Python 3.12 using Windows Package Manager? [Y/n] ').strip().lower() in ('','y','yes'):
            subprocess.run(['winget','install','--id','Python.Python.3.12','--exact','--source','winget','--scope','user','--accept-package-agreements','--accept-source-agreements'],check=False)
            cmd=find_python()
    if not cmd:
        print('Python 3.12 not found. Install it from python.org, then run INSTALL_JARVIS_VOICE_WINDOWS.bat.');return False
    if not executable().is_file():
        print('Creating isolated JARVIS voice environment…',flush=True)
        subprocess.run([*cmd,'-m','venv',str(PACK/'venv')],check=True)
    print('Installing pinned local CPU speech dependencies…',flush=True)
    subprocess.run([str(executable()),'-m','pip','install','--disable-pip-version-check','--only-binary=:all:',*DEPS],check=True)
    for name,(size,sha) in ASSETS.items():get_asset(name,size,sha)
    # Load the model and validate available style names, without making speech.
    print('Checking the JARVIS model and presets…',flush=True)
    subprocess.run([str(executable()),'-I',str(ROOT/'jarvis_voice_worker.py'),'--check'],check=True,cwd=ROOT,timeout=120)
    ready.write_text(REV,encoding='ascii')
    print('JARVIS Prime, Classic and Deep offline voices ready.',flush=True)
    return True
if __name__=='__main__':
    try:sys.exit(0 if install() else 1)
    except Exception as e:print('JARVIS voice setup failed:',str(e)[:240]);sys.exit(1)
