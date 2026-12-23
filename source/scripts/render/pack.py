"""Puts the rendered pictures into data/d_render.json."""
import json,io,base64,os,numpy as np
from PIL import Image
O='out/'; b=lambda i,k,**a:(lambda f:(i.save(f,k,**a),f.getvalue())[1])(io.BytesIO())
uri=lambda d,t:f'data:image/{t};base64,'+base64.b64encode(d).decode()
def png(a): return uri(b(Image.fromarray(a,'L'),'PNG',optimize=True),'png')
ice={};deep={};n=0
for s in('big','t0','t1','t2','t3','now'):
    f=O+s+'.png'
    if not os.path.exists(f): f=O+'t0.png'; print('missing',s)
    d=b(Image.open(f).convert('RGB'),'WEBP',quality=70,method=6); n+=len(d); print(s,len(d)); ice[s]=uri(d,'webp')
    if s!='now' and os.path.exists(O+f'th_{s}.npy'): deep[s]=png(np.load(O+f'th_{s}.npy'))
p=json.load(open(O+'names.json')) if os.path.exists(O+'names.json') else {}
# El Capitan's name stands on its face, below the headline
ice['names']=[['El Capitan',23,45,1,0],['Half Dome',*p['Half Dome'][:2],1,16],['Glacier Point',*p['Glacier Point'][:2],0,18]]; ice['deep']=deep
im=Image.open(O+'rock.png'); d=b(im,'WEBP',quality=80,method=6,alpha_quality=80); n+=len(d); print('rock',len(d))
i=np.array(Image.open(O+'rock_id.png').convert('RGBA'))[...,0]; k=np.round(i.astype('f4')*16/255).astype('u1')
q=np.load('block.npz'); K,P=q['k'],q['P']>0; F='meta fg elc gr t1 t2 t3 t4 vol ice sed water'.split()
share={f:round(float((K[P]==j+1).mean()*100),1) for j,f in enumerate(F)}
z=json.load(open(O+'rock.json')); rock=dict(pic=uri(d,'webp'),map=png((k*20).astype('u1')),share=share,names=[[m,*z[m],a] for m,a in(('Yosemite Valley',1),('Half Dome',0),('Tuolumne Meadows',1),('Hetch Hetchy',1),('Wawona',1),('Mount Lyell',0),('Tower Peak',0))])
t=json.dumps(dict(ice=ice,rock=rock),separators=(',',':')); open('../../data/d_render.json','w').write(t); print(n,len(t),share)
