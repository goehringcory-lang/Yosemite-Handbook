"""Heights (10 m) and tree heights for the Dome Fire picture.   python dome_ground.py WORK_FOLDER"""
import sys, math, io
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests, rasterio
from rasterio.windows import from_bounds
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin, from_bounds as tfb
from pyproj import Transformer
from PIL import Image
UTM=32611
x0,y0,x1,y1=260000,4156000,279000,4176000
S=requests.Session()
t=Transformer.from_crs(UTM,3857,always_xy=True)
cx=[t.transform(a,b) for a in (x0,x1) for b in (y0,y1)]
X0,X1=min(c[0] for c in cx)-500,max(c[0] for c in cx)+500; Y0,Y1=min(c[1] for c in cx)-500,max(c[1] for c in cx)+500
R=20037508.342789244; Z=14; n=2**Z; k=2*R/n
i0,i1=int((X0+R)/k),int((X1+R)/k); j0,j1=int((R-Y1)/k),int((R-Y0)/k)
def tile(a):
    i,j=a; r=S.get(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{i}/{j}.png',timeout=60); r.raise_for_status()
    p=np.asarray(Image.open(io.BytesIO(r.content)).convert('RGB')).astype('float32'); return a,p[...,0]*256+p[...,1]+p[...,2]/256-32768
m=np.zeros(((j1-j0+1)*256,(i1-i0+1)*256),'float32')
with ThreadPoolExecutor(12) as e:
    for (i,j),z in e.map(tile,[(i,j) for i in range(i0,i1+1) for j in range(j0,j1+1)]): m[(j-j0)*256:(j-j0+1)*256,(i-i0)*256:(i-i0+1)*256]=z
src=from_origin(i0*k-R,R-j0*k,k/256,k/256)
res=10; W,H=(x1-x0)//res,(y1-y0)//res
dem=np.zeros((H,W),'float32'); reproject(m,dem,src_transform=src,src_crs='EPSG:3857',dst_transform=from_origin(x0,y1,res,res),dst_crs=UTM,resampling=Resampling.cubic)
print('dem',dem.shape,dem.min(),dem.max())
# canopy height, Meta and World Resources Institute, tiles named by quadkey at zoom 9
def quad(lon,lat,z=9):
    x=int((lon+180)/360*2**z); la=math.radians(lat); y=int((1-math.asinh(math.tan(la))/math.pi)/2*2**z)
    return ''.join(str(((x>>b)&1)+2*((y>>b)&1)) for b in range(z-1,-1,-1))
g=Transformer.from_crs(UTM,4326,always_xy=True); keys={quad(*g.transform(a,b)) for a in (x0,x1) for b in (y0,y1)}; print(keys)
chm=np.zeros((H,W),'float32')
for q in keys:
    u=f'/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/chm/{q}.tif'
    try:
        with rasterio.open(u) as d:
            print(q,d.shape,d.dtypes,d.transform,d.overviews(1)); w=from_bounds(X0,Y0,X1,Y1,d.transform); f=8
            a=d.read(1,window=w,out_shape=(round(w.height/f),round(w.width/f)),boundless=True,resampling=Resampling.average).astype('float32')
            o=np.zeros((H,W),'float32'); reproject(a,o,src_transform=tfb(X0,Y0,X1,Y1,a.shape[1],a.shape[0]),src_crs='EPSG:3857',dst_transform=from_origin(x0,y1,res,res),dst_crs=UTM,resampling=Resampling.bilinear); chm=np.maximum(chm,o)
    except Exception as ex: print(q,'ERR',str(ex)[:200])
print('chm',chm.min(),chm.max(),np.percentile(chm,[5,25,50,75,95]))
np.savez_compressed(f'{sys.argv[1]}/ground.npz',dem=dem,chm=chm,box=np.array([x0,y0,x1,y1]))
