"""Opt-in OpenAI Online JARVIS. Key held in memory for this server session."""
import getpass, os, pathlib, subprocess, sys, time, webbrowser, socket, urllib.request, urllib.error
from launch_local_ai import choose_port
ROOT=pathlib.Path(__file__).resolve().parent
def main():
    print('JARVIS V29 ONLINE / OpenAI API',flush=True)
    print('Your message and relevant evidence may be sent to OpenAI. API usage and live web search can incur charges; ChatGPT Plus does not include API credits.')
    if input('Use this paid API service with your own key? [y/N] ').strip().lower() not in ('y','yes'):return 0
    key=os.environ.get('OPENAI_API_KEY') or getpass.getpass('Paste OpenAI API key (hidden; not saved): ').strip()
    if not key:print('No API key entered. Use the local V29 launcher.');return 1
    model='gpt-5.4-mini'
    # A read-only model availability check; no paid model completion used for validation.
    try:
        req=urllib.request.Request('https://api.openai.com/v1/models/'+model,headers={'Authorization':'Bearer '+key})
        with urllib.request.urlopen(req,timeout=15) as res:
            if res.status!=200:raise RuntimeError('Model unavailable.')
    except urllib.error.HTTPError as e:print('API credential or model check returned HTTP',e.code);return 1
    except Exception as e:print('Unable to reach API:',str(e)[:130]);return 1
    port=choose_port(8809);url=f'http://127.0.0.1:{port}/workspace.html?view=operations'
    env=os.environ.copy();env.update({'OPENAI_API_KEY':key,'OPENAI_MODEL':model,'ATLAS_AI_PROVIDER':'openai','ATLAS_HOST':'127.0.0.1','ATLAS_PORT':str(port),'ATLAS_NO_BROWSER':'1'})
    server=subprocess.Popen([sys.executable,'-u',str(ROOT/'server.py')],cwd=ROOT,env=env)
    try:
        for _ in range(40):
            if server.poll() is not None:print('Server stopped. See error above.');return 1
            try:
                with socket.create_connection(('127.0.0.1',port),timeout=.3):break
            except OSError:time.sleep(.25)
        print('JARVIS Online:',url,flush=True);webbrowser.open(url)
        return server.wait()
    except KeyboardInterrupt:return 0
    finally:
        if server.poll() is None:server.terminate()
if __name__=='__main__':sys.exit(main())
