import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
TEX=os.path.abspath(os.path.join(os.path.dirname(__file__),'../public/assets/tex'))
X0,X1,Y0,Y1,Z0,Z1=-15,14,-16,9.5,-7.4,17
def quad(name,p,u,v,m,par,nu=1,nv=1,s=.1):
    P,U,V=Vector(p),Vector(u),Vector(v); vs=[];f=[];uv=[]
    for j in range(nv+1):
        for i in range(nu+1): vs.append(P+U*i/nu+V*j/nv); uv.append((U.length*i/nu*s,V.length*j/nv*s))
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i; f.append((a,a+1,a+nu+2,a+nu+1))
    return mesh(name,vs,f,m,par,uv=uv,smooth=False)
def shell(r):
    st=[]
    st.append(quad('floor',(X0,Y0,Z0),(X1-X0,0,0),(0,Y1-Y0,0),'floor',r,s=.085))
    st.append(quad('ceil',(X0,Y1,Z1),(X1-X0,0,0),(0,Y0-Y1,0),'plaster',r,s=.05))
    # 앞벽: 창 구멍 (x -4.6..4.6, z 1.4..11.4)
    wx,wz0,wz1=4.6,1.4,11.4
    for i,(a,b,c,d) in enumerate(((X0,-wx,Z0,Z1),(wx,X1,Z0,Z1),(-wx,wx,Z0,wz0),(-wx,wx,wz1,Z1))):
        o=quad(f'front{i}',(a,Y1,c),(b-a,0,0),(0,0,d-c),'wall',r,s=.06)
        for l,v in zip(o.data.uv_layers[0].data,[o.data.vertices[k.vertex_index].co for k in o.data.loops]): l.uv=(v.x*.06,v.z*.06)
        st.append(o)
    # 왼벽: 문 구멍 y -6..2.2, z -7.4..12.8
    dy0,dy1,dz=-6.2,2.2,12.8
    for i,(a,b,c,d) in enumerate(((Y0,dy0,Z0,Z1),(dy1,Y1,Z0,Z1),(dy0,dy1,dz,Z1))):
        o=quad(f'left{i}',(X0,a,c),(0,b-a,0),(0,0,d-c),'wall',r,s=.06)
        for l,v in zip(o.data.uv_layers[0].data,[o.data.vertices[k.vertex_index].co for k in o.data.loops]): l.uv=(v.y*.06,v.z*.06)
        st.append(o)
    st.append(quad('right',(X1,Y1,Z0),(0,Y0-Y1,0),(0,0,Z1-Z0),'wall',r,s=.06)); st.append(quad('backw',(X1,Y0,Z0),(X0-X1,0,0),(0,0,Z1-Z0),'wall',r,s=.06))
    # 굽도리·몰딩
    for n,sz,l in(('sk1',(9.4,.16,1.1),(-9.8,Y1-.08,Z0+.55)),('sk1b',(28,.16,1.1),(0,Y1-.08,Z0+.55)),('sk2',(.16,7,1.1),(X0+.08,5.9,Z0+.55)),('sk2b',(.16,9.6,1.1),(X0+.08,-11.1,Z0+.55)),('sk3',(.16,25,1.1),(X1-.08,-3.2,Z0+.55)),('cr1',(29,.4,.5),(-.5,Y1-.2,Z1-.25)),('cr2',(.4,25.5,.5),(X0+.2,-3.2,Z1-.25)),('cr3',(.4,25.5,.5),(X1-.2,-3.2,Z1-.25))):
        st.append(box(n,sz,l,'wooddark',r,b=.04,s=.12))
    return st
def desk(r):
    st=[]; W=17;D=8.6
    for i in range(4):
        h=D/4; st.append(box(f'dk{i}',(W,h-.03,.5),(0,-D/2+h*(i+.5),-.25),'desk',r,b=.05,s=.115,off=(i*.21,i*.29),seg=3))
    for x in(-7.7,7.7):
        for y in(-3.7,3.7): st.append(box('leg',(.8,.8,6.95),(x,y,-3.95),'desk',r,b=.06,s=.12,swap=False))
    st.append(box('apr',(14.6,.25,1.1),(0,-3.9,-1.05),'desk',r,b=.04,s=.12)); st.append(box('apr2',(14.6,.25,1.1),(0,3.9,-1.05),'desk',r,b=.04,s=.12))
    for y,x in((0,-7.7),(0,7.7)): st.append(box('apr3',(.25,6.6,1.1),(x,y,-1.05),'desk',r,b=.04,s=.12))
    st.append(box('modest',(14.6,.12,3.6),(0,3.85,-3.2),'wooddark',r,b=.02,s=.12))
    st.append(box('rail',(15,.5,.5),(0,3.2,-6.4),'desk',r,b=.05,s=.12))
    return st
def window(r):
    y=Y1; m='wooddark'; w=4.6; z0,z1=1.4,11.4
    for n,s,l in(('wf1',(2*w+1,.5,.55),(0,y-.05,z0-.1)),('wf2',(2*w+1,.5,.55),(0,y-.05,z1+.1)),('wf3',(.55,.5,z1-z0+.8),(-w-.1,y-.05,(z0+z1)/2)),('wf4',(.55,.5,z1-z0+.8),(w+.1,y-.05,(z0+z1)/2)),('sill',(2*w+1.6,1.3,.3),(0,y-.5,z0-.3))): box(n,s,l,m,r,b=.05,s=.12)
    for k,(x,yy) in enumerate(((-w/2,y+.05),(w/2,y+.3))):
        e=empty(f'sash{k}',(x,yy,0),r); W=w+.12
        for n,s,l in(('a',(W,.2,.42),(0,0,z0+.36)),('b',(W,.2,.42),(0,0,z1-.36)),('c',(.42,.2,z1-z0-.3),(-W/2+.21,0,(z0+z1)/2)),('d',(.42,.2,z1-z0-.3),(W/2-.21,0,(z0+z1)/2)),('e',(W-.5,.14,.2),(0,0,z0+3.4))): box('s'+n,s,l,m,e,b=.03,s=.12)
    e=empty('winlock',(-.0,y-.12,6.),r); box('wl',(.34,.16,.7),(0,0,0),'iron',e,b=.04); tube('wl2',[(0,-.1,0),(0,-.3,0),(0,-.32,-.4)],.05,'iron',e)
    quad('winglass',(-w,y+.17,z0),(2*w,0,0),(0,0,z1-z0),'winglass',r,s=.1); planeuv(bpy.data.objects['winglass'],'y')
    tube('rod',[(-6.2,y-.75,12.3),(6.2,y-.75,12.3)],.09,'steelworn',r)
    for s in(-1,1): lathe('fin',[(0,-.2),(.14,-.15),(.18,0),(.14,.15),(0,.2)],'steelworn',r,(s*6.3,y-.75,12.3),rot=(0,pi/2,0),n=16)
def door(r):
    x=X0; y0,y1,z0,z1=-6.2,2.2,Z0,12.8
    for n,s,l in(('df1',(.7,.6,z1-z0+.5),(x,y0-.1,(z0+z1)/2)),('df2',(.7,.6,z1-z0+.5),(x,y1+.1,(z0+z1)/2)),('df3',(.7,y1-y0+.8,.6),(x,(y0+y1)/2,z1+.1)),('th',(1.2,y1-y0,.18),(x,(y0+y1)/2,z0+.09))): box(n,s,l,'wooddark',r,b=.06,s=.12)
    d=empty('door',(x-.05,y1-.15,z0+.2),r); W=y1-y0-.3; H=z1-z0-.4
    # 문짝 (경첩 = y1쪽, 문은 -y로 뻗음)
    P=lambda n,sy,sz,cy,cz,m='wooddark',sx=.42,b=.05: box(n,(sx,sy,sz),(0,-cy,cz),m,d,b=b,s=.11)
    P('stL',1.15,H,.575,H/2); P('stR',1.15,H,W-.575,H/2); P('rB',W-2.3,2.3,W/2,1.15); P('rM',W-2.3,1.4,W/2,9.0); P('rT',W-2.3,1.3,W/2,H-.65)
    P('panel',W-2.4,6.1,W/2,5.3,sx=.2); P('panel2',W-3.4,5.0,W/2,5.3,sx=.32,b=.12)
    g=box('doorglass',(.06,W-2.2,H-1.3-9.7+.1),(0,-W/2,(9.7+H-1.3)/2),'doorglass',d,b=0); planeuv(g,'x')
    box('mun',(.26,.22,H-11),(0,-W/2,(9.7+H-1.3)/2),'wooddark',d,b=.03); box('mun2',(.26,W-2.3,.22),(0,-W/2,(9.7+H-1.3)/2+.6),'wooddark',d,b=.03)
    k=empty('knob',(.24,-(W-.6),8.7),d); extrude('kp',rrect(.55,1.7,.16),.07,(0,0,0),'brass',k,rot=(pi/2,0,pi/2),b=.02); lathe('kb',[(0,.0),(.14,.0),(.12,.2),(.14,.34),(.33,.46),(.38,.62),(.33,.78),(.18,.86),(0,.88)],'brass',k,(0,0,.3),rot=(0,pi/2,0),n=36); lathe('kh',[(0,.05),(.07,.05)],'handblack',k,(.0,0,-.45),rot=(0,pi/2,0),n=14)
    c=empty('chainp',(.24,-(W-.45),10.7),d); box('cp',(.08,.35,.9),(0,0,0),'brass',c,b=.03)
    for z in(3,9,16): box('hg',(.12,.5,1.1),(.2,-.12,z),'brass',d,b=.03)
    box('mail',(.1,2.2,.5),(.22,-W/2,1.7),'iron',d,b=.04)
    # 문 옆: 신발장, 매트, 옷걸이
    box('mat',(3.2,6,.14),(x+2.2,-2,z0+.07),'curtain',r,b=.04,s=.2)
    ch=empty('coat',(x+.25,5.2,7.6),r); box('hookb',(.2,3.2,.5),(0,0,0),'wooddark',ch,b=.05)
    for y in(-1,0,1): tube('hook',[(.1,y,0),(.5,y,-.1),(.62,y,.15)],.06,'iron',ch,n=8)
    # 걸린 외투: 주름 잡힌 면
    v=[];f=[];uv=[]; A=40;B=30
    for j in range(B+1):
        t=j/B
        for i in range(A+1):
            a=i/A*2*pi; w=(.75+.55*ss(t,0,.16)+.28*t); dd=(.22+.42*ss(t,0,.2)+.2*t); fo=(.06+.13*t)*math.sin(a*7+1.3*math.sin(3*t))+.05*t*math.sin(a*13)
            v.append((.62+(dd+fo*.6)*math.cos(a),(w+fo)*math.sin(a)+.05*math.sin(t*5),.2-t*9.2-.35*abs(math.sin(a))*(1-t)**2)); uv.append((i/A*2,t*2.4))
    for j in range(B):
        for i in range(A): a=j*(A+1)+i; f.append((a,a+A+1,a+A+2,a+1))
    mesh('coat_m',v,f,'coat',ch,uv=uv)
    for s in(-1,1): tube('sleeve',spline([(.6,s*.95,-.4),(.72,s*1.4,-1.8),(.78,s*1.5,-3.6),(.85,s*1.45,-5.4)],7),[.42+.03*math.sin(i*1.7) for i in range(22)],'coat',ch,n=14)
def ss(x,a,b):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def lamp(r):
    b=empty('lamp',(-3.1,2.7,0),r)
    lathe('lb',[(0,0),(1.0,0),(1.05,.04),(1.05,.16),(.98,.26),(.6,.34),(.2,.42),(.14,.52),(.14,.62),(0,.62)],'lampgreen',b,n=56); cyl('lk',.14,.1,(.55,-.4,.36),'brass',b,n=18)
    a=empty('arm1',(0,0,.55),b)
    for s in(-.11,.11): tube('a1',[(s,0,0),(s,0,3.0)],.045,'steelworn',a,n=8)
    cyl('j1',.17,.42,(0,0,3.),'brass',a,rot=(0,pi/2,0),n=20); tube('sp1',[(.0+.05*math.cos(i*1.1),.05*math.sin(i*1.1),.5+i*.016) for i in range(110)],.014,'steel',a,n=4)
    c=empty('arm2',(0,0,3.),a)
    for s in(-.1,.1): tube('a2',[(s,0,0),(s,0,2.6)],.045,'steelworn',c,n=8)
    cyl('j2',.15,.4,(0,0,2.6),'brass',c,rot=(0,pi/2,0),n=20)
    h=empty('lhead',(0,0,2.6),c)  # -z 방향으로 비춘다
    lathe('shade_o',[(.0,.52),(.16,.5),(.2,.42),(.22,.2),(.3,.1),(.62,-.12),(.92,-.55),(1.06,-.98),(1.09,-1.02),(1.07,-1.05)],'lampgreen',h,n=56); lathe('shade_i',[(1.05,-1.05),(1.04,-.98),(.9,-.56),(.6,-.14),(.28,.06),(0,.1)],'lampwhite',h,n=48)
    lathe('lbulb',[(0,-.75),(.14,-.72),(.25,-.6),(.28,-.45),(.22,-.28),(.12,-.12),(.11,.08)],'bulbglow',h,n=28)
    tube('cord',spline([(0,.9,.06),(.3,1.3,.05),(1.4,1.25,.05),(2.6,1.45,.05),(3.4,1.6,-.4),(3.4,1.65,-3)],8),.05,'handblack',b,n=8)
def phone(r):
    t=empty('sidetable',(10.4,-1.5,0),r)
    box('ct',(5,6.4,.3),(0,0,-1.6),'wooddark',t,b=.06,s=.12)
    for s in(-1,1):
        for q in(-1,1): box('cl',(.45,.45,5.6),(s*2.1,q*2.8,-4.55),'wooddark',t,b=.04,s=.12)
    box('cdr',(4.4,5.8,1.5),(0,0,-2.5),'wooddark',t,b=.05,s=.12); 
    for q in(-1,1): box('cd',(.12,2.6,1.1),(-2.24,q*1.4,-2.5),'wooddark',t,b=.05,s=.12); lathe('ck',[(0,0),(.1,0),(.09,.1),(.17,.2),(.13,.3),(0,.32)],'brass',t,(-2.28,q*1.4,-2.5),rot=(0,-pi/2,0),n=18)
    p=empty('phone',(9.9,-1.5,-1.45),r); p.rotation_euler=(0,0,-pi/2)
    prof=[(-1.0,0),(1.0,0),(1.05,.1),(1.0,.35),(.62,.72),(.2,1.0),(-.25,1.12),(-.75,1.1),(-1.02,.9),(-1.05,.2)]
    extrude('ph_b',spline(prof,4,True),1.9,(0,0,0),'plastic_cream',p,rot=(pi/2,0,pi/2),b=.09,seg=4)
    # 앞이 -y가 되도록 버튼판
    pad=empty('ph_pad',(0,-.62,.71),p); pad.rotation_euler=(-.0+math.atan2(.62,.8)*1.0,0,0)
    for i in range(12): o=box(f'pk{i}',(.24,.17,.08),(-.32+.32*(i%3),.26-.2*(i//3),.02),'keycap',pad,b=.025); planeuv(o)
    for s in(-1,1): box('crad',(.18,.4,.2),(s*.62,.5,1.12),'plastic_cream',p,b=.05)
    h=empty('handset',(0,.5,1.32),p)
    pts=spline([(-1.15,0,-.02),(-1.0,0,.14),(-.6,0,.26),(0,0,.3),(.6,0,.26),(1.0,0,.14),(1.15,0,-.02)],8); tube('hs',pts,[.2+.02*abs(i-24)/24 for i in range(len(pts))],'plastic_cream',h,n=16,flat=1.25)
    for s in(-1,1): lathe('hc',[(0,-.2),(.22,-.2),(.31,-.16),(.33,-.05),(.3,.1),(.18,.2),(0,.22)],'plastic_cream',h,(s*1.02,0,-.02),n=28); lathe('hcd',[(0,-.205),(.2,-.205)],'handblack',h,(s*1.02,0,-.0),n=20)
    cyl('ph_led',.05,.05,(.75,-.85,.52),'led',p,n=12)
def clutter(r):
    # 오른벽 선반, 달력, 액자
    e=empty('shelf',(X1-.9,-9,2.2),r)
    for z in(0,4.2,8.4): box('sh',(1.8,8.5,.22),(0,0,z),'woodlight',e,b=.03,s=.12)
    for y in(-4.1,4.1): box('shs',(1.7,.22,9.4),(0,y,4.1),'woodlight',e,b=.03,s=.12)
    rs=np.random.default_rng(5); y=-3.7
    for z in(.11,4.31):
        y=-3.6
        while y<3.2:
            w=rs.uniform(1.2,2.2); h=rs.uniform(1.2,2.8); box('sb',(1.4,w,h),(rs.uniform(-.1,.1),y+w/2,z+h/2),'card',e,b=.02,s=.2,rot=(0,0,rs.uniform(-.06,.06))); y+=w+rs.uniform(.1,.7)
    c=empty('calendar',(X1-.06,-1.6,6.2),r); o=box('cal',(.06,2.8,3.8),(0,0,0),'calendar',c,b=0); planeuv(o,'x',True); cyl('nail',.04,.2,(-.05,0,2.0),'iron',c,rot=(0,pi/2,0),n=8)
    f=empty('frame',(X1-.12,3.2,7),r); y=0
    fr=extrude('frm',rrect(3.0,3.8,.05),.2,(0,0,0),'wooddark',f,rot=(pi/2,0,-pi/2),b=.05,holes=[rrect(2.4,3.2,.02)]); o=box('frp',(.05,2.45,3.25),(.02,0,0),'framepic',f,b=0); planeuv(o,'x',True)
    # 책상 위
    m=empty('mat',(0,-.6,0),r); extrude('mat_m',rrect(6.6,5.2,.25),.07,(0,0,.035),'canvas',m,b=.02,s=.3)
    # 의자(문 옆)
    ch=empty('chair',(-11.5,6.4,Z0),r); ch.rotation_euler=(0,0,.5)
    box('seat',(3.6,3.6,.35),(0,0,4.2),'wooddark',ch,b=.1,s=.12)
    for s in(-1,1):
        for q in(-1,1): tube('cleg',[(s*1.5,q*1.5,4.1),(s*1.65,q*1.7,0)],.19,'wooddark',ch,n=10)
        tube('cbk',spline([(s*1.5,1.6,4.2),(s*1.52,1.8,6.5),(s*1.45,2.2,8.8)],6),.17,'wooddark',ch,n=10)
    for z,h in((8.3,1.0),(6.4,.6)): box('cbr',(2.9,.2,h),(0,1.95+.09*(z-6.4),z),'wooddark',ch,b=.06,s=.12)
    # 난로
    h=empty('heater',(9.5,5.6,Z0),r); box('hb',(4,1.6,4.6),(0,0,2.6),'iron',h,b=.12,s=.2)
    for i in range(3): tube('hrod',[(-1.6,-.9,1.7+i*.9),(1.6,-.9,1.7+i*.9)],.11,'heatrod',h,n=10)
    for i in range(9): tube('hg',[(-1.7,-1.02,1.3+i*.32),(1.7,-1.02,1.3+i*.32)],.03,'steel',h,n=6)
    # 뒷벽
    w=empty('wardrobe',(5,Y0+1.8,Z0),r); box('wb',(8,3.4,18),(0,0,9),'wooddark',w,b=.1,s=.1); 
    for s in(-1,1): box('wd',(3.7,.2,16.4),(s*1.92,1.76,9.2),'wooddark',w,b=.08,s=.1,off=(s*.3,0)); cyl('wk',.18,.3,(s*.4,1.95,9),'brass',w,rot=(pi/2,0,0),n=16)
    box('backdoor',(6.4,.3,18),(-7,Y0+.15,Z0+9),'wooddark',r,b=.06,s=.1); box('bdgap',(5.6,.1,17.2),(-7,Y0+.33,Z0+8.8),'handblack',r,b=0)
    # 천장등(꺼짐)
    c=empty('ceiling',(0,-2,Z1),r); box('fl',(9,1.6,.5),(0,0,-.25),'plastic_cream',c,b=.08); tube('ft',[(-4,0,-.75),(4,0,-.75)],.2,'ceramic',c)
    # 책상 아래 잡동사니
    for i,(x,yy,s,h) in enumerate(((-5.2,1.8,2.4,2.2),(-5.0,1.7,1.9,1.5),(5.4,2,2.6,2.6))): box('ub',(s,s*.8,h),(x,yy,Z0+h/2+(2.2 if i==1 else 0)),'card',r,b=.03,s=.2,rot=(0,0,.12*i))
    tube('ucord',spline([(3,3.4,-1.4),(3.2,3.3,-4),(2.4,2.9,-6.8),(.5,2.4,-7.3),(-2,2.9,-7.32),(-3.2,3.4,-7.3)],8),.07,'handblack',r,n=6)
    for x in(-1.6,2.): box('pwr',(1.5,.5,.35),(x,2.9,Z0+.18),'plastic_cream',r,b=.06) if x<0 else None
def pose(D,H,A):
    B=Vector((-3.1,2.7,.55)); a,b=3.,2.6; d=H-B; L=d.length; u=d.normalized(); ca=(a*a+L*L-b*b)/(2*a*L); up=Vector((-.75,.66,0)); up=(up-u*up.dot(u)).normalized(); E=B+u*a*ca+up*a*math.sqrt(max(0,1-ca*ca))
    z=Vector((0,0,1)); q1=z.rotation_difference((E-B).normalized()); q2=z.rotation_difference((H-E).normalized()); qh=(-z).rotation_difference((A-H).normalized())
    for n,q in(('arm1',q1),('arm2',q1.inverted()@q2),('lhead',q2.inverted()@qh)): D[n].rotation_mode='QUATERNION'; D[n].rotation_quaternion=q
def setup_mats():
    AV=dict(plaster=(.33,.32,.28),glass=(.1,.1,.1),coat=(.05,.05,.06),lampgreen=(.03,.09,.07),lampwhite=(.8,.78,.7),handblack=(.02,.02,.02),plastic_cream=(.62,.56,.42),calendar=(.7,.68,.6),framepic=(.4,.35,.28),keycap=(.5,.48,.4),winglass=(.01,.014,.02),doorglass=(.02,.025,.03),led=(.02,.05,.02),heatrod=(.1,.03,.02),steelworn=(.35,.34,.32))
    for m in bpy.data.materials:
        m.use_nodes=True; nt=m.node_tree; b=nt.nodes.get('Principled BSDF'); p=f'{TEX}/{m.name}_c.webp'
        if os.path.exists(p):
            t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(p); nt.links.new(t.outputs[0],b.inputs['Base Color']); q=nt.nodes.new('ShaderNodeTexImage'); q.image=bpy.data.images.load(p.replace('_c.','_r.')); q.image.colorspace_settings.name='Non-Color'; sp=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(q.outputs[0],sp.inputs[0]); nt.links.new(sp.outputs[1],b.inputs['Roughness']); nt.links.new(sp.outputs[2],b.inputs['Metallic'])
        else: b.inputs['Base Color'].default_value=(*AV.get(m.name,(.2,.2,.2)),1); b.inputs['Roughness'].default_value=.5
        if m.name=='bulbglow': b.inputs['Emission Color'].default_value=(1,.72,.42,1); b.inputs['Emission Strength'].default_value=30
def main():
    reset(); r=empty('root'); st=shell(r)+desk(r); window(r); door(r); lamp(r); phone(r); clutter(r)
    # 등 자세(게임과 같은 값)
    D=bpy.data.objects; D['lamp'].rotation_euler=(0,0,0); pose(D,Vector((-1.7,1.9,4.7)),Vector((.15,-.7,0)))
    bpy.context.view_layer.update(); mw=D['lhead'].matrix_world; print('HEAD',mw.translation, (mw.to_quaternion()@Vector((0,0,-1)))[:])
    bake_ao(24,3.)
    setup_mats()
    sc=bpy.context.scene; sc.world=bpy.data.worlds.new('n'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.004,.006,.01,1)
    def light(kind,loc,dr,e,color,**k):
        l=bpy.data.lights.new('L',kind); l.energy=e; l.color=color; [setattr(l,a,b) for a,b in k.items()]; o=bpy.data.objects.new('L',l); link(o); o.location=loc; o.rotation_euler=Vector(dr).to_track_quat('-Z','Y').to_euler(); return o
    hp=mw.translation+(mw.to_quaternion()@Vector((0,0,-.6))); dr=mw.to_quaternion()@Vector((0,0,-1))
    light('SPOT',hp,dr,9000,(1,.74,.46),spot_size=2.1,spot_blend=.6,shadow_soft_size=.25)
    light('AREA',(0,Y1+1,6.5),(0,-1,-.15),160,(.45,.6,1.),shape='RECTANGLE',size=9,size_y=9)
    D['winglass'].hide_render=True; D['shade_i'].visible_shadow=False; D['shade_o'].visible_shadow=False; D['lbulb'].visible_shadow=False
    if 'pano' in sys.argv or 'all' in sys.argv:
        cd=bpy.data.cameras.new('c'); cd.type='PANO'; cd.panorama_type='EQUIRECTANGULAR'; c=bpy.data.objects.new('c',cd); link(c); c.location=(0,-1.2,1.6); c.rotation_euler=(pi/2,0,0); sc.camera=c
        sc.cycles.samples=110; sc.cycles.use_denoising=True; sc.render.resolution_x=512; sc.render.resolution_y=256; sc.render.image_settings.file_format='HDR'; sc.render.filepath=TEX+'/../env.hdr'; sc.view_settings.view_transform='Raw'; bpy.ops.render.render(write_still=True)
    # 간접광 라이트맵
    if 'light' in sys.argv or 'all' in sys.argv:
        for o in st:
            l=o.data.uv_layers.new(name='UV2'); 
        for o in bpy.context.view_layer.objects: o.select_set(o in st)
        bpy.context.view_layer.objects.active=st[0]
        for o in st: o.data.uv_layers.active=o.data.uv_layers['UV2']
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.004,area_weight=0,scale_to_bounds=False); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
        im=bpy.data.images.new('LM',1024,1024,float_buffer=True)
        for m in {s.material for o in st for s in o.material_slots}: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n
        sc.cycles.samples=90; sc.render.bake.use_pass_direct=False; sc.render.bake.use_pass_indirect=True; sc.render.bake.use_pass_color=False; sc.render.bake.margin=6
        bpy.ops.object.bake(type='DIFFUSE',uv_layer='UV2')
        a=np.array(im.pixels[:],dtype='f4').reshape(1024,1024,4)[::-1,:,:3]; from scipy import ndimage as nd
        a=np.stack([nd.median_filter(a[...,i],5) for i in range(3)],-1); a=np.stack([nd.gaussian_filter(a[...,i],1.2) for i in range(3)],-1); mx=float(np.percentile(a,99.7)); print('LMSCALE',mx)
        from PIL import Image
        Image.fromarray((np.clip(a/mx,0,1)**(1/2.2)*255).astype('u1')).save(TEX+'/light.webp',quality=90,method=6)
        for o in st: o.data.uv_layers.active=o.data.uv_layers['UVMap']; o.data.uv_layers['UVMap'].active_render=True
    for o in st: o.name='LM_'+o.name
    for o in list(bpy.data.objects):
        if o.type in('LIGHT','CAMERA'): bpy.data.objects.remove(o)
    if 'shot' in sys.argv: pass
    # 등을 기본 자세(회전 0)로 되돌려 내보낸다
    for n in('arm1','arm2','lhead'): D[n].rotation_quaternion=(1,0,0,0)
    export('room')
main()
