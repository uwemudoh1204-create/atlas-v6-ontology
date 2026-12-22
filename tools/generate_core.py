import numpy as np, math, io, base64, json, time
from numba import njit, prange
from scipy.ndimage import gaussian_filter
from PIL import Image
from pathlib import Path
@njit(parallel=True,fastmath=True)
def trace(w,h):
    hits=np.zeros((h,w,4,4),np.float32)
    shadow=np.zeros((h,w),np.float32)
    elev=.17;si=math.sin(elev);co=math.cos(elev)
    for iy in prange(h):
        for ix in range(w):
            sx=(ix+.5-w/2)*26/w;sy=(h/2-iy-.5)*26/w
            x=sx;y=25*si+sy*co;z=25*co-sy*si; vx=0.;vy=-si;vz=-co
            lx=y*vz-z*vy;ly=z*vx-x*vz;lz=x*vy-y*vx; l2=lx*lx+ly*ly+lz*lz
            k=0
            for step in range(1600):
                r2=x*x+y*y+z*z;r=math.sqrt(r2)
                if r<1.012:shadow[iy,ix]=1;break
                if r>30 and x*vx+y*vy+z*vz>0:break
                dt=min(.23,max(.008,r*.024));a=-1.5*l2/(r2*r2*r)
                hvx=vx+.5*dt*a*x;hvy=vy+.5*dt*a*y;hvz=vz+.5*dt*a*z
                nx=x+dt*hvx;ny=y+dt*hvy;nz=z+dt*hvz
                if y*ny<0 and k<4:
                    f=y/(y-ny);ex=x+f*(nx-x);ez=z+f*(nz-z);rad=math.sqrt(ex*ex+ez*ez)
                    if 2.7<rad<12:
                        angle=math.atan2(ez,ex); dop=(-ez*hvx+ex*hvz)/rad
                        hits[iy,ix,k,0]=rad;hits[iy,ix,k,1]=angle;hits[iy,ix,k,2]=dop;hits[iy,ix,k,3]=1;k+=1
                nr2=nx*nx+ny*ny+nz*nz;nr=math.sqrt(nr2);a2=-1.5*l2/(nr2*nr2*nr)
                vx=hvx+.5*dt*a2*nx;vy=hvy+.5*dt*a2*ny;vz=hvz+.5*dt*a2*nz;x=nx;y=ny;z=nz
    return hits,shadow
w,h=640,416; start=time.time();hits,shadow=trace(w,h);print('trace',time.time()-start,flush=True)
frames=24; cols=6;rows=4;sheet=np.zeros((h*rows,w*cols,3),np.uint8)
for frame in range(frames):
    phase=frame/frames*2*np.pi
    rgb=np.zeros((h,w,3),np.float32); trans=np.ones((h,w),np.float32)
    for k in range(4):
        r=hits[:,:,k,0];a=hits[:,:,k,1];dop=hits[:,:,k,2];valid=hits[:,:,k,3];safe=np.maximum(r,2.7)
        inner=np.clip((r-2.7)/.55,0,1);outer=np.clip((12-r)/3.1,0,1)
        # continuous filamentary radial structure and differential motion, looped phases
        texture=.70+.19*np.sin(31*r+2*np.sin(a*7+phase))+.14*np.sin(62*r+np.sin(a*11-phase*2)*2)+.11*np.sin(a*17+r*4-phase*3)+.06*np.cos(r*113+a*31+phase*2)
        bright=valid*inner*outer*(3.2/safe)**1.9*np.maximum(.08,texture)*(1+.42*dop)**3
        warm=np.clip((r-3)/9,0,1);cr=np.ones_like(warm);cg=.90-.38*warm;cb=.72-.51*warm
        col=np.stack([cr,cg,cb],axis=-1)
        rgb+=trans[...,None]*bright[...,None]*col*2.7
        trans*=1-valid*inner*outer*.36
    # tone mapping and a restrained bloom. Black background remains genuinely black.
    glow=gaussian_filter(rgb,(2.4,2.4,0))*.38+gaussian_filter(rgb,(8,8,0))*.33
    rgb=1-np.exp(-(rgb+glow)*1.15);rgb=np.power(np.clip(rgb,0,1),.88)
    rr,cc=divmod(frame,cols);sheet[rr*h:(rr+1)*h,cc*w:(cc+1)*w]=np.uint8(rgb*255)
    if frame==0:Image.fromarray(np.uint8(rgb*255)).save('/tmp/core_frame.png')
buf=io.BytesIO();Image.fromarray(sheet).save(buf,'WEBP',quality=85,method=4); print('size',len(buf.getvalue()),flush=True)
p=Path(__file__).resolve().parents[1]/'celestial-assets.js';s=p.read_text();s += '\nwindow.ATLAS_CELESTIAL.core='+json.dumps({'src':'data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode(),'w':w,'h':h,'frames':frames,'columns':cols},separators=(',',':'))+';\n';p.write_text(s)
