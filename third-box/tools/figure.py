"""부호거리장(SDF)으로 빚은 인체 조각. 좌표: x 오른쪽, y 뒤, z 위. 얼굴은 -y를 본다."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from lib import *
from skimage import measure
import fast_simplification as fs
from scipy import ndimage as nd
def grid(lo,hi,h):
    ax=[np.arange(a,b+h,h) for a,b in zip(lo,hi)]; return np.stack(np.meshgrid(*ax,indexing='ij'),-1).astype('f4')
def ell(P,c,r,rot=None):
    q=P-np.array(c,'f4')
    if rot is not None: q=q@np.array(rot,'f4')
    r=np.array(r,'f4'); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)+1e-6; return k0*(k0-1)/k1
def cap(P,a,b,ra,rb=None):
    rb=ra if rb is None else rb; a=np.array(a,'f4'); b=np.array(b,'f4'); d=b-a; t=np.clip(((P-a)@d)/(d@d),0,1); return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
FIELD={}
def surf(name,D,lo,h,m,par,target,uvs=.45,cyl_uv=None,smooth_it=0):
    FIELD[name]=(D,np.array(lo,'f4'),h)
    v,f,n,_=measure.marching_cubes(D,0,spacing=(h,h,h)); v=v+np.array(lo)
    v,f=fs.simplify(v.astype('f4'),f[:,::-1].astype('i4'),target_count=target)
    if cyl_uv is not None: 
        c=np.array(cyl_uv); a=np.arctan2(v[:,0]-c[0],-(v[:,1]-c[1])); uv=np.stack([a/(2*pi)*2*(1),(v[:,2]-c[2])*uvs],1)
        o=mesh(name,v,f,m,par,uv=uv)
        me=o.data; l=me.uv_layers[0].data
        for p in me.polygons:
            us=[l[i].uv.x for i in p.loop_indices]
            if max(us)-min(us)>1: 
                for i in p.loop_indices:
                    if l[i].uv.x<0: l[i].uv.x+=2
    else: o=mesh(name,v,f,m,par,s=uvs)
    return o
def noise3(shape,sig,seed):
    a=nd.gaussian_filter(np.random.default_rng(seed).standard_normal(shape).astype('f4'),sig); return a/a.std()
def headb(par):
    """밤을 새운 보통 사람의 얼굴: 눈꺼풀 사이로 젖은 눈알, 눈썹 올, 입술."""
    h=.022; lo,hi=(-1.05,-1.25,-1.9),(1.05,1.15,1.35); P=grid(lo,hi,h); X=np.abs(P[...,0]); M=P.copy(); M[...,0]=X; Y=P[...,1]; Z=P[...,2]
    d=ell(P,(0,.12,.42),(.74,.92,.80)); d=smin(d,ell(P,(0,-.24,-.05),(.59,.60,.72)),.3); d=smin(d,ell(P,(0,-.40,-.60),(.36,.38,.32)),.30); d=smin(d,ell(M,(.30,-.12,-.50),(.20,.34,.26)),.22)
    d=smin(d,ell(M,(.37,-.50,-.12),(.20,.20,.17)),.22); d=smin(d,ell(M,(.25,-.69,.27),(.25,.11,.07)),.16)
    d=smax(d,-ell(M,(.27,-.95,.07),(.21,.19,.13)),.13); d=smax(d,-ell(M,(.62,-.66,-.44),(.12,.18,.20)),.24)
    lid=ell(M,(.265,-.66,.055),(.160,.160,.148)); d=smin(d,lid,.045)
    slit=np.maximum(np.abs(Z-(.036-.9*(X-.255)**2))-.023*np.sqrt(np.clip(1-((X-.262)/.122)**2,0,1)),np.maximum(X-.392,.135-X)); d=np.where(Y<-.5,smax(d,-np.maximum(slit,Y+.66),.012),d)
    cr=np.abs(Z-(.108-1.3*(X-.265)**2)); d=d+.016*np.exp(-(cr/.012)**2)*np.exp(-((X-.265)/.11)**2)*(Y<-.55)      # 쌍꺼풀 자리
    cr=np.abs(Z-(-.075+1.5*(X-.25)**2)); d=d+.014*np.exp(-(cr/.016)**2)*np.exp(-((X-.24)/.10)**2)*(Y<-.5)            # 눈 밑 그늘
    d=smin(d,cap(P,(0,-.76,.20),(0,-.94,-.12),.045,.066),.085); d=smin(d,ell(M,(.074,-.86,-.165),(.052,.066,.046)),.045); d=smax(d,-ell(M,(.045,-.93,-.215),(.024,.05,.020)),.02)
    d=smax(d,-cap(P,(0,-.93,-.24),(0,-.92,-.34),.016,.022),.05)                                                       # 인중
    d=smin(d,ell(P,(0,-.80,-.405),(.17,.080,.038)),.035); d=smin(d,ell(P,(0,-.79,-.482),(.145,.085,.047)),.04); d=smax(d,-ell(P,(0,-.93,-.440+0),(.18,.095,.007)),.014)
    d=smax(d,-cap(M,(.15,-.86,-.17),(.27,-.72,-.42),.012,.020),.07); d=smax(d,-ell(P,(0,-.88,-.575),(.13,.05,.030)),.06)
    e=ell(M,(.74,.12,.05),(.06,.17,.25)); e=smax(e,-ell(M,(.81,.08,.06),(.045,.10,.17)),.04); d=smin(d,e,.06)
    d=smin(d,cap(P,(0,.16,-.4),(0,.30,-2.2),.40,.42),.16); d=smin(d,cap(M,(.43,.05,-.42),(.12,-.12,-1.75),.07,.06),.10)
    d=d+.0022*noise3(d.shape,2.6,3)+.006*noise3(d.shape,9,4); D=d; L=np.array(lo)
    F=lambda Q:nd.map_coordinates(D,np.moveaxis((Q-L)/h,-1,0),order=1,mode='nearest')
    r=surf('head',d,lo,h,'skin_b',par,15000,.42,(0,.1,0))
    # 입술: 살갗 위 얇은 막
    b0,b1=(-.20,-1.0,-.56),(.20,-.62,-.34); hh=.0105; Q=grid(b0,b1,hh); x,z=Q[...,0],Q[...,2]
    up=.034*np.sqrt(np.clip(1-(x/.165)**2,0,1))*(1-.35*np.exp(-(x/.028)**2)); dn=.050*np.sqrt(np.clip(1-(x/.150)**2,0,1)); m=np.where(z>-.440,z+.440-up,-.440-z-dn); surf('lips',smax(np.abs(F(Q))-.0085,m*.8,.004),b0,hh,'lip_b',par,1500,.42)
    rs=np.random.default_rng(3)
    for s in(-1,1):
        c=Vector((s*.262,-.662,.046)); 
        v=[];f=[];n1,n2=20,12;R=.126
        def dome(name,R,a1,m):
            v=[];f=[]
            for i in range(n2+1):
                a=a1*i/n2
                for j in range(n1): t=j/n1*2*pi; v.append(c+Vector((math.sin(a)*math.cos(t)*R+ -s*.0,-math.cos(a)*R,math.sin(a)*math.sin(t)*R)))
            for i in range(n2):
                for j in range(n1): k=i*n1+j; f.append((k,k+n1,(i+1)*n1+(j+1)%n1,i*n1+(j+1)%n1))
            return mesh(name,v,f,m,par,s=True)
        dome('eyeb',R,1.5,'eyeball'); dome('iris',R+.0016,.40,'iris'); dome('pupil',R+.003,.17,'pupil')
        # 눈썹과 속눈썹: 끝이 가는 올
        v=[];f=[]
        def hairq(p,q,w,sidev):
            k=len(v); mid=(p+q)/2+Vector((0,-.012,0)); S=sidev*w; v.extend([p-S,p+S,mid-S*.8,mid+S*.8,q]); f.extend([(k,k+1,k+3,k+2),(k+2,k+3,k+4)])
        def onskin(x,z):
            yy=np.linspace(-1.1,-.3,400); g=F(np.stack([np.full(400,x),yy,np.full(400,z)],-1)); i=np.argmax(g<0); return yy[i]
        for i in range(150):
            u=rs.uniform(0,1); x=.115+.33*u; z=.250+.034*math.sin(min(u,.95)*2.4)-.075*u*u+rs.normal(0,.014*(1-.45*u)); x*=s; y=onskin(x,z); a=.9-1.0*u+rs.normal(0,.15); L_=.055+.02*rs.random(); q=(x+s*math.cos(a)*L_,z+math.sin(a)*L_*.8); y2=onskin(*q); hairq(Vector((x,y-.002,z)),Vector((q[0],y2-.010,q[1])),0.0030,Vector((-math.sin(a)*s,0,math.cos(a))))
        for i in range(34):
            u=i/33; x=(.150+.235*u); z=.036-.9*(x-.255)**2+.023*math.sqrt(max(0,1-((x-.262)/.122)**2))-.002; y=onskin(s*x,z+.012); hairq(Vector((s*x,y-.001,z)),Vector((s*(x+.03*(u-.35)),y-.045,z-.012+.012*rs.random())),.0035,Vector((1,0,0)))
        mesh('browb',v,f,'browhair',par,s=False)
    return r
def head(par,kind):
    if kind=='b': return headb(par)
    h=.032; lo,hi=(-1.05,-1.25,-1.9),(1.05,1.15,1.35); P=grid(lo,hi,h); X=np.abs(P[...,0]); M=P.copy(); M[...,0]=X
    d=ell(P,(0,.12,.42),(.74,.92,.80)); d=smin(d,ell(P,(0,-.22,-.05),(.60,.62,.78)),.3)
    d=smin(d,ell(P,(0,-.38,-.62),(.40,.42,.36)),.28)                      # 턱
    d=smin(d,ell(M,(.36,-.52,-.08),(.22,.20,.17)),.2)                      # 광대
    d=smin(d,ell(M,(.24,-.70,.27),(.26,.13,.075)),.16)                     # 눈썹뼈
    d=smax(d,-ell(M,(.27,-.93,.07),(.23,.21,.17)),.13)                    # 눈확
    d=smax(d,-ell(M,(.50,-.62,-.42),(.17,.26,.26)),.22)                     # 꺼진 볼
    d=smax(d,-ell(M,(.70,-.40,.40),(.13,.26,.22)),.16)                     # 관자놀이
    if kind=='a':
        # 눈: 피부로 덮여 눌린 둥근 자리
        d=smin(d,ell(M,(.265,-.70,.05),(.155,.13,.135)),.05)
        cr=np.abs(P[...,2]-(.035-.10*(M[...,0]-.27)**2*4)); d=d+.028*np.exp(-(cr/.022)**2)*np.exp(-((M[...,0]-.27)/.13)**2)*(P[...,1]<-.6)
        # 코: 낮게 뭉개진
        d=smin(d,cap(P,(0,-.80,.16),(0,-.90,-.16),.055,.085),.10); d=smin(d,ell(M,(.075,-.86,-.18),(.065,.075,.05)),.05); d=smax(d,-ell(M,(.05,-.95,-.225),(.026,.05,.028)),.03)
        # 입: 귀밑까지 벌어진 주머니
        w=ell(P,(0,-.80,-.47),(.36,.42,.16)); curve=.16*X**2*3
        Q=P.copy(); Q[...,2]-=curve; w=ell(Q,(0,-.80,-.50),(.37,.40,.155)); lip=ell(Q,(0,-.74,-.50),(.43,.17,.215)); d=smin(d,lip,.09); d=smax(d,-w,.05)
        # 찢어진 채 말려 들어간 얇은 입술: 고르지 않은 도톰한 테
        e=np.abs(w+.012); ang=np.arctan2(Q[...,2]+.5,X); rimr=.030+.012*np.sin(ang*7+1.3)+.009*np.sin(ang*17); ring=np.sqrt(np.maximum(e,0)**2+np.maximum(-lip-.035,0)**2+np.maximum(lip-.0,0)**2)-rimr; d=smin(d,ring,.035)
        # 입가 주름
        for i,(a,b) in enumerate((((.42,-.62,-.30),(.52,-.42,-.10)),((.44,-.60,-.42),(.60,-.34,-.28)),((.42,-.58,-.55),(.56,-.32,-.50)))): d=smax(d,-cap(M,a,b,.022,.008),.05)
        for i in range(5): z=.62+.09*i; d=d+.012*np.exp(-((P[...,2]-z-.05*np.cos(X*4))/.018)**2)*(P[...,1]<-.3)*(X<.45)
    else:
        d=smin(d,ell(M,(.265,-.70,.05),(.15,.12,.125)),.05); d=smin(d,cap(P,(0,-.78,.2),(0,-.97,-.13),.05,.075),.08); d=smin(d,ell(M,(.075,-.88,-.17),(.06,.07,.05)),.05)
        d=smin(d,ell(P,(0,-.83,-.40),(.18,.07,.045)),.05); d=smin(d,ell(P,(0,-.81,-.50),(.16,.08,.055)),.05); d=smax(d,-ell(P,(0,-.93,-.447),(.19,.09,.012)),.03)
        cr=np.abs(P[...,2]-.03); d=d+.02*np.exp(-(cr/.016)**2)*np.exp(-((M[...,0]-.27)/.12)**2)*(P[...,1]<-.6)
    # 귀
    e=ell(M,(.76,.12,.05),(.07,.17,.26)); e=smax(e,-ell(M,(.83,.08,.06),(.05,.10,.17)),.04); d=smin(d,e,.06)
    # 목 + 힘줄
    d=smin(d,cap(P,(0,.16,-.4),(0,.30,-2.2),.42,.44),.16)
    for s in(1,): d=smin(d,cap(M,(.45,.05,-.42),(.12,-.12,-1.75),.085,.07),.08)
    d=smin(d,cap(P,(0,-.05,-.9),(0,-.10,-1.5),.10,.09),.12)
    d=d+.006*noise3(d.shape,2.2,3)+.010*noise3(d.shape,6,4)
    return surf('head',d,lo,h,'skin' if kind=='a' else 'skin_b',par,15000 if kind=='a' else 7000,.42,(0,.1,0))
def hand(name,par,curl,spread,mat_,mirror=1,long=1.,thumb=(0,0),target=7000):
    """손바닥이 -z(아래), 손가락이 -y. 길이 단위 dm."""
    h=.021; tips=[]
    pal=[]; caps=[]
    J=lambda a,b,ra,rb: caps.append((a,b,ra,rb))
    base=[(-.30,-.86),(-.105,-.93),(.09,-.90),(.265,-.80)]; L=[(.42,.27,.21),(.47,.31,.22),(.44,.29,.22),(.34,.21,.19)]; R=[.082,.085,.08,.07]
    nails=[]
    for i,((bx,by),l,r) in enumerate(zip(base,L,R)):
        p=np.array([bx,by,0.]); a=0; yaw=(i-1.5)*spread; J((bx*.55,-.18,.02),p,.10,.092)
        for k,ln in enumerate(l):
            a+=curl[k]*(1+.10*i); q=p+np.array([math.sin(yaw)*math.cos(a),-math.cos(yaw)*math.cos(a),-math.sin(a)])*ln*long; J(p,q,r*(1-.12*k),r*(1-.12*(k+1))); 
            caps.append((p+np.array([0,0,.012]),p+np.array([0,-.001,.012]),r*1.1*(1-.1*k),r*1.1*(1-.1*k)))
            if k==2: n=np.array([math.sin(yaw)*math.sin(a),-math.sin(a)*math.cos(yaw),math.cos(a)]); nails.append((q,(q-p)/np.linalg.norm(q-p),n,r*.66))
            p=q
    t0,t1=thumb; p=np.array([-.20,-.28,-.05]); 
    for ln,yaw,pt,r in((.42,-.75+t0,.35+t1,.12),(.33,-.35+t0,.45+t1*1.5,.09),(.27,-.12+t0,.55+t1*2,.08)):
        q=p+np.array([math.sin(yaw)*math.cos(pt),-math.cos(yaw)*math.cos(pt),-math.sin(pt)])*ln*long; J(p,q,r,r*.88); pp=p; p=q
    nails.append((p,(p-pp)/np.linalg.norm(p-pp),np.array([-.75,0,.66]),.06))
    pts=np.array([c for a,b,_,_ in caps for c in(a,b)]); lo=np.minimum(pts.min(0)-.18,(-.5,-1,-.3)); hi=np.maximum(pts.max(0)+.18,(.5,1.35,.3)); P=grid(lo,hi,h)
    d=None
    for a,b,ra,rb in caps: c=cap(P,a,b,ra,rb); d=c if d is None else smin(d,c,.045)
    d=smin(d,ell(P,(0,-.45,-.02),(.34,.46,.115)),.1); d=smin(d,ell(P,(-.17,-.38,-.10),(.15,.26,.11)),.1); d=smin(d,ell(P,(.21,-.35,-.08),(.12,.28,.10)),.1)
    d=smin(d,cap(P,(0,.0,0),(0,1.4,.0),.20,.25)+.0,.14)
    for i,(bx,by) in enumerate(base): d=smin(d,cap(P,(bx*.4,.0,.085),(bx,by,.075),.018,.022),.035)  # 힘줄
    d=d+.004*noise3(d.shape,1.8,5)
    P=None
    o=surf(name,d,lo,h,mat_,par,target,.5)
    objs=[o]
    for (q,t,n,r) in nails:
        t=Vector(t); n=Vector(n); n=(n-t*n.dot(t)).normalized(); x=t.cross(n); v=[];f=[]
        for i in range(7):
            for j in range(5): a=i/6; b=j/4*2-1; w=r*(1-.25*a*a); pp=Vector(q)-t*(r*1.1)+t*(a*r*2.5)+x*(b*w)+n*(r*1.28*math.sqrt(max(0,1-(b*.75)**2))-.02+.0*a); v.append(pp)
        for i in range(6):
            for j in range(4): f.append((i*5+j,i*5+j+1,(i+1)*5+j+1,(i+1)*5+j))
        objs.append(mesh(name+'_nail',v,f,'nail',par))
    if mirror<0:
        for ob in objs:
            for vv in ob.data.vertices: vv.co.x*=-1
            ob.data.flip_normals()
    return objs
def drape(name,par,prof,m,folds=9,seed=1,amp=.16,n=120,k=60,flat=.72,cy=.2):
    rs=np.random.default_rng(seed); ph=rs.uniform(0,6.28,6); fr=[folds,folds*1.6//1,folds*2.4//1,3]; am=[1,.55,.3,.8]; zs=np.array([p[1] for p in prof]); rr=np.array([p[0] for p in prof]); v=[];f=[];uv=[]
    T=np.linspace(0,1,k+1); idx=np.linspace(0,len(prof)-1,k+1); Z=np.interp(idx,range(len(prof)),zs); R=np.interp(idx,range(len(prof)),rr); L=0
    for j in range(k+1):
        t=T[j]
        for i in range(n+1):
            a=i/n*2*pi; w=sum(A*math.sin(F*a+p+1.4*math.sin(2.2*t+p)) for A,F,p in zip(am,fr,ph)); w=math.copysign(abs(w)**.8,w); r=R[j]*(1+amp*w*ss(t,.05,.7)); v.append((r*math.cos(a),r*math.sin(a)*flat+cy,Z[j]+.05*w*t)); uv.append((i/n*4,j/k*5))
    for j in range(k):
        for i in range(n): a=j*(n+1)+i; f.append((a,a+n+1,a+n+2,a+1))
    return mesh(name,v,f,m,par,uv=uv)
def ss(x,a,b):
    t=min(1,max(0,(x-a)/(b-a))); return t*t*(3-2*t)
def garment(name,par,prims,m,lo,hi,h=.085,k=.42,target=16000,seed=1,fold=.10,F=(7,13,22),flat=.70,cy=.18,top=-1.6,cut=None,extra=None):
    """몸통·팔을 부드럽게 합친 뒤 무게로 처진 주름을 새긴 옷."""
    P=grid(lo,hi,h); Q=P.copy(); Q[...,1]=(Q[...,1]-cy)/flat+cy; d=None
    for a,b,ra,rb,kk in prims: c=cap(Q,a,b,ra,rb); d=c if d is None else smin(d,c,kk or k)
    r=np.random.default_rng(seed); A=np.arctan2(P[...,0],-(P[...,1]-cy)); Z=P[...,2]; dn=np.clip((top-Z)/5,0,1.25)
    w=sum(am*np.sin(f*A+p+q*Z*.35) for f,am,p,q in zip(F,(1,.55,.3),r.uniform(0,6.28,3),r.uniform(-1,1,3)))
    n1=nd.gaussian_filter(r.standard_normal(d.shape).astype('f4'),(3.2,3.2,11)); n1/=n1.std(); n2=nd.gaussian_filter(r.standard_normal(d.shape).astype('f4'),(1.6,1.6,4.5)); n2/=n2.std()
    # 어깨에서 비스듬히 당겨진 주름
    diag=np.sin((np.abs(P[...,0])*1.6+Z*1.9)*3.1+.8*n1)*np.exp(-((Z+3.4)/1.3)**2)
    d=d-fold*(w*dn*.8+.62*n1+.22*n2+.45*diag)
    if extra is not None: d=extra(P,d)
    if cut is not None: d=smax(d,cut(P),.05)
    d=nd.gaussian_filter(d,.55)*.82
    return surf(name,d,lo,h,m,par,target,.42)
def figA():
    r=empty('root'); hd=empty('headpivot',(0,0,0),r); head(hd,'a')
    # 입안 쌀알
    rs=np.random.default_rng(6); v=[];f=[]
    def grain(c,a,l=.047,rd=.0195):
        a=Vector(a).normalized(); u=a.orthogonal().normalized(); w=a.cross(u); k=len(v)
        for t,g in((-1,.22),(-.62,.82),(0,1),(.62,.82),(1,.22)):
            for s in range(6): v.append(Vector(c)+a*l*t+(u*math.cos(s/6*2*pi)+w*math.sin(s/6*2*pi))*rd*g)
        for q2 in range(4):
            for s in range(6): f.append((k+q2*6+s,k+q2*6+(s+1)%6,k+(q2+1)*6+(s+1)%6,k+(q2+1)*6+s))
    # 가운데는 불룩하게 넘치고 입꼬리로 갈수록 안으로 꺼진다
    for i in range(150):
        q=np.clip(rs.normal(0,.46),-.93,.93); x=q*.335; ht=math.sqrt(1-q*q); t=rs.uniform(-1,1); z=-.515+.16*x*x*3+t*.118*ht
        dep=.115*(1-q*q)*(1-.55*t*t); y=-.665-.10*ht-dep+rs.uniform(-.01,.05); a=rs.normal(size=3)*np.array([1,.55,.8]); grain((x,y,z),a)
    # 아랫입술에 걸리고 턱에 붙은 몇 알
    for x,y,z in((.05,-.925,-.665),(-.09,-.915,-.655),(.15,-.89,-.64),(-.02,-.90,-.735),(.075,-.86,-.80),(-.17,-.85,-.70)): grain((x,y,z),rs.normal(size=3)*np.array([1,.3,1]))
    mesh('rice',v,f,'rice',hd,s=False)
    b=empty('bodypivot',(0,.1,-1.7),r)
    B=[((0,.18,1.0),(0,.18,.1),.40,.62,.3),((-.95,.18,-.55),(.95,.18,-.55),.52,.52,.5),((0,.18,-.9),(0,.18,-4.2),1.30,1.42,.7),((0,.18,-4.2),(0,.18,-11.4),1.42,2.05,.6)]
    for s in(-1,1): B+=[((s*1.10,.18,-.62),(s*1.52,.12,-3.0),.46,.44,.3),((s*1.52,.12,-3.0),(s*1.25,-1.7,-2.55),.46,.56,.22)]
    garment('robe',b,B,'shroud',(-2.9,-2.6,-11.9),(2.9,2.6,.9),h=.095,target=20000,seed=4,fold=.14,cut=lambda P:np.maximum(P[...,2]-(.30-.35*np.clip(-P[...,1],0,1)),-(P[...,2]+11.6)))
    # 어깨에 둘러 묶은 상보
    C=[((0,.18,.55),(0,.18,.0),.52,.74,.3),((-1.0,.18,-.62),(1.0,.18,-.62),.62,.62,.5),((0,.18,-.9),(0,.18,-2.3),1.40,1.55,.6)]
    garment('shawl',b,C,'shroud2',(-2.4,-1.9,-2.9),(2.4,2.1,.7),h=.07,target=12000,seed=9,fold=.12,F=(9,17,29),top=.2,cut=lambda P:np.maximum(P[...,2]-(.34-.55*np.clip(-P[...,1],0,1)),-(P[...,2]+2.05+.55*np.sin(P[...,0]*1.7+1)-.35*np.abs(P[...,0]))))
    mesh_knot=tube('knot',[(-.34,-1.05,-.62),(-.12,-1.28,-.55),(.12,-1.25,-.72),(.3,-1.06,-.58)],[.10,.2,.2,.10],'shroud2',b,n=14); tube('knt',[(.02,-1.25,-.7),(.12,-1.36,-1.2),(.22,-1.30,-1.75)],[.13,.16,.03],'shroud2',b,n=12); tube('knt2',[(-.02,-1.25,-.7),(-.2,-1.34,-1.1),(-.36,-1.30,-1.5)],[.12,.15,.03],'shroud2',b,n=12)
    for s,n in((-1,'handL'),(1,'handR')):
        e=empty(n,(s*.62,-2.6,-3.3),r); hand(n+'_m',e,(.42,.62,.4),.09,'skin',mirror=-s,long=1.34,thumb=(.1,.1)); 
        # 손바닥이 위로: 받는 손
        e.rotation_euler=(.25,pi,s*-.22)
def figB():
    """맨손(책상 모서리를 짚는 자세) 한 쌍과 손 하나."""
    r=empty('root')
    for s,n in((-1,'gripL'),(1,'gripR')): e=empty(n,(s*1.2,0,0),r); hand(n+'_m',e,(.25,.75,.35),.12,'skin',mirror=-s,long=1.42,thumb=(.15,.25))
def figC():
    """우비를 입은 사람."""
    r=empty('root'); hd=empty('headpivot',(0,0,0),r); head(hd,'b')
    # 모자: 속이 빈 껍질, 얼굴 쪽이 트이고 뒤로 처진다
    lo,hi=(-1.5,-1.35,-1.75),(1.5,1.9,1.9);h=.05;P=grid(lo,hi,h);o=smin(ell(P,(0,.22,.28),(1.02,1.16,1.12)),ell(P,(0,.72,-.15),(.80,.85,1.0)),.35);o=smin(o,cap(P,(0,.24,-.7),(0,.22,-1.7),.86,1.02),.35)
    q=np.random.default_rng(3).standard_normal(o.shape).astype('f4');q=nd.gaussian_filter(q,(3,3,6));q/=q.std();o=o-.035*q-.03*np.sin(np.arctan2(P[...,0],P[...,2]+.9)*9+P[...,1]*2.2)*np.clip(P[...,1]+.6,0,1)
    d=smax(o,-(o+.15),.02);d=smax(d,-ell(P,(0,-1.02,-.06),(.70,.98,.98)),.07);rim=np.abs(ell(P,(0,-1.02,-.06),(.74,1.02,1.02)));d=smin(d,np.maximum(np.abs(o+.05)-.085,rim-.07),.06);d=np.maximum(d,-(P[...,2]+1.62));surf('hood',nd.gaussian_filter(d,.6),lo,h,'raincoat',hd,11000,.42)
    b=empty('bodypivot',(0,.1,-1.7),r)
    B=[((0,.18,.6),(0,.18,.0),.52,.66,.3),((-.98,.18,-.62),(.98,.18,-.62),.58,.58,.5),((0,.18,-1.0),(0,.18,-4.4),1.34,1.40,.7),((0,.18,-4.4),(0,.18,-8.6),1.40,1.86,.6)]
    for s in(-1,1): B+=[((s*1.18,.18,-.70),(s*1.72,.20,-3.2),.52,.46,.32),((s*1.72,.20,-3.2),(s*1.74,-.42,-5.5),.46,.48,.2)]
    def ex(P,d):
        f=P[...,1]<.1; X=np.abs(P[...,0]-.02); d=np.where(f,d-.05*np.exp(-(X/.10)**2)*(P[...,2]<-.2),d); d=np.where(f,d+.05*np.exp(-((P[...,0]-.17)/.035)**2)*(P[...,2]<-.2),d)
        for s in(-1,1): u=np.maximum(np.abs(P[...,0]-s*.86)-.40,np.abs(P[...,2]+5.0)-.09); d=np.where(f&(u<0),d-.05,d)
        for s in(-1,1): d=smax(d,-cap(P,(s*1.74,-.24,-5.45),(s*1.76,-.24,-6.6),.30,.42),.05)   # 뚫린 소매 끝
        return d
    garment('coat',b,B,'raincoat',(-2.8,-2.3,-9.2),(2.8,2.5,.8),h=.085,target=20000,seed=12,fold=.115,F=(6,11,19),extra=ex,cut=lambda P:np.maximum(P[...,2]-.30,-(P[...,2]+8.75)))
    for i in range(6): cyl('btn',.075,.05,(.02,-.93-.05*i,-1.0-1.15*i),'handblack',b,rot=(pi/2,0,0),n=16)
    for s,n in((-1,'handL'),(1,'handR')):
        e=empty(n,(s*1.74,-.13,-7.75),r); hand(n+'_m',e,(.22,.35,.25),.05,'skin_b',mirror=-s,long=1.0,target=4500); e.rotation_euler=(pi/2+.02,0,s*.3)
    for s in(-1,1): tube('leg',[(s*.6,.2,-10),(s*.62,.2,-14.0)],[.46,.40],'coat',r,n=14); tube('boot',[(s*.62,.3,-12.6),(s*.62,.25,-13.8),(s*.64,-.3,-13.95),(s*.66,-.8,-14.0)],[.46,.44,.36,.24],'handblack',r,n=16)
def field(out,D,lo,h,box,step):
    """머리카락이 피해 갈 거리장: 성긴 격자에 int8(±.32)로 저장. 머리말은 크기 3, 원점 3, 간격 1."""
    ax=[np.arange(a,b+step*.5,step) for a,b in zip(*box)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); q=(G-lo)/h
    F=nd.map_coordinates(nd.gaussian_filter(D,.8),np.moveaxis(q,-1,0),order=1,mode='nearest')
    # 격자 밖은 멀다고 본다
    far=np.zeros(F.shape,bool)
    for i in range(3): far|=(q[...,i]<0)|(q[...,i]>D.shape[i]-1)
    F=np.where(far,np.maximum(F,.3),F); b=np.clip(np.round(F/.32*127),-127,127).astype('i1')
    out.append(np.array([*F.shape,*[a[0] for a in ax],step],'<f4').tobytes()+b.tobytes()+b'\0'*(-b.size%4))
def fields(k):
    out=[]; D,lo,h=FIELD['head']; P=grid(lo,lo+(np.array(D.shape)-1)*h,h)[:D.shape[0],:D.shape[1],:D.shape[2]]
    Me=P.copy(); Me[...,0]=np.abs(P[...,0]); D=np.minimum(D,ell(Me,(.74,.12,.05),(.13,.24,.33))); D=np.minimum(D,ell(P,(0,-.60,-.50),(.42,.36,.24)))                # 벌어진 입도 막힌 것으로
    if k=='figA':
        cut=.42+.58*np.clip((-P[...,1]+.15)/.9,0,1); D=np.minimum(D,np.maximum(ell(P,(0,.10,.42),(.80,.90,.87)),(cut-P[...,2])*.8))
    else:
        o=smin(ell(P,(0,.22,.28),(1.02,1.16,1.12)),ell(P,(0,.72,-.15),(.80,.85,1.0)),.35); o=smin(o,cap(P,(0,.24,-.7),(0,.22,-1.7),.86,1.02),.35); D=np.minimum(D,-np.minimum(o+.21,ell(P,(0,-1.02,-.06),(.66,.94,.94))))
    field(out,D,lo,h,((-1.04,-1.24,-1.88),(1.04,1.14,1.34)),.08)
    if k=='figA':
        g=[];b=((-2.7,-2.4,-6.4),(2.7,2.4,.8)); st=.15; ax=[np.arange(a,c+st*.5,st) for a,c in zip(*b)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); F=None
        for n in('robe','shawl'):
            D,lo,h=FIELD[n]; q=(G-lo)/h; f=nd.map_coordinates(D,np.moveaxis(q,-1,0),order=1,mode='nearest'); far=np.zeros(f.shape,bool)
            for i in range(3): far|=(q[...,i]<0)|(q[...,i]>D.shape[i]-1)
            f=np.where(far,.32,f); F=f if F is None else np.minimum(F,f)
        field(out,F.astype('f4'),np.array(b[0],'f4'),st,b,st)
    open(OUT+f'/../../public/assets/models/{k}.sdf','wb').write(b''.join(out)); print('FIELD',k,len(b''.join(out))//1024,'KB')
FIG=dict(figA=figA,figB=figB,figC=figC)
def silhouette(name,arms=None):
    """젖빛 유리에 비칠 그림자(흑백 마스크)."""
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=8
    for m in bpy.data.materials: m.use_nodes=True; m.node_tree.nodes.clear(); e=m.node_tree.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,1,1,1); o=m.node_tree.nodes.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(e.outputs[0],o.inputs[0])
    cd=bpy.data.cameras.new('c'); cd.type='ORTHO'; cd.ortho_scale=20; c=bpy.data.objects.new('c',cd); link(c); c.location=(0,-30,-6); c.rotation_euler=(pi/2,0,0); sc.camera=c; sc.world=bpy.data.worlds.new('k'); sc.render.resolution_x=256; sc.render.resolution_y=512; cd.sensor_fit='VERTICAL'; sc.view_settings.view_transform='Raw'; sc.render.filepath='/tmp/third-box/sil_'+name+'.png'; bpy.ops.render.render(write_still=True)
    from PIL import Image; Image.open(sc.render.filepath).convert('L').save(OUT+f'/../../public/assets/tex/sil_{name}.webp',quality=80)
if __name__=='__main__':
    for k in [a for a in sys.argv[1:] if a in FIG] or list(FIG):
        reset(); FIG[k](); k!='figB' and fields(k); bake_ao(28,1.0); export(k)
        if 'sheet' in sys.argv:
            sheet('f_'+k,cam=(1.6,-7,.3) if k!='figB' else (0,-6,3.5),look=(0,-.3,-.7) if k!='figB' else (0,0,0),fov=36)
            if k!='figB': sheet('f2_'+k,cam=(6,-22,0),look=(0,0,-6),fov=40)
        if k!='figB': silhouette(k)
