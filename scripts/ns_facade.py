# 臺中車站（新站）立面：Blender 參數化建模（不烘焙），匯出 glb 讓網頁直接套用。
# Facade local frame: u along the facade (m), v up, outward = Blender -Y (glTF +Z). One object per facade.
# Elements after the station photos (refs/new_station_front.jpg): fair-faced concrete pilasters, white slotted aluminium bands,
# recessed glass curtain wall with mullions/transoms, grey metal louvres, roller shutters, glass entrance doors with canopies.
import bpy, bmesh, math, os
from mathutils import Vector
OUT=os.environ.get('OUT','/home/claude/taichung-3d/public/models/ns_facades.glb');TEX='/home/claude/taichung-3d/public/tex/'
bpy.ops.wm.read_factory_settings(use_empty=True)
def img(n):
    p=TEX+n+'.jpg';return bpy.data.images.load(p) if os.path.exists(p) else None
def pbr(name,col,rough,metal,tex=None,alpha=1.0):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if tex:
        c=img(tex+'_c');t=nt.nodes.new('ShaderNodeTexImage');t.image=c;nt.links.new(t.outputs[0],b.inputs['Base Color'])
        n=img(tex+'_n')
        if n:n.colorspace_settings.name='Non-Color';tn=nt.nodes.new('ShaderNodeTexImage');tn.image=n;nm=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tn.outputs[0],nm.inputs['Color']);nt.links.new(nm.outputs[0],b.inputs['Normal'])
        r=img(tex+'_r')
        if r:r.colorspace_settings.name='Non-Color';tr=nt.nodes.new('ShaderNodeTexImage');tr.image=r;sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tr.outputs[0],sp.inputs[0]);nt.links.new(sp.outputs[0],b.inputs['Roughness'])
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    return m
lin=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4))
M={'conc':pbr('ns_concrete',(1,1,1),1,0,'tc_conc'),'alu':pbr('ns_alu',(1,1,1),1,.55,'ns_alu'),'mull':pbr('ns_mullion',lin('8e959a'),.35,.8),
   'glass':pbr('ns_glass',lin('3d5a63'),.05,.3,alpha=.5),'louv':pbr('ns_louvre',lin('8c9396'),.4,.65),'shut':pbr('ns_shutter',(1,1,1),1,.5,'ns_shutter'),
   'dark':pbr('ns_dark',lin('2a2f33'),.6,.2),'white':pbr('ns_white',lin('eef0ef'),.4,.3)}
TILE={'conc':2.4,'alu':2.4,'shut':2.4}
class Mesh:
    def __init__(s):s.bm=bmesh.new();s.uv=s.bm.loops.layers.uv.new('UVMap');s.mats=list(M);s.bev=[]
    def box(s,u0,u1,v0,v1,w0,w1,mat,bevel=0):
        # u -> Blender x, v -> z, outward w -> -y
        bm=s.bm;vs=[bm.verts.new((x,-w,z)) for x in(u0,u1) for w in(w0,w1) for z in(v0,v1)]
        idx=lambda a,b,c:vs[a*4+b*2+c];F=[(0,0,0,0,1,0,1,1,0,1,0,0),]
        faces=[[idx(0,0,0),idx(0,1,0),idx(0,1,1),idx(0,0,1)],[idx(1,0,0),idx(1,0,1),idx(1,1,1),idx(1,1,0)],[idx(0,0,0),idx(0,0,1),idx(1,0,1),idx(1,0,0)],[idx(0,1,0),idx(1,1,0),idx(1,1,1),idx(0,1,1)],[idx(0,0,0),idx(1,0,0),idx(1,1,0),idx(0,1,0)],[idx(0,0,1),idx(0,1,1),idx(1,1,1),idx(1,0,1)]]
        mi=s.mats.index(mat);T=TILE.get(mat,1.0);made=[]
        for f in faces:
            try:fc=bm.faces.new(f)
            except ValueError:continue
            fc.material_index=mi;made.append(fc)
        bmesh.ops.recalc_face_normals(bm,faces=made)
        for fc in made:
            n=fc.normal
            for l in fc.loops:
                co=l.vert.co
                if abs(n.z)>.7:l[s.uv].uv=(co.x/T,co.y/T)
                elif abs(n.x)>.7:l[s.uv].uv=(co.y/T,co.z/T)
                else:l[s.uv].uv=(co.x/T,co.z/T)
        if bevel:s.bev+=[e for fc in made for e in fc.edges]
        return made
    def quad(s,u0,u1,v0,v1,w,mat):
        bm=s.bm;vs=[bm.verts.new((u0,-w,v0)),bm.verts.new((u1,-w,v0)),bm.verts.new((u1,-w,v1)),bm.verts.new((u0,-w,v1))];fc=bm.faces.new(vs);fc.material_index=s.mats.index(mat)
        if fc.normal.y>0:fc.normal_flip()
        for l in fc.loops:l[s.uv].uv=(l.vert.co.x,l.vert.co.z)
    def obj(s,name):
        bm=s.bm;bev=list({e for e in s.bev if e.is_valid})
        if bev:bmesh.ops.bevel(bm,geom=bev,offset=.025,segments=2,affect='EDGES',profile=.5)
        me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
        for k in s.mats:me.materials.append(M[k])
        for p in me.polygons:p.use_smooth=False
        o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def glass_bay(m,u0,u1,v0,v1,transoms=(),mull=1.25,recess=.35):
    m.quad(u0,u1,v0,v1,-recess,'glass')
    n=max(1,round((u1-u0)/mull))
    for k in range(n+1):x=u0+(u1-u0)*k/n;m.box(x-.04,x+.04,v0,v1,-recess-.02,-recess+.14,'mull')
    for t in(v0,v1,*transoms):m.box(u0,u1,t-.05,t+.05,-recess-.02,-recess+.14,'mull')
    m.box(u0,u1,v0-.12,v0,-recess,.05,'dark')# sill
def louvre_bay(m,u0,u1,v0,v1,recess=.3):
    m.quad(u0,u1,v0,v1,-recess-.25,'dark')
    y=v0+.1
    while y<v1-.05:
        m.box(u0,u1,y,y+.035,-recess-.2,-recess+.05,'louv');y+=.17
    for x in(u0,u1):m.box(x-.06,x+.06,v0,v1,-recess-.2,-recess+.06,'mull')
def shutter_bay(m,u0,u1,v0,v1,head):
    m.box(u0,u1,v0,head,-.4,-.3,'shut');m.box(u0-.1,u1+.1,head,head+.45,-.45,-.05,'mull');m.box(u0,u1,head+.45,v1,-.35,-.3,'conc')
def door_bay(m,u0,u1,v0,v1):
    glass_bay(m,u0,u1,v0,v1,transoms=(2.6,),mull=1.6,recess=.4)
    for x in(u0+.4,(u0+u1)/2-.9,(u0+u1)/2+.9,u1-.4):m.box(x-.05,x+.05,v0,2.6,-.42,-.3,'dark')
    m.box(u0-.6,u1+.6,3.05,3.3,-.2,1.9,'white');m.box(u0-.6,u1+.6,3.0,3.05,.0,1.9,'dark')# canopy
def facade(name,L,H,v0,pil,levels,bands,bay_type,top_band,gap=None):
    m=Mesh();P=[i*pil for i in range(int(L/pil+1e-6)+1)]
    if L-P[-1]>.5:P.append(L)
    G0,G1=gap if gap else (1e9,1e9)
    def span(a,b):return [(a,b)] if not gap or b<=G0 or a>=G1 else [r for r in((a,G0),(G1,b)) if r[1]-r[0]>.05]
    top_pil=top_band[0]
    for x in P:
        if G0<x<G1:m.box(max(0,x-.55),min(L,x+.55),top_band[0]-2.2,top_pil,0,.7,'conc',bevel=1);continue
        m.box(max(0,x-.55),min(L,x+.55),v0,top_pil,0,.7,'conc',bevel=1)
    for (b0,b1,kind) in bands:
        for a,b in span(0,L):
            if kind=='beam':m.box(a,b,b0,b1,-.1,.55,'conc',bevel=1)
            else:m.box(a,b,b0,b1,.0,.6,'alu',bevel=1)
    m.box(0,L,top_band[0],top_band[1],0,.65,'alu',bevel=1);m.box(0,L,top_band[1],top_band[1]+.15,-.2,.7,'white')
    for x in P:# corbels under the beams, like the brackets in the photo
        if G0<x<G1:continue
        for (b0,b1,kind) in bands:
            if kind=='beam':m.box(max(0,x-.4),min(L,x+.4),b0-.5,b0,.3,.85,'conc',bevel=1)
    for (lv0,lv1,transoms) in levels:
        for i in range(len(P)-1):
            a,b=P[i]+.55,P[i+1]-.55
            if b-a<.3:continue
            if gap and a<G1 and b>G0:continue
            t=bay_type(lv0,(a+b)/2)
            if t=='glass':glass_bay(m,a,b,lv0,lv1,transoms)
            elif t=='louvre':louvre_bay(m,a,b,lv0,lv1)
            elif t=='shutter':shutter_bay(m,a,b,lv0,lv1,min(lv1-.5,lv0+4.2))
            elif t=='door':door_bay(m,a,b,lv0,lv1)
            elif t=='wall':m.box(a,b,lv0,lv1,-.3,-.1,'conc')
            elif isinstance(t,tuple) and t[0]=='open':# open below t[1], glass above
                if lv1-t[1]>.3:glass_bay(m,a,b,t[1],lv1,())
    return m.obj(name)
L=111.0
# front (u -> x = 153 - u): only the part above the bus-bay fascia; skybridge + two terrace openings stay open
def front_t(v,u):
    x=153-u
    if 105.2<x<111.6:return('open',12.6)
    if 44<x<61 or 134<x<151:return('open',11.8)
    return 'louvre' if 75<u<89 else 'glass'
facade('ns_front',L,15.8,7.5,7.4,[(8.6,14.0,(11.6,))],[(7.5,8.6,'alu')],front_t,(14.0,15.8))
# back (u -> x = 42 + u): doors at x 62-70, 90-105, 125-133
def back_t(v,u):
    x=42+u
    if v<6:
        if 62<=x<=70 or 90<=x<=105 or 125<=x<=133:return'door'
        if u<18:return'louvre'
        if 66<u<80:return'shutter'
        return'glass'
    return 'louvre' if 75<u<89 else 'glass'
facade('ns_back',L,15.8,0,7.4,[(0,6.2,(3.3,)),(8.6,14.0,(11.6,))],[(6.2,7.0,'beam'),(7.0,8.6,'alu')],back_t,(14.0,15.8))
# ends (86.5 m long, 12.3 high; trains run above)
def end_t(v,u):
    if v<6:return 'shutter' if (int(u/7.2)%3==1) else ('louvre' if int(u/7.2)%3==2 else 'glass')
    return 'glass'
facade('ns_end',86.5,12.3,0,7.2,[(0,5.6,(3.0,)),(7.6,10.6,())],[(5.6,6.4,'beam'),(6.4,7.6,'alu')],end_t,(10.6,12.3))
# west end: full-height opening (u 7.2-21.6) where the plaza stairs, lift and escalators rise into the 2F hall (OSM escalators 1004874772/3)
facade('ns_end_w',86.5,12.3,0,7.2,[(0,5.6,(3.0,)),(7.6,10.6,())],[(5.6,6.4,'beam'),(6.4,7.6,'alu')],end_t,(10.6,12.3),gap=(7.2,21.6))
# east end: doorway toward 鐵鹿大街
facade('ns_end_e',86.5,12.3,0,7.2,[(0,5.6,(3.0,)),(7.6,10.6,())],[(5.6,6.4,'beam'),(6.4,7.6,'alu')],end_t,(10.6,12.3),gap=(28.8,36.0))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_yup=True,export_image_format='JPEG',export_jpeg_quality=85,export_apply=True)
print('exported',OUT,os.path.getsize(OUT))
