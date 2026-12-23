"""Ground for the glacier pictures: heights (5 m near, 20 m far), satellite color, ice surfaces. Writes scene.npz."""
import os, numpy as np, rasterio
from rasterio.warp import reproject, Resampling
from rasterio.transform import from_origin
from scipy import ndimage as N
X0,Y1=242500,4231000                      # corner of the guide's kilometers
g=np.load('grids.npz')
near=np.load('dtm5.npy')                  # x 19..42, z 42..58
nx0,nz0=19.,42.
# far ground, 20 m, x 14..55 z 31..66
fw,fh=2050,1750; fx0,fz0=14.,31.
far=np.zeros((fh,fw),'f4')
with rasterio.open(os.environ['DEM_10M_TIF']) as r:
    reproject(rasterio.band(r,1),far,dst_transform=from_origin(X0+fx0*1e3,Y1-fz0*1e3,20,20),dst_crs='EPSG:32611',resampling=Resampling.average)
print('far',far.min(),far.max())
def at(grid,cell,x0,z0,W,H,c,ox,oz,order=1):
    j,i=np.mgrid[0:H,0:W].astype('f4'); return N.map_coordinates(grid,[(oz+(j+.5)*c-z0)/cell-.5,(ox+(i+.5)*c-x0)/cell-.5],order=order,mode='nearest')
dem=g['dem'].astype('f4'); ice=g['ice'].astype('f4')
def surface(t,s=1.6):
    w=(t>0).astype('f4'); S=(dem+t)*w
    a=N.gaussian_filter(S,s); b=N.gaussian_filter(w,s)
    return np.where(b>.02,a/np.maximum(b,1e-6),-1e3), N.gaussian_filter(w,1.0)
S0,M0=surface(ice)
xs=(np.arange(516)+.5)*.12; zs=(np.arange(675)+.5)*.12
XX,ZZ=np.meshgrid(xs,zs)
# the great early glacier: surface along the Valley from published heights (feet)
F=.3048
big=np.interp(XX,[12,14,18,21.5,25.25,28.5,30.69,34.23,38,44,53],[1500*F,2300*F,4300*F,5900*F,7000*F,7600*F,7900*F,8100*F,8600*F,9900*F,11200*F])
lift=np.interp(ZZ,[38,44,49,53,58,64],[1200*F,500*F,0,0,300*F,700*F])
big=np.maximum(big+lift,np.where(M0>.5,S0+60,-1e3))
def make(k,c,W,H,ox,oz,D):
    if k=='big': S=big;M=np.ones_like(S)
    else:
        S,M=S0.copy(),M0
        if k>0:
            # ice goes from the bottom up
            line=[0,1900,2150,2450][k]; S=S-np.clip((line-S)*1.15,0,None)-k*12
    a=at(S,.12,0,0,W,H,c,ox,oz); m=at(M,.12,0,0,W,H,c,ox,oz)
    a=N.gaussian_filter(a,.06/c)
    th=np.where(m>.35,a-D,-50.)
    ok=N.binary_opening(th>6,iterations=2); lab,n=N.label(ok)
    if n:
        sz=N.sum(ok,lab,np.arange(n+1)); ok=(sz*c*c>.12)[lab]&ok
    return np.where(N.binary_dilation(ok,iterations=2),a,-1e3).astype('f4'),np.where(ok,th,0).astype('f4')
out=dict(near=near,far=far)
near10=near.reshape(1600,2,2300,2).mean((1,3))
for k,n in[('big','big'),(0,'t0'),(1,'t1'),(2,'t2'),(3,'t3')]:
    a,t=make(k,.01,2300,1600,nx0,nz0,near10); b,u=make(k,.02,fw,fh,fx0,fz0,far)
    out['n_'+n],out['nt_'+n],out['f_'+n]=a,t,b
    j=lambda x,z:(int((z-nz0)*100),int((x-nx0)*100))
    print(n,(t>0).mean(),'max',t.max()/F,'ft; Village',t[j(31.6,50.4)]/F,'ElCap',t[j(26.8,52.4)]/F)
s=np.load('s2.npy').astype('f4')          # x 14..55, z 31.01..66
rgb=s[:3].transpose(1,2,0)/1e4; nd=(s[3]-s[0])/(s[3]+s[0]+1)
out['rgb']=np.clip(rgb,0,1); out['nd']=nd
for n,x,z in[('HalfDome',36.6,50.1),('ElCap',27,51.2),('Glacier Pt',32.6,52.4)]:
    p=near[int((z-42)*200)-60:int((z-42)*200)+60,int((x-19)*200)-60:int((x-19)*200)+60]; print(n,p.max()/F)
np.savez('scene.npz',**out)
from PIL import Image
hs=lambda D,c:np.clip(.5+.5*(np.gradient(D,c)[1]*-.7+np.gradient(D,c)[0]*-.7),0,1)
P=[]
for n in['big','t0','t1','t2','t3']:
    a=out['n_'+n]; t=out['nt_'+n]; D=np.where(t>0,a,near10); q=hs(D,10); im=np.stack([q*.7,q*.7,q*.7],-1); im[t>0]=im[t>0]*.6+[.35,.5,.6]; P.append(Image.fromarray((np.clip(im,0,1)*255).astype('u1')).resize((920,640)))
W=Image.new('RGB',(1840,1920)); [W.paste(p,((i%2)*920,(i//2)*640)) for i,p in enumerate(P)]; W.save('ice.jpg')
