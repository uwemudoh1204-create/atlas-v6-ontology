import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
from pathlib import Path
import io,base64,json
out=Path(__file__).resolve().parents[1]
rng=np.random.default_rng(3841)
# Original procedural astronomical surface maps; no third-party images.
W,H=1024,512
Y,X=np.mgrid[0:H,0:W]
def fractal(h,w,seed,levels=(5,12,30,65,150,300)):
    r=np.random.default_rng(seed); a=np.zeros((h,w))
    for i,k in enumerate(levels):
        z=r.random((max(3,k//2),k));im=Image.fromarray(z.astype('float32'),'F').resize((w,h),Image.Resampling.BICUBIC)
        a+=np.asarray(im)*(.58**i)
    return (a-a.min())/(a.max()-a.min())
# Neutral deep sky with faint galactic dust and spectral structure.
w,h=1600,1000; yy,xx=np.mgrid[0:h,0:w]; nx=(xx-w*.5)/w;ny=(yy-h*.5)/h
n1=fractal(h,w,121);n2=fractal(h,w,859, (8,18,45,100,240,500)); n3=fractal(h,w,10)
center=np.exp(-((ny+nx*.38+(.12*(n1-.5)))**2)*30)*np.exp(-nx**2*1.8)
dust=np.clip((n1*.55+n2*.45-.24),0,1)**2*center
veil=np.clip((n3-.32),0,1)**2*np.exp(-((nx+.3)**2+(ny-.08)**2)*5)
base=np.zeros((h,w,3));base[:]=[2,4,7];base+=dust[...,None]*np.array([28,36,46]);base+=veil[...,None]*np.array([23,17,17]);base+=rng.random((h,w,1))*1.4
im=Image.fromarray(np.clip(base,0,255).astype('uint8'));buf=io.BytesIO();im.save(buf,'WEBP',quality=86);sky='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
# Physically inspired Lambertian diffuse + atmosphere + terminator. Phase frames depict rotation, not measured planet properties.
N=160;F=24;cols=6;rows=4
px=(np.arange(N)+.5-N/2)/(N*.47); xx,yy=np.meshgrid(px,-px); rr=xx*xx+yy*yy; zz=np.sqrt(np.maximum(0,1-rr)); valid=rr<=1
lat=np.arcsin(np.clip(yy,-1,1));lon=np.arctan2(xx,zz);ly=(.5-lat/np.pi)*(H-1); normal=np.maximum(0, -.68*xx+.43*yy+.59*zz); illum=.042+.958*normal**.83
# palette dark basalt, stone, ocean/clouds, warm rocky, ice, gas giant
schemes=[([29,43,56],[135,171,197],[211,229,241],0),([29,30,32],[143,140,129],[214,209,195],1),([9,27,47],[66,122,141],[178,211,223],2),([45,29,24],[162,113,82],[223,181,132],1),([31,40,58],[133,151,184],[219,231,242],2),([45,39,37],[175,157,129],[234,219,186],3)]
assets=[]
for j,(low,mid,hi,kind) in enumerate(schemes):
    n=fractal(H,W,400+j);d=fractal(H,W,800+j, (12,29,64,150,310,600)); cloud=fractal(H,W,900+j,(6,15,38,87,190,360));
    field=np.clip(n*.68+d*.32,0,1)
    if kind==3: field=np.clip(.46+.24*np.sin(Y/H*62+5*n)+.14*np.sin(Y/H*136+2*d)+.28*(n-.5),0,1)
    colors=np.empty((H,W,3));
    for c in range(3): colors[:,:,c]=np.interp(field,[0,.55,1],[low[c],mid[c],hi[c]])
    if kind==2:
        land=np.clip((n-.52)*7,0,1); ocean=np.array(low); colors=colors*land[...,None]+ocean*(1-land[...,None]);cl=np.clip((cloud-.55)*4,0,.72);colors=colors*(1-cl[...,None])+np.array(hi)*cl[...,None]
    if kind==1:
        # crater-like pitting, relief on the illuminated surface
        relief=np.roll(field,1,axis=1)-np.roll(field,-1,axis=1);colors*=np.clip(1+relief[...,None]*3,.7,1.3)
    atlas=np.zeros((rows*N,cols*N,4),dtype=np.uint8)
    for k in range(F):
        lx=((lon/(2*np.pi)+k/F+.5)%1)*(W-1)
        pix=np.stack([map_coordinates(colors[:,:,c],[ly,lx],order=1,mode='wrap') for c in range(3)],axis=-1)
        # Rim scattering strongest on lit limb, with smooth anti-aliased silhouette.
        rim=(1-zz)**3 * (.12+.88*normal)*(.6 if kind==2 else .27)
        pix=pix*illum[...,None]+np.array(hi)*rim[...,None]*.5
        alpha=np.clip((1-np.sqrt(rr))*N*.47+.6,0,1)
        tile=np.zeros((N,N,4),dtype=np.uint8);tile[:,:,:3]=np.clip(pix,0,255).astype(np.uint8);tile[:,:,3]=(alpha*255).astype(np.uint8)
        a,b=divmod(k,cols);atlas[a*N:(a+1)*N,b*N:(b+1)*N]=tile
    im=Image.fromarray(atlas,'RGBA');buf=io.BytesIO();im.save(buf,'WEBP',quality=86,method=4);assets.append('data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode())
(out/'celestial-assets.js').write_text('/* Original procedural surface atlases: illustrative, not astronomical observations. */\nwindow.ATLAS_CELESTIAL='+json.dumps({'sky':sky,'skins':assets,'tile':N,'frames':F,'columns':cols},separators=(',',':'))+';\n')
print((out/'celestial-assets.js').stat().st_size)
