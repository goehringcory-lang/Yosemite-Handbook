"""Step 1. The grids of the guide (heights, ice, rock, park), unpacked into grids.npz."""
import json,zlib,base64,numpy as np
S='../../data/'
g=json.load(open(S+'d_grids.json'))
d=lambda s:zlib.decompress(base64.b64decode(s))
def grid(q):
    a=np.frombuffer(d(q['d']),'<i2').reshape(q['h'],q['w']).astype('i4'); a=a.copy()
    e=np.cumsum(a,1)          # row deltas; first column holds vertical delta
    c0=np.cumsum(a[:,0]); return e-a[:,:1]+c0[:,None]
dem=grid(g['dem']); print(dem.min(),dem.max(),dem.shape)
w,h=516,675
ice=np.frombuffer(d(g['ice']),'u1').reshape(h,w)*6.; print(ice.max(), (ice>0).mean())
geo=np.frombuffer(d(g['geo']),'u1'); print(geo.size/(w*h),geo.max())
park=np.unpackbits(np.frombuffer(d(g['park']),'u1'))[:w*h].reshape(h,w)
icem=np.unpackbits(np.frombuffer(d(g['icem']),'u1'))[:w*h].reshape(h,w); print(icem.mean(),park.mean())
np.savez('grids.npz',dem=dem,ice=ice,geo=geo.reshape(h,w) if geo.size==w*h else geo,park=park,icem=icem)
