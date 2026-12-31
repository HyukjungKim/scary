# ---- 두드림: 녹음에서 한 번씩 떼어 내 같은 횟수와 간격으로 다시 놓는다 ----
K=[cut('knock',.755,1.25,.001,.3),cut('knock',4.635,4.84,.001,.12),cut('knock',.755,1.25,.001,.3)]
def one(i,r=1.): x=rate(K[i%3],r*(1+R.uniform(-.03,.03)));return mix(.8,(nrm(x,1),0,1),(nrm(lp(rate(x,.62),420),1),0,.75),(sub(.5,120,62,.07),0,.3),(nrm(flt(R.normal(size=S(.05)),[700,3200],'band')*np.exp(-np.arange(S(.05))/SR/.007)),0,.55*min(1.2,r)),(nrm(hp(x,350)),0,.7))
def kn(T,r,sec,A=None,wet=.22,dark=1500): return hall(mix(sec,*[(one(i,r),t,(A or [1]*9)[i]) for i,t in enumerate(T)]),1.3,wet,dark,.4)
save('knock3',kn([.05,.85,1.65],.92,2.6),.95);save('knock22',kn([.05,.42,2.1,2.48],1.0,3.3,[.8,.9,.7,.8]),.95);save('knock1',kn([.02],.95,.9),.9)
save('under3',kn([.05,.85,1.65],.66,2.8,None,.3,700),.95);save('box3',kn([.04,.7,1.36],1.55,2.1,None,.08,3000),.85)
# ---- 비명 셋: 게임 전체에서 많아야 세 번. 셋이 서로 다르다 ----
C=lambda a,b,fi=.003,fo=.15: cut('cry',a,b,fi,fo)
HIT=lambda: mix(2.2,(sub(2.2,96,34,.55),0,1),(nrm(lp(rate(cut('knock',.755,1.25,.001,.3),.4),500),1),0,.9))
HN=lambda r: nrm(rate(cut('horn',.05,1.1,.002,.5),r),1)
def sting(c,h): return fade(hall(mix(2.6,(drive(c,2.2),0,1),(HN(h),0,.45),(HN(h*1.059),0,.38),(HIT(),0,.8)),2.6,.3,2600,.9),.001,.9)
save('sting',sting(C(1.05,2.55),.5),.97,80)
save('sting2',sting(mix(1.9,(rate(C(1.2,2.5),1.12),0,.8),(rate(C(1.0,2.4),.74),.02,.9)),.42),.97,80)
save('sting3',sting(mix(2.1,(rate(C(.95,2.5),.82),0,1),(rate(C(1.3,2.5)[::-1],.9),.05,.5)),.56),.97,80)
# ---- 멀리서 우는 소리: 비명을 아주 느리게 늘려 벽 너머로 보낸다 ----
def wail(r,a,b,sec): return hall(lp(level(fade(rate(cut('cry',a,b,.2,.4),r),1.2,1.5),.8,.5),900),6,.88,1100)[:S(sec)]
V=mix(27,(nrm(wail(.22,.3,2.6,16)),0,1),(nrm(wail(.165,.5,2.4,17)),9.5,.9),(nrm(wail(.27,.9,2.6,12)),3.5,.5),(nrm(wail(.2,.3,1.7,12)),15,.6))
save('voices',fade(V,.05,.05),.8,56)
# ---- 바닥에 깔리는 울림: 금관과 쇠문 소리를 끝까지 늘린다 ----
def pad(k,a,b,r,f,sec): return nrm(hall(lp(level(fade(rate(cut(k,a,b,.05,.2),r),.8,1.5),1.2,.8),f),7,.92,f)[:S(sec)])
t=np.arange(S(24))/SR
B=mix(24,(pad('horn',.1,1,.11,340,14),0,1),(pad('horn',.1,1,.1035,300,15),8,.95),(pad('metal',2.5,4,.13,700,16),3,.28),(pad('metal',7,8.4,.1,560,14),12,.24),(pad('horn',.1,1,.44,900,7),4,.3),(pad('horn',.1,1,.466,900,7),15,.3),(nrm(wail(.3,.4,2.2,10)),9,.22))+.16*np.sin(2*np.pi*36.7*t)*(1+.4*np.sin(2*np.pi*t/8))
save('bed',B,.8,56)
# ---- 문과 쇠 ----
save('creak',fade(hall(mix(2.3,(nrm(rate(hp(cut('metal',.9,3.3,.05,.4),170),1.12)),0,.8),(nrm(rate(cut('handle',.25,1.0,.02,.2),.55)),.3,.45)),1.2,.25,1800,.6),.02,.5),.85)
save('creakS',hall(nrm(cut('handle',.22,.98,.01,.12)),.8,.18,2200,.3),.7)
save('iron',hall(drive(mix(1.0,(nrm(cut('handle',1.68,2.5,.002,.3)),0,.9),(nrm(rate(cut('knock',.755,1.1,.001,.2),1.5)),0,.5)),3),.9,.2,2600,.3),.85)
save('slam',hall(mix(1.5,(nrm(rate(cut('knock',.755,1.25,.0005,.25),.5)),0,1),(nrm(cut('metal',12.0,12.5,.001,.3)),.015,.35),(nrm(hp(rate(cut('knock',.755,1.25,.0005,.25),.9),250)),0,.7),(sub(1.2,110,40,.25),0,.55),(one(1,.8),.13,.35),(one(2,.9),.21,.2)),1.8,.3,1300,.8),.97)
save('scrape',hall(nrm(hp(cut('metal',10.1,11.9,.05,.35),220)),1,.2,2400,.3),.8)
save('drag',hall(mix(2.7,(nrm(lp(rate(cut('grind',4.0,6.0,.1,.3),.75),1500)),0,1),(nrm(lp(rate(cut('metal',3,4,.1,.3),.4),600)),.1,.6)),1.1,.2,1100,.4),.85)
# ---- 발소리: 네 걸음 ----
W=src('walk');e=np.convolve(np.abs(W),np.ones(S(.05))/S(.05),'same')
pk=[];q=e.copy()
for _ in range(10): i=int(q.argmax());pk.append(i/SR);q[max(0,i-S(.5)):i+S(.5)]=0
pk=[p for p in pk if .3<p<21][1:5]
HEEL=nrm(lp(rate(cut('knock',.755,.99,.001,.15),.52),300))
def foot(p): return mix(.6,(nrm(lp(cut('walk',p-.14,p+.32,.02,.15),2600)),0,.55),(HEEL,.12,.8))
save('steps',hall(mix(3.1,*[(foot(p),.05+k*.72,1-.08*(k%2)) for k,p in enumerate(pk)]),1,.25,1000,.4),.8)
# ---- 멀리서 나는 소리 (방이 조금씩 운다) ----
save('far1',hall(nrm(rate(hp(cut('chair',13.2,15.0,.1,.4),320),.6)),3.5,.7,1300),.8);save('far2',hall(nrm(rate(hp(cut('metal',6.2,7.6,.2,.5),380),.42)),4.5,.8,1100),.8)
save('far3',hall(nrm(rate(hp(cut('chair',28.0,30.0,.1,.4),380),.5)),3.5,.7,1100),.8);save('far4',nrm(wail(.24,.5,1.9,9)),.8)
# ---- 씹는 소리: 돌이 갈리는 녹음을 어금니만 하게 잘라 젖은 소리와 겹친다 ----
G=src('grind');ge=np.convolve(np.abs(G),np.ones(S(.12))/S(.12),'same');gq=ge.copy();gp=[]
for _ in range(14): i=int(gq[:S(48)].argmax());gp.append(max(.1,i/SR));gq[max(0,i-S(.3)):i+S(.3)]=0
def bite(k):
    n=S(.17);w=nrm(flt(R.normal(size=n),[260,900],'band')*np.sin(np.pi*np.arange(n)/n)**2)
    return mix(.36,(nrm(hp(rate(cut('grind',gp[k%14]-.08,gp[k%14]+.10,.01,.06),1.25+.12*(k%3)),300)),0,1),(nrm(hp(rate(cut('grind',gp[(k*5+3)%14]-.05,gp[(k*5+3)%14]+.06,.005,.05),1.7),700)),.04,.5),(w,.13,.5))
save('chew',mix(3.2,*[(bite(k),.08+k*.335+R.uniform(-.025,.025),R.uniform(.75,1)) for k in range(9)]),.85)
