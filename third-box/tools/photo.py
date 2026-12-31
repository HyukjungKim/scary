"""가족사진을 입체로 만들어 찍는다: 부드러운 합집합 거리장 → 메시 → 한낮 햇빛 렌더."""
import bpy,numpy as np,math,os
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def M(n,c,r=.8,bump=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r
    if bump:
        t=m.node_tree;x=t.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=bump;x.inputs['Detail'].default_value=6;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.45;u.inputs['Distance'].default_value=.05;t.links.new(x.outputs['Fac'],u.inputs['Height']);t.links.new(u.outputs['Normal'],b.inputs['Normal'])
    return m
sm=lambda a,b,k:(lambda h:b+(a-b)*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1))
def cap(P,a,b,r,r2=None,sq=(1,1,1)):
    a,b=np.array(a,float),np.array(b,float);q=np.array(sq,float);p=(P-a)/q;d=(b-a)/q;h=np.clip((p@d)/(d@d),0,1);R=r+((r2 or r)-r)*h;return np.linalg.norm(p-h[...,None]*d,axis=-1)-R
def part(name,f,lo,hi,mat,res=.012,smooth=.8,noise=0,seed=0):
    ax=[np.arange(l,h,res) for l,h in zip(lo,hi)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype(np.float32);D=f(P)
    if noise:
        r=np.random.default_rng(seed);D=D+gaussian_filter(r.standard_normal(D.shape),(5,5,9))*noise*28
    D=gaussian_filter(D,smooth);v,fa,_,_=marching_cubes(D,0);v=v*res+np.array(lo);me=bpy.data.meshes.new(name);me.from_pydata(v.tolist(),[],fa[:,::-1].tolist());me.shade_smooth();me.materials.append(mat);o=bpy.data.objects.new(name,me);S.collection.objects.link(o);return o
skin=M('skin',(.52,.31,.21),.6);dark=M('hair',(.018,.013,.011),.45,60)
def person(x,y,h,top,bot,skirt=False,lng=False,apron=False,ry=0,seed=1,old=0,wide=1.0):
    e=bpy.data.objects.new('p',None);S.collection.objects.link(e);e.location=(x,y,0);e.rotation_euler=(0,0,ry);k=h/1.76;w=wide*.86
    mt,mb=M('t',top,.9,34),M('b',bot,.9,28);r=np.random.default_rng(seed);ln=r.uniform(-.02,.02)
    def torso(P):
        d=cap(P,(0,0,.98),(0,0,1.33),.135*w,.155*w,(1.15,.78,1));d=sm(d,cap(P,(-.17*w,0,1.39),(.17*w,0,1.39),.062),.07)
        for s in(-1,1):d=sm(d,cap(P,(s*.19*w,0,1.38),(s*(.245*w+ln),.01,1.10),.056,.048),.04);d=sm(d,cap(P,(s*(.245*w+ln),.01,1.10),(s*.225*w,-.05,.88),.048,.041),.02)
        return d
    os_=[part('to',torso,(-.42,-.25,.82),(.42,.25,1.5),mt,noise=.0055,seed=seed)]
    if skirt:
        def f(P):
            a=np.arctan2(P[...,1],P[...,0]);R=.15*w+(1.02-P[...,2])*.20;return np.maximum(np.maximum(np.hypot(P[...,0],P[...,1]*1.3)-R-.013*np.sin(a*11+seed)*(1.05-P[...,2])*1.6,P[...,2]-1.02),.42-P[...,2])*.8
        os_.append(part('sk',f,(-.4,-.4,.38),(.4,.4,1.08),mb));lg=skin
    else:lg=mb
    def legs(P):
        d=9
        for s in(-1,1):
            q=cap(P,(s*.085*w,0,.95),(s*.095*w,.01,.5),.088*w,.062) if not skirt else cap(P,(s*.08,0,.6),(s*.085,.01,.5),.05);q=sm(q,cap(P,(s*.095*w,.01,.5),(s*.10*w,0,.07),.060 if not skirt else .042,.052 if not skirt else .032),.03);d=q if isinstance(d,int) else np.minimum(d,q)
        return d
    os_.append(part('le',legs,(-.3,-.2,.03),(.3,.2,1.06),lg,noise=0 if skirt else .005,seed=seed+3))
    os_.append(part('sh',lambda P:np.minimum(cap(P,(-.1*w,.02,.04),(-.115*w,-.15,.03),.05,.045),cap(P,(.1*w,.02,.04),(.115*w,-.15,.03),.05,.045)),(-.25,-.25,-.02),(.25,.12,.12),M('s',(.05,.04,.035),.6)))
    if apron:os_.append(part('ap',lambda P:np.maximum(np.maximum(np.abs(torso(P)-.014)-.010,np.abs(P[...,0])-.12),P[...,1]+.02),(-.2,-.3,.84),(.2,.0,1.3),M('a',(.74,.70,.62),.9,20),res=.007))
    H=lambda P,c,r,q=(1,1,1):np.linalg.norm((P-np.array(c))/np.array(q),axis=-1)-r
    def head(P):
        d=H(P,(0,.012,1.60),.088,(.88,1.04,1.12));d=sm(d,H(P,(0,-.018,1.535),.056,(1,.95,.9)),.05);d=sm(d,H(P,(0,-.098,1.578),.013,(.8,1,1.7)),.022);d=sm(d,cap(P,(0,.02,1.40),(0,.012,1.52),.050),.03)
        for s in(-1,1):d=sm(d,-H(P,(s*.034,-.098,1.605),.016),-.02) if 0 else np.maximum(d,-H(P,(s*.034,-.100,1.604),.017,(1.25,1,.8)));d=sm(d,H(P,(s*.086,.02,1.585),.016,(.5,1,1.5)),.012)
        d=np.maximum(d,-H(P,(0,-.098,1.527),.017,(1.6,1,.32)));return d
    os_.append(part('he',head,(-.13,-.14,1.36),(.13,.15,1.74),skin,res=.005,smooth=.9))
    os_.append(part('ha',lambda P:np.minimum(H(P,(-.225*w,-.055,.83),.036,(.8,.8,1.4)),H(P,(.225*w,-.055,.83),.036,(.8,.8,1.4))),(-.34,-.12,.75),(.34,.02,.9),skin,res=.008))
    def hair(P):
        d=H(P,(0,.022,1.622),.099,(.94,1.02,1.06));d=np.maximum(d,-(P[...,1]+.062+(P[...,2]-1.66)*.55));d=np.maximum(d,1.565-P[...,2]) if not lng else d
        if lng:d=sm(d,cap(P,(0,.065,1.60),(0,.075,1.36),.082,.07,(1.12,.6,1)),.04)
        return d
    os_.append(part('hr',hair,(-.16,-.16,1.25),(.16,.2,1.76),M('hx',(.12,.11,.10),.6,60) if old else dark,res=.007,noise=.004,seed=seed+7))
    for o in os_:
        o.parent=e
        if o.name[:2] in('he','hr'):o.scale=(1.24,1.24,1.24);o.location=(0,0,1.42*(1-1.24))
    e.scale=(k,k,k)
person(-1.12,.05,1.72,(.13,.17,.20),(.035,.035,.04),seed=2,old=1,ry=.10,wide=1.08);person(-.56,-.06,1.55,(.42,.28,.20),(.14,.06,.055),skirt=True,apron=True,seed=3,ry=.05)
person(.02,-.10,1.62,(.72,.70,.62),(.06,.09,.17),lng=True,seed=5,wide=.92,ry=-.03);person(.56,-.02,1.66,(.34,.07,.055),(.05,.05,.055),seed=6,wide=.95,ry=-.08);person(1.06,-.12,1.40,(.58,.42,.13),(.16,.06,.10),skirt=True,lng=True,seed=8,wide=.9,ry=-.14)
def plane(sz,loc,m):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc);o=bpy.context.object;o.scale=(*sz,1);o.data.materials.append(m)
plane((60,14),(0,3,0),M('sand',(.40,.32,.22),1,9));plane((300,200),(0,109,-.02),M('sea',(.10,.17,.18),.25,3))
for x,s,c in((-24,14,(.12,.16,.12)),(-9,8,(.15,.19,.16)),(46,18,(.17,.21,.19))):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,location=(x,95,-1));o=bpy.context.object;o.scale=(s,5,s*.36);o.data.materials.append(M('hill',c,1,.6))
# 배
def box(sz,loc,c,r=.7,rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=sz;o.rotation_euler=(0,rot,0);o.data.materials.append(M('bx',c,r,8));return o
bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=1,depth=1,location=(5.6,19,.5));o=bpy.context.object;o.scale=(4.2,1.3,1.5);o.data.materials.append(M('hull',(.05,.13,.17),.6,5))
box((6.6,2.1,.16),(5.6,19,1.28),(.60,.56,.45));box((2.1,1.6,1.7),(4.5,19,2.1),(.68,.65,.55));box((.5,.05,.4),(4.0,18.18,2.4),(.02,.02,.03));box((.5,.05,.4),(4.9,18.18,2.4),(.02,.02,.03));box((.1,.1,4.6),(7.0,19,3.4),(.16,.12,.08));box((.07,.07,4.2),(6.0,19,3.9),(.16,.12,.08),rot=.9)
L=bpy.data.lights.new('s','SUN');L.energy=5.2;L.angle=.02;L.color=(1,.93,.80);l=bpy.data.objects.new('s',L);l.rotation_euler=(math.radians(48),0,math.radians(-38));S.collection.objects.link(l)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.66,.75,.82,1);w.node_tree.nodes['Background'].inputs[1].default_value=.95
c=bpy.data.cameras.new('c');c.lens=40;c.dof.use_dof=True;c.dof.focus_distance=4.4;c.dof.aperture_fstop=5.6;o=bpy.data.objects.new('c',c);o.location=(0,-4.5,1.12);o.rotation_euler=(math.radians(88.4),0,0);S.collection.objects.link(o);S.camera=o
S.render.engine='CYCLES';S.cycles.samples=56;S.cycles.use_denoising=False;S.render.resolution_x,S.render.resolution_y=640,460;S.view_settings.view_transform='AgX';S.view_settings.exposure=.35
out='/tmp/third-box/family.png';S.render.filepath=out;bpy.ops.render.render(write_still=True)
from PIL import Image,ImageFilter
im=Image.open(out).convert('RGB').filter(ImageFilter.GaussianBlur(.7));a=np.asarray(im).astype(float)/255
a=a*np.array([1.04,.98,.86])+np.array([.07,.05,.02]);a=np.clip(a,0,1)**.95;Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(os.path.join(os.path.dirname(__file__),'../public/assets/tex/family.webp'),quality=88);print('ok')
