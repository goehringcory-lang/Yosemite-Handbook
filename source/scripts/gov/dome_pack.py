"""Packs the three renders and a small map of the burn classes for the handbook picture.

    python dome_pack.py WORK_FOLDER NAME d_domefire.json [QUALITY WIDTH]
"""
import sys, json, base64, io, math
import numpy as np
from PIL import Image
work,name,target=sys.argv[1:4]
q=np.load(f'{work}/scene.npz'); V=json.load(open(f'{work}/{name}_view.json')); D=q['D']; F=q['F']; box=q['box']; FB=q['FB']; cls=q['cls']; C=(270000.,4166300.); EX=1.5
W,H=450,225; cam=np.array(V['cam']); fw,ri,up=(np.array(V[k]) for k in('fw','right','up')); t=math.tan(math.radians(V['fov']/2))
u=((np.arange(W)+.5)/W*2-1)*t; v=-((np.arange(H)+.5)/H*2-1)*t*H/W; U,Vv=np.meshgrid(u,v); R=fw+U[...,None]*ri+Vv[...,None]*up; R/=np.linalg.norm(R,axis=-1,keepdims=True)
hit=np.full((H,W),np.nan); s=np.full((H,W),4.); live=np.ones((H,W),bool)
def ground(P):
    E=P[...,0]*1000+C[0]; N=P[...,1]*1000+C[1]; j=((box[3]-N)/10).astype(int); i=((E-box[0])/10).astype(int); a=(j>=0)&(j<D.shape[0])&(i>=0)&(i<D.shape[1]); z=np.full(E.shape,-1e9)
    z[a]=D[j[a],i[a]]/1000*EX; b=~a; j2=((FB[3]-N)/60).astype(int); i2=((E-FB[0])/60).astype(int); b&=(j2>=0)&(j2<F.shape[0])&(i2>=0)&(i2<F.shape[1]); z[b]=F[j2[b],i2[b]]/1000*EX; return z,a,j,i
while live.any() and s.min()<45:
    P=cam+R*s[...,None]; z,_,_,_=ground(P); h=live&(P[...,2]<=z); hit[h]=s[h]; live&=~h; s=np.where(live,s+.02,s); 
    if s[live].size and s[live].min()>45: break
P=cam+R*np.nan_to_num(hit,nan=60)[...,None]; z,a,j,i=ground(P); k=np.zeros((H,W),'u1'); k[a]=cls[j[a],i[a]]; print('classes seen',np.bincount(k.ravel()))
def b64(im,**o): f=io.BytesIO(); im.save(f,**o); return base64.b64encode(f.getvalue()).decode()
quality=int(sys.argv[4]) if len(sys.argv)>4 else 58; width=int(sys.argv[5]) if len(sys.argv)>5 else 1700
out={'w':width,'h':width//2,'classes':'data:image/png;base64,'+b64(Image.fromarray(k*50),format='PNG',optimize=True),'names':{n:p[:2] for n,p in V['names'].items() if p[2]>0 and 2<p[0]<98 and 2<p[1]<98},'shares':[16.2,37.9,28.1,12.7,5.1]}
for n in('before','after','hard'):
    im=Image.open(f'{work}/{name}_{n}.png').convert('RGB'); im=im.resize((width,width//2),Image.LANCZOS) if im.width!=width else im
    out[n]='data:image/webp;base64,'+b64(im,format='WEBP',quality=quality,method=6); print(n,len(out[n])//1000,'KB')
print('classes',len(out['classes'])//1000,'KB'); json.dump(out,open(target,'w'),separators=(',',':')); print('total',sum(len(v) for v in out.values() if isinstance(v,str))//1000)
