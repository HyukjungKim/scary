import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
def ss(x,a,b):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)

# ------------------------------------------------------------------ 1
def bowl():
    r=empty('root')
    prof=[(0,.06),(.36,.06),(.40,.02),(.46,0),(.49,.03),(.5,.09)]
    outer=[(.5+.36*math.sin(t*pi/2)**.8,.1+.72*t) for t in np.linspace(.04,1,16)]
    rim=[(.875,.84),(.885,.86),(.875,.88),(.85,.885),(.825,.875)]
    inner=[(.80*math.cos(t*pi/2)**.45 if t<1 else 0,.86-.70*t**.85) for t in np.linspace(.02,1,16)]
    o=lathe('bowl',prof+outer+rim+inner,'brass_wipe',r,n=96)
    d=lathe('bowl_base',[(0,.055),(.2,.055),(.36,.055)],'brass_mark',r,n=64); planeuv(d)
    lid=empty('lid',(0,0,.0),r)
    p=[(.895,.80),(.915,.82),(.915,.9),(.90,.93)]+[(.9*math.cos(t*pi/2),.93+.26*math.sin(t*pi/2)) for t in np.linspace(.06,.86,14)]+[(.17,1.195),(.15,1.22),(.15,1.25),(.2,1.28),(.21,1.31),(.17,1.335),(0,1.345)]
    lathe('lid_m',p,'brass_wipe2',lid,n=96)
    lathe('lid_in',[(.0,1.17),(.3,1.13),(.6,1.05),(.82,.93),(.875,.88),(.895,.80)],'brass',lid,n=48)
# ------------------------------------------------------------------ 2
def chest():
    r=empty('root'); W,D,H=2.5,1.7,1.05
    b=.09
    for n,s,l in(('bot',(W,D,b),(0,0,b/2+.08)),('fr',(W,b,H),(0,-D/2+b/2,H/2+.08)),('bk',(W,b,H),(0,D/2-b/2,H/2+.08)),('lf',(b,D-2*b,H),(-W/2+b/2,0,H/2+.08)),('rt',(b,D-2*b,H),(W/2-b/2,0,H/2+.08))):
        o=box('box_'+n,s,l,'lacquer_art' if n in('fr',) else 'lacquer',r,b=.025); 
        if n=='fr': planeuv(o,'y')
    box('lining',(W-2*b,D-2*b,.03),(0,0,.19),'velvet',r,b=.01)
    for x in(-1,1):
        for y in(-1,1): 
            box('foot',(.34,.34,.12),(x*(W/2-.17),y*(D/2-.17),.05),'lacquer',r,b=.03)
            # 모서리 장석
            for z in(.2,1.0): box('corner',(.26,.03,.2),(x*(W/2-.12),y*(D/2+.002),z),'brass',r,b=.012)
    lid=empty('lid',(0,D/2-.03,H+.09),r)
    t=box('lid_top',(W+.06,D+.06,.12),(0,-D/2+.03,.06),'lacquer_lid',lid,b=.035,seg=3); planeuv(t)
    box('lid_in',(W-.24,D-.24,.03),(0,-D/2+.03,-.01),'velvet',lid,b=.01)
    for x in(-.7,.7):
        extrude('hinge',rrect(.34,.26,.08),.03,(x,.015,.02),'brass',lid,rot=(pi/2,0,0),b=.01); tube('pin',[(x-.17,.05,0),(x+.17,.05,0)],.035,'brass',lid)
    lk=empty('lock',(0,-D/2-.01,H*.86+.08),r)
    extrude('lock_plate',circle(.27,32),.03,(0,0,0),'brass',lk,rot=(pi/2,0,0),b=.012); extrude('lock_plate2',circle(.17,28),.03,(0,-.02,0),'brass',lk,rot=(pi/2,0,0),b=.012)
    box('hasp',(.13,.05,.4),(0,-D/2-.01-.0+D/2-.03,.06),'brass',lk,b=.02)
    tube('ring',[(0.09*math.cos(a),-.07,-.13+.09*math.sin(a)) for a in np.linspace(0,2*pi,20,endpoint=False)],.018,'brass',lk,closed=True)
# ------------------------------------------------------------------ 3
def shoe(rootname='root',worn=False):
    r=empty(rootname); rs=np.random.default_rng(4)
    N=72
    def outline(a,grow=0.):
        # a=0 앞코(-y), 길이 2.7
        y=-math.cos(a); x=math.sin(a)
        t=(y+1)/2 # 0 toe ..1 heel
        w=.40+.13*math.exp(-((t-.27)/.2)**2)-.09*math.exp(-((t-.6)/.17)**2)+.0*t
        cx=.06*math.sin(t*pi*1.1)-.05
        w*=(1-.12*(1-ss(t,0,.14)))
        return cx+(w+grow)*math.copysign(abs(x)**.82,x), y*(1.32+grow)
    A=[i/N*2*pi for i in range(N)]
    def spring(y): return .11*ss(-y,.55,1.35)**1.5+(.0)
    wear=lambda x,y:(.055*math.exp(-(((x-.28)/.25)**2+((y-1.05)/.3)**2))+.04*math.exp(-(((x+.2)/.25)**2+((y+.75)/.3)**2))) if worn else 0
    # 밑창 옆면(고무 테)
    rows=[(-.02,0),(.0,.012),(.05,.018),(.17,.02),(.2,.016),(.215,0)]
    v=[];f=[];uv=[]
    for j,(z,g) in enumerate(rows):
        for i,a in enumerate(A+[2*pi]):
            x,y=outline(a,.035+g); v.append((x,y,z+spring(y)+(wear(x,y) if j<3 else 0))); uv.append((i/N*4,j/5*.3))
    k=N+1
    for j in range(len(rows)-1):
        for i in range(N): f.append((j*k+i,j*k+i+1,(j+1)*k+i+1,(j+1)*k+i))
    mesh('foxing',v,f,'rubber',r,uv=uv); 
    # 바닥
    v=[];f=[];uv=[];R=10
    for q in range(R+1):
        for i,a in enumerate(A):
            x,y=outline(a,.035); x*=q/R; y*=q/R; v.append((x,y,-.02+spring(y)+wear(x,y))); uv.append((x/1.4+.5,y/2.9+.5))
    for q in range(R):
        for i in range(N): f.append((q*N+i,q*N+(i+1)%N,(q+1)*N+(i+1)%N,(q+1)*N+i)[::-1])
    mesh('sole',v,f,'sole',r,uv=uv)
    # 안창
    v=[(x*.93,y*.95,.2+spring(y)*.8+.02*math.sin(3*y)) for x,y in [outline(a) for a in A]]
    c=[]; 
    vv=[];uv=[];f=[]
    for q in range(R+1):
        for x,y,z in v: vv.append((x*q/R,y*q/R,.2+(z-.2)*(q/R)**2)); uv.append((x*q/R/1.2+.5,y*q/R/2.8+.5))
    for q in range(R):
        for i in range(N): f.append((q*N+i,q*N+(i+1)%N,(q+1)*N+(i+1)%N,(q+1)*N+i))
    ie=empty('insole',(0,1.2,.2),r); o=mesh('insole_m',[(a,b-1.2,c-.2) for a,b,c in vv],f,'insole',ie,uv=uv)
    s=o.modifiers.new('s','SOLIDIFY'); s.thickness=-.03; apply(o)
    # 갑피: 밑창 가장자리 → 신발 입구 테두리
    def rimpt(a):
        y=-math.cos(a); t=(y+1)/2; s=math.sin(a)
        # 앞쪽 목(끈 자리)은 좁은 U, 뒤쪽은 발목
        ry=-.50+1.72*t**.9; 
        w=.13+.24*ss(t,.30,.74); w*=min(1,(abs(s)/.33))**.6 if t<.5 else min(1,abs(s)/.5)**.55
        z=.62+.42*ss(t,.02,.5)-.10*ss(t,.55,.8)+.14*ss(t,.82,1.)
        return math.copysign(w,s)-.0,ry,z
    M=22; v=[];f=[];uv=[]
    rx=lambda a,j:(rs.random()-.5)*0
    grid=[]
    for i,a in enumerate(A+[2*pi]):
        x0,y0=outline(a,.012); xr,yr,zr=rimpt(a); z0=.2+spring(y0)
        toe=1-ss((y0+1.32)/2.64,.0,.34)
        for j in range(M+1):
            t=j/M
            # 부풀림: 앞코는 둥글게 솟고 옆면은 거의 수직
            e=t**(1.0+1.1*toe) if toe>0 else t
            hz=math.sin(t*pi/2)**(1.0-.18*toe)
            x=x0+(xr-x0)*t**(1.55); y=y0+(yr-y0)*(t**(1.5+.4*toe)); z=z0+(zr-z0)*hz
            bul=.07*math.sin(t*pi)*(1-.3*toe); L=math.hypot(x0,.3*y0)+1e-6
            x+=x0/L*bul*.8; 
            cr=.018*math.sin(14*y+3*x)*ss(-y,-.1,.5)*math.sin(t*pi)*(2.2 if worn else 1.); z+=cr
            grid.append((x,y,z))
            uv.append((i/N,t))
    v=grid; k=M+1
    for i in range(N):
        for j in range(M): f.append((i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1))
    o=mesh('upper',v,f,'shoe_canvas',r,uv=uv); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.045; s.offset=-1; apply(o); smoothang(o,60)
    # 앞코 고무
    v=[];f=[];uv=[];K=20
    for i in range(K+1):
        a=-0.72+1.44*i/K
        idx=(a%(2*pi))/(2*pi)*N; i0=int(idx)%N
        x0,y0=outline(a,.012); xr,yr,zr=rimpt(a if a!=0 else 1e-4); z0=.2+spring(y0); toe=1-ss((y0+1.32)/2.64,.0,.34)
        for j in range(9):
            t=j/8*.42*(math.cos(a/.76*pi/2)**.35)
            hz=math.sin(t*pi/2)**(1-.18*toe); x=x0+(xr-x0)*t**1.55; y=y0+(yr-y0)*(t**(1.5+.4*toe)); z=z0+(zr-z0)*hz; bul=.07*math.sin(t*pi)*(1-.3*toe)+.0
            L=math.hypot(x0,.3*y0)+1e-6; x+=x0/L*bul*.8; n=Vector((x*.6,y+.55,.5)).normalized()*.026; v.append((x+n.x,y+n.y,z+n.z)); uv.append((i/K,j/8*.4))
    for i in range(K):
        for j in range(8): f.append((i*9+j,(i+1)*9+j,(i+1)*9+j+1,i*9+j+1))
    mesh('toecap',v,f,'rubber',r,uv=uv)
    # 혀
    v=[];f=[];uv=[]
    for i in range(13):
        t=i/12; y=-.52+1.12*t; z=.56+.62*t-.06*math.sin(t*pi)+.10*t*t; w=.16+.13*t
        for j in range(7): q=j/6*2-1; v.append((q*w,y+.05*abs(q),z-.07*q*q)); uv.append((q*.5+.5,t))
    for i in range(12):
        for j in range(6): f.append((i*7+j,i*7+j+1,(i+1)*7+j+1,(i+1)*7+j))
    o=mesh('tongue',v,f,'shoe_canvas2',r,uv=uv); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.05; apply(o)
    # 끈 구멍 5쌍
    for q in range(5):
        for side in(-1,1):
            tt=.115+q*.071
            a=math.acos(1-2*min(.95,.02+.0+tt*1.0)); xr,yr,zr=rimpt(a); x0,y0=outline(a); t=.86
            x=x0+(xr-x0)*t**1.55; y=y0+(yr-y0)*t**1.5; z=.2+(zr-.2)*math.sin(t*pi/2)
            e=empty(f'eye_{"L" if side<0 else "R"}{q}',(side*(x+.03),y,z+.028),r)
            tube('eyelet',[(.032*math.cos(b),.032*math.sin(b),0) for b in np.linspace(0,2*pi,14,endpoint=False)],.012,'steel',e,closed=True,n=6)
    # 뒤축 고리·솔기
    tube('seam',[(0.0,1.335-.0*z,z) for z in np.linspace(.24,.98,10)],.022,'shoe_canvas2',r,n=6)
    return r
# ------------------------------------------------------------------ 4
def clock():
    r=empty('root'); W=2.3; m='wooddark'
    pts=[(-W/2,-2.2),(W/2,-2.2),(W/2,1.0)]+[(W/2*math.cos(a),1.0+1.0*math.sin(a)) for a in np.linspace(.12,pi-.12,20)]+[(-W/2,1.0)]
    # 세워진 채로 만든다: xz 평면, 앞이 -y
    q=lambda *a,**k: extrude(*a,rot=(pi/2,0,0),**k)
    q('back',pts,.1,(0,.42,0),m,r,b=.03)
    inn=[(p[0]*.80,(p[1]-.0)*.86+.02) for p in pts]
    q('shell',[(p[0],p[1]) for p in pts],.7,(0,.05,0),m,r,b=.05,holes=[inn],seg=3)
    q('molding',[(p[0]*1.05,p[1]*1.03) for p in pts],.1,(0,-.33,0),m,r,b=.045,holes=[inn],seg=3)
    q('molding2',[(p[0]*.9,p[1]*.93) for p in pts],.08,(0,-.42,0),m,r,b=.035,holes=[inn],seg=3)
    # 윗장식·아래 받침
    crown=[(-.95,1.75),(-.75,2.05),(-.5,2.02),(-.32,2.3),(-.12,2.36),(0,2.62),(.12,2.36),(.32,2.3),(.5,2.02),(.75,2.05),(.95,1.75),(.5,1.88),(0,2.0),(-.5,1.88)]
    q('crown',spline(crown,5,True),.22,(0,-.02,0),m,r,b=.06)
    q('apron',spline([(-1.05,-2.15),(1.05,-2.15),(.8,-2.4),(.45,-2.42),(.25,-2.68),(0,-2.76),(-.25,-2.68),(-.45,-2.42),(-.8,-2.4)],5,True),.3,(0,0,0),m,r,b=.06)
    for s in(-1,1):
        lathe('col',[(0,-1.95),(.1,-1.95),(.11,-1.85),(.07,-1.8),(.095,-1.7),(.06,-1.6),(.075,-.5),(.06,.6),(.095,.7),(.07,.8),(.1,.86),(0,.87)],m,r,(s*1.05,-.42,0),n=20)
        lathe('finial',[(0,0),(.09,0),(.1,.04),(.05,.09),(.09,.18),(.07,.27),(.02,.36),(0,.4)],m,r,(s*.98,-.02,1.62),n=18)
    q('dial_ring',circle(.93,64),.06,(0,-.28,.88),'brass',r,b=.02,holes=[circle(.84,64)])
    d=lathe('dial',[(0,0),(.4,0),(.85,0)],'dial',r,(0,-.25,.88),rot=(pi/2,0,0),n=64); planeuv(d)
    def hand(n,pts,y):
        e=empty(n,(0,y,.88),r); extrude(n+'_m',spline(pts,4,True),.022,(0,0,0),'handblack',e,rot=(pi/2,0,0),b=.006); return e
    hand('hand_h',[(-.03,-.1),(.03,-.1),(.035,.1),(.10,.24),(.03,.36),(0,.52),(-.03,.36),(-.10,.24),(-.035,.1)],-.31)
    hand('hand_m',[(-.025,-.14),(.025,-.14),(.026,.3),(.06,.42),(.02,.52),(0,.76),(-.02,.52),(-.06,.42),(-.026,.3)],-.345)
    cyl('hub',.05,.09,(0,-.35,.88),'brass',r,rot=(pi/2,0,0),n=20)
    for s in(-1,1): cyl('keyhole',.055,.03,(s*.33,-.27,.62),'brass',r,rot=(pi/2,0,0),n=18); cyl('kh',.028,.035,(s*.33,-.275,.62),'handblack',r,rot=(pi/2,0,0),n=12)
    p=empty('pend',(0,-.02,.1),r); box('rod',(.045,.02,1.55),(0,0,-.75),'brass',p,b=.005); lathe('bob',[(0,-.045),(.2,-.04),(.3,-.015),(.315,0),(.3,.015),(.2,.04),(0,.045)],'brass',p,(0,0,-1.55),rot=(pi/2,0,0),n=48)
    for i,x in enumerate((-.5,.5)): tube('gong',[(x+.16*(1-t*.11)*math.cos(t*2.2),.15,-1.2+.16*(1-t*.11)*math.sin(t*2.2)) for t in np.linspace(0,8,60)],.014,'handblack',r,n=5)
    g=box('glass',(1.78,.02,3.55),(0,-.36,-.1),'glass',r,b=0)
    box('sill',(1.86,.1,.09),(0,-.38,-.17),m,r,b=.025)
    k=empty('key',(.33,-.42,.62),r); cyl('key_s',.04,.34,(0,0,0),'brass',k,rot=(pi/2,0,0),n=16); extrude('key_w',spline([(0,.1),(.12,.13),(.26,.12),(.3,0),(.26,-.12),(.12,-.13),(0,-.1),(-.12,-.13),(-.26,-.12),(-.3,0),(-.26,.12),(-.12,.13)],4,True),.05,(0,-.19,0),'brass',k,rot=(pi/2,0,0),b=.02,holes=[circle(.07,14,(.18,0)),circle(.07,14,(-.18,0))])
# ------------------------------------------------------------------ 5
def latch():
    r=empty('root')
    # 뜯어낸 문짝 조각: 위를 향해 눕힌다
    rs=np.random.default_rng(2)
    for i,(y,h) in enumerate(((-.82,.78),(0,.8),(.82,.78))):
        o=box(f'plank{i}',(3.3+rs.uniform(-.12,.12),h,.24),(rs.uniform(-.06,.06),y,0),'wooddark_mark' if i==1 else 'wooddark',r,b=.025,cuts=0)
        if i==1: planeuv(o)
        else: cubeuv(o,.3,(0,i*.37))
    pl=empty('plate',(-.35,0,.12),r)
    extrude('plate_m',rrect(1.75,.82,.12),.05,(0,0,.03),'iron',pl,b=.016)
    for s in(-.5,.42):
        tube('staple',[(s,-.2,.04),(s,-.2,.2),(s,-.16,.26),(s,-.08,.285),(s,.08,.285),(s,.16,.26),(s,.2,.2),(s,.2,.04)],.052,'iron',pl,n=8,flat=1.7)
    kp=empty('keep',(1.15,0,.12),r); extrude('keep_m',rrect(.5,.72,.1),.05,(0,0,.03),'iron',kp,b=.016); tube('staple2',[(0,-.2,.04),(0,-.2,.2),(0,-.14,.27),(0,.14,.27),(0,.2,.2),(0,.2,.04)],.055,'iron',kp,n=8,flat=1.9)
    b=empty('bolt',(-.35,0,.255),r); cyl('bolt_m',.1,2.0,(0.05,0,0),'steelworn',b,rot=(0,pi/2,0),n=24,b=.05,uvs=(2,3)); 
    tube('grip',[(-.05,0,.06),(-.05,-.02,.2),(-.05,-.14,.31),(-.05,-.3,.34)],[.05,.045,.045,.06],'steelworn',b,n=12); lathe('knob',[(0,-.08),(.06,-.07),(.09,0),(.06,.07),(0,.08)],'steelworn',b,(-.05,-.33,.345),rot=(pi/2,0,0),n=18)
    for i,(x,y) in enumerate(((-1.1,.3),(-1.1,-.3),(.38,.3),(.38,-.3))):
        s=empty(f'screw{i}',(x,y,.185),r)
        o=lathe(f'screw{i}_m',[(0,-.18),(.03,-.16),(.035,0),(.095,0),(.1,.02),(.08,.05),(.045,.065),(0,.07)],'steelworn',s,n=24)
        c=box('cut',(.24,.026,.06),(0,0,.07),'handblack',None,b=0); boolean(o,c); 
# ------------------------------------------------------------------ phone
def flip():
    r=empty('root'); W,L=1.0,1.95
    b=extrude('base_m',rrect(W,L,.2),.2,(0,0,.1),'plastic_dark',r,b=.05,seg=3)
    scr=extrude('pad',rrect(W*.88,L*.86,.13),.02,(0,-.03,.205),'plastic_mid',r,b=.008)
    k=0
    for row in range(4):
        for cx in range(3):
            e=empty(f'key{k}',(-.28+.28*cx,-.12-.2*row,.222),r); o=extrude(f'key{k}_m',rrect(.235,.15,.05),.035,(0,0,0),'keycap',e,b=.012); planeuv(o); k+=1
    for n,(x,y,w,h) in dict(up=(0,.62,.34,.1),down=(0,.24,.34,.1),ok=(0,.43,.2,.18),call=(-.32,.52,.2,.14),end=(.32,.52,.2,.14)).items():
        e=empty('key_'+n,(x,y,.222),r); o=extrude('key_'+n+'_m',rrect(w,h,.045),.035,(0,0,0),'keycap2',e,b=.012); planeuv(o)
    cyl('hinge_c',.1,.5,(0,.97,.2),'plastic_dark',r,rot=(0,pi/2,0),n=20)
    f=empty('flip',(0,.97,.2),r)  # 닫힘: 회전 0에서 본체 위에 덮인다
    extrude('flip_m',rrect(W,L*.96,.2),.15,(0,-.95,.11),'plastic_dark',f,b=.045,seg=3)
    for s in(-1,1): cyl('hinge_s',.1,.24,(s*.38,0,0),'plastic_dark',f,rot=(0,pi/2,0),n=20)
    # 안쪽 화면은 아래면(-z)
    extrude('bezel',rrect(W*.86,1.35,.06),.02,(0,-1.05,.032),'glossblack',f,b=.006)
    o=box('screen',(.7,1.05,.012),(0,-1.08,.018),'screen',f,b=0); planeuv(o,flip=True)
    o=box('screen2',(.42,.3,.012),(0,-.6,.19),'screen2',f,b=0); planeuv(o); cyl('cam',.07,.03,(0,-.28,.19),'glossblack',f,n=20)
    extrude('earp',rrect(.22,.035,.015),.02,(0,-.25,.022),'handblack',f,b=.004)
    bc=empty('cover',(0,-.15,-.0),r); extrude('cover_m',rrect(.8,1.3,.1),.06,(0,0,.0),'plastic_dark',bc,b=.018)
    bt=empty('battery',(0,-.15,0),r); o=box('battery_m',(.66,1.0,.12),(0,0,.04),'battery',bt,b=.03); planeuv(o)
    for i in(-1,0,1): box('ct',(.07,.02,.05),(i*.12,.505,.04),'brass',bt,b=.005)
    tube('strap',spline([(-.42,.9,.08),(-.62,.98,.06),(-.8,.8,.03),(-.86,.5,.02),(-.78,.2,.02)],6),.018,'redthread',r,n=6)
    lathe('charm',[(0,-.12),(.07,-.1),(.1,0),(.07,.1),(0,.12)],'brass',r,(-.76,.06,.05),rot=(pi/2,0,0),n=16)
# ------------------------------------------------------------------ recorder
def recorder():
    r=empty('root'); W,L,H=2.0,2.7,.62
    extrude('body',rrect(W,L,.14),H,(0,0,H/2),'plastic_dark',r,b=.06,seg=3)
    extrude('face',rrect(W*.93,L*.94,.1),.03,(0,0,H+.005),'steel',r,b=.01)
    # 스피커 타공
    for i in range(11):
        for j in range(6):
            if (i+j)%1==0: cyl('hole',.036,.012,(-.7+.14*i,.42+.14*j,H+.022),'handblack',r,n=10,b=.002)
    box('well',(1.5,.98,.02),(0,-.38,H+.02),'handblack',r,b=.004)
    for n,x in(('hubA',-.32),('hubB',.32)):
        h=empty(n,(x,-.36,H+.06),r); cyl('sp',.05,.12,(0,0,0),'plastic_mid',h,n=12); [box('t',(.03,.13,.1),(0,0,0),'plastic_mid',h,b=.005,rot=(0,0,a)) for a in(0,pi/3,2*pi/3)]
    d=empty('door',(0,.13,H+.05),r); extrude('door_f',rrect(1.62,1.1,.08),.1,(0,-.52,.12),'plastic_dark',d,b=.025,holes=[rrect(1.2,.62,.05)]); box('door_g',(1.22,.64,.02),(0,-.52,.13),'glass',d,b=0)
    for i,n in enumerate(('rec','play','rew','ff','stop')):
        e=empty('btn_'+n,(-.68+.34*i,-1.12,H+.06),r); o=extrude('btn_'+n+'_m',rrect(.3,.22,.03),.14,(0,0,0),'keyred' if n=='rec' else 'keycap2',e,b=.022); planeuv(o)
    o=box('label',(.7,.13,.01),(-.5,1.24,H+.022),'reclabel',r,b=0); planeuv(o)
    cyl('mic',.05,.02,(.8,1.24,H+.02),'handblack',r,n=16); cyl('led',.035,.03,(.62,1.24,H+.025),'led',r,n=14)
    for i,z in enumerate((.2,.42)):
        e=empty(f'dial{i}',(W/2+.0,.55-.55*i,.36),r); cyl('dial_m',.19,.12,(0,0,0),'plastic_mid',e,rot=(0,pi/2,0),n=28); [box('rg',(.13,.012,.02),(0,.19*math.cos(a),.19*math.sin(a)),'plastic_dark',e,rot=(a,0,0),b=.003) for a in np.linspace(0,2*pi,18,endpoint=False)]
    tube('handle',spline([(-.9,1.33,.32),(-.9,1.55,.32),(-.6,1.68,.32),(.6,1.68,.32),(.9,1.55,.32),(.9,1.33,.32)],6),.06,'plastic_dark',r,n=10,flat=1.5)
    c=empty('cassette',(0,-.38,H+.1),r)
    extrude('cas_m',rrect(1.36,.86,.05),.13,(0,0,0),'plastic_clear',c,b=.02,holes=[circle(.1,18,(-.32,.03)),circle(.1,18,(.32,.03))])
    o=box('cas_label',(1.16,.5,.012),(0,.09,.066),'caslabel',c,b=0); planeuv(o)
    for i,x in enumerate((-.32,.32)):
        h=empty('reel'+'AB'[i],(x,.03,0),c); extrude('reel_m',circle(.12,24),.1,(0,0,.02),'reelwhite',h,b=.008,holes=[circle(.075,18)])
        for a in np.linspace(0,2*pi,6,endpoint=False): box('tooth',(.045,.02,.1),(.062*math.cos(a),.062*math.sin(a),.02),'reelwhite',h,b=.003,rot=(0,0,a))
    p=empty('pencil',(1.6,0,.1),r); pencil(p)
def pencil(p):
    n=6; L=2.6
    o=lathe('pencil_m',[(0,L),(.075,L),(.078,L-.02),(.078,.36)],'pencilpaint',p,n=6,sharp=20,uvs=(1,2)); lathe('pencil_t',[(.078,.36),(.02,.07)],'woodlight',p,n=18); lathe('pencil_l',[(.02,.07),(0,0)],'graphite',p,n=10); cyl('pencil_e',.08,.18,(0,0,L+.02),'brass',p,n=16); cyl('pencil_r',.075,.16,(0,0,L+.18),'eraser',p,n=16)
def flash():
    r=empty('root')  # 축은 z, 머리가 위
    b=empty('barrel',(0,0,0),r)
    lathe('barrel_m',[(.36,-1.1),(.375,-1.08),(.375,1.0),(.36,1.02),(.33,1.02),(.32,-1.0),(0,-1.0)],'steel_ridge',b,n=48,uvs=(4,3))
    for z in np.linspace(-.8,.7,9): tube('ridge',[(.378*math.cos(a),.378*math.sin(a),z) for a in np.linspace(0,2*pi,40,endpoint=False)],.014,'steel',b,closed=True,n=5)
    sw=empty('switch',(0,-.39,.55),r); box('sw_p',(.2,.05,.42),(0,.0,0),'steel',sw,b=.02); s=empty('slider',(0,-.05,-.08),sw); box('sw_k',(.13,.08,.16),(0,0,0),'keyred',s,b=.025)
    h=empty('head',(0,0,1.02),r); lathe('head_m',[(.35,-.06),(.4,-.05),(.41,.08),(.44,.16),(.56,.42),(.6,.5),(.62,.54),(.62,.72),(.59,.75),(.55,.75),(.55,.7)],'steel',h,n=56); lathe('reflector',[(.54,.68),(.4,.45),(.22,.28),(.07,.22)],'chrome',h,n=40); lathe('lens',[(0,.71),(.3,.71),(.555,.71)],'glass',h,n=40); lathe('bulb',[(0,.18),(.04,.2),(.05,.28),(.03,.34),(0,.36)],'bulb',h,n=14)
    c=empty('cap',(0,0,-1.1),r); lathe('cap_m',[(0,-.24),(.3,-.24),(.36,-.21),(.39,-.16),(.39,.06),(.37,.08),(.3,.08),(.3,.0),(0,0)],'steel',c,n=48); ct=empty('contact',(0,0,.0),c)
    tube('spring',[(.17*(1-.45*t)*math.cos(t*22),.17*(1-.45*t)*math.sin(t*22),.02+.34*t) for t in np.linspace(0,1,80)],.016,'contact',ct,n=6)
    for i in range(2):
        e=empty(f'bat{i}',(1.1+.8*i,0,0),r); o=lathe(f'bat{i}_m',[(.0,-.5),(.28,-.5),(.3,-.48),(.3,.44),(.28,.46),(.0,.46)],'batteryD',e,n=36); cyl('nub',.1,.08,(0,0,.5),'steel',e,n=18)
def mirror():
    r=empty('root')
    pts=spline([(.0,1.28),(.62,1.02),(.93,.3),(.78,-.5),(.3,-.98),(0,-1.08),(-.3,-.98),(-.78,-.5),(-.93,.3),(-.62,1.02)],7,True)
    inner=[(p[0]*.80,(p[1]-.12)*.80+.12) for p in pts]
    extrude('frame',pts,.17,(0,0,0),'lacquer',r,b=.06,holes=[inner],seg=4); extrude('back',[(p[0]*.97,p[1]*.97) for p in pts],.06,(0,0,-.06),'lacquer_art',r,b=.02); planeuv(bpy.data.objects['back'])
    g=extrude('glass_m',[(p[0]*1.02,(p[1]-.12)*1.02+.12) for p in inner],.02,(0,0,.02),'mirrorglass',r,b=.004); planeuv(g)
    tube('bead',[(p[0]*1.0,p[1],.055) for p in inner],.022,'brass',r,closed=True,n=8)
    lathe('handle',[(0,-1.5),(.09,-1.5),(.15,-1.42),(.16,-1.3),(.1,-1.1),(.085,-.8),(.1,-.4),(.14,-.15),(.12,0),(.1,.05),(0,.05)],'lacquer',r,(0,-1.02,0),rot=(-pi/2,0,0),n=24)
    for t in(-.12,-1.32): lathe('ringb',[(.1,-.04),(.17,-.03),(.18,0),(.17,.03),(.1,.04)],'brass',r,(0,-1.02+t,0),rot=(pi/2,0,0),n=24)
def sewing():
    r=empty('root')
    box('base',(3.3,1.6,.42),(0,0,.21),'wooddark',r,b=.06,seg=3); box('base2',(3.05,1.35,.08),(0,0,.46),'lacquer',r,b=.03)
    # 몸체: 기둥 + 팔 + 머리
    prof=[(.62,.5),(1.28,.5),(1.33,.75),(1.24,1.1),(1.27,1.55),(1.32,1.85),(1.2,2.08),(.9,2.17),(.3,2.13),(-.4,2.10),(-.95,2.14),(-1.2,2.08),(-1.3,1.9),(-1.3,1.35),(-1.24,1.22),(-1.0,1.2),(-.9,1.32),(-.86,1.62),(-.4,1.68),(.2,1.66),(.55,1.55),(.68,1.25),(.66,.9)]
    o=extrude('body',spline(prof,5,True),.5,(0,0,0),'lacquer_art',r,rot=(pi/2,0,0),b=.17,seg=5); planeuv(o,'y')
    box('bed',(2.9,.95,.1),(-.05,0,.53),'lacquer',r,b=.035); box('plate',(.7,.5,.03),(-1.08,0,.585),'steel',r,b=.01); cyl('nplate',.05,.01,(-1.08,0,.602),'handblack',r,n=12,b=.001)
    lathe('facep',[(0,0),(.17,0),(.2,.02),(.2,.05),(.17,.07),(0,.07)],'steel',r,(-1.31,0,1.68),rot=(0,-pi/2,0),n=28)
    w=empty('wheel',(1.42,0,1.78),r)
    lathe('wheel_m',[(.52,-.07),(.58,-.08),(.62,-.04),(.62,.04),(.58,.08),(.52,.07),(.5,0),(.52,-.07)],'lacquer',w,rot=(0,pi/2,0),n=56)
    lathe('wheel_r',[(.0,.1),(.16,.1),(.18,.06),(.18,-.06),(0,-.06)],'brass',w,rot=(0,pi/2,0),n=28)
    for a in range(5): tube('spoke',spline([(0,.14*math.cos(a*2*pi/5),.14*math.sin(a*2*pi/5)),(0,.32*math.cos(a*2*pi/5+.25),.32*math.sin(a*2*pi/5+.25)),(0,.54*math.cos(a*2*pi/5+.1),.54*math.sin(a*2*pi/5+.1))],5),.04,'lacquer',w,n=8)
    tube('crank',spline([(.1,0,0),(.22,.12,.1),(.24,.4,.3)],5),.05,'steel',w,n=8); lathe('grip',[(0,0),(.05,0),(.1,.08),(.12,.25),(.09,.42),(.05,.48),(0,.48)],'woodlight',w,(.24,.4,.3),rot=(0,pi/2,0),n=18)
    n=empty('needlebar',(-1.08,0,1.25),r); cyl('nb',.045,.7,(0,0,.05),'steel',n,n=16); cyl('clamp',.08,.13,(0,0,-.26),'steel',n,n=16); lathe('needle',[(0,-.72),(.006,-.68),(.016,-.5),(.016,-.3)],'steel',n,n=8)
    ft=empty('foot',(-1.08,.03,.62),r); tube('fbar',[(0,.1,.75),(0,.1,.1),(0,0,.03)],.03,'steel',ft,n=8); box('ftoe',(.05,.34,.03),(-.07,-.1,.01),'steel',ft,b=.01); box('ftoe',(.05,.34,.03),(.07,-.1,.01),'steel',ft,b=.01)
    sp=empty('spool',(.55,0,2.2),r); cyl('pin',.02,.6,(0,0,.28),'steel',sp,n=8); cyl('sf',.17,.05,(0,0,.06),'woodlight',sp,n=24); cyl('sf2',.17,.05,(0,0,.5),'woodlight',sp,n=24); lathe('thread',[(.1,.08)]+[(.135+.012*((i%2)*2-1),.09+.38*i/40) for i in range(41)]+[(.1,.48)],'redthread',sp,n=28)
    for i,(x,z) in enumerate(((0.0,2.2),(-.75,2.24),(-1.42,1.9),(-1.42,1.5),(-1.2,1.02))):
        e=empty(f'guide{i}',(x,-.0 if i<2 else -.12,z),r); tube('g',[(0,.06*math.cos(a),.06*math.sin(a)) for a in np.linspace(0,2*pi,14,endpoint=False)],.014,'steel',e,closed=True,n=6)
        if i<2: tube('gp',[(0,0,-.05),(0,0,-.16)],.016,'steel',e,n=6)
    lathe('tension',[(0,.12),(.05,.12),(.06,.06),(.13,.05),(.13,.03),(.11,.02),(.13,.0),(0,0)],'steel',r,(-.95,-.27,1.75),rot=(pi/2,0,0),n=24)
def tray():
    r=empty('root')
    # 소반
    n=12; poly=[(1.75*math.cos((i+.5)/n*2*pi)*1.0,1.75*math.sin((i+.5)/n*2*pi)) for i in range(n)]
    o=extrude('top',poly,.12,(0,0,1.2),'wooddark_top',r,b=.03); planeuv(o)
    extrude('lip',poly,.2,(0,0,1.28),'wooddark',r,b=.035,holes=[[(p[0]*.93,p[1]*.93) for p in poly]])
    for i in range(4):
        a=pi/4+i*pi/2; d=(math.cos(a),math.sin(a)); tube('leg',spline([(d[0]*1.05,d[1]*1.05,1.18),(d[0]*1.32,d[1]*1.32,.9),(d[0]*1.18,d[1]*1.18,.45),(d[0]*1.36,d[1]*1.36,.06)],6),[.17]*6+[.14]*6+[.1]*5+[.15]*2,'wooddark',r,n=10)
    tube('stretch',[(1.22*math.cos(a),1.22*math.sin(a),.42) for a in np.linspace(0,2*pi,48,endpoint=False)],.05,'wooddark',r,closed=True,n=8)
    s=empty('spoon',(0,0,1.32),r); spoon(s)
    c=empty('chop',(.4,0,1.32),r)
    for x in(-.05,.05): tube('chop_m',[(x,-1.05,.03),(x*.7,1.05,.04)],[.032,.02],'brass',c,n=8)
    k=empty('cup',(1.0,.7,1.26),r); lathe('cup_m',[(0,.03),(.2,.03),(.22,0),(.25,.02),(.27,.1),(.36,.3),(.4,.6),(.41,.63),(.385,.63),(.35,.35),(.25,.12),(0,.08)],'ceramic',k,n=40)
    k=empty('soup',(.7,-.55,1.26),r); lathe('soup_m',[(0,.05),(.26,.05),(.28,0),(.32,.02),(.33,.1),(.52,.25),(.6,.5),(.61,.53),(.58,.535),(.5,.3),(.3,.14),(0,.11)],'ceramic',k,n=48)
def spoon(p):
    v=[];f=[];uv=[]
    for i in range(31):
        t=i/30; y=-1.05+2.1*t
        if t<.3: q=t/.3; w=.26*math.sin(q*pi*.86+.12)**.6*(1-.18*q); dip=.10*math.sin(q*pi)**.8
        else: q=(t-.3)/.7; w=.062-.012*q+.015*ss(q,.8,1); dip=-.05*math.sin(q*pi)
        for j in range(9): u=j/8*2-1; v.append((u*w,y,.05-dip*(1-u*u)+.0)); uv.append((u*.2,t*2))
    for i in range(30):
        for j in range(8): f.append((i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j))
    o=mesh('spoon_m',v,f,'brass',p,uv=uv); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.028; apply(o)
# ------------------------------------------------------------------ 도구
def tools():
    r=empty('root')
    b=empty('brush',(0,0,0),r); extrude('brush_h',spline([(-.16,-.1),(-.17,.5),(-.09,1.1),(-.12,1.9),(0,2.1),(.12,1.9),(.09,1.1),(.17,.5),(.16,-.1)],5,True),.13,(0,.3,0),'woodlight',b,b=.05); box('ferr',(.4,.3,.17),(0,.18,0),'steel',b,b=.03)
    rs=np.random.default_rng(3); v=[];f=[]
    for i in range(420):
        x,z=rs.uniform(-.18,.18),rs.uniform(-.07,.07); dx,dz=rs.normal()*.05+x*.35,rs.normal()*.03+z*.3; L=rs.uniform(.42,.56); w=.006; k=len(v)
        v+=[(x-w,.06,z),(x+w,.06,z),(x+dx*.5+w*.7,-L*.55,z+dz*.4),(x+dx*.5-w*.7,-L*.55,z+dz*.4),(x+dx,-L,z+dz)]; f+=[(k,k+1,k+2,k+3),(k+3,k+2,k+4)]
    mesh('bristle',v,f,'bristle',b,s=False)
    d=empty('driver',(1,0,0),r); lathe('dr_s',[(0,0),(.03,.0),(.045,.12),(.04,.25),(.04,1.5),(.0,1.5)],'steel',d,n=14); o=lathe('dr_h',[(0,1.45),(.1,1.45),(.13,1.52),(.1,1.62),(.17,1.8),(.2,2.2),(.18,2.6),(.1,2.74),(0,2.76)],'keyred',d,n=10,sharp=20)
    m=empty('match',(2,0,0),r); box('match_s',(.05,1.1,.05),(0,.55,0),'woodlight',m,b=.006); lathe('match_h',[(0,-.1),(.03,-.09),(.045,-.03),(.04,.05),(.02,.08),(0,.08)],'keyred',m,rot=(-pi/2,0,0),n=12)
    mb=empty('matchbox',(3,0,0),r); o=box('mb_m',(1.0,.62,.26),(0,0,.13),'matchbox',mb,b=.01); planeuv(o); box('mb_s',(1.0,.02,.2),(0,-.315,.13),'striker',mb,b=0)
    s=empty('spoolred',(4.5,0,0),r); cyl('s1',.3,.07,(0,0,.04),'woodlight',s,n=28); cyl('s2',.3,.07,(0,0,.8),'woodlight',s,n=28); lathe('sth',[(.1,.07)]+[(.23+.012*((i%2)*2-1)+.02*math.sin(i/7),.08+.68*i/50) for i in range(51)]+[(.1,.77)],'redthread',s,n=30)
    t=empty('stamp',(6,0,0),r); lathe('st',[(0,0),(.26,0),(.27,.03),(.27,.2),(.2,.28),(.1,.42),(.1,.62),(.18,.8),(.2,.95),(.13,1.1),(0,1.14)],'woodlight',t,n=32)
    c=empty('tin',(9,0,0),r) # 태우는 깡통
    lathe('tin_o',[(0,.02),(1.0,.02),(1.06,0),(1.08,.04),(1.07,.1),(1.05,.5),(1.08,.54),(1.05,.58),(1.05,1.1),(1.08,1.14),(1.05,1.18),(1.05,1.72),(1.09,1.75),(1.09,1.8),(1.05,1.81),(1.02,1.78),(1.0,1.7),(1.0,.12),(0,.1)],'iron',c,n=56,uvs=(3,2))
    for a in np.linspace(0,2*pi,12,endpoint=False): cyl('vh',.09,.12,(1.05*math.cos(a),1.05*math.sin(a),.3),'handblack',c,rot=(0,pi/2,a),n=14,b=.003)
    rs=np.random.default_rng(8)
    for i in range(26):
        a,q=rs.uniform(0,6.28),rs.uniform(0,.8); mesh('ash',*rock(rs,.12+.13*rs.random()),'ash',c,(q*math.cos(a),q*math.sin(a),.18+rs.random()*.16),s=.6)
    w=empty('returntray',(13,0,0),r); W=3.0
    box('tb',(W,2.1,.1),(0,0,.05),'woodlight',w,b=.02)
    for y in(-1.05,1.05): box('ts',(W+.1,.1,.42),(0,y,.21),'woodlight',w,b=.025)
    for x in(-1.5,1.5): box('ts',(.1,2.0,.42),(x,0,.21),'woodlight',w,b=.025)
    box('felt',(W-.1,2.0,.03),(0,0,.115),'velvet',w,b=.005)
    g=empty('mug',(17,0,0),r); lathe('mug_m',[(0,.04),(.34,.04),(.37,0),(.4,.03),(.41,.12),(.41,.86),(.42,.89),(.4,.91),(.375,.88),(.37,.12),(0,.09)],'ceramic',g,n=48); tube('mug_h',spline([(.4,0,.72),(.62,0,.74),(.7,0,.5),(.6,0,.26),(.4,0,.22)],6),.045,'ceramic',g,n=10,flat=1.5); lathe('coffee',[(0,.62),(.2,.62),(.37,.62)],'coffee',g,n=32)
    pn=empty('pencil',(19,0,0),r); pencil(pn)
    lp=empty('loupe',(21,0,0),r); tube('lp_r',[(.62*math.cos(a),.62*math.sin(a),0) for a in np.linspace(0,2*pi,56,endpoint=False)],.06,'brass',lp,closed=True,n=10,flat=1.6); lathe('lp_h',[(0,-1.4),(.1,-1.38),(.13,-1.2),(.1,-.5),(.08,-.1),(.06,0),(0,0)],'wooddark',lp,(0,-.64,0),rot=(-pi/2,0,0),n=20)
    v=empty('cig',(24,0,0),r)
def rock(rs,s):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=s); v=[tuple(Vector(p.co)*rs.uniform(.6,1.2)) for p in bm.verts]; f=[[q.index for q in p.verts] for p in bm.faces]; bm.free(); return v,f
def cbox():
    """골판지 상자(빈 채로). 날개 4장."""
    r=empty('root'); W,D,H,t=3.6,2.7,2.3,.06
    box('cb',(W,D,t),(0,0,t/2),'card',r,b=.01)
    for n,s,l in(('cf',(W,t,H),(0,-D/2,H/2)),('ck',(W,t,H),(0,D/2,H/2)),('cl',(t,D,H),(-W/2,0,H/2)),('cr',(t,D,H),(W/2,0,H/2))):
        o=box(n,s,l,'card_front' if n=='cf' else 'card',r,b=.012,cuts=4,jit=.012)
        if n=='cf': planeuv(o,'y')
    for n,s,l,o2 in(('flapF',(W-.05,D*.48,t),(0,-D/2,H),(0,-D*.24,0)),('flapK',(W-.05,D*.48,t),(0,D/2,H),(0,D*.24,0)),('flapL',(W*.36,D-.05,t),(-W/2,0,H),(-W*.18,0,0)),('flapR',(W*.36,D-.05,t),(W/2,0,H),(W*.18,0,0))):
        e=empty(n,l,r); box(n+'_m',s,o2,'card',e,b=.012,cuts=3,jit=.01)
ALL=dict(bowl=(bowl,1.2),chest=(chest,1.6),shoe=(shoe,1.0),shoeworn=(lambda:shoe(worn=True),1.0),clock=(clock,1.4),latch=(latch,.8),flip=(flip,.4),recorder=(recorder,.6),flash=(flash,.8),mirror=(mirror,.6),sewing=(sewing,1.4),tray=(tray,1.6),tools=(tools,.9),cbox=(cbox,2.5))
if __name__=='__main__':
    want=[a for a in sys.argv[1:] if a in ALL] or list(ALL)
    for k in want:
        reset(); fn,d=ALL[k]; fn(); 
        # 재질별 병합은 게임에서, 여기선 음영만 굽는다
        bake_ao(40,d); export(k)
        if 'sheet' in sys.argv: sheet('p_'+k,cam=(1.5,-7,4.5) if k!='clock' else (2,-9,1),fov=38 if k!='tools' else 60)
