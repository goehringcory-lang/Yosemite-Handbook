"""Colors for the Dome Fire picture: Sentinel-2 on October 12, 2025 and October 17, 2026.   python dome_color.py WORK_FOLDER"""
import numpy as np, rasterio, sys
from concurrent.futures import ThreadPoolExecutor
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/11/S/KB/'
SC={'before':'2025/10/S2C_11SKB_20251012_0_L2A','after':'2026/10/S2C_11SKB_20261017_0_L2A'}
BOX={'near':((260000,4156000,279000,4176000),10),'far':((258000,4144000,306000,4192000),20)}
def rd(a):
    s,b,w=a; box,res=BOX[w]
    with rasterio.open(f'/vsicurl/{B}{SC[s]}/{b}.tif') as d:
        return a,d.read(1,window=from_bounds(*box,d.transform),out_shape=((box[3]-box[1])//res,(box[2]-box[0])//res),resampling=Resampling.average if res>10 else Resampling.nearest).astype('uint16')
with ThreadPoolExecutor(12) as e: R=dict(e.map(rd,[(s,b,w) for s in SC for b in ('B04','B03','B02') for w in BOX]))
np.savez(f'{sys.argv[1]}/color.npz',**{f'{s}_{w}':np.stack([R[(s,b,w)] for b in ('B04','B03','B02')],-1) for s in SC for w in BOX})
for k in ('near','far'):
    for s in SC: a=np.stack([R[(s,b,k)] for b in ('B04','B03','B02')],-1); print(s,k,a.shape,np.percentile(a,[1,50,99]),'zeros',(a==0).mean())
