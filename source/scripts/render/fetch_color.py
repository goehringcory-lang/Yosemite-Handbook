"""The colors: Sentinel-2, July 6, 2025, 10 m squares, from the public bucket sentinel-cogs. Writes s2.npy."""
import os,numpy as np,rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from concurrent.futures import ThreadPoolExecutor
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',GDAL_HTTP_MAX_RETRY='4')
B='/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/11/S/KB/2025/7/S2A_11SKB_20250706_0_L2A/'
X0,X1,Y0,Y1=256500,297500,4165000,4199990
def f(b):
    with rasterio.open(B+b+'.tif') as r:
        w=from_bounds(X0,Y0,X1,Y1,r.transform); return r.read(1,window=w,out_shape=(3499,4100),resampling=Resampling.bilinear)
with ThreadPoolExecutor(4) as e: a=np.stack(list(e.map(f,['B04','B03','B02','B08'])))
np.save('s2.npy',a); print(a.shape,np.percentile(a[:3],[1,50,99],axis=(1,2)))
