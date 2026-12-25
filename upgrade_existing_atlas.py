"""One-file upgrade of existing V28 or V29, preserving voice runtime/database."""
import pathlib, sys, shutil, datetime, os
ROOT=pathlib.Path(__file__).resolve().parent
UPDATES=['server.py', 'conversation_router.py', 'conversation_memory.py', 'commercial_cases.py', 'commercial-v29.js', 'commercial-v29.css', 'launch_local_ai.py', 'launch_cloud.py', 'workspace.html', 'index.html', 'jarvis-chat-v26.js', 'jarvis-v26.js', 'navigation-v22.js', 'command-v22.js', 'START_ATLAS_V30_WINDOWS.bat', 'START_ATLAS_V30_STANDARD_WINDOWS.bat', 'START_ATLAS_V30_TAVILY_KEY_WINDOWS.bat', 'START_ATLAS_V30_ONLINE_WINDOWS.bat', 'V30_START_HERE.txt', 'V30_RELEASE_NOTES.md', 'README.md', 'tests/test_backend.py', 'tests/test_v29_memory_cases.py', 'tests/coverage-v22.test.cjs', 'v12.css', 'ultron-dialogue.css', 'universe.css', 'workspace.css', 'company-intelligence.css', 'spectral.css', 'cinematic.css', 'cortex.css', 'opportunities-v21.css', 'professional-v22.css', 'jarvis-v26.css', 'product-v22.css', 'signals-v30.js', 'signals-v30.css', 'signal_service.py', 'data/signal_register.json', 'tests/test_v30_signals.py']
def valid(path):
    try:return path.is_dir() and path.resolve()!=ROOT and (path/'server.py').is_file() and any(v in (path/'workspace.html').read_text(encoding='utf-8') for v in ('V28.0.0','V29.0.0')) and (path/'voice_service.py').is_file() and (path/'data'/'ontology_public.json').is_file()
    except (OSError,UnicodeError):return False
def apply(path):
    if not valid(path):raise ValueError('Choose the extracted full V28 or V29 folder, not a ZIP or patch folder.')
    backup=path/('ATLAS_PRE_V30_CODE_BACKUP_'+datetime.datetime.now().strftime('%Y%m%d_%H%M%S'))
    backup.mkdir(exist_ok=False);changed=[]
    try:
        for name in UPDATES:
            source=ROOT/name;dest=path/name
            if not source.is_file():raise RuntimeError('Upgrade package is incomplete: '+name)
            exists=dest.exists()
            if exists:
                (backup/name).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(dest,backup/name)
            dest.parent.mkdir(parents=True,exist_ok=True);changed.append((name,exists));shutil.copy2(source,dest)
    except Exception:
        for name,exists in reversed(changed):
            dest=path/name
            if exists:shutil.copy2(backup/name,dest)
            else:dest.unlink(missing_ok=True)
        raise
    return backup
def main():
    print('JARVIS V30 upgrade: preserves existing database, data and voice runtime.')
    found=[]
    for directory in {ROOT.parent,pathlib.Path.home()/'Downloads'}:
        if directory.is_dir():
            try:found.extend(p for p in directory.iterdir() if valid(p))
            except OSError:pass
    found=list(dict.fromkeys(found));found.sort(key=lambda p: (not (p/'jarvis_voice_runtime'/'READY.txt').is_file(),p.name))
    path=None
    if found:
        print('Existing ATLAS installation detected:',found[0])
        if input('Upgrade this folder? [Y/n] ').strip().lower() in ('','y','yes'):path=found[0]
    if path is None:path=pathlib.Path(input('Paste the extracted full V28 or V29 folder path (not a ZIP): ').strip().strip('"'))
    if not valid(path):print('Folder not recognized. Open V30 on its own if needed.');return 1
    backup=apply(path)
    print('Upgrade complete. Your previous code is backed up at:',backup)
    print('Your voice pack and private database were not copied, moved, or deleted.')
    print('Open this folder and run START_ATLAS_V30_WINDOWS.bat:',path)
    if os.name=='nt':os.startfile(str(path))
    return 0
if __name__=='__main__':
    try:sys.exit(main())
    except Exception as e:print('Upgrade stopped:',str(e));sys.exit(1)
