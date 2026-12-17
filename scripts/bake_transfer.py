# Bake transfer-centre 1F test region: full diffuse shading (albedo x (sun + sky + bounce + downlights)) into one atlas on a lightmap UV.
import bpy, bmesh, json, base64, math, os, sys, time
from mathutils import Vector
A=json.load(open('/home/claude/bake/scene.json'));OUT='/home/claude/bake'
RES=int(os.environ.get('RES','1024'));SPP=int(os.environ.get('SPP','48'));S0,S1=[float(v) for v in os.environ.get('SRANGE','150,190').split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=SPP;sc.cycles.use_denoising=False;sc.view_settings.view_transform='Standard'
sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=3;sc.cycles.glossy_bounces=1;sc.cycles.transmission_bounces=2;sc.cycles.transparent_max_bounces=4
U=(0.44891,-0.89357);O=(156.5,-40)
def bl(x,y,z):return (x,-z,y)
# images
imgs={}
for k,v in A['imgs'].items():
  path=f'{OUT}/tex_{k[:8]}.png';open(path,'wb').write(base64.b64decode(v['d'].split(',')[1]));im=bpy.data.images.load(path);imgs[k]=(im,v['rep'])
def hexc(h):return ((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)
def lin(c):return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)
mats={}
def mat(m):
  key=json.dumps(m,sort_keys=True)
  if key in mats:return mats[key]
  mt=bpy.data.materials.new('m%d'%len(mats));mt.use_nodes=True;nt=mt.node_tree;bs=nt.nodes['Principled BSDF'];c=lin(hexc(m['c']))
  light=m['basic'] and m['c'] in(0xfff8ea,0xfffaf0)
  if light:
    nt.nodes.remove(bs);em=nt.nodes.new('ShaderNodeEmission');em.inputs['Color'].default_value=(1,.97,.9,1);em.inputs['Strength'].default_value=float(os.environ.get('LAMP','60'));nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0])
  else:
    bs.inputs['Base Color'].default_value=(*c,1);bs.inputs['Roughness'].default_value=.8
    if m['map'] and m['map'] in imgs:
      im,rep=imgs[m['map']];t=nt.nodes.new('ShaderNodeTexImage');t.image=im;mp=nt.nodes.new('ShaderNodeMapping');uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='UVMap';mp.inputs['Scale'].default_value=(rep[0],rep[1],1)
      nt.links.new(uv.outputs[0],mp.inputs[0]);nt.links.new(mp.outputs[0],t.inputs[0]);mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1
      mx.inputs[6].default_value=(*c,1);nt.links.new(t.outputs[0],mx.inputs[7]);nt.links.new(mx.outputs[2],bs.inputs['Base Color'])
      if m['alphaTest']:nt.links.new(t.outputs['Alpha'],bs.inputs['Alpha'])
    if m['tr']:bs.inputs['Alpha'].default_value=max(.15,m['op'])
  mt['opaque']=0 if (m['tr'] or m['alphaTest'] or light) else 1;mt['light']=1 if light else 0;mats[key]=mt;return mt
opaque=[];other=[]
for o in A['objs']:
  me=bpy.data.meshes.new(o['name']);P=o['P'];vs=[bl(P[i],P[i+1],P[i+2]) for i in range(0,len(P),3)];F=o['F'];fs=[F[i:i+3] for i in range(0,len(F),3)]
  me.from_pydata(vs,[],fs);me.update();uvl=me.uv_layers.new(name='UVMap');UV=o['UV']
  for li,loop in enumerate(me.loops):vi=loop.vertex_index;uvl.data[li].uv=(UV[vi*2],UV[vi*2+1])
  ms=[mat(m) for m in o['mats']]
  for mt in ms:me.materials.append(mt)
  for pi,p in enumerate(me.polygons):p.material_index=min(o['FM'][pi],len(ms)-1);p.use_smooth=False
  ob=bpy.data.objects.new(o['name'],me);sc.collection.objects.link(ob)
  # split opaque vs non-opaque faces into separate objects
  if all(m['opaque'] for m in ms):opaque.append(ob)
  elif not any(m['opaque'] for m in ms):other.append(ob)
  else:
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT')
    for p in me.polygons:p.select=not ms[p.material_index]['opaque']
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.separate(type='SELECTED');bpy.ops.object.mode_set(mode='OBJECT')
    opaque.append(ob);other+=[x for x in bpy.context.selected_objects if x!=ob]
# ground around the hall (sunlit pavement bounces light under the deck)
bpy.ops.mesh.primitive_plane_add(size=400,location=(O[0]+U[0]*170,-(O[1]+U[1]*170),-.02));gp=bpy.context.object;gm=bpy.data.materials.new('ground');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*lin((.62,.6,.57)),1);gp.data.materials.append(gm)
# join opaque, clip to the region, lightmap UVs
bpy.ops.object.select_all(action='DESELECT')
for ob in opaque:ob.select_set(True)
bpy.context.view_layer.objects.active=opaque[0];bpy.ops.object.join();B=bpy.context.object;B.name='Bake'
bm=bmesh.new();bm.from_mesh(B.data);nU=Vector((U[0],-U[1],0))
for s,sgn in((S0,-1),(S1,1)):
  co=Vector((O[0]+U[0]*s,-(O[1]+U[1]*s),0));r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=nU*sgn,clear_outer=True)
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bm.to_mesh(B.data);bm.free()
lm=B.data.uv_layers.new(name='LM');B.data.uv_layers.active=lm
bpy.ops.object.select_all(action='DESELECT');B.select_set(True);bpy.context.view_layer.objects.active=B
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0.004,area_weight=0.0,scale_to_bounds=True);bpy.ops.object.mode_set(mode='OBJECT')
print('bake tris',len(B.data.polygons))
E=B.copy();E.data=B.data.copy();sc.collection.objects.link(E)
for u in [u for u in E.data.uv_layers if u.name!='LM']:E.data.uv_layers.remove(u)
E.data.materials.clear();bpy.ops.object.select_all(action='DESELECT');E.select_set(True);bpy.context.view_layer.objects.active=E
bpy.ops.export_scene.gltf(filepath=f'{OUT}/bake.glb',use_selection=True,export_materials='NONE',export_normals=False,export_yup=True)
bpy.data.objects.remove(E);B.select_set(True);bpy.context.view_layer.objects.active=B;print('exported')
# lights
d=Vector(bl(*A['sun']['dir'])).normalized();sl=bpy.data.lights.new('sun','SUN');sl.energy=float(os.environ.get('SUNE','3.6'));sl.angle=math.radians(1.5);sl.color=(1,.95,.86)
so=bpy.data.objects.new('sun',sl);sc.collection.objects.link(so);so.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs['Color'].default_value=(*lin(hexc(A['hemi']['sky'])),1);bg.inputs['Strength'].default_value=float(os.environ.get('SKYE','0.45'))
# bake targets: albedo (colour only, sharp, 2048) and lighting (direct+indirect, no colour, 1024, denoised with OIDN's lightmap filter)
import numpy as np, cv2, pyoidn
RA=int(os.environ.get('RESA','2048'))
def target(name,res):
  img=bpy.data.images.new(name,res,res,float_buffer=True)
  for mt in B.data.materials:
    nt=mt.node_tree;n=nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage');n.name='BAKE';n.image=img;n.select=True;nt.nodes.active=n
  return img
def px(img,res):return np.array(img.pixels[:],dtype=np.float32).reshape(res,res,4)[::-1,:,:3].copy()
def srgb(a):return np.where(a<=.0031308,a*12.92,1.055*np.power(np.clip(a,0,None),1/2.4)-.055)
def save(path,a):cv2.imwrite(path,cv2.cvtColor((np.clip(srgb(a),0,1)*255+.5).astype(np.uint8),cv2.COLOR_RGB2BGR))
sc.render.bake.margin=6;sc.render.bake.target='IMAGE_TEXTURES'
ia=target('alb',RA);sc.cycles.samples=1;sc.render.bake.use_pass_direct=False;sc.render.bake.use_pass_indirect=False;sc.render.bake.use_pass_color=True
t=time.time();bpy.ops.object.bake(type='DIFFUSE',uv_layer='LM');print('albedo s',round(time.time()-t));a_=px(ia,RA);cv2.imwrite(f'{OUT}/albedo.jpg',cv2.cvtColor((np.clip(srgb(a_),0,1)*255+.5).astype(np.uint8),cv2.COLOR_RGB2BGR),[cv2.IMWRITE_JPEG_QUALITY,88])
il=target('lit',RES);sc.cycles.samples=SPP;sc.render.bake.use_pass_direct=True;sc.render.bake.use_pass_indirect=True;sc.render.bake.use_pass_color=False
t=time.time();bpy.ops.object.bake(type='DIFFUSE',uv_layer='LM');print('light s',round(time.time()-t))
L=px(il,RES);
dev=pyoidn.Device(pyoidn.OIDN_DEVICE_TYPE_CPU);dev.commit();out=np.zeros_like(L);f=pyoidn.Filter(dev,'RTLightmap')
f.set_image(pyoidn.OIDN_IMAGE_COLOR,L,pyoidn.OIDN_FORMAT_FLOAT3);f.set_image(pyoidn.OIDN_IMAGE_OUTPUT,out,pyoidn.OIDN_FORMAT_FLOAT3);f.commit();f.execute();print('oidn',dev.get_error() if hasattr(dev,'get_error') else '')
mask=(L.max(axis=2)>0)[...,None];out=np.where(mask,out,L)
save(f'{OUT}/light.png',cv2.resize(out,(1024,1024),interpolation=cv2.INTER_AREA)*0.5 if RES>1024 else out*0.5);print('light pct',np.percentile(out[mask[...,0]],[5,50,95]))
print('done')
