"""Everything the Dome Fire render needs, in kilometers from the middle of the fire: heights, colors, trees.

    python dome_prep.py WORK_FOLDER g_domefire.json
"""
import sys, math, json, base64, io
import numpy as np
from PIL import Image
from scipy import ndimage as N
work=sys.argv[1]; C=(270000.,4166300.); EX=1.5
g=np.load(f'{work}/ground.npz'); c=np.load(f'{work}/color.npz'); D=g['dem']; box=g['box']; H,W=D.shape; chm=g['chm']
far=np.load(f'{work}/dem_park.npz'); fz=far['z'].astype('f4'); fx0,fy1=float(far['x0']),float(far['y1'])
FB=(258000,4146000,306000,4191990); st=2
j0=int((fy1-FB[3])/30); i0=int((FB[0]-fx0)/30); F=fz[j0:j0+1532:st,i0:i0+1600:st]
# light of the day the satellite passed (18:50 UTC, October 12): taken off, so that the render can bring its own
def light(z,cell,s):
    gy,gx=np.gradient(z,cell); n=np.stack([-gx,gy,np.ones_like(z)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); return (n@s).clip(0,1)
az,el=math.radians(161),math.radians(43); s=np.array([math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el)])
def flat(rgb,z,cell):
    k=light(N.gaussian_filter(z,1.2),cell,s); f=((s[2]+.35)/(k+.35)).clip(.6,2.4); a=rgb.astype('f4')/1e4*f[...,None]; return a
out={}
for k in('before','after'):
    out[k+'_near']=flat(c[k+'_near'],D,10); fc=c[k+'_far'][:2298]; zf=N.zoom(fz[j0:j0+1532,i0:i0+1600],1.5,order=1); out[k+'_far']=flat(fc,zf,20)
d=json.load(open(sys.argv[2])); im=np.asarray(Image.open(io.BytesIO(base64.b64decode(d['png'].split(',')[-1])))).astype('f4'); im=im if im.ndim==2 else im[...,0]
sev=np.zeros((H,W),'f4'); x=242500+d['x']*1000; y=4231000-d['y']*1000; J=round((box[3]-y)/10); I=round((x-box[0])/10); up=np.repeat(np.repeat(im,2,0),2,1); sev[J:J+up.shape[0],I:I+up.shape[1]]=up
chg=np.where(sev>0,sev/200-.2,-9); cls=np.where(sev>0,1+np.digitize(chg,[.1,.27,.44,.66]),0).astype('u1')
print('classes',np.bincount(cls.ravel())[1:]/ (cls>0).sum())
np.savez(f'{work}/scene.npz',D=D,F=F,chm=chm,cls=cls,chg=chg,box=box,FB=np.array(FB),st=st,**out)
