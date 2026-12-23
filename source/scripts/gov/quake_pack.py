"""Packs the earthquakes for the handbook picture, with the land above them: 126 by 111 km in 600 m squares.

    python quake_pack.py WORK_FOLDER g_quakes.json d_quakes.json
"""
import json, base64, zlib, sys
import numpy as np
from scipy import ndimage as N
z=np.load(f'{sys.argv[1]}/dem_wide.npz'); D=z['z'].astype('f4'); x0,y1=float(z['x0']),float(z['y1']); R=120
WEST,NORTH=242500,4231000; bx,by,bw,bh=-8,-16,126,111; c=.6; w,h=round(bw/c),round(bh/c)
E=WEST+(bx+(np.arange(w)+.5)*c)*1000; Y=NORTH-(by+(np.arange(h)+.5)*c)*1000
S=N.uniform_filter(D,5); J=(y1-Y)/R-.5; I=(E-x0)/R-.5
g=N.map_coordinates(S,np.meshgrid(J,I,indexing='ij'),order=1); print(g.shape,g.min(),g.max())
q=np.round(g/8).astype('<i2')  # steps of 8 m
d=q.copy(); d[:,1:]-=q[:,:-1]; d[1:,0]-=q[:-1,0]
def pack(a): return base64.b64encode(zlib.compress(a.tobytes(),9)).decode()
print('land',len(pack(d))); lo=d.astype('i1') if abs(d).max()<128 else None; print('as bytes',abs(d).max(), len(pack(lo)) if lo is not None else None)
# Mono Lake and the other large flat waters
flat=(N.maximum_filter(D,7)-N.minimum_filter(D,7))<1; lab,n=N.label(flat); s=N.sum(flat,lab,range(1,n+1)); big=np.isin(lab,1+np.flatnonzero(s>150)); m=N.map_coordinates(N.binary_dilation(big,iterations=3).astype('f4'),np.meshgrid(J,I,indexing='ij'),order=1)>.5; print('water cells',m.sum())
k=json.load(open(sys.argv[2]))
a=np.frombuffer(zlib.decompress(base64.b64decode(k['d'])),'<i2').reshape(-1,6)
a=a[np.lexsort((a[:,4],a[:,0]))]  # by day
# columns after one another, days as steps, compress better than rows
days=np.diff(a[:,0],prepend=0).astype('<i2'); cols=np.concatenate([days,a[:,1],a[:,2],a[:,3],a[:,4],a[:,5]]).astype('<i2')
b=np.frombuffer(cols.tobytes(),'u1').reshape(-1,2).T.copy()  # low bytes, then high bytes
print('quakes by rows',len(k['d']),'by columns',len(pack(cols)),'split bytes',len(pack(b)))
out={'n':len(a),'fields':'one list after another: days since 1970-01-01 (each as the step from the one before), x and y in 10 m, depth in 100 m, magnitude x 10, 1 = inside the park','type':'Int16, all low bytes first, then all high bytes','d':pack(b),
 'land':{'x':bx,'y':by,'w':w,'h':h,'cell':c,'step':8,'d':pack(lo if lo is not None else d),'type':'Int8' if lo is not None else 'Int16'},'water':pack(np.packbits(m))}
json.dump(out,open(sys.argv[3],'w'),separators=(',',':')); print('file',len(json.dumps(out)))
