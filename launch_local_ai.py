"""ATLAS V29 local Windows launcher. New port, visible errors, optional voice setup."""
import os, pathlib, shutil, socket, subprocess, sys, time, webbrowser
import local_model
ROOT=pathlib.Path(__file__).resolve().parent
def find_ollama():
    path=shutil.which('ollama')
    if path:return path
    if os.name=='nt':
        candidate=pathlib.Path(os.environ.get('LOCALAPPDATA',''))/'Programs'/'Ollama'/'ollama.exe'
        if candidate.is_file():return str(candidate)
    return None
def yes(prompt):
    try:return input(prompt+' [Y/n] ').strip().lower() in ('','y','yes')
    except EOFError:return False
def choose_port(start=8809):
    for port in range(start,min(65536,start+21)):
        try:
            with socket.socket() as s:
                s.bind(('127.0.0.1',port))
            return port
        except OSError:continue
    raise RuntimeError('No free local ATLAS port. Close unused local servers and try again.')
def main():
    print('ATLAS V29 / JARVIS — private local intelligence',flush=True)
    model=os.environ.get('ATLAS_OLLAMA_MODEL',local_model.LITE_MODEL);local_model.validate_model(model)
    start=int(os.environ.get('ATLAS_PORT','8809'))
    port=choose_port(start)
    url=f'http://127.0.0.1:{port}/workspace.html?view=operations'
    env=os.environ.copy();env.update({'OLLAMA_HOST':'127.0.0.1:11434','OLLAMA_NO_CLOUD':'1','ATLAS_AI_PROVIDER':'ollama','ATLAS_OLLAMA_MODEL':model,'ATLAS_HOST':'127.0.0.1','ATLAS_PORT':str(port),'ATLAS_NO_BROWSER':'1'})
    if os.environ.get('ATLAS_TAVILY_PROMPT')=='1':
        import getpass
        key=getpass.getpass('Paste optional Tavily API key (hidden; press Enter for keyless): ').strip()
        if key:env['TAVILY_API_KEY']=key
    if os.environ.get('ATLAS_BRAVE_PROMPT')=='1':
        import getpass
        key=getpass.getpass('Paste Brave Search API key (hidden; not saved): ').strip()
        if key:env['BRAVE_SEARCH_API_KEY']=key
    ollama=find_ollama();own=None;server=None
    try:
        if not ollama:
            if os.name=='nt' and shutil.which('winget') and yes('Install Ollama using Windows Package Manager?'):
                subprocess.run(['winget','install','--id','Ollama.Ollama','--exact','--source','winget'],check=False);ollama=find_ollama()
        if ollama:
            state=local_model.status(model)
            if not state['service']:
                print('Starting Ollama…',flush=True)
                own=subprocess.Popen([ollama,'serve'],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                for _ in range(30):
                    time.sleep(1);state=local_model.status(model)
                    if state['service']:break
            if state['service'] and not state['ready']:
                print('Model:',model,'(986 MB Lite / 2.5 GB standard, if not already installed).',flush=True)
                if yes('Download the selected non-thinking model now?'):
                    result=subprocess.run([ollama,'pull',model],env=env,check=False)
                    if result.returncode:print('Model download failed; opening evidence-only mode.',flush=True)
        state=local_model.status(model)
        print('Model:',state['detail'],flush=True)
        print('Opening V29 at '+url+' (not the V24–V27 port).',flush=True)
        server=subprocess.Popen([sys.executable,'-u',str(ROOT/'server.py')],cwd=ROOT,env=env)
        for _ in range(40):
            if server.poll() is not None:raise RuntimeError('ATLAS server stopped. See error above.')
            try:
                with socket.create_connection(('127.0.0.1',port),timeout=.3):break
            except OSError:time.sleep(.25)
        webbrowser.open(url)
        print('Keep this terminal open. JARVIS is now available at '+url,flush=True)
        if os.name=='nt' and os.environ.get('ATLAS_V29')=='1':
            import voice_service
            if not voice_service.jarvis_ready() and yes('Install JARVIS Prime/Classic/Deep offline voice package now? (about 122 MB model + Python dependencies)'):
                try:
                    import install_jarvis_voice
                    install_jarvis_voice.install()
                except Exception as e:print('Optional JARVIS speech setup failed:',str(e)[:200],flush=True)
            if not voice_service.status()['asr'] and yes('Install optional offline microphone transcription pack?'):
                try:
                    import install_voice
                    install_voice.install()
                except Exception as e:print('Optional microphone setup failed:',str(e)[:200],flush=True)
            print('Voice status:',voice_service.status(),flush=True)
        return server.wait()
    except KeyboardInterrupt:return 0
    except (OSError,ValueError,RuntimeError,subprocess.CalledProcessError) as exc:
        print('Setup stopped:',str(exc)[:300],flush=True);return 1
    finally:
        if server and server.poll() is None:server.terminate()
        if own and own.poll() is None:own.terminate()
if __name__=='__main__':sys.exit(main())
