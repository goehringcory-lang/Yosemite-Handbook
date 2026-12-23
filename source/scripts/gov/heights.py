"""Heights of the park (30 m squares) and of the wide country around it (120 m), from the public AWS Terrain Tiles.

    python heights.py WORK_FOLDER
"""
import sys
import numpy as np,requests,io,math,rasterio
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from rasterio.warp import reproject,Resampling
from rasterio.transform import from_origin
S=requests.Session()
def grab(z,W,E,So,N,out,res,x0,y0,x1,y1):
    n=2**z; X=lambda lo:(lo+180)/360*n; Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
    a,b,c,d=int(X(W)),int(X(E)),int(Y(N)),int(Y(So)); T=[(i,j) for i in range(a,b+1) for j in range(c,d+1)]; print(z,len(T),'tiles')
    def g(t):
        for _ in range(4):
            r=S.get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{t[0]}/{t[1]}.png',timeout=40)
            if r.ok: break
        p=np.asarray(Image.open(io.BytesIO(r.content)).convert('RGB')).astype('float32'); return t,p[...,0]*256+p[...,1]+p[...,2]/256-32768
    M=np.zeros(((d-c+1)*256,(b-a+1)*256),'float32')
    with ThreadPoolExecutor(16) as e:
        for (i,j),p in e.map(g,T): M[(j-c)*256:(j-c+1)*256,(i-a)*256:(i-a+1)*256]=p
    R=20037508.342789244; px=2*R/n/256; tr=from_origin(-R+a*256*px,R-c*256*px,px,px)
    w,h=int((x1-x0)/res),int((y1-y0)/res); o=np.zeros((h,w),'float32'); dt=from_origin(x0,y1,res,res)
    reproject(M,o,src_transform=tr,src_crs='EPSG:3857',dst_transform=dt,dst_crs='EPSG:32611',resampling=Resampling.average if res>px else Resampling.bilinear)
    np.savez(out,z=o.astype('int16'),x0=x0,y1=y1,res=res); print(out,o.shape,o.min(),o.max())
work=sys.argv[1]
grab(12,-120.05,-119.05,37.38,38.30,f'{work}/dem_park.npz',30,235000,4146000,314000,4236000)
grab(10,-121.0,-118.0,36.8,38.9,f'{work}/dem_wide.npz',120,170000,4100000,390000,4285000)
