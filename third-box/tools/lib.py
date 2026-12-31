"""Blender 모델링 도우미. 단위 1 = 10cm, z가 위, +y가 플레이어 반대쪽."""
import bpy, bmesh, math, os, sys
import numpy as np
from mathutils import Vector, Matrix
OUT=os.path.abspath(os.path.join(os.path.dirname(__file__),'raw'))
pi=math.pi
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name):
    m=bpy.data.materials.get(name)
    if not m: m=bpy.data.materials.new(name)
    return m
def link(o,parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent=parent
    return o
def empty(name,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None); o.location=loc; return link(o,parent)
def mesh(name,v,f,m,parent=None,loc=(0,0,0),rot=(0,0,0),smooth=True,uv=None,s=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(map(int,q)) for q in f]); me.update()
    o=bpy.data.objects.new(name,me); o.location=loc; o.rotation_euler=rot; link(o,parent)
    me.materials.append(mat(m)); 
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if uv is not None:
        l=me.uv_layers.new(name='UVMap')
        for i,lp in enumerate(me.loops): l.data[i].uv=uv[lp.vertex_index]
    elif s is not False: cubeuv(o,s or .35)
    return o
def apply(o):
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); old=o.data; o.modifiers.clear(); o.data=me; return o
def cubeuv(o,s=.35,off=(0,0)):
    """실제 크기 기준 상자 투영. s = 단위당 UV 반복."""
    me=o.data; l=me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        n=p.normal; a=(abs(n.x),abs(n.y),abs(n.z)); k=a.index(max(a))
        for li in p.loop_indices:
            c=me.vertices[me.loops[li].vertex_index].co
            u=(c.y,c.z) if k==0 else (c.x,c.z) if k==1 else (c.x,c.y)
            l.data[li].uv=(u[0]*s+off[0],u[1]*s+off[1])
    return o
def bevel(o,w,seg=2,ang=35):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(ang); b.harden_normals=False
    return apply(o)
def smoothang(o,ang=40):
    me=o.data; bm=bmesh.new(); bm.from_mesh(me)
    for f in bm.faces: f.smooth=True
    for e in bm.edges: e.smooth=not(len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(ang))
    bm.to_mesh(me); bm.free(); return o
def box(name,size,loc,m,parent=None,b=.03,rot=(0,0,0),s=.35,seg=2,off=(0,0),jit=0,cuts=0,swap=False):
    x,y,z=[a/2 for a in size]
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    if cuts: bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=cuts,use_grid_fill=True)
    for v in bm.verts:
        v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
        if jit: v.co+=Vector(np.random.default_rng(int(abs(v.co.x*991+v.co.y*733+v.co.z*577)*100)).normal(size=3)*jit)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat(m))
    o=bpy.data.objects.new(name,me); o.location=loc; o.rotation_euler=rot; link(o,parent)
    if b: bevel(o,min(b,min(size)*.45),seg)
    smoothang(o,50 if b else 30); cubeuv(o,s,off)
    if swap:
        for d in o.data.uv_layers[0].data: d.uv=(d.uv[1],d.uv[0])
    return o
def lathe(name,prof,m,parent=None,loc=(0,0,0),rot=(0,0,0),n=64,uvs=(1,1),close=False,sharp=45):
    """prof: [(r,z)...]. uv.x = 각도, uv.y = 윤곽 길이 비율."""
    prof=np.array(prof,float); L=np.r_[0,np.cumsum(np.hypot(*np.diff(prof,axis=0).T))]; L/=L[-1]
    v=[];uv=[];f=[]
    for i in range(n+1):
        a=i/n*2*pi
        for (r,z),t in zip(prof,L): v.append((r*math.cos(a),r*math.sin(a),z)); uv.append((i/n*uvs[0],t*uvs[1]))
    k=len(prof)
    for i in range(n):
        for j in range(k-1): f.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1))
    o=mesh(name,v,f,m,parent,loc,rot,uv=uv)
    bm=bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.dissolve_degenerate(bm,dist=1e-5,edges=bm.edges[:])
    bm.to_mesh(o.data); bm.free(); smoothang(o,sharp); return o
def cyl(name,r,h,loc,m,parent=None,rot=(0,0,0),n=32,b=.02,r2=None,uvs=None):
    r2=r if r2 is None else r2; b=min(b,h*.4,r*.4,r2*.4 if r2 else 9)
    p=[(0,-h/2),(r-b,-h/2),(r-b*.3,-h/2+b*.3),(r,-h/2+b),(r2,h/2-b),(r2-b*.3,h/2-b*.3),(r2-b,h/2),(0,h/2)]
    return lathe(name,p,m,parent,loc,rot,n,uvs or (max(1,round(r*2.2)),1))
def tube(name,pts,r,m,parent=None,n=10,loc=(0,0,0),closed=False,s=1.,cap=True,flat=1.):
    P=[Vector(p) for p in pts]; N=len(P); v=[];f=[];uv=[]; T=[]
    for i in range(N):
        a=P[(i-1)%N] if (closed or i>0) else P[i]; b=P[(i+1)%N] if (closed or i<N-1) else P[i]; T.append((b-a).normalized())
    up=Vector((0,0,1)) if abs(T[0].z)<.9 else Vector((1,0,0)); X=T[0].cross(up).normalized(); L=0
    for i in range(N):
        X=(X-T[i]*X.dot(T[i])).normalized(); Y=T[i].cross(X); rr=r[i] if hasattr(r,'__len__') else r
        if i: L+=(P[i]-P[i-1]).length
        for k in range(n):
            a=k/n*2*pi; v.append(P[i]+X*math.cos(a)*rr+Y*math.sin(a)*rr*flat); uv.append((L*s,k/n))
    for i in range(N if closed else N-1):
        for k in range(n): j=(i+1)%N; f.append((i*n+k,i*n+(k+1)%n,j*n+(k+1)%n,j*n+k))
    if cap and not closed: f.append(tuple(range(n))[::-1]); f.append(tuple((N-1)*n+k for k in range(n)))
    return mesh(name,v,f,m,parent,loc,uv=uv)
def spline(pts,n=8,closed=False):
    P=np.array(pts,float); N=len(P); out=[]
    for i in range(N if closed else N-1):
        g=lambda j:P[j%N] if closed else P[min(max(j,0),N-1)]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.linspace(0,1,n,endpoint=False): out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    if not closed: out.append(P[-1])
    return np.array(out)
def extrude(name,poly,h,loc,m,parent=None,rot=(0,0,0),b=.02,holes=(),s=.35,seg=2):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    for pts in [poly,*holes]:
        sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u=True
        for i,p in enumerate(pts): sp.points[i].co=(p[0],p[1],0,1)
    cu.extrude=max(h/2-b,.001); cu.bevel_depth=b; cu.bevel_resolution=seg; cu.offset=-b
    o=bpy.data.objects.new(name,cu); link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    me.materials.clear(); me.materials.append(mat(m)); o=bpy.data.objects.new(name,me); o.location=loc; o.rotation_euler=rot; link(o,parent); smoothang(o,40); cubeuv(o,s); return o
def rrect(w,h,r,n=6):
    o=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); o.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return o
def circle(r,n=24,c=(0,0)): return [(c[0]+r*math.cos(i/n*2*pi),c[1]+r*math.sin(i/n*2*pi)) for i in range(n)]
def subsurf(o,l=1,simple=False):
    s=o.modifiers.new('s','SUBSURF'); s.levels=l; s.subdivision_type='SIMPLE' if simple else 'CATMULL_CLARK'; return apply(o)
def boolean(o,c,op='DIFFERENCE',keep=False):
    b=o.modifiers.new('x','BOOLEAN'); b.object=c; b.operation=op; b.solver='EXACT'; apply(o)
    if not keep: bpy.data.objects.remove(c)
    return o
def planeuv(o,axis='z',flip=False):
    """부품 전체를 0..1로 펴는 평면 투영(그림을 그릴 면)."""
    me=o.data; l=me.uv_layers[0]; c=np.array([v.co[:] for v in me.vertices]); i,j={'z':(0,1),'y':(0,2),'x':(1,2)}[axis]; a,b=c.min(0),c.max(0)
    for k,lp in enumerate(me.loops):
        p=c[lp.vertex_index]; u=(p[i]-a[i])/(b[i]-a[i]+1e-9); v=(p[j]-a[j])/(b[j]-a[j]+1e-9); l.data[k].uv=(1-u if flip else u,v)
    return o
def join(objs,name):
    a=objs[0]; 
    with bpy.context.temp_override(active_object=a,selected_editable_objects=objs,object=a,selected_objects=objs): bpy.ops.object.join()
    a.name=name; return a
def bake_ao(samples=48,dist=2.2,objs=None):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=samples; sc.cycles.device='CPU'
    w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=dist
    ms=[o for o in (objs or sc.objects) if o.type=='MESH']
    for o in ms:
        if o.data.users>1: o.data=o.data.copy()
        ca=o.data.color_attributes.new('Col','BYTE_COLOR','CORNER' if 0 else 'POINT'); o.data.color_attributes.active_color=ca; o.data.color_attributes.render_color_index=0
    for o in bpy.context.view_layer.objects: o.select_set(False)
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
def export(name,colors=True):
    os.makedirs(OUT,exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb',export_format='GLB',export_apply=True,export_yup=True,export_animations=False,export_vertex_color='ACTIVE' if colors else 'NONE',export_active_vertex_color_when_no_material=True,export_image_format='NONE',export_tangents=False,export_skins=False,export_morph=False)
    n=sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH'); print('EXPORT',name,n,'faces',os.path.getsize(f'{OUT}/{name}.glb')//1024,'KB')
def sheet(name,cam=(0,-6,4),look=(0,0,.3),fov=35,res=640,path='/tmp/third-box'):
    """모양 확인용 빠른 렌더."""
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=False
    cd=bpy.data.cameras.new('c'); cd.angle=math.radians(fov); c=bpy.data.objects.new('c',cd); link(c); c.location=cam; c.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); sc.camera=c
    l=bpy.data.lights.new('l','AREA'); l.energy=1500; l.size=3; lo=bpy.data.objects.new('l',l); link(lo); lo.location=(-5,-4,8); lo.rotation_euler=(-Vector((-5,-4,8))).to_track_quat('-Z','Y').to_euler()
    sc.world=bpy.data.worlds.new('w2'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.25,.28,.33,1)
    PAL=dict(brass=(.8,.55,.25),iron=(.2,.18,.17),steel=(.6,.6,.6),wooddark=(.14,.08,.05),woodlight=(.5,.35,.2),lacquer=(.03,.01,.01),ceramic=(.8,.75,.7),card=(.45,.32,.2),leather=(.12,.07,.04),rubber=(.7,.66,.58),cotton=(.65,.6,.5),skin=(.6,.56,.5))
    for m in bpy.data.materials:
        m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF'); k=[v for q,v in PAL.items() if m.name.startswith(q)]
        if b: b.inputs['Base Color'].default_value=(*(k[0] if k else (.35,.35,.36)),1); b.inputs['Roughness'].default_value=.45
    sc.render.resolution_x=sc.render.resolution_y=res; sc.render.filepath=f'{path}/{name}.png'; bpy.ops.render.render(write_still=True)
