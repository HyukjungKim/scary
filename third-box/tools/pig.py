"""사기 돼지 저금통: 속 빈 껍데기를 보로노이로 깨뜨린 조각들."""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from figure import *
def pig():
    r=empty('root'); h=.034; lo,hi=(-1.35,-2.05,-1.35),(1.35,1.65,1.45); P=grid(lo,hi,h); M=P.copy(); M[...,0]=np.abs(P[...,0])
    d=ell(P,(0,.1,0),(.98,1.22,.92)); d=smin(d,ell(P,(0,-1.0,.12),(.62,.52,.60)),.25); d=smin(d,cap(P,(0,-1.25,.05),(0,-1.56,.05),.27,.29),.06); d=smin(d,ell(M,(.42,-.88,.72),(.20,.10,.28)),.06); d=smin(d,cap(M,(.52,-.45,-.7),(.54,-.47,-1.02),.23,.2),.09); d=smin(d,cap(M,(.52,.68,-.65),(.54,.7,-1.02),.23,.2),.09)
    t=[(0,1.28,.3),(.10,1.45,.42),(.0,1.52,.55),(-.12,1.42,.5)]
    for a,b in zip(t,t[1:]): d=smin(d,cap(P,a,b,.05,.045),.03)
    for s in(1,): d=smax(d,-cap(M,(.11,-1.5,.06),(.11,-1.75,.06),.05,.05),.02); d=smax(d,-ell(M,(.36,-1.40,.36),(.05,.10,.06)),.02)
    shell=smax(d,-(d+.085),.012); slot=np.maximum(np.maximum(np.abs(P[...,0])-.07,np.abs(P[...,1]-.15)-.36),-P[...,2]+.6); shell=smax(shell,-slot,.02)
    C=np.array([(0,-1.25,.1),(.75,-.1,.75),(-.75,.0,.75),(.8,.6,-.35),(-.8,.5,-.45),(0,-.2,-1.0),(0,1.3,.4)]); n3=noise3(P.shape[:3],3,2)*.05
    D=np.stack([np.linalg.norm(P-c,axis=-1)*w for c,w in zip(C,(1,1,1,1,1,1.08,1.1))],-1); D+=np.stack([noise3(P.shape[:3],3,20+i)*.045 for i in range(len(C))],-1)
    for i in range(len(C)):
        o_=np.delete(D,i,-1).min(-1); cell=(D[...,i]-o_)*.5+.004; s=np.maximum(shell,cell)
        idx=np.argwhere(s<0); c=(idx.mean(0)*h+np.array(lo)); e=empty(f'sh{i}',tuple(c),r)
        o=surf(f'sh{i}_m',s,np.array(lo)-c,h,'pigglaze',e,3200,.4)
        me=o.data; me.materials.append(mat('pigraw'))
        # 바깥면만 유약: 원래 껍데기 겉과의 거리로 판정
        from scipy.ndimage import map_coordinates as mc
        pc=np.array([(p.center[:]) for p in me.polygons])+c; dv=mc(d,((pc-np.array(lo))/h).T,order=1)
        for p,q in zip(me.polygons,dv): p.material_index=0 if q>-.03 else 1
        smoothang(o,42)
if __name__=='__main__': reset(); pig(); bake_ao(24,.5); export('pig'); 'sheet' in sys.argv and sheet('p_pig',cam=(3,-6,3))
