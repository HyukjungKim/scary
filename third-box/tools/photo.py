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
sub=lambda a,b,k=.01:-sm(-a,b,k)                      # a에서 b를 부드럽게 파낸다
H=lambda P,c,r,q=(1,1,1):np.linalg.norm((P-np.array(c))/np.array(q),axis=-1)-r
def ell(P,c,r):
    r=np.array(r,float);q=P-np.array(c);a=np.linalg.norm(q/r,axis=-1);return a*(a-1)/(np.linalg.norm(q/r**2,axis=-1)+1e-6)
def ring(P,z0,z1,rx,ry,cx=0,cy=0):
    """z에 따라 반지름이 바뀌는 타원 기둥의 바깥 거리(어림)."""
    t=np.clip((P[...,2]-z0)/(z1-z0),0,1);t=t*t*(3-2*t);X=rx[0]+(rx[1]-rx[0])*t;Y=ry[0]+(ry[1]-ry[0])*t;q=np.hypot((P[...,0]-cx)/X,(P[...,1]-cy)/Y);return (q-1)*np.minimum(X,Y)
def cloth(n,c,stripe=None,r=.92,bump=90,fade=.12):
    """실로 짠 천: 결, 얼룩덜룩한 바램, 줄무늬."""
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=r;b.inputs['Sheen Weight'].default_value=.25
    g=t.nodes.new('ShaderNodeTexCoord');x=t.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=9;x.inputs['Detail'].default_value=5;t.links.new(g.outputs['Object'],x.inputs['Vector'])
    mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(*[k*(1-fade*2) for k in c],1);mx.inputs[7].default_value=(*[min(1,k*(1+fade*2)) for k in c],1);t.links.new(x.outputs['Fac'],mx.inputs[0]);out=mx.outputs[2]
    if stripe:
        sp=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(g.outputs['Object'],sp.inputs[0]);mo=t.nodes.new('ShaderNodeMath');mo.operation='PINGPONG';mo.inputs[1].default_value=stripe[1];t.links.new(sp.outputs[stripe[2]],mo.inputs[0]);gt=t.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=stripe[1]*stripe[3];t.links.new(mo.outputs[0],gt.inputs[0])
        m2=t.nodes.new('ShaderNodeMix');m2.data_type='RGBA';t.links.new(gt.outputs[0],m2.inputs[0]);t.links.new(out,m2.inputs[6]);m2.inputs[7].default_value=(*stripe[0],1);out=m2.outputs[2]
    t.links.new(out,b.inputs['Base Color']);y=t.nodes.new('ShaderNodeTexNoise');y.inputs['Scale'].default_value=bump*3;y.inputs['Detail'].default_value=2;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=.18;u.inputs['Distance'].default_value=.004;t.links.new(g.outputs['Object'],y.inputs['Vector']);t.links.new(y.outputs['Fac'],u.inputs['Height']);t.links.new(u.outputs['Normal'],b.inputs['Normal']);return m
def skinmat(c):
    m=M('skin',c,.55);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Subsurface Weight'].default_value=.12;b.inputs['Subsurface Radius'].default_value=(.02,.008,.004);return m
dark=M('hair',(.016,.012,.010),.42,60);grey=M('hairg',(.13,.12,.115),.55,60);eyeM=M('eye',(.012,.008,.007),.25);lipM=M('lip',(.40,.15,.12),.5);white=M('wh',(.78,.76,.72),.5);btn=M('btn',(.62,.58,.50),.4);shoe=M('shoe',(.03,.025,.022),.45);sneak=M('snk',(.70,.68,.62),.7)
def folds(P,seed,amp,z0,k=1.):
    """허리와 팔꿈치 쪽으로 모이는 주름."""
    r=np.random.default_rng(seed);p=r.uniform(0,6.28,4);X,Y,Z=P[...,0],P[...,1],P[...,2]
    return amp*(np.sin(X*34+Z*22*k+p[0]+2*np.sin(Z*9+p[1]))*.6+np.sin(-X*27+Z*31+p[2]+1.6*np.sin(X*12+p[3]))*.5)*np.clip((z0-Z)/.28,.12,1)
def person(x,y,h,top,bot,seed=1,ry=0,wide=1.,hair='short',old=0,female=0,skirt=0,apron=0,style='knit',tone=(.55,.34,.24),smile=.3,child=0,lean=0):
    e=bpy.data.objects.new('p',None);S.collection.objects.link(e);e.location=(x,y,0);e.rotation_euler=(0,lean,ry);k=h/1.76;w=wide*.9;r=np.random.default_rng(seed);skin=skinmat(tone);L=[]
    add=lambda *a,**q:L.append(part(*a,**q));sh=.165*w if female else .185*w;hem=.86 if style!='blouse' else .93;waist=.125*w if female else .142*w;hip=.158*w if female else .152*w
    # ---- 윗옷: 어깨에서 허리 단까지, 밑단은 반듯하게 잘리고 바지 위로 덮인다
    def trunk(P,g=0.):
        d=ring(P,1.05,1.30,(waist+.012+g,sh-.004+g),(.098*w+.012+g,.108*w+g));lo=ring(P,.84,1.05,(hip+.014+g,waist+.012+g),(.112*w+.014+g,.098*w+.012+g));d=np.where(P[...,2]<1.05,lo,d)
        d=np.maximum(d,P[...,2]-1.335);d=sm(d,cap(P,(-sh+.045,0,1.352),(sh-.045,0,1.352),.066+g,None,(1,1.2,1)),.055)
        if female and not child:
            for s in(-1,1):d=sm(d,ell(P,(s*.062*w,-.082*w,1.235),(.062,.050,.062)),.045)
        return d
    el=[(s*(sh+.052+r.uniform(-.006,.012)),r.uniform(.0,.03),1.115+r.uniform(-.01,.01)) for s in(-1,1)];wr=[(s*(sh+.028+r.uniform(-.012,.014)),-.045+r.uniform(-.02,.01),.895+r.uniform(-.012,.012)) for s in(-1,1)]
    def sleeve(P,g=0.):
        d=9.
        for s,E,W in zip((-1,1),el,wr):
            a=cap(P,(s*(sh-.012),0,1.345),E,.060+g,.050+g);a=sm(a,cap(P,E,W,.048+g,.042+g),.03);u=np.array(W)-np.array(E);u/=np.linalg.norm(u);a=np.maximum(a,(P-np.array(W))@u-.0);d=np.minimum(d,a)
        return d
    def topf(P):
        d=sm(trunk(P),sleeve(P),.028)+folds(P,seed,.0052,1.30);d=np.maximum(d,hem-P[...,2]);d=np.maximum(d,-cap(P,(0,-.012,1.36),(0,-.03,1.50),.056,.075))
        if style=='knit':  # 밑단과 소매의 골
            a=np.arctan2(P[...,0],-P[...,1]);d=d+np.where(P[...,2]<hem+.05,.004+.0022*np.sin(a*46),0)
        if style in('shirt','blouse','card'):  # 앞단
            f=P[...,1]<0;d=np.where(f&(np.abs(P[...,0]-.012)<.017)&(P[...,2]<1.40),d-.004,d);d=np.where(f&(np.abs(P[...,0]+.008)<.003),d+.004,d)
        return d
    add('to',topf,(-.40,-.24,.80),(.40,.24,1.47),top,res=.0085,smooth=.7)
    # 손목 단
    for E,W in zip(el,wr):
        E,W=np.array(E),np.array(W);u=(W-E)/np.linalg.norm(W-E);add('cu',lambda P,W=W,u=u:np.maximum(cap(P,W-u*.05,W+u*.01,.046,.044),np.maximum((P-W)@u-.004,-((P-W)@u+.034))),tuple(W-.1),tuple(W+.1),top,res=.006)
    if style in('shirt','blouse','card'):
        for i in range(5):
            z=1.335-i*.088
            if z>hem+.03:
                P0=np.array([[[[.012,yy,z] for yy in np.linspace(-.24,0,240)]]]);dd=topf(P0)[0,0];yy=np.linspace(-.24,0,240)[np.argmax(dd<0)];add('bt',lambda P,z=z,yy=yy:H(P,(.012,yy-.002,z),.0072,(1,.5,1)),(-.004,yy-.02,z-.016),(.028,yy+.014,z+.016),btn,res=.0022,smooth=.4)
        # 깃: 목을 두르고 앞에서 벌어지는 두 장
        def collar(P):
            q=ring(P,1.35,1.435,(.082,.060),(.078,.062),0,.004);d=np.abs(q)-.005;d=np.maximum(np.maximum(d,1.352-P[...,2]),P[...,2]-1.432)
            for s in(-1,1):
                n=np.array([s*.35,-.86,.40]);n/=np.linalg.norm(n);c=np.array([s*.038,-.086,1.378]);a=np.abs((P-c)@n)-.0045;uv=P-c;u=uv[...,0]*s;v_=uv[...,2];a=np.maximum(a,np.maximum(np.maximum(-u-.026,u-.036),np.maximum(v_-.034-u*.25,-v_-.036+u*.55)));d=np.minimum(d,a)
            d=np.where((P[...,1]<-.02)&(np.abs(P[...,0])<np.clip((1.44-P[...,2])*.22,0,.02)),np.maximum(d,.004),d);return d
        add('co',collar,(-.12,-.15,1.32),(.12,.10,1.45),white if style=='card' else top,res=.0042,smooth=.7)
    else:
        def neck(P):  # 둥근 목단
            q=np.hypot(np.hypot(P[...,0],(P[...,1]+.006)*1.04)-.066,(P[...,2]-1.392+P[...,1]*-.16)*.8)-.0115;return q
        add('nk',neck,(-.11,-.12,1.34),(.11,.11,1.44),top,res=.005)
    # ---- 아래옷
    if skirt:
        LEN=.44 if not child else .50
        def f(P):
            a=np.arctan2(P[...,0],-P[...,1]);t=np.clip((1.03-P[...,2])/.55,0,1);R=(hip-.006)+t*.115;pl=.011*np.sin(a*13+seed+1.5*np.sin(a*2))*t+.005*np.sin(a*29+2)*t;q=(np.hypot(P[...,0],P[...,1]*1.32)-R-pl)*.85;return np.maximum(np.maximum(q,P[...,2]-1.02),LEN+.012*np.sin(a*5+seed)-P[...,2])
        add('sk',f,(-.36,-.32,.40),(.36,.32,1.06),bot,res=.0095)
        def lg(P):
            d=9.
            for s in(-1,1):q=cap(P,(s*.066,.0,.62),(s*.068,.012,.36),.047,.043);q=sm(q,ell(P,(s*.068,.022,.33),(.043,.045,.10)),.03);q=sm(q,cap(P,(s*.068,.014,.28),(s*.070,.012,.07),.036,.027),.03);d=np.minimum(d,q)
            return d
        add('le',lg,(-.2,-.12,.04),(.2,.14,.66),skin,res=.0085)
        add('sx',lambda P:np.maximum(lg(P)-.004,P[...,2]-.17),(-.2,-.12,.04),(.2,.14,.2),white,res=.0085)
    else:
        def lg(P):
            d=9.
            for s in(-1,1):
                q=cap(P,(s*.074*w,0,.92),(s*.086*w,-.004,.50),.086*w,.062*w);q=sm(q,cap(P,(s*.086*w,-.004,.50),(s*.094*w,.006,.06),.061*w,.060*w),.03);d=sm(q,d,.012) if not isinstance(d,float) else q
            d=sm(d,np.maximum(ring(P,.86,1.0,(hip-.006,waist+.004),(.106*w,.094*w)),.875-P[...,2]),.035);d=np.maximum(d,P[...,2]-.99);r2=np.exp(-((P[...,2]-.10)/.05)**2)*.006*np.sin(P[...,2]*190);kn=np.exp(-((P[...,2]-.50)/.07)**2)*.004*np.sin(P[...,2]*120+P[...,0]*30)
            crease=.0035*np.exp(-((np.abs(P[...,0])-.088*w)/.006)**2)*(P[...,1]<0)*(P[...,2]<.8);return np.maximum(d+r2+kn-crease,.052-P[...,2])
        add('le',lg,(-.26,-.17,.03),(.26,.17,1.02),bot,res=.0085)
    sm_=sneak if hair=='long' and not skirt else shoe
    def shf(P):
        d=9.
        for s in(-1,1):X=s*(.070 if skirt else .098*w);q=sm(ell(P,(X*1.12,-.085,.038),(.043,.085,.036)),ell(P,(X,.012,.050),(.038,.055,.048)),.04);d=np.minimum(d,np.maximum(q,.004-P[...,2]))
        return d
    add('sh',shf,(-.22,-.22,-.01),(.22,.10,.13),sm_,res=.006)
    # ---- 앞치마: 가슴받이, 허리끈, 목끈
    if apron:
        ap=cloth('ap',(.60,.55,.46),stripe=((.42,.16,.13),.021,0,.86),fade=.08)
        def af(P):
            X=np.abs(P[...,0]);Z=P[...,2];body=np.minimum(trunk(P),9);a=np.arctan2(P[...,0],-P[...,1]);t=np.clip((1.03-Z)/.55,0,1);sk=(np.hypot(P[...,0],P[...,1]*1.32)-(hip-.006)-t*.115-.011*np.sin(a*13+seed+1.5*np.sin(a*2))*t)*.85;b=np.where(Z>.99,body,np.minimum(body,sk));d=b-.017;wd=np.where(Z>1.0,.088+(1.24-Z)*.05,.155+(1.0-Z)*.05);d=np.maximum(d,X-wd);d=np.maximum(d,np.maximum(Z-1.255,.56-Z));return np.maximum(d,P[...,1]+.0)
        add('ap',af,(-.24,-.34,.54),(.24,.0,1.27),ap,res=.0062,smooth=.6)
        def tie(P):
            Z=P[...,2];d=np.maximum(np.abs(trunk(P)-.017)-.006,np.abs(Z-1.0)-.014)
            for s in(-1,1):d=np.minimum(d,np.maximum(np.abs(trunk(P)-.013)-.0045,np.maximum(np.abs(np.abs(P[...,0])-.080+(Z-1.24)*.16)-.0085,np.maximum(1.24-Z,P[...,1]-.03))))
            return d
        add('at',tie,(-.24,-.26,.97),(.24,.2,1.45),ap,res=.0055,smooth=.6)
    # ---- 손: 손등과 손가락
    for s,W in zip((-1,1),wr):
        W=np.array(W);fx=[(-.026,.052),(-.009,.060),(.009,.058),(.025,.048)]
        def hf(P,W=W,s=s):
            q=P-W;d=ell(q,(0,-.004,-.052),(.020,.036,.045));d=sm(d,cap(q,(0,0,.02),(0,0,-.03),.021),.02)
            for yy,ln in fx:d=sm(d,cap(q,(0,yy-.004,-.075),(-s*.012,yy*.9-.008,-.082-ln),.0098,.0080),.008)
            return sm(d,cap(q,(-s*.004,-.030,-.040),(-s*.018,-.052,-.090),.0115,.009),.012)
        add('hd',hf,tuple(W-np.array([.06,.09,.18])),tuple(W+np.array([.06,.06,.03])),skin,res=.0052,smooth=.6)
    # ---- 머리
    fem=female;fz=1.585
    def head(P):
        X=np.abs(P[...,0]);Pm=P.copy();Pm[...,0]=X
        d=ell(P,(0,.012,1.612),(.077,.094,.092));d=sm(d,ell(P,(0,-.022,1.548),(.060 if fem else .064,.066,.068)),.04);d=sm(d,ell(P,(0,-.052,1.497),(.026 if fem else .032,.030,.022)),.035)
        d=sm(d,ell(Pm,(.040,-.060,1.560),(.024,.022,.020)),.025);d=sm(d,ell(Pm,(.030,-.078,1.606),(.026,.012,.008)),.018)
        d=sub(d,ell(Pm,(.032,-.098,1.587),(.020,.016,.012)),.014);d=sm(d,ell(Pm,(.032,-.071,1.586),(.0165,.013,.0125)),.006)
        d=sm(d,cap(P,(0,-.080,1.596),(0,-.099,1.560),.0065,.0105),.012);d=sm(d,ell(Pm,(.0095,-.092,1.556),(.0075,.0085,.006)),.006)
        d=sm(d,ell(P,(0,-.080,1.526),(.023,.012,.013)),.012);d=sub(d,ell(Pm,(.0,-.0935,1.5275),(.021,.006,.0014)),.003)
        d=sm(d,cap(P,(0,.022,1.36),(0,.010,1.53),.046 if fem else .053,.043 if fem else .050),.028)
        return sm(d,sub(ell(Pm,(.082,.018,1.578),(.010,.018,.030)),ell(Pm,(.090,.012,1.582),(.006,.010,.017)),.006),.008)
    add('he',head,(-.12,-.13,1.37),(.12,.13,1.73),skin,res=.0042,smooth=.7)
    # 눈매·눈썹·입술: 피부 위에 얇게 얹는다
    def surfband(F,dd=.0012):return lambda P:np.maximum(np.abs(head(P))-dd,F(P))
    Q=lambda P:np.concatenate([np.abs(P[...,:1]),P[...,1:]],-1)
    add('ey',surfband(lambda P:np.maximum(np.abs(Q(P)[...,0]-.032)-.0145,np.abs(P[...,2]-1.5858-.0022*np.cos((Q(P)[...,0]-.032)*150))-(.0046 if not old else .0034)),.0016),(-.055,-.11,1.572),(.055,-.05,1.60),eyeM,res=.0021,smooth=.5)
    add('eb',surfband(lambda P:np.maximum(np.abs(Q(P)[...,0]-.033)-.019,np.abs(P[...,2]-1.6085+18*(Q(P)[...,0]-.030)**2)-(.0024 if fem else .0036)),.0016),(-.06,-.115,1.59),(.06,-.05,1.625),grey if old==2 else dark,res=.0021,smooth=.5)
    add('lp',surfband(lambda P:np.maximum(np.abs(P[...,0])-.0205,np.abs(P[...,2]-1.5265-smile*14*P[...,0]**2)-.0058*np.sqrt(np.clip(1-(P[...,0]/.0215)**2,0,1))),.0014),(-.03,-.115,1.51),(.03,-.06,1.545),lipM,res=.0021,smooth=.5)
    # ---- 머리카락: 결이 있는 덩어리
    rh=np.random.default_rng(seed+50);ph=rh.uniform(0,6.28,3)
    def hairf(P):
        X,Y,Z=P[...,0],P[...,1],P[...,2];cap_=ell(P,(0,.020,1.622),(.089,.104,.098))
        a=np.arctan2(X,Y+.02);grain=.0022*np.sin(a*40+Z*30+ph[0])+.0016*np.sin(a*71+ph[1])
        if hair=='perm':
            n=np.sin(X*120+ph[0])*np.sin(Y*120+ph[1])*np.sin(Z*120+ph[2]);d=ell(P,(0,.026,1.626),(.104,.112,.104))+.010*n;line=.030+(Z-1.655)*.9;d=np.maximum(d,-(Y+line+.036));return np.maximum(d,1.555-Z-(Y>.02)*.055)
        if hair=='short':
            d=ell(P,(0,.018,1.628),(.092,.106,.100))+grain;d=np.maximum(d,-(Y+.088+(Z-1.660)*1.35+.004*np.sin(X*70+ph[2])));side=1.578-np.clip(Y-.02,0,1)*.9;return np.maximum(d,side-Z)
        # 긴 머리·단발: 가르마, 귀 뒤로 흘러 등까지
        low=dict(long=1.18,bob=1.475)[hair];d=cap_+grain;d=np.maximum(d,1.60-Z);fall=ell(P,(0,.040,1.55),(.098,.078,.13));bx=np.hypot(X/(.098 if hair=='bob' else .100),(Y-.046)/.062)-1;b2=bx*.062+grain+.004*np.sin(a*17+ph[1]);b2=np.maximum(b2,np.maximum(Z-1.62,low+.010*np.sin(a*9+ph[0])-Z));d=sm(d,b2,.03)
        part_=.010*np.exp(-((X-.012)/.004)**2)*(Z>1.68);face=np.maximum(np.abs(X)-(.060+(1.66-Z)*.10),0);d=np.maximum(d,-(Y+.098+(np.maximum(Z,1.60)-1.670+np.abs(X-.012)*.42)*1.35));return d+part_
    add('hr',hairf,(-.14,-.13,1.12 if hair=='long' else 1.44),(.14,.16,1.76),dark if not old else grey,res=.0052,smooth=.6)
    hs=1.19 if not child else 1.28
    for o in L:
        o.parent=e
        if o.name[:2] in('he','hr','ey','eb','lp'):o.scale=(hs,)*3;o.location=(0,0,1.40*(1-hs))
    e.scale=(k,k,k)
# 아버지·어머니·큰딸·아들·막내
person(-1.02,.05,1.70,cloth('t1',(.12,.17,.21),stripe=((.23,.27,.29),.030,0,.90)),cloth('b1',(.045,.042,.045)),seed=2,old=1,ry=.10,wide=1.10,hair='short',style='shirt',tone=(.42,.25,.165),smile=.05)
person(-.53,-.05,1.55,cloth('t2',(.42,.27,.22)),cloth('b2',(.15,.07,.065)),seed=3,ry=.06,wide=1.04,hair='perm',female=1,skirt=1,apron=1,style='card',tone=(.50,.31,.21),smile=.25)
person(-.02,-.10,1.62,cloth('t3',(.66,.64,.58)),cloth('b3',(.07,.10,.18),fade=.3),seed=5,wide=.94,ry=-.03,hair='long',female=1,style='shirt')
person(.49,-.02,1.68,cloth('t4',(.33,.065,.055)),cloth('b4',(.05,.05,.058)),seed=6,wide=.98,ry=-.08,hair='short',style='knit',tone=(.52,.32,.22),smile=.12)
person(.97,-.12,1.36,cloth('t5',(.62,.47,.17)),cloth('b5',(.15,.07,.11),stripe=((.36,.24,.28),.05,0,.88)),seed=8,wide=.92,ry=-.13,hair='bob',female=1,skirt=1,child=1,style='blouse',tone=(.58,.37,.27),smile=.5)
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
S.render.engine='CYCLES';S.cycles.samples=int(os.environ.get('SPP',72));S.cycles.use_denoising=False;S.render.resolution_x,S.render.resolution_y=1024,736;S.view_settings.view_transform='AgX';S.view_settings.exposure=.35
T0=__import__("time").time();out='/tmp/third-box/family.png';S.render.filepath=out;bpy.ops.render.render(write_still=True)
from PIL import Image,ImageFilter
im=Image.open(out).convert('RGB').filter(ImageFilter.GaussianBlur(.8));a=np.asarray(im).astype(float)/255
a=a*np.array([1.04,.98,.86])+np.array([.07,.05,.02]);a=np.clip(a,0,1)**.95;Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(os.path.join(os.path.dirname(__file__),'../public/assets/tex/family.webp'),quality=88);print('ok')
