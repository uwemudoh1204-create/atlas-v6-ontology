"""Isolated local synthesis worker; runs only for a user-enabled app reply."""
import argparse, pathlib, sys, json, base64, contextlib
ROOT=pathlib.Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'vendor'/'jarvis_lvm'))
from jarvis_lvm import JarvisLVM
PACK=ROOT/'jarvis_voice_runtime'
VOICES={'jarvis-prime','jarvis-classic','jarvis-deep'}
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--serve',action='store_true')
    parser.add_argument('--text-file',type=pathlib.Path)
    parser.add_argument('--out',type=pathlib.Path)
    parser.add_argument('--voice',choices=sorted(VOICES),default='jarvis-prime')
    args=parser.parse_args()
    with contextlib.redirect_stdout(sys.stderr):model=JarvisLVM(root=PACK,intra_threads=2)
    if args.check:
        if not VOICES.issubset(model.custom_voices):raise RuntimeError('Missing JARVIS voice presets.')
        print('Model loaded; original presets:',', '.join(sorted(VOICES)))
        return
    if args.serve:
        print(json.dumps({'ready':True}),flush=True)
        for line in sys.stdin:
            try:
                req=json.loads(line)
                voice=req.get('voice','jarvis-prime');text=req.get('text','')
                if voice not in VOICES or not isinstance(text,str) or not 1<=len(text)<=700:raise ValueError('Invalid speech request.')
                with contextlib.redirect_stdout(sys.stderr):result=model.synthesize(text,voice=voice,speed=.95,style='jarvis')
                if len(result.wav)>12_000_000:raise ValueError('Audio response too large.')
                print(json.dumps({'wav':base64.b64encode(result.wav).decode('ascii')}),flush=True)
            except Exception:print(json.dumps({'error':'Local JARVIS synthesis failed.'}),flush=True)
        return
    if not args.text_file or not args.out:parser.error('Speech input and output required.')
    text=args.text_file.read_text(encoding='utf-8')
    if not 1<=len(text)<=700:raise ValueError('Speech request length invalid.')
    result=model.synthesize(text,voice=args.voice,speed=.95,style='jarvis')
    args.out.write_bytes(result.wav)
if __name__=='__main__':main()
