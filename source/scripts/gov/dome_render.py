"""The Dome Fire from the west, in Blender (pip install bpy). Three pictures: before, after, and how hard it burned.

    python dome_render.py WORK_FOLDER NAME WIDTH SAMPLES STEP TREES before after hard

STEP: every how many squares of 10 m the ground has a point. TREES: how many trees, 1 is all.
"""
import sys, math, json, time, numpy as np, bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view as see
work=sys.argv[1]; out,W,SPP,st,NT=f'{work}/{sys.argv[2]}',int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),float(sys.argv[6]); KINDS=sys.argv[7:]
T0=time.time(); q=np.load(f'{work}/scene.npz'); C=(270000.,4166300.); EX=1.5; box=q['box']; FB=q['FB']; D=q['D']; F=q['F']; cls=q['cls']; chg=q['chg']; chm=q['chm']
# where the camera stands and how the light falls
VIEW=json.loads('''{"az":249,"el":20.5,"dist":12.6,"aim":[0.55,-0.15,3.75],"fov":57,"ratio":0.5,"tree":1.25,"haze":[0.15,0.21,0.27],"far":48,"sky":0.45,"sun":[166,30],"sunE":4.8,"exp":0.62}''')
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
lin=lambda h:[(lambda v:v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(1,3,5)]
PAL=np.array([[.085,.095,.092]]+[lin(h) for h in('#a9cf9a','#e9dd84','#f2a33a','#d8502a','#7a0c2c')],'f4')
def ground_color(kind,near):
    a=q[('before' if kind=='before' else 'after')+('_near' if near else '_far')]*1.9
    if kind=='hard':
        g=a@np.array([.3,.59,.11],'f4'); a=np.repeat((g*.62+.012)[...,None],3,-1)*np.array([.92,1.,1.02],'f4')
        if near: p=PAL[cls]*(.55+1.9*g.clip(0,.32)[...,None]); a=np.where(cls[...,None]>0,p,a)
    else:
        m=a.mean(-1,keepdims=True); a=(m+(a-m)*1.25).clip(0,1)
        if kind=='after' and near:  # ash and char where the satellite saw the strongest change
            k=np.where(cls>0,((chg-.22)/.5).clip(0,1),0)[...,None]*.62; a=a*(1-k)+np.array([.075,.062,.055],'f4')*k
    return a.astype('f4')
def tex(name,a):
    h,w=a.shape[:2]; im=bpy.data.images.new(name,w,h,float_buffer=True,is_data=True); b=np.ones((h,w,4),'f4'); b[...,:3]=a; im.pixels.foreach_set(b[::-1].ravel()); im.update(); return im
def mesh(name,co,f,n):
    m=bpy.data.meshes.new(name); m.vertices.add(len(co)); m.vertices.foreach_set('co',co.astype('f4').ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.astype('i4').ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,n,dtype='i4')); m.polygons.foreach_set('use_smooth',np.ones(len(f),bool)); m.update(calc_edges=True); o=bpy.data.objects.new(name,m); sc.collection.objects.link(o); return o
def land(name,z,x0,y1,cell,b,hole=None):
    h,w=z.shape; j,i=np.mgrid[0:h,0:w].astype('f4'); X=x0+(i+.5)*cell; Y=y1-(j+.5)*cell; co=np.stack([(X-C[0])/1000,(Y-C[1])/1000,z/1000*EX],-1).reshape(-1,3); v=np.arange(h*w).reshape(h,w)
    f=np.stack([v[1:,:-1],v[1:,1:],v[:-1,1:],v[:-1,:-1]],-1); keep=np.ones(f.shape[:2],bool)
    if hole is not None: keep=~((X[1:,1:]>hole[0]+90)&(X[:-1,:-1]<hole[2]-90)&(Y[1:,1:]>hole[1]+90)&(Y[:-1,:-1]<hole[3]-90))
    o=mesh(name,co,f[keep],4); uv=o.data.uv_layers.new(name='uv'); V=np.stack([(X-b[0])/(b[2]-b[0]),(Y-b[1])/(b[3]-b[1])],-1).reshape(-1,2)[f[keep].ravel()]; uv.data.foreach_set('uv',V.astype('f4').ravel()); return o
near=land('near',D[::st,::st],box[0],box[3],10*st,box); farm=land('far',F-6,FB[0],FB[3],60,FB,box)
az,el,dist=math.radians(VIEW['az']),math.radians(VIEW['el']),VIEW['dist']; aim=Vector(VIEW['aim'])
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_width=36; cam.lens=18/math.tan(math.radians(VIEW['fov']/2)); cam.clip_end=1000; cam.clip_start=.05
co.location=aim+Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el)))*dist; co.rotation_euler=(aim-co.location).to_track_quat('-Z','Y').to_euler()
R=sc.render; R.resolution_x=W; R.resolution_y=round(W*VIEW['ratio']); bpy.context.view_layer.update()
# ---------- trees: where the canopy map has trees, thinner far away
rs=np.random.default_rng(5); cp=np.array(co.location); hz,wz=D.shape
n=int(9e6*NT); X=rs.uniform(box[0]+50,box[2]-50,n); Y=rs.uniform(box[1]+50,box[3]-50,n); J=((box[3]-Y)/10).astype(int).clip(0,hz-1); I=((X-box[0])/10).astype(int).clip(0,wz-1); t=chm[J,I]
P=np.stack([(X-C[0])/1000,(Y-C[1])/1000,D[J,I]/1000*EX],-1); dd=np.linalg.norm(P-cp,axis=1); fw=np.array((aim-co.location).normalized()); right=np.cross(fw,[0,0,1]); right/=np.linalg.norm(right); upv=np.cross(right,fw)
r=P-cp; zc=r@fw; u=(r@right)/zc; v=(r@upv)/zc; tn=math.tan(math.radians(VIEW['fov']/2)); ok=(zc>0)&(abs(u)<tn*1.03)&(abs(v)<tn*VIEW['ratio']*1.06)
ok&=(t>3)&(rs.random(n)<(t/9).clip(.25,1)*np.minimum(1,(7.5/dd)**1.6)); P,t,dd,J,I=P[ok],t[ok],dd[ok],J[ok],I[ok]; print('trees',len(P),round(time.time()-T0,1),'s',flush=True)
th=(t*1.25+6+rs.normal(0,2.5,len(t))).clip(6,60)*VIEW['tree']; big=np.maximum(1,(dd/7.5))**.75; th*=big; rad=th*rs.uniform(.15,.21,len(t))
S=6; a=np.arange(S)/S*2*np.pi; ring=np.stack([np.cos(a),np.sin(a)],-1); k=cls[J,I]
def trees(kind):
    r_=rad.copy(); h_=th.copy()
    if kind!='before': r_=np.where(k>=5,r_*.34,np.where(k==4,r_*.62,r_)); h_=np.where(k>=5,h_*.86,h_)
    phi=rs.uniform(0,6.28,len(P)); cs,sn=np.cos(phi),np.sin(phi); V=np.zeros((len(P),2*S+1,3),'f4')
    for lay,(lo,ra) in enumerate(((.10,1.),(.48,.66))):
        x=ring[:,0][None]*cs[:,None]-ring[:,1][None]*sn[:,None]; y=ring[:,0][None]*sn[:,None]+ring[:,1][None]*cs[:,None]
        V[:,lay*S:(lay+1)*S,0]=P[:,0:1]+x*(r_*ra/1000)[:,None]; V[:,lay*S:(lay+1)*S,1]=P[:,1:2]+y*(r_*ra/1000)[:,None]; V[:,lay*S:(lay+1)*S,2]=P[:,2:3]+(h_*lo/1000*EX)[:,None]
    V[:,2*S]=P+np.stack([0*h_,0*h_,h_/1000*EX],-1)
    i=np.arange(S); j=(i+1)%S; f=np.concatenate([np.stack([i,j,j+S],-1),np.stack([i,j+S,i+S],-1),np.stack([i+S,j+S,0*i+2*S],-1)]); Fc=(f[None]+(np.arange(len(P))*(2*S+1))[:,None,None]).reshape(-1,3)
    o=mesh('trees',V.reshape(-1,3),Fc,3); col=ground_color(kind,True)[J,I]; jit=rs.uniform(.78,1.22,len(P))[:,None]
    if kind=='hard': col=np.where(k[:,None]>0,PAL[k]*.95,col*.8)*jit
    else:
        green=np.array([.045,.075,.030],'f4'); col=col*.55+green*.55
        if kind=='after': brown,char=np.array([.21,.115,.05],'f4'),np.array([.035,.030,.027],'f4'); z=chg[J,I]+rs.normal(0,.09,len(P)); z=np.where(k>0,z,0)[:,None]; col=np.where(z>.24,col*.35+brown*.65,col); col=np.where(z>.50,char,col)
        col=col*jit
    A=o.data.color_attributes.new(name='col',type='FLOAT_COLOR',domain='POINT'); rgba=np.ones((len(P),2*S+1,4),'f4'); shade=np.concatenate([np.full(S,.50),np.full(S,.85),[1.15]]).astype('f4'); rgba[...,:3]=col[:,None,:]*shade[None,:,None]; A.data.foreach_set('color',rgba.ravel()); o.data.materials.append(mat('tree',None)); return o
HAZE=VIEW['haze']
def mat(name,im):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); nn=t.nodes.new; L=t.links.new
    if im: s=nn('ShaderNodeTexImage'); s.image=im; s.extension='EXTEND'; u=nn('ShaderNodeUVMap'); u.uv_map='uv'; L(u.outputs[0],s.inputs[0])
    else: s=nn('ShaderNodeVertexColor'); s.layer_name='col'
    b=nn('ShaderNodeBsdfDiffuse'); b.inputs['Roughness'].default_value=.6; L(s.outputs[0],b.inputs[0])
    d=nn('ShaderNodeCameraData'); a=nn('ShaderNodeMath'); a.operation='MULTIPLY'; L(d.outputs['View Distance'],a.inputs[0]); a.inputs[1].default_value=-1/VIEW['far']; e=nn('ShaderNodeMath'); e.operation='EXPONENT'; L(a.outputs[0],e.inputs[0]); o1=nn('ShaderNodeMath'); o1.operation='SUBTRACT'; o1.inputs[0].default_value=1; L(e.outputs[0],o1.inputs[1])
    em=nn('ShaderNodeEmission'); em.inputs[0].default_value=(*HAZE,1); mx=nn('ShaderNodeMixShader'); L(o1.outputs[0],mx.inputs[0]); L(b.outputs[0],mx.inputs[1]); L(em.outputs[0],mx.inputs[2]); o=nn('ShaderNodeOutputMaterial'); L(mx.outputs[0],o.inputs[0]); return m
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; t=wd.node_tree; b=t.nodes['Background']
lp=t.nodes.new('ShaderNodeLightPath'); b2=t.nodes.new('ShaderNodeBackground'); b2.inputs[0].default_value=(*HAZE,1); b2.inputs[1].default_value=1; b.inputs[0].default_value=(.50,.66,.95,1); b.inputs[1].default_value=VIEW['sky']; mx=t.nodes.new('ShaderNodeMixShader'); t.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); t.links.new(b.outputs[0],mx.inputs[1]); t.links.new(b2.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],[n for n in t.nodes if n.type=='OUTPUT_WORLD'][0].inputs[0])
sa,se=map(math.radians,VIEW['sun']); l=bpy.data.lights.new('s','SUN'); l.energy=VIEW['sunE']; l.angle=.012; l.color=(1,.91,.78); o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.rotation_euler=Vector((math.sin(sa)*math.cos(se),math.cos(sa)*math.cos(se),math.sin(se))).to_track_quat('Z','Y').to_euler()
R.engine='CYCLES'; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGB'; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=True; cy.max_bounces=3; cy.device='CPU'; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; R.threads_mode='AUTO'
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=VIEW['exp']; sc.view_settings.gamma=VIEW.get('gamma',1)
names={}
for n,(e,nn) in {'Buena Vista Peak':(276560,4163220),'Wawona Dome':(268560,4159560),'Chilnualna Falls':(268500,4160200),'Mount Starr King':(277070,4174960),'Half Dome':(276600,4180480),'Wawona':(264900,4157700)}.items():
    x,y=(e-C[0])/1000,(nn-C[1])/1000
    if box[0]<=e<box[2] and box[1]<=nn<box[3]: z=float(D[int((box[3]-nn)/10),int((e-box[0])/10)])
    else: z=float(F[int((FB[3]-nn)/60),int((e-FB[0])/60)])
    u=see(sc,co,Vector((x,y,z/1000*EX))); names[n]=[round(u.x*100,2),round((1-u.y)*100,2),round(u.z,2)]
json.dump({'names':names,'cam':list(co.location),'fw':fw.tolist(),'right':right.tolist(),'up':upv.tolist(),'fov':VIEW['fov']},open(out+'_view.json','w')); print(names,flush=True)
for kind in KINDS:
    for ob,z in((near,True),(farm,False)):
        ob.data.materials.clear(); ob.data.materials.append(mat('g',tex('t',ground_color(kind,z))))
    tr=trees(kind); R.filepath=f'{out}_{kind}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(tr,do_unlink=True); print(kind,round(time.time()-T0,1),'s',flush=True)
