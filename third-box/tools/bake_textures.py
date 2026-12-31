"""이음매 없는 PBR 질감을 만든다: albedo / normal / orm(rough=G, metal=B, ao=R)."""
import numpy as np, sys, os
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
OUT=os.path.join(os.path.dirname(__file__),'../public/assets/tex')
rng=np.random.default_rng(7)

def fft_noise(n,beta=2.,sx=1.,sy=1.,lo=0,hi=1e9,seed=None):
    r=np.random.default_rng(seed if seed is not None else rng.integers(1<<31))
    f=np.fft.fft2(r.standard_normal((n,n)))
    ky=np.fft.fftfreq(n)[:,None]*n*sy; kx=np.fft.fftfreq(n)[None,:]*n*sx
    k=np.sqrt(kx*kx+ky*ky); k[0,0]=1
    a=k**(-beta/2)*(k>=lo)*(k<=hi); a[0,0]=0
    o=np.real(np.fft.ifft2(f*a)); o-=o.mean(); o/=o.std()+1e-9
    return o
def s01(x,a=-2,b=2): return np.clip((x-a)/(b-a),0,1)
def smooth(x,a,b):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def warp(img,dx,dy):
    n=img.shape[0]; y,x=np.mgrid[0:n,0:n].astype(float)
    return nd.map_coordinates(img,[y+dy,x+dx],order=1,mode='grid-wrap')
def worley(n,c,seed,k=2):
    r=np.random.default_rng(seed); p=r.random((c,2))*n
    q=np.concatenate([p+[i*n,j*n] for i in(-1,0,1) for j in(-1,0,1)])
    y,x=np.mgrid[0:n,0:n]; d,i=cKDTree(q).query(np.stack([y.ravel(),x.ravel()],1),k=k)
    return d.reshape(n,n,k),(i%c).reshape(n,n,k)
def blur(a,s): return nd.gaussian_filter(a,s,mode='wrap')
def normal(h,strength):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*strength; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*strength
    v=np.stack([-dx,dy,np.ones_like(h)],-1); v/=np.linalg.norm(v,axis=-1,keepdims=True)
    return v*.5+.5
def cav(h,s=6,k=1.): return np.clip(1-np.maximum(blur(h,s)-h,0)*k,0,1)
def col(*c): return np.array(c,float)/255
def ramp(t,stops):
    t=np.clip(t,0,1); xs=[s[0] for s in stops]; cs=np.array([col(*s[1]) for s in stops])
    return np.stack([np.interp(t,xs,cs[:,i]) for i in range(3)],-1)
def mix(a,b,t): return a*(1-t[...,None])+b*t[...,None]
def scratches(n,num,seed,lmin=20,lmax=300,ang=None):
    from PIL import ImageDraw
    r=np.random.default_rng(seed); S=2; im=Image.new('L',(n*S,n*S)); d=ImageDraw.Draw(im)
    for _ in range(num):
        x,y=r.random(2)*n*S; a=(r.random()*6.28 if ang is None else ang+r.normal()*.15); L=r.uniform(lmin,lmax)*S
        b=r.normal()*.25; pts=[(x+np.cos(a+b*t)*L*t,y+np.sin(a+b*t)*L*t) for t in np.linspace(0,1,8)]
        g=int(r.uniform(60,255))
        for ox in(-1,0,1):
            for oy in(-1,0,1): d.line([(p[0]+ox*n*S,p[1]+oy*n*S) for p in pts],fill=g,width=r.integers(1,3))
    return np.asarray(im.resize((n,n),Image.LANCZOS),float)/255
def save(name,alb,h,rough,metal=0.,ns=60,aok=1.,size=None,q=80):
    n=h.shape[0]
    N=normal(h,ns/ (1024/n)); ao=cav(h,n/170,aok)
    orm=np.stack([ao,np.clip(rough,.03,1)*np.ones((n,n)),metal*np.ones((n,n))],-1)
    for suf,a,qq in(('c',alb,q),('n',N,80),('r',orm,74)):
        im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
        t=size or n
        if suf=='r': t=min(t,512)
        if name in ('floor','wall','card','canvas','cotton','paper','iron') and suf=='n': t=min(t,768)
        if t!=n: im=im.resize((t,t),Image.LANCZOS)
        im.save(f'{OUT}/{name}_{suf}.webp',quality=qq,method=6)
    print(name)

def wood(n,seed,rings=9,stretch=14):
    """결은 가로(x) 방향."""
    base=fft_noise(n,2.6,sx=stretch*.55,sy=1,hi=60,seed=seed)
    y=np.mgrid[0:n,0:n][0]/n
    big=fft_noise(n,3.2,sx=4,sy=1,hi=12,seed=seed+1)
    ph=y*rings+big*.55+base*.12
    ring=.5+.5*np.sin(ph*2*np.pi); ring=ring**1.6
    fib=fft_noise(n,.9,sx=stretch*2.5,sy=1,lo=30,seed=seed+2)
    pores=fft_noise(n,.2,sx=26,sy=1,lo=90,seed=seed+3); pores=smooth(pores,1.5,2.6)
    # 옹이
    r=np.random.default_rng(seed+9); yy,xx=np.mgrid[0:n,0:n]
    return ring,fib,pores,big

def T_desk():
    n=1024; ring,fib,p,big=wood(n,11)
    t=.45*ring+.13*fib+.12*big+.35
    a=ramp(t,[(0,(38,22,13)),(.35,(72,43,25)),(.65,(110,69,41)),(1,(146,98,60))])
    sc=scratches(n,260,5,10,260); deep=scratches(n,26,6,60,420); dents,_=worley(n,60,3); dent=np.exp(-(dents[...,0]/7)**2)
    wear=smooth(fft_noise(n,2.4,seed=21),.5,1.9)
    a=mix(a,a*.45,p*.8); a=mix(a,col(158,112,74)*np.ones_like(a),sc*.28); a=mix(a,col(26,15,9)*np.ones_like(a),deep*.75)
    a=mix(a,a*1.25+.02,wear*.5)
    # 컵 자국·먹 얼룩
    yy,xx=np.mgrid[0:n,0:n]
    for cx,cy,rad,w,s in((250,300,72,4,.5),(292,330,72,5,.35),(760,720,64,4,.4)):
        d=np.hypot(xx-cx,yy-cy)+big*4; a=mix(a,a*.45,np.exp(-((d-rad)/w)**2)*s*(.5+.5*s01(fib)))
    blot=smooth(fft_noise(n,3,seed=77),1.5,2.4); a=mix(a,a*.42,blot*.65)
    h=.35*s01(fib)-.8*p-.35*sc-1.1*deep-.8*dent+.12*ring+.2*big
    save('desk',a,h,.44+.16*s01(fib)+.22*p+.14*wear+.2*sc-.12*blot,ns=1.9)
def T_wooddark():
    n=1024; ring,fib,p,big=wood(n,31,rings=6,stretch=12)
    t=.4*ring+.16*fib+.15*big+.36
    a=ramp(t,[(0,(24,15,11)),(.4,(50,32,22)),(.7,(78,51,35)),(1,(108,74,51))])
    sc=scratches(n,160,15,10,160); a=mix(a,a*.4,p); a=mix(a,col(130,96,68)*np.ones_like(a),sc*.3)
    worn=smooth(fft_noise(n,2.2,seed=44),.9,2.1); a=mix(a,col(120,88,62)*np.ones_like(a),worn*.35)
    h=.4*s01(fib)-1.*p-.4*sc+.2*ring; save('wooddark',a,h,.55+.2*s01(fib)+.15*p,ns=2.2)
def T_woodlight():
    n=512; ring,fib,p,big=wood(n,51,rings=7,stretch=12)
    t=.5*ring+.12*fib+.1*big+.32
    a=ramp(t,[(0,(118,84,52)),(.5,(158,120,79)),(1,(192,156,112))]); a=mix(a,a*.6,p)
    save('woodlight',a,.3*s01(fib)-.6*p+.2*ring,.62+.15*s01(fib),ns=2)
def T_floor():
    n=1024; ring,fib,p,big=wood(n,71,rings=14,stretch=12)
    yy,xx=np.mgrid[0:n,0:n]; rows=6; r=(yy*rows//n); off=np.array([0,430,190,700,330,560])[r]
    ringw=np.stack([np.roll(ring,o,1)[i*n//rows:(i+1)*n//rows+1] for i,o in enumerate(off[:1,0])],0) if 0 else ring
    fy=(yy*rows/n)%1; seam=np.minimum(fy,1-fy)*n/rows; xs=(xx+off)%n; seamx=np.minimum(xs,n-xs)
    gap=np.maximum(1-smooth(seam,1,4),1-smooth(seamx,1,3))
    tone=np.array([0,.12,-.1,.06,-.16,.1])[r]
    t=.4*ringw+.14*fib+.1*big+.34+tone
    a=ramp(t,[(0,(32,21,15)),(.4,(62,41,28)),(.75,(92,63,43)),(1,(118,86,60))])
    dirt=smooth(fft_noise(n,2.2,seed=5),.2,2); a=mix(a,a*.5,p*.7); a=mix(a,col(46,38,32)*np.ones_like(a),dirt*.45); a=mix(a,a*.12,gap)
    sc=scratches(n,140,8,20,240); a=mix(a,col(126,98,74)*np.ones_like(a),sc*.22)
    h=.3*s01(fib)-.6*p-.3*sc-4*gap; save('floor',a,h,.5+.15*s01(fib)+.3*dirt+.2*gap,ns=1.8)
def T_wall():
    n=1024; f=fft_noise(n,2.4,seed=81); fine=fft_noise(n,1.2,lo=20,seed=82); st=fft_noise(n,3,sx=2.6,sy=.7,seed=83)
    paper=fft_noise(n,.6,lo=60,seed=84)
    a=ramp(.5+.13*f+.05*fine,[(0,(92,88,74)),(.5,(132,127,108)),(1,(160,154,132))])
    # 빛바랜 벽지 무늬(작은 잎)
    yy,xx=np.mgrid[0:n,0:n]; P=128; u=((xx+(yy//P%2)*P//2)%P-P/2)/P; v=(yy%P-P/2)/P
    leaf=0
    for ang in(-.7,0,.7):
        ca,sa=np.cos(ang),np.sin(ang); uu=u*ca-(v-.18)*sa; vv=u*sa+(v-.18)*ca+.16
        leaf=np.maximum(leaf,smooth(1-((uu/.055)**2+(vv/.15)**2),0,.35))
    fade=.5+.4*s01(f); a=mix(a,col(98,104,82)*np.ones_like(a),leaf*fade*.45)
    stain=smooth(st,.8,2.4); ring=np.exp(-((st-1.0)/.09)**2)
    a=mix(a,col(98,78,48)*np.ones_like(a),stain*.4); a=mix(a,col(84,62,34)*np.ones_like(a),ring*.35)
    mold=smooth(fft_noise(n,1.6,seed=88)+.5*f,2.,3.2); a=mix(a,col(38,40,34)*np.ones_like(a),mold*.7)
    d,_=worley(n,26,9); crack=(1-smooth(warp(d[...,1]-d[...,0],f*14,fine*8),.4,2.6))*smooth(fft_noise(n,2.6,seed=91),.7,1.4)
    a=mix(a,a*.4,crack*.8)
    save('wall',a,.35*paper+.5*f+.25*leaf-3*crack,.82+.08*s01(paper)-.1*stain,ns=.9)
def T_brass():
    n=1024; f=fft_noise(n,2.2,seed=101); fine=fft_noise(n,1.3,lo=12,seed=102); ham,_=worley(n,240,103)
    hm=np.clip(ham[...,0]/36,0,1.4)**2; sc=scratches(n,420,104,8,130)
    # 깨끗한 놋
    c=ramp(.5+.1*f+.05*fine,[(0,(178,128,58)),(.5,(214,166,86)),(1,(238,198,122))])
    c=mix(c,c*.7,sc*.35)
    h=.5*hm-.22*sc+.05*fine; save('brass',c,h,.2+.05*s01(fine)+.16*sc+.04*s01(f),.98,ns=2.4)
    # 녹(탁한 갈흑 + 청록)
    t=ramp(s01(f*.8+fine*.5),[(0,(26,20,14)),(.4,(52,38,24)),(.75,(84,62,36)),(1,(106,82,46))])
    v=smooth(fft_noise(n,1.9,seed=106)+.25*fine,.35,1.5); vg=ramp(s01(fine),[(0,(34,72,62)),(.5,(62,112,96)),(1,(122,160,138))])
    t=mix(t,vg,v*.85)
    save('tarnish',t,h+.9*v+.35*s01(fine)+.4*fft_noise(n,.6,lo=60,seed=108)*v,.72+.2*v+.08*s01(fine),.35*(1-v),ns=2.4)
def T_iron():
    n=1024; f=fft_noise(n,2.1,seed=111); fine=fft_noise(n,1.1,lo=16,seed=112); sc=scratches(n,300,113,10,200)
    r=smooth(f+.4*fine,-.2,1.3)
    m=ramp(.5+.1*fine,[(0,(52,50,49)),(1,(104,101,97))]); ru=ramp(s01(fine+.4*f),[(0,(44,20,12)),(.5,(98,48,24)),(1,(150,86,42))])
    a=mix(mix(m,m*1.4,sc*.5),ru,r*.95); pit=smooth(fft_noise(n,.9,lo=30,seed=115),1.1,2.2)*r
    save('iron',a,.5*r+.4*s01(fine)*r-1.2*pit-.2*sc,.42+.45*r,.92*(1-r*.9),ns=2.6)
def T_steel():
    n=512; g=fft_noise(n,.7,sx=.04,sy=1,seed=121); f=fft_noise(n,2.2,seed=122); sc=scratches(n,130,123,10,120)
    a=ramp(.5+.08*g+.06*f,[(0,(118,118,116)),(1,(196,195,190))]); sp=smooth(fft_noise(n,1.5,seed=125),1.6,2.6); a=mix(a,col(88,60,40)*np.ones_like(a),sp*.7)
    save('steel',a,.12*g-.3*sc+.3*sp,.3+.1*s01(g)+.2*sc+.35*sp,.96*(1-sp*.7),ns=1.4)
def weave(n,c,seed,rough=.25):
    yy,xx=np.mgrid[0:n,0:n]/n; w=fft_noise(n,2.4,seed=seed)*.0016; w2=fft_noise(n,2.4,seed=seed+1)*.0016
    u=(xx+w)*c; v=(yy+w2)*c
    a=np.abs(np.sin(np.pi*u)); b=np.abs(np.sin(np.pi*v)); ch=((np.floor(u)+np.floor(v))%2)
    slub=.5+.5*s01(fft_noise(n,1.8,sx=.4,sy=8,seed=seed+2)); slub2=.5+.5*s01(fft_noise(n,1.8,sx=8,sy=.4,seed=seed+3))
    h=np.where(ch>0,a**.6*(.65+.35*b)*slub,b**.6*(.65+.35*a)*slub2)
    return h+rough*.3*fft_noise(n,.4,lo=n/6,seed=seed+4),slub*slub2
def T_cotton():
    n=1024; h,s=weave(n,96,131); f=fft_noise(n,2.6,seed=136); y=smooth(fft_noise(n,2.8,seed=137),.7,2.2)
    a=ramp(.35*np.clip(h,0,1)+.35+.08*f,[(0,(116,104,84)),(.5,(188,176,150)),(1,(222,212,188))]); a=mix(a,col(156,122,72)*np.ones_like(a),y*.4)
    save('cotton',a,h,.9,ns=1.5)
def T_canvas():
    n=1024; h,s=weave(n,64,141); f=fft_noise(n,2.4,seed=146); st=smooth(fft_noise(n,2.4,seed=147),.7,1.6)
    a=ramp(.35*np.clip(h,0,1)+.3+.1*f,[(0,(32,36,32)),(.5,(62,68,58)),(1,(92,97,82))]); a=mix(a,col(28,24,20)*np.ones_like(a),st*.5)
    save('canvas',a,h,.93,ns=2,size=1024)
def T_curtain():
    n=512; h,s=weave(n,72,151); f=fft_noise(n,2.6,seed=156)
    a=ramp(.35*np.clip(h,0,1)+.35+.1*f,[(0,(52,44,40)),(.5,(92,80,70)),(1,(122,108,94))]); save('curtain',a,h,.95,ns=1.6)
def T_paper():
    n=1024; f=fft_noise(n,2.4,seed=161); fib=fft_noise(n,1.2,lo=14,seed=162); sp=smooth(fft_noise(n,1.4,seed=163),2.1,2.9); y=smooth(fft_noise(n,2.8,seed=164),.3,2.2)
    a=ramp(.55+.09*f+.04*fib,[(0,(176,154,114)),(.5,(212,194,156)),(1,(232,218,186))]); a=mix(a,col(162,120,68)*np.ones_like(a),y*.38); a=mix(a,col(112,74,40)*np.ones_like(a),sp*.6)
    d,_=worley(n,18,165); cr=(1-smooth(d[...,1]-d[...,0],0,5)); fold=worley(n,40,166)[0][...,0]/60
    save('paper',a,.18*fib+.5*cr+.5*fold,.86+.05*s01(fib),ns=1.6)
def T_card():
    n=1024; f=fft_noise(n,2.3,seed=171); fib=fft_noise(n,1.,sx=5,sy=1,lo=16,seed=172); cor=np.sin(np.mgrid[0:n,0:n][1]/n*2*np.pi*40); w=smooth(fft_noise(n,2.6,seed=173),.5,1.9); sc=scratches(n,90,174,10,160)
    a=ramp(.5+.09*f+.06*fib+.025*cor,[(0,(94,68,42)),(.5,(138,104,68)),(1,(168,132,92))]); a=mix(a,col(74,52,34)*np.ones_like(a),w*.45); a=mix(a,col(186,154,116)*np.ones_like(a),sc*.4)
    save('card',a,.2*fib+.5*cor-.4*sc+.5*f,.88,ns=1.3)
def T_lacquer():
    n=512; f=fft_noise(n,2.4,seed=181); sc=scratches(n,220,182,6,90); d,_=worley(n,70,183); cr=(1-smooth(d[...,1]-d[...,0],0,2.2))*smooth(fft_noise(n,2.4,seed=184),.2,1)
    a=ramp(.5+.1*f,[(0,(12,6,6)),(1,(34,16,14))]); a=mix(a,col(70,42,34)*np.ones_like(a),sc*.2+cr*.35)
    save('lacquer',a,-.3*sc-1.2*cr+.15*f,.13+.35*sc+.3*cr+.05*s01(f),ns=1.6)
def T_nacre():
    n=512; f=fft_noise(n,3.2,sx=2,sy=1,seed=191); w=np.sin((np.mgrid[0:n,0:n][0]/n*7+f*.55)*2*np.pi); g=fft_noise(n,2.6,sx=3,sy=1,lo=5,seed=192)
    t=.5+.3*w+.15*g; a=ramp(t,[(0,(118,168,170)),(.25,(172,206,190)),(.5,(226,220,208)),(.72,(226,184,196)),(1,(158,160,206))])
    save('nacre',a,.6*w+.3*g,.16+.08*s01(g),.15,ns=.9)
def T_ceramic():
    n=512; f=fft_noise(n,2.6,seed=201); d,_=worley(n,46,202); cr=(1-smooth(warp(d[...,1]-d[...,0],f*5,f*4),0,1.6)); sp=smooth(fft_noise(n,1.2,seed=203),2.3,3)
    a=ramp(.5+.1*f,[(0,(198,192,176)),(1,(232,228,214))]); a=mix(a,col(124,96,66)*np.ones_like(a),cr*.45); a=mix(a,col(90,66,44)*np.ones_like(a),sp*.6)
    save('ceramic',a,.3*f-.4*cr,.12+.2*cr+.05*s01(f),ns=1)
def T_plastic():
    n=512; f=fft_noise(n,2.2,seed=211); g=fft_noise(n,.3,lo=60,seed=212); sc=scratches(n,260,213,5,100); gr=smooth(f,.5,2)
    a=np.ones((n,n,3))*.72; a=mix(a,a*.6,gr*.5); a=mix(a,np.ones_like(a)*.9,sc*.35); save('plastic',a,.15*g-.4*sc,.42+.1*s01(g)+.2*sc+.15*gr,ns=1.3)
def T_leather():
    n=512; d,_=worley(n,1500,221); f=fft_noise(n,2.3,seed=222); c=smooth(d[...,1]-d[...,0],0,5); a=ramp(.4+.35*c+.1*f,[(0,(26,17,12)),(.6,(58,38,26)),(1,(88,60,41))]); save('leather',a,c+.4*f,.52+.2*(1-c),ns=2.2)
def T_rubber():
    n=512; f=fft_noise(n,2,seed=231); g=fft_noise(n,.6,lo=30,seed=232); a=ramp(.5+.12*f+.04*g,[(0,(150,144,128)),(1,(206,200,184))]); save('rubber',a,.3*g+.3*f,.72,ns=1.2)
def T_mud():
    n=512; f=fft_noise(n,1.9,seed=241); g=fft_noise(n,1.1,lo=10,seed=242); d,_=worley(n,90,243); cr=1-smooth(warp(d[...,1]-d[...,0],f*4,g*3),0,3.5)
    a=ramp(s01(f*.6+g*.6),[(0,(44,32,22)),(.5,(82,63,44)),(1,(122,98,70))]); a=mix(a,a*.3,cr); save('mud',a,.7*f+.5*g-1.6*cr,.93,ns=2.6)
def T_skin():
    n=1024; d,_=worley(n,9000,251); f=fft_noise(n,2.4,seed=252); g=fft_noise(n,1.3,lo=10,seed=253); c=smooth(d[...,1]-d[...,0],0,4)
    a=ramp(.5+.13*f+.05*g,[(0,(142,136,128)),(.5,(186,180,168)),(1,(214,208,194))])
    ve=np.abs(fft_noise(n,2.4,lo=2,hi=26,seed=255)); vein=(1-smooth(ve,.0,.1))*smooth(f,-.2,1); a=mix(a,col(92,104,118)*np.ones_like(a),blur(vein,2.2)*.5)
    bl=smooth(fft_noise(n,2,seed=257),.8,2.2); a=mix(a,col(122,96,104)*np.ones_like(a),bl*.4)
    wr=np.abs(fft_noise(n,1.8,sx=5,sy=1,lo=8,seed=258)); wr=1-smooth(wr,0,.16)
    save('skin',a,.5*c-.7*blur(wr,1)+.3*g,.46+.15*(1-c)+.1*s01(f),ns=1.7)
if __name__=='__main__':
    want=sys.argv[1:]
    for k,v in list(globals().items()):
        if k.startswith('T_') and (not want or k[2:] in want): v()
