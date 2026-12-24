"""The park cut out as a block of rock, in Blender. python block.py OUT.png WIDTH SAMPLES STEP. Heights are drawn twice as tall."""
import sys,math,json,numpy as np,bpy
from mathutils import Vector
from scipy import ndimage as N
from bpy_extras.object_utils import world_to_camera_view as see
out,W,SPP,st=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
q=np.load('block.npz'); D,K,P=q['D'].copy(),q['k'],q['P']>0
bad=D<=0; idx=N.distance_transform_edt(bad,return_distances=False,return_indices=True); D=D[tuple(idx)]
EX=2.0; BASE=-3.2; c=.04
P=N.binary_opening(P,iterations=3); lab,n=N.label(P); P=lab==(1+np.argmax(N.sum(P,lab,range(1,n+1))))
P=N.gaussian_filter(P.astype('f4'),4)>.5
ROCK=dict(meta='#6e5a86',fg='#c0a13f',elc='#d9773f',gr='#d9c7ae',t1='#2c5a78',t2='#4f93b5',t3='#9ccbd8',t4='#e8556d',vol='#8a3d2e',ice='#b9c7a2',sed='#dcdcb0',water='#3f7fa6')
lin=lambda h:[(lambda v:v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(1,3,5)]
pal=np.array([[.5,.5,.5]]+[lin(h) for h in ROCK.values()],'f4')
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def tex(name,a):
    h,w=a.shape[:2]; im=bpy.data.images.new(name,w,h,float_buffer=True,is_data=True); b=np.ones((h,w,4),'f4'); b[...,:3]=a; im.pixels.foreach_set(b[::-1].ravel()); im.update(); return im
def mesh(name,co,f):
    m=bpy.data.meshes.new(name); m.vertices.add(len(co)); m.vertices.foreach_set('co',co.astype('f4').ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.astype('i4').ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i4')); m.polygons.foreach_set('use_smooth',np.ones(len(f),bool)); m.update(calc_edges=True); o=bpy.data.objects.new(name,m); sc.collection.objects.link(o); return o
d,p=D[::st,::st],P[::st,::st]; h,w=d.shape; j,i=np.mgrid[0:h,0:w].astype('f4'); x=(i+.5)*c*st; z=(j+.5)*c*st
co=np.stack([x-31,40.5-z,d/1000*EX],-1).reshape(-1,3); v=np.arange(h*w).reshape(h,w)
sq=p[:-1,:-1]&p[1:,:-1]&p[:-1,1:]&p[1:,1:]
f=np.stack([v[1:,:-1],v[1:,1:],v[:-1,1:],v[:-1,:-1]],-1)[sq]
used=np.zeros(h*w,bool); used[f.ravel()]=1; new=np.cumsum(used)-1; top=mesh('top',co[used],new[f])
# the cut sides: every edge of the top that has no neighbor
S=np.pad(sq,1); E=[]
a=S[1:-1,1:-1]
for (dj,di),(p0,p1) in {(-1,0):((0,0),(0,1)),(1,0):((1,1),(1,0)),(0,-1):((1,0),(0,0)),(0,1):((0,1),(1,1))}.items():
    e=a&~S[1+dj:S.shape[0]-1+dj,1+di:S.shape[1]-1+di]; J,I=np.nonzero(e); E.append(np.stack([v[J+p0[0],I+p0[1]],v[J+p1[0],I+p1[1]]],-1))
E=np.concatenate(E); A,B=co[E[:,0]],co[E[:,1]]; lo=lambda u:np.stack([u[:,0],u[:,1],np.full(len(u),BASE)],-1)
sc_=np.stack([A,lo(A),lo(B),B],1).reshape(-1,3); side=mesh('side',sc_,np.arange(len(sc_)).reshape(-1,4)); side.data.polygons.foreach_set('use_smooth',np.zeros(len(E),bool))
col=pal[K]; col=np.stack([N.gaussian_filter(col[...,n],.8) for n in range(3)],-1)
edge=tex('rock',col)
# along the cut, slivers of rock are joined to their neighbors
wide=np.argmax(np.stack([N.gaussian_filter((K==n).astype('f4'),14) for n in range(13)]),0); cutc=np.stack([N.gaussian_filter(pal[wide][...,n],1.5) for n in range(3)],-1); inner=tex('cut',cutc)
def mat(name,cut):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); n=t.nodes.new; L=t.links.new
    g=n('ShaderNodeNewGeometry'); s=n('ShaderNodeSeparateXYZ'); L(g.outputs['Position'],s.inputs[0]); cc=n('ShaderNodeCombineXYZ')
    for k,(u,o,l) in enumerate(((0,31,62),(1,40.5,81))):
        a=n('ShaderNodeMath'); a.operation='ADD'; L(s.outputs[u],a.inputs[0]); a.inputs[1].default_value=o; b=n('ShaderNodeMath'); b.operation='DIVIDE'; L(a.outputs[0],b.inputs[0]); b.inputs[1].default_value=l; L(b.outputs[0],cc.inputs[k])
    im=n('ShaderNodeTexImage'); im.image=inner if cut else edge; im.extension='EXTEND'; L(cc.outputs[0],im.inputs[0]); bs=n('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value=.72; bs.inputs['Specular IOR Level'].default_value=.25
    nz=n('ShaderNodeTexNoise'); nz.inputs['Detail'].default_value=9; nz.inputs['Roughness'].default_value=.65; mp=n('ShaderNodeMapping'); L(g.outputs['Position'],mp.inputs[0]); L(mp.outputs[0],nz.inputs[0])
    mp.inputs['Scale'].default_value=(1.1,1.1,.5) if cut else (3,3,3)
    r=n('ShaderNodeMapRange'); L(nz.outputs[0],r.inputs[0]); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=.50 if cut else .80; r.inputs[4].default_value=1.12 if cut else 1.1
    mx=n('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L(im.outputs[0],mx.inputs[6]); L(r.outputs[0],mx.inputs[7]); co_=mx.outputs[2]
    if cut:
        r=n('ShaderNodeMapRange'); L(s.outputs[2],r.inputs[0]); r.inputs[1].default_value=BASE; r.inputs[2].default_value=3.; r.inputs[3].default_value=.10; r.inputs[4].default_value=.95; mx=n('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L(co_,mx.inputs[6]); L(r.outputs[0],mx.inputs[7]); co_=mx.outputs[2]
    bu=n('ShaderNodeBump'); bu.inputs['Strength'].default_value=.6 if cut else .35; bu.inputs['Distance'].default_value=.25 if cut else .06; L(nz.outputs[0],bu.inputs['Height']); L(bu.outputs[0],bs.inputs['Normal'])
    L(co_,bs.inputs['Base Color']); o=n('ShaderNodeOutputMaterial'); L(bs.outputs[0],o.inputs[0]); return m
top.data.materials.append(mat('top',0)); side.data.materials.append(mat('side',1))
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes['Background']; b.inputs[0].default_value=(.55,.68,.9,1); b.inputs[1].default_value=.42
def sun(az,el,e,c,a): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.angle=a; l.color=c; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); az,el=map(math.radians,(az,el)); o.rotation_euler=Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el))).to_track_quat('Z','Y').to_euler()
sun(322,34,4.3,(1,.93,.82),.02); sun(190,22,.7,(.7,.82,1),.2)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.lens=70; cam.clip_end=1000
az,el,dist=math.radians(243),math.radians(38),186; aim=Vector((-1.2,-1.8,-1.2)); co.location=aim+Vector((math.sin(az)*math.cos(el),math.cos(az)*math.cos(el),math.sin(el)))*dist; co.rotation_euler=(aim-co.location).to_track_quat('-Z','Y').to_euler()
R=sc.render; R.engine='CYCLES'; R.resolution_x=W; R.resolution_y=round(W*9/16); R.film_transparent=True; R.filepath=out; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'
C=sc.cycles; C.samples=SPP; C.use_denoising=True; C.max_bounces=4; C.device='CPU'; C.use_adaptive_sampling=True; C.adaptive_threshold=.02
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=-.35
bpy.context.view_layer.update()
at=lambda x,z:float(D[int(z/c),int(x/c)])
places={n:(x,z) for n,x,z in[('Yosemite Valley',28.5,51.2),('Half Dome',34.23,50.52),('El Capitan',25.25,50.52),('Tuolumne Meadows',48.4,36.1),('Hetch Hetchy',17,27.7),('Wawona',22.8,73.3),('Mount Lyell',57.3,51.7),('Tower Peak',34.2,6.1),('Crane Flat',6.9,47.6),('Mount Hoffmann',36.6,39.2),('Cathedral Peak',45.84,39.34)]}
pos={}
for n,(x,z) in places.items(): u=see(sc,co,Vector((x-31,40.5-z,at(x,z)/1000*EX))); pos[n]=[round(u.x*100,2),round((1-u.y)*100,2)]
json.dump(pos,open(out.replace('.png','.json'),'w'))
bpy.ops.render.render(write_still=True)
# which rock is at each point of the picture: the same view, one flat number for each family
if len(sys.argv)>5:
    num,num2=[tex('num',np.repeat((k[...,None]/16.).astype('f4'),3,-1)) for k in(K,wide)]
    for o,cut in((top,0),(side,1)):
        t=o.data.materials[0].node_tree; im=[n for n in t.nodes if n.type=='TEX_IMAGE'][0]; im.image=num2 if cut else num; im.interpolation='Closest'; e=t.nodes.new('ShaderNodeEmission'); t.links.new(im.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0].inputs[0])
    R.resolution_x=800; R.resolution_y=450; C.samples=1; C.use_denoising=False; C.use_adaptive_sampling=False; C.pixel_filter_type='BOX'; C.filter_width=.01; sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; R.dither_intensity=0
    R.filepath=out.replace('.png','_id.png'); bpy.ops.render.render(write_still=True)
