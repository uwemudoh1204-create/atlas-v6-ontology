"""Install optional, pinned official Windows x64 speech runtime; no API keys."""
import pathlib, sys, urllib.request, tarfile, tempfile, shutil, platform
import voice_service as v
BASE='https://github.com/k2-fsa/sherpa-onnx/releases/download/'
PACKS=[
 ('v2.0.4/sherpa-onnx-v2.0.4-win-x64-shared-MT-Release.tar.bz2','engine'),
 ('asr-models/sherpa-onnx-whisper-tiny.en.tar.bz2',''),
]
def install():
    if sys.platform!='win32' or platform.machine().lower() not in ('amd64','x86_64'):
        print('The bundled voice installer supports Windows x64. Browser speech remains available.')
        return False
    v.PACK.mkdir(exist_ok=True)
    for rel,dest in PACKS:
        target=v.PACK/dest
        # Re-attempt an interrupted installation safely via a staging folder.
        with tempfile.TemporaryDirectory(dir=v.PACK,prefix='download-') as d:
            d=pathlib.Path(d); archive=d/'asset.tar.bz2'; unpack=d/'unpack';unpack.mkdir()
            print('Downloading official speech asset:',rel.rsplit('/',1)[-1],flush=True)
            with urllib.request.urlopen(BASE+rel,timeout=60) as response, archive.open('wb') as f:
                total=0
                while chunk:=response.read(1024*1024):
                    total+=len(chunk)
                    if total>1_500_000_000:raise ValueError('Unexpectedly large asset.')
                    f.write(chunk)
                    if total%(32*1024*1024)==0:print(f'  {total//1024//1024} MB',flush=True)
            with tarfile.open(archive,'r:bz2') as tar:
                members=tar.getmembers()
                if sum(m.size for m in members)>2_000_000_000:raise ValueError('Unexpected unpacked size.')
                # Reject links, devices and path traversal; Python data filter provides another check.
                for m in members:
                    p=(unpack/m.name).resolve()
                    if not p.is_relative_to(unpack) or not (m.isfile() or m.isdir()):raise ValueError('Unsafe archive member.')
                tar.extractall(unpack,filter='data')
            target.mkdir(parents=True,exist_ok=True)
            for p in unpack.iterdir():
                destpath=target/p.name
                if p.is_dir():shutil.copytree(p,destpath,dirs_exist_ok=True)
                else:shutil.copy2(p,destpath)
    state=v.status()
    print('Offline speech package:',state,flush=True)
    return state['asr']
if __name__=='__main__':
    try: sys.exit(0 if install() else 1)
    except Exception as e: print('Voice setup failed:',e);sys.exit(1)
