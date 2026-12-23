"""Yosemite Valley and its ice, in Blender. python glacier.py STAGE OUT.png WIDTH SAMPLES STEP
STAGE: big (about a million years ago), t0 (the Tioga at its largest), t1 t2 t3 (melting), now."""
import sys, math, numpy as np, bpy
from scipy import ndimage as N
stage,out,W,SPP,step=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])
q=np.load('scene.npz'); rng=np.random.default_rng(4)
U=10.                                     # one kilometer = 10 units
CAM,AIM,LENS=(19.6,54.6,2.42),(31.0,50.85,1.33),41.
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
P=lambda x,z,h:(x*U,-z*U,h*U)            # x east, y north, height
def image(name,a):
    h,w=a.shape[:2]; im=bpy.data.images.new(name,w,h,float_buffer=True,is_data=True)
    b=np.ones((h,w,4),'f4'); b[...,:a.shape[2]]=a; im.pixels.foreach_set(b[::-1].ravel()); im.update(); return im
def grid(name,D,c,ox,oz,keep=None):
    """a mesh of the heights D (m), cells of c km; keep: which squares to make"""
    h,w=D.shape; j,i=np.mgrid[0:h,0:w].astype('f4')
    co=np.stack([(ox+(i+.5)*c)*U,-(oz+(j+.5)*c)*U,D/1000*U],-1).reshape(-1,3).astype('f4')
    v=np.arange(h*w,dtype='i4').reshape(h,w)
    f=np.stack([v[1:,:-1],v[1:,1:],v[:-1,1:],v[:-1,:-1]],-1)
    if keep is not None: f=f[keep[:-1,:-1]&keep[1:,:-1]&keep[:-1,1:]&keep[1:,1:]]
    f=f.reshape(-1,4)
    used=np.zeros(h*w,bool); used[f.ravel()]=1; new=np.cumsum(used)-1; co=co[used]; f=new[f].astype('i4')
    m=bpy.data.meshes.new(name); m.vertices.add(len(co)); m.vertices.foreach_set('co',co.ravel())
    m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i4'))
    m.polygons.foreach_set('use_smooth',np.ones(len(f),bool)); m.update(calc_edges=True)
    o=bpy.data.objects.new(name,m); sc.collection.objects.link(o); return o
def cone(x,z):                            # is this place in front of the camera?
    dx,dz=AIM[0]-CAM[0],AIM[1]-CAM[1]; L=math.hypot(dx,dz); a=((x-CAM[0])*dx+(z-CAM[1])*dz)/L; b=abs((x-CAM[0])*dz-(z-CAM[1])*dx)/L
    return (a>-.3)&(b<a*.68+.9)
def centers(D,c,ox,oz):  # km
    j,i=np.mgrid[0:D.shape[0],0:D.shape[1]].astype('f4'); return ox+(i+.5)*c,oz+(j+.5)*c
# ---- how a surface looks
def material(name,build):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear()
    n=lambda k,**a:(lambda o:([setattr(o,p,v) for p,v in a.items()],o)[1])(t.nodes.new('ShaderNode'+k))
    link=lambda a,b:t.links.new(a,b)
    def math_(op,a,b=None,clamp=False):
        o=n('Math',operation=op,use_clamp=clamp)
        for s,v in((0,a),(1,b)):
            if v is None: continue
            if isinstance(v,(int,float)): o.inputs[s].default_value=v
            else: link(v,o.inputs[s])
        return o.outputs[0]
    def mix(f,a,b):
        o=n('Mix',data_type='RGBA')
        for s,v in((o.inputs[0],f),(o.inputs[6],a),(o.inputs[7],b)):
            if hasattr(v,'is_output'): link(v,s)
            elif isinstance(v,(int,float)): s.default_value=v
            else: s.default_value=(*v,1)
        return o.outputs[2]
    geo=n('NewGeometry'); xyz=n('SeparateXYZ'); link(geo.outputs['Position'],xyz.inputs[0])
    def pic(im,ox,oz,w,h):
        c=n('CombineXYZ'); link(math_('DIVIDE',math_('SUBTRACT',xyz.outputs[0],ox*U),w*U),c.inputs[0]); link(math_('DIVIDE',math_('ADD',xyz.outputs[1],(oz+h)*U),h*U),c.inputs[1])
        o=n('TexImage',image=im,extension='EXTEND',interpolation='Cubic'); link(c.outputs[0],o.inputs[0]); return o
    def noise(s,detail=6,sz=None,rough=.6):
        o=n('TexNoise'); o.inputs['Scale'].default_value=s; o.inputs['Detail'].default_value=detail; o.inputs['Roughness'].default_value=rough
        mp=n('Mapping'); link(geo.outputs['Position'],mp.inputs[0]); mp.inputs['Scale'].default_value=sz or (1,1,1); link(mp.outputs[0],o.inputs[0]); return o.outputs[0]
    def ramp(v,a,b): 
        o=n('MapRange',clamp=True,interpolation_type='SMOOTHSTEP'); link(v,o.inputs[0]); o.inputs[1].default_value=a; o.inputs[2].default_value=b; return o.outputs[0]
    bs=n('BsdfPrincipled')
    build(dict(n=n,link=link,m=math_,mix=mix,pic=pic,noise=noise,ramp=ramp,geo=geo,xyz=xyz,bs=bs))
    # air between here and the camera
    cd=n('CameraData'); f=math_('SUBTRACT',1.,math_('EXPONENT',math_('MULTIPLY',cd.outputs['View Distance'],-1/(62*U)))); f=math_('MULTIPLY',f,.86)
    e=n('Emission'); e.inputs[0].default_value=(.42,.58,.84,1); e.inputs[1].default_value=.80
    mx=n('MixShader'); link(f,mx.inputs[0]); link(bs.outputs[0],mx.inputs[1]); link(e.outputs[0],mx.inputs[2])
    o=n('OutputMaterial'); link(mx.outputs[0],o.inputs[0]); return m
sat=np.concatenate([np.clip(q['rgb'],0,1),q['nd'][...,None]],-1).astype('f4')
# small hollows and ridges, from the laser scan: they darken and lighten the rock, and hold the snow
hp=(q['near']-N.gaussian_filter(q['near'],7))[::2,::2]; hp=np.clip(.5+hp/26,0,1)
ND2=image('small',np.repeat(hp[...,None],3,-1).astype('f4')); SAT=image('sat',sat[...,:3]); ND=image('nd',np.repeat(q['nd'][...,None],3,-1).astype('f4'))
cold={'now':0,'t3':.35,'t2':.55,'t1':.75,'t0':1,'big':1}[stage]
def rock(k):
    n,m,mix,noise,ramp=k['n'],k['m'],k['mix'],k['noise'],k['ramp']
    a=k['pic'](SAT,14,31.01,41,34.99); s=k['pic'](ND,14,31.01,41,34.99)
    hs=n('HueSaturation'); k['link'](a.outputs[0],hs.inputs['Color']); hs.inputs['Saturation'].default_value=1.05; hs.inputs['Value'].default_value=1.45
    green=ramp(s.outputs[0],.28,.55)
    nz=n('SeparateXYZ'); k['link'](k['geo'].outputs['Normal'],nz.inputs[0]); up=nz.outputs[2]
    wall=m('SUBTRACT',1.,ramp(up,.42,.68))
    streak=noise(1.6,7,(3.2,3.2,.16),.68); blot=noise(1.1,8,None,.62)
    gran=mix(ramp(streak,.30,.68),(.26,.24,.22),(.55,.52,.475)); gran=mix(m('MULTIPLY',ramp(blot,.5,.75),.45),gran,(.50,.40,.29))
    sm=k['pic'](ND2,19,42,23,16).outputs[0]; sm=n('SeparateColor'); k['link'](k['pic'](ND2,19,42,23,16).outputs[0],sm.inputs[0]); sm=sm.outputs[0]
    base=mix(m('MULTIPLY',wall,.8),hs.outputs[0],gran)
    if stage=='now':
        col=mix(m('MULTIPLY',green,m('SUBTRACT',1.,wall)),base,mix(.6,base,(.035,.055,.022)))
    else:
        # no forest stood here then: bare rock and rubble, with snow where the ground is high and flat
        lum=n('RGBToBW'); k['link'](a.outputs[0],lum.inputs[0])
        rough=m('ADD',m('MULTIPLY',ramp(lum.outputs[0],.04,.30),.55),m('MULTIPLY',ramp(noise(9,10,None,.7),.3,.7),.45))
        bare=mix(rough,(.115,.105,.09),(.50,.475,.43)); bare=mix(m('MULTIPLY',ramp(noise(1.3,9),.45,.7),.5),bare,(.30,.235,.165)); bare=mix(m('MULTIPLY',green,1-cold),bare,(.10,.105,.05))
        col=mix(wall,bare,gran); col=mix(m('MULTIPLY',m('MULTIPLY',ramp(m('SUBTRACT',.5,sm),.0,.2),m('SUBTRACT',1.,wall)),.55),col,(.07,.065,.06))
        z=m('ADD',m('DIVIDE',k['xyz'].outputs[2],U),m('MULTIPLY',m('SUBTRACT',noise(.5,8),.5),1.1))
        z=m('ADD',z,m('MULTIPLY',m('SUBTRACT',.5,sm),1.6)); sn=m('MULTIPLY',ramp(z,2.75-.55*cold,3.2-.55*cold),ramp(up,.72,.90)); col=mix(m('MULTIPLY',sn,.93),col,(.84,.87,.92))
    b=n('Bump'); b.inputs['Strength'].default_value=.8; b.inputs['Distance'].default_value=.12
    k['link'](m('ADD',m('MULTIPLY',noise(5,10,(1.5,1.5,.6),.72),1.),m('MULTIPLY',streak,.35)),b.inputs['Height'])
    k['link'](b.outputs[0],k['bs'].inputs['Normal']); k['link'](col,k['bs'].inputs['Base Color']); k['bs'].inputs['Roughness'].default_value=.88; k['bs'].inputs['Specular IOR Level'].default_value=.2
ROCK=material('rock',rock)
near=q['near']; cut=2000                  # fine squares up to x = 29, twice as wide behind
for a,b,t in((0,cut+step,step),(cut,4600,step+1)):
    D=near[::t,a:b:t]; X,Z=centers(D,.005*t,19+a*.005,42)
    o=grid('near',D,.005*t,19+a*.005,42,cone(X,Z)); o.data.materials.append(ROCK)
far=q['far']; X,Z=centers(far,.02,14,31)
o=grid('far',far,.02,14,31,cone(X,Z)&~((X>19.05)&(X<41.93)&(Z>42.05)&(Z<57.95))); o.data.materials.append(ROCK)
# ---- the ice
def lic(field,vx,vz,n,sgn=(1,-1)):
    h,w=field.shape; j,i=np.mgrid[0:h,0:w].astype('f4'); s=field.copy(); k=1
    for d in sgn:
        y,x=j.copy(),i.copy()
        for _ in range(n):
            a=np.clip(y+.5,0,h-1).astype('i4'),np.clip(x+.5,0,w-1).astype('i4'); y+=d*vz[a]*1.5; x+=d*vx[a]*1.5
            s+=field[np.clip(y+.5,0,h-1).astype('i4'),np.clip(x+.5,0,w-1).astype('i4')]; k+=1
    s/=k; return (s-s.mean())/(s.std()+1e-6)
if stage!='now':
    S,T=q['n_'+stage],q['nt_'+stage]; full=np.where(S>0,S,np.nan); w=(S>0).astype('f4')
    sm=N.gaussian_filter(np.nan_to_num(full)*w,14)/np.maximum(N.gaussian_filter(w,14),1e-3)
    gz,gx=np.gradient(sm,10.); sl=np.hypot(gx,gz); vx,vz=-gx/(sl+1e-4),-gz/(sl+1e-4)
    seed=N.gaussian_filter(rng.standard_normal(S.shape).astype('f4'),1.1)
    along=lic(seed,vx,vz,46); across=lic(N.gaussian_filter(rng.standard_normal(S.shape).astype('f4'),1.0),-vz,vx,9)
    inside=N.distance_transform_edt(T>0)*10.            # meters from the edge of the ice
    curve=np.clip(sl*9,.30,1.)*np.clip(inside/90,0,1)    # steep ice is broken ice
    crev=np.clip(across-.2,0,2.2)*curve
    rise=np.clip(1-np.exp(-inside/70),0,1)*9
    H=S+rise-9-crev*17+along*3
    # rubble: along both sides, and in a dark line below the place where two glaciers join
    deb=np.exp(-(inside/ (55 if stage!='big' else 35))**1.3)*.95
    if stage!='big':
        toe=np.clip((1700-S)/260,0,1)*.45*(T>0); deb=np.maximum(deb,toe)
    low=np.clip((1950-S)/500,0,1)*(T>0)     # melting low down leaves the rubble lying on the ice, in long bands
    deb=np.clip(np.maximum(deb,np.clip(along-.55,0,1.6)*.62*low)+(along*.2)*(deb>.06),0,1)
    # the front thins out to nothing
    n10=q['near'].reshape(1600,2,2300,2).mean((1,3)); f9=np.clip((1690-S)/200,0,1)*(T>0) if stage!='big' else np.zeros_like(S)
    H=H*(1-f9)+f9*(n10+np.maximum(T,0)*np.sqrt(np.clip(inside/420,0,1))-crev*9+along*2-2)
    look=image('ice',np.stack([np.clip(deb,0,1),np.clip(crev/1.6,0,1),np.clip(.5+along*.17,0,1)],-1).astype('f4'))
    def ice(k):
        n,m,mix,noise,ramp=k['n'],k['m'],k['mix'],k['noise'],k['ramp']
        p=k['pic'](look,19,42,23,16); c=n('SeparateColor'); k['link'](p.outputs[0],c.inputs[0]); de,cr,al=c.outputs
        far_=ramp(k['xyz'].outputs[2],1.45*U,2.35*U)
        clean=mix(ramp(al,.2,.8),(.36,.54,.68),(.80,.87,.92)); clean=mix(m('MULTIPLY',far_,.8),clean,(.90,.93,.96))
        col=mix(m('MULTIPLY',cr,.92),clean,(.10,.33,.50)); rub=mix(ramp(noise(6,8),.35,.7),(.11,.095,.08),(.30,.27,.235))
        col=mix(ramp(m('ADD',de,m('MULTIPLY',m('SUBTRACT',noise(7,6),.5),.5)),.22,.72),col,rub)
        b=n('Bump'); b.inputs['Strength'].default_value=.4; b.inputs['Distance'].default_value=.06; k['link'](noise(9,8),b.inputs['Height']); k['link'](b.outputs[0],k['bs'].inputs['Normal'])
        k['link'](col,k['bs'].inputs['Base Color']); k['bs'].inputs['Roughness'].default_value=.55; k['bs'].inputs['Specular IOR Level'].default_value=.35
    ICE=material('ice',ice); X,Z=centers(H,.01,19,42)
    o=grid('ice',np.where(S>0,H,0).astype('f4'),.01,19,42,(S>0)&cone(X,Z)); o.data.materials.append(ICE)
    F=q['f_'+stage]; X,Z=centers(F,.02,14,31)
    def snow(k): k['bs'].inputs['Base Color'].default_value=(.88,.92,.96,1); k['bs'].inputs['Roughness'].default_value=.6
    if (F>0).any():
        o=grid('icefar',F,.02,14,31,(F>0)&cone(X,Z)&~((X>19.03)&(X<41.95)&(Z>42.03)&(Z<57.97))); o.data.materials.append(material('snow',snow))
# ---- trees, where the satellite sees green today
if stage in('now',):
    def leaf(c):
        def f(k): k['link'](k['mix'](k['noise'](.35,4),c,tuple(v*2.0 for v in c)),k['bs'].inputs['Base Color']); k['bs'].inputs['Roughness'].default_value=.9; k['bs'].inputs['Specular IOR Level'].default_value=.1
        return f
    kinds=[]
    for t,(c,r) in enumerate([((.022,.042,.016),.17),((.030,.050,.018),.22),((.036,.052,.022),.19)]):
        v=[];f=[]
        for a,(z0,z1,rr) in enumerate([(.08,.62,r),(.38,1.,r*.62)]):
            b=len(v); K=7
            for u in range(K): g=2*math.pi*u/K+a; s=rr*(1+.25*math.sin(u*2.4+t)); v.append((s*math.cos(g),s*math.sin(g),z0))
            v.append((0,0,z1)); f+=[(b+u,b+(u+1)%K,b+K) for u in range(K)]
        m=bpy.data.meshes.new('tree'); m.from_pydata(v,[],f); m.materials.append(material('leaf%d'%t,leaf(c))); kinds.append(m)
    nd=q['nd']; D5=near; n=int(5.2e6)
    x=rng.uniform(19.1,41.9,n); z=rng.uniform(42.1,57.9,n); ok=cone(x,z)
    dist=np.hypot(x-CAM[0],z-CAM[1]); ok&=(dist<17); x,z,dist=x[ok],z[ok],dist[ok]
    g=nd[np.clip(((z-31.01)*100).astype(int),0,3498),np.clip(((x-14)*100).astype(int),0,4099)]
    bright=q['rgb'].mean(-1)[np.clip(((z-31.01)*100).astype(int),0,3498),np.clip(((x-14)*100).astype(int),0,4099)]
    gy,gx=np.gradient(D5,5.); S5=np.hypot(gx,gy); a=(z-42)/.005,(x-19)/.005; ji=np.clip(a[0].astype(int),0,3199),np.clip(a[1].astype(int),0,4599)
    p=np.clip((g-.38)/.3,0,1)*np.clip(1.6-S5[ji],0,1)*np.clip((.085-bright)/.03,0,1)*np.clip(1.5-dist/19,.35,1)
    ok=rng.random(len(x))<p; x,z,h=x[ok],z[ok],D5[ji][ok]; print('trees',len(x))
    tall=np.clip(rng.normal(30,8,len(x)),10,55)/1000*U
    which=rng.integers(0,3,len(x))
    for t,m in enumerate(kinds):
        s=which==t; pc=bpy.data.meshes.new('pts'); pc.vertices.add(int(s.sum())); co=np.stack([x[s]*U,-z[s]*U,h[s]/1000*U-.01],-1).astype('f4'); pc.vertices.foreach_set('co',co.ravel())
        at=pc.attributes.new('s','FLOAT','POINT'); at.data.foreach_set('value',tall[s].astype('f4')); at=pc.attributes.new('r','FLOAT','POINT'); at.data.foreach_set('value',rng.uniform(0,6.28,int(s.sum())).astype('f4'))
        o=bpy.data.objects.new('forest%d'%t,pc); sc.collection.objects.link(o); to=bpy.data.objects.new('kind%d'%t,m); 
        gt=bpy.data.node_groups.new('g%d'%t,'GeometryNodeTree'); gt.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); gt.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry')
        A=gt.nodes.new; i,ou,ins,ob=A('NodeGroupInput'),A('NodeGroupOutput'),A('GeometryNodeInstanceOnPoints'),A('GeometryNodeObjectInfo'); ob.inputs[0].default_value=to
        na=A('GeometryNodeInputNamedAttribute'); na.data_type='FLOAT'; na.inputs[0].default_value='s'; nr=A('GeometryNodeInputNamedAttribute'); nr.data_type='FLOAT'; nr.inputs[0].default_value='r'; cx=A('ShaderNodeCombineXYZ')
        L=gt.links.new; L(i.outputs[0],ins.inputs['Points']); L(ob.outputs['Geometry'],ins.inputs['Instance']); L(na.outputs[0],ins.inputs['Scale']); L(nr.outputs[0],cx.inputs[2]); L(cx.outputs[0],ins.inputs['Rotation']); L(ins.outputs[0],ou.inputs[0])
        o.modifiers.new('g','NODES').node_group=gt
# ---- light, air, camera
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; t=wd.node_tree; t.nodes.clear()
tc=t.nodes.new('ShaderNodeTexCoord'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Generated'],sx.inputs[0]); r=t.nodes.new('ShaderNodeValToRGB'); t.links.new(sx.outputs[2],r.inputs[0])
e=r.color_ramp.elements; e[0].position=0.; e[0].color=(.70,.82,.95,1); e[1].position=.5; e[1].color=(.015,.10,.46,1); k=e.new(.10); k.color=(.20,.44,.86,1)
bg=t.nodes.new('ShaderNodeBackground'); t.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.62; wo=t.nodes.new('ShaderNodeOutputWorld'); t.links.new(bg.outputs[0],wo.inputs[0])
from mathutils import Vector
l=bpy.data.lights.new('sun','SUN'); l.energy=5.6; l.angle=.009; l.color=(1,.90,.76); so=bpy.data.objects.new('sun',l); sc.collection.objects.link(so)
az,el=math.radians(232),math.radians(27); so.rotation_euler=Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el))).to_track_quat('Z','Y').to_euler()
c=bpy.data.cameras.new('c'); c.lens=LENS; c.clip_end=2000; co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); co.location=P(*CAM); co.rotation_euler=(Vector(P(*AIM))-Vector(P(*CAM))).to_track_quat('-Z','Y').to_euler(); sc.camera=co
R=sc.render; R.engine='CYCLES'; R.resolution_x=W; R.resolution_y=round(W*9/16); R.filepath=out; R.image_settings.file_format='PNG'
C=sc.cycles; C.samples=SPP; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=4; C.diffuse_bounces=2; C.device='CPU'; C.use_adaptive_sampling=True; C.adaptive_threshold=.02
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; sc.view_settings.exposure=-.02
from bpy_extras.object_utils import world_to_camera_view as see
if len(sys.argv)>6:
    # how much ice stands at each point of the picture (6 m steps), and where the names go
    import json; bpy.context.view_layer.update()
    top=lambda x,z:float(near[int((z-42)*200),int((x-19)*200)])
    names={n:(x,z) for n,x,z in[('El Capitan',25.25,50.52),('Half Dome',34.23,50.52),('Glacier Point',30.69,51.94),('Bridalveil Meadow',23.05,53.24),('Clouds Rest',38.25,48.03),('Sentinel Dome',30.0,53.0),('Cathedral Rocks',25.05,53.75),('Eagle Peak',27.2,49.6)]}
    pos={}
    for n,(x,z) in names.items():
        w9=near[int((z-42)*200)-60:int((z-42)*200)+60,int((x-19)*200)-60:int((x-19)*200)+60]; j,i=np.unravel_index(np.argmax(w9),w9.shape) if n not in('Bridalveil Meadow','El Capitan','Glacier Point') else (60,60)
        a,b=int((z-42)*200)-60+j,int((x-19)*200)-60+i; u=see(sc,co,Vector(P(19+b*.005,42+a*.005,near[a,b]/1000))); pos[n]=[round(u.x*100,2),round((1-u.y)*100,2),round(float(near[a,b])*3.28084)]
    json.dump(pos,open('out/names.json','w'))
    m=bpy.data.materials.new('pos'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); g=t.nodes.new('ShaderNodeNewGeometry'); e=t.nodes.new('ShaderNodeEmission'); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(g.outputs['Position'],e.inputs[0]); t.links.new(e.outputs[0],o.inputs[0])
    bpy.context.view_layer.material_override=m; bg.inputs[1].default_value=0
    R.resolution_x,R.resolution_y=320,180; C.samples=1; C.use_denoising=False; C.use_adaptive_sampling=False; C.pixel_filter_type='BOX'; C.filter_width=.01; sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0
    R.image_settings.file_format='OPEN_EXR'; R.image_settings.color_depth='32'; R.filepath='/tmp/pos_%s.exr'%stage; bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(R.filepath); a=np.empty(320*180*4,'f4'); im.pixels.foreach_get(a); a=a.reshape(180,320,4)[::-1]; x,z=a[...,0]/U,-a[...,1]/U
    T9=q['nt_'+stage]; ji=np.clip(((z-42)*100).astype(int),0,1599),np.clip(((x-19)*100).astype(int),0,2299); th=np.where((x>19)&(x<42)&(z>42)&(z<58),T9[ji],0); np.save('out/th_%s.npy'%stage,np.clip(th/6,0,255).astype('u1')); print('thickness',th.max()*3.28); sys.exit()
import gc
for k in ('q','near','far','sat','S','T','H','X','Z','nd','D5','S5','g','bright','gx','gy','x','z','h','p','dist','full','w','sm','vx','vz','seed','along','across','inside','crev','rise','deb','F','a','ji','ok'): globals().pop(k,None)
gc.collect(); print('ready',flush=True)
bpy.ops.render.render(write_still=True)
