"""Ground and rock of the whole park on 40 m squares. Writes block.npz."""
import os,json,numpy as np,rasterio
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin
from scipy import ndimage as N
g=np.load('grids.npz',allow_pickle=True); H,W=2025,1550
D=np.zeros((H,W),'f4')
with rasterio.open(os.environ['DEM_10M_TIF']) as r:
    reproject(rasterio.band(r,1),D,dst_transform=from_origin(242500,4231000,40,40),dst_crs='EPSG:32611',resampling=Resampling.average)
print(D.min(),D.max(),(D<=0).mean())
import zlib,base64
q=json.load(open('../../data/d_grids.json'))
u=np.frombuffer(zlib.decompress(base64.b64decode(q['geo'])),'<u2' ); print(u.size)
u=u.reshape(-1); c=.12; gh=round((u.size*81/62)**.5); gw=u.size//gh; print(gw,gh,gw*gh==u.size)
u=u.reshape(gh,gw); un=json.load(open('../../data/d_geo.json'))['u']
K=['meta','fg','elc','gr','t1','t2','t3','t4','vol','ice','sed','water']
cl=np.zeros(len(un)+1,'u1'); cl[1:]=[K.index(a[3])+1 for a in un]; k=cl[u]
j,i=np.mgrid[0:H,0:W].astype('f4'); cy,cx=(j+.5)*gh/H-.5,(i+.5)*gw/W-.5
best=np.full((H,W),-1,'f4'); out=np.zeros((H,W),'u1')
for n in range(1,13):
    s=N.map_coordinates(N.gaussian_filter((k==n).astype('f4'),.8),[cy,cx],order=1,mode='nearest'); m=s>best; out[m]=n; best[m]=s[m]
P=np.zeros((H,W),'u1')
from PIL import Image,ImageDraw
im=Image.new('L',(W*2,H*2)); dr=ImageDraw.Draw(im)
for b in q['bnd']:
    p=np.array(b,'f4').reshape(-1,2); dr.polygon([(x/20,(81000-y)/20) for x,y in p],fill=1)  # the border counts its meters from the south
P=np.array(im)[::2,::2]; print('park',P.mean(), P.mean()*62*81*247.105,'acres')
print({K[n-1]:round(float(((out==n)&(P>0)).sum()/P.sum())*100,1) for n in range(1,13)})
np.savez('block.npz',D=D,k=out,P=P)
