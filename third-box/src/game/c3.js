import {E,Qe,mask,decal,bring,plane,paperMat,reveal,bend,THREE,Snd,model,MAT,TEX,meshOf,setMat,pbr,cv,tex,hand,serif,age,line,R,rs,K,v} from './kit.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {shoeModel,fullLace} from './c1.js';import {recorderModel} from './c2.js';
const {Inspect,Rub,Pull,Fit,Lace,Crank,Hold,Rake,Press,Seek,Dials}=K;
const wp=o=>o.getWorldPosition(v(0,0,0));
// 3-1
export async function label(g,S){
  const W=2.3,H=1.35;const base=(x,w,h)=>{rs(31);x.fillStyle='#d9cda9';x.fillRect(0,0,w,h);age(x,w,h,{edge:.3,stain:5});x.fillStyle='#1b1712';x.beginPath();x.arc(w*.5,46,17,0,7);x.fill();x.strokeStyle='#8f7a4c';x.lineWidth=9;x.beginPath();x.arc(w*.5,46,24,0,7);x.stroke();
    x.strokeStyle='rgba(120,92,50,.5)';x.lineWidth=2;line(x,110,392,w-110,392);line(x,110,520,w-110,520);hand(x,'표선',250,250,220,'#1d2236',-.03);x.strokeStyle='#1d2236';x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(610,250);x.bezierCurveTo(660,240,700,262,742,300);x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(742,300);x.quadraticCurveTo(790,360,800,470);x.stroke()};
  const A=decal(1024,600,base);const B=decal(1024,600,(x,w,h)=>{base(x,w,h);x.globalAlpha=.8;for(let i=0;i<900;i++){const a=R()*w,b=R()*h;x.strokeStyle=`rgba(44,44,50,${.12+R()*.16})`;x.lineWidth=4+R()*7;line(x,a,b,a+70+R()*60,b-34-R()*24)}x.globalAlpha=1;
    // 눌린 자리는 흑연이 닿지 않아 하얗게 남는다
    const p='#ece4c8';hand(x,'영',596,250,220,p,-.03);hand(x,'표선',250,250,220,'#1d2236',-.03);hand(x,'찾으러 오면 줄 것',w/2,452,104,p,-.015,'center')});
  const mk=mask();const o=new THREE.Group();const p=plane(W,H,reveal(A,B,mk.tex),10);bend(p,.03);o.add(p);const bk=plane(W,H,paperMat(decal(512,300,(x,w,h)=>{rs(8);x.fillStyle='#cfc198';x.fillRect(0,0,w,h);age(x,w,h,{edge:.4})})),10);bk.position.z=-.014;bend(bk,.03);o.add(bk);
  const c=new THREE.CatmullRomCurve3([v(0,.57,.0),v(.12,.8,.1),v(.5,1.05,.05),v(1.0,.9,-.1),v(1.15,.45,-.15)]);const st=new THREE.Mesh(new THREE.TubeGeometry(c,50,.02,6),pbr('cotton',{color:0xb59b62,vertexColors:false}));st.castShadow=true;o.add(st);
  await bring(g,o,{rot:E(-.55,.12,0),pos:v(0,1.6,.6),s:1});
  await g.do(new Inspect([{p:[.62,-.02,.04],n:[0,0,1],say:'“표선”까지 쓰고 획이 미끄러졌다. 여기서 쓰러진 모양이다.'},{p:[-.2,-.3,-.03],n:[0,0,-1],say:'뒷면이 우툴두툴하다. 펜이 마른 채로 더 눌러 썼다.'}]));
  await g.poseTo(v(0,1.55,.9),E(-.62,0,0));
  await g.do(new Rub({meshes:[p],ctx:mk.ctx,tex:mk.tex,ru:.085,rv:.13,grid:18,amt:.42,need:.82,sound:'pencil',sg:.5,tool:'pencil',tr:[-.5,.1,-.75],auto:false,spinOK:false,region:(u,t)=>t<.86&&u>.05&&u<.95,tip:'연필을 눕혀 종이를 살살 칠한다'}));
  await g.wait(.3);await g.say('표선영. “찾으러 오면 줄 것.”');await g.say('죽은 사람은 짐을 찾으러 오지 않는다.');await g.poseTo(v(0,1.6,.6),E(-.5,.1,0));
}
// 3-2
export async function worn(g,S){
  const o=new THREE.Group();const a=shoeModel(true,null,0xb5ab98),lm=pbr('cotton',{color:0x9d9482});lm.vertexColors=false;fullLace(a,lm);o.add(a);const has=S.s.fate.shoe!=='b';let b=null;
  const tag=plane(.62,.3,paperMat(decal(256,124,(x,w,h)=>{rs(5);x.fillStyle='#e6dcc0';x.fillRect(0,0,w,h);hand(x,'99. 2. 15 아침',w/2,38,42,'#26305c',0,'center');hand(x,'문 앞에',w/2,86,42,'#26305c',0,'center');age(x,w,h,{edge:.3,stain:2})})));tag.rotation.set(-Math.PI/2,0,0);tag.position.set(0,.33,-.62);a.add(tag);
  await bring(g,o,{rot:E(.55,.6,0),pos:v(0,1.1,.2),s:.98});
  await g.do(new Inspect([{p:[.1,.62,.7],n:[.2,.8,.6],say:'또 흰 운동화다. 이쪽은 오래 걸은 신이다.'},{p:[0,.4,-.6],n:[0,1,-.1],say:'안에 종이를 붙여 두었다. “99. 2. 15 아침, 문 앞에.”'},{p:[0,.45,-1.3],n:[0,.2,-1],say:'뒤꿈치를 꺾어 신은 자국이 없다. 늘 끈을 끝까지 맸다.'}]));
  await g.say(has?'첫 번째 상자의 신과 나란히 놓아 보자.':'첫 번째 상자의 신은 태웠다. 그 밑창은 눈에 남아 있다.');
  if(has){b=shoeModel(false,null);const l2=pbr('cotton',{color:0xe8e2d2});l2.vertexColors=false;fullLace(b,l2);b.scale.setScalar(.001);o.add(b);Snd.play('drop',{at:'desk'});await Promise.all([g.poseTo(v(0,1.55,.4),E(-2.0,0,0),1.4),g.tween(1.4,k=>{a.position.x=-.62*k;b.position.x=.62*k;b.scale.setScalar(Math.max(.001,k))})])}else await g.poseTo(v(0,1.55,.4),E(-2.0,0,0),1.4);
  g.lampFront();const L=g.room.hand.loupe;L.visible=true;const pt=(q,x,z)=>()=>q.localToWorld(v(x,-.01,z));const f0=42;g.camOv={p:[0,5.4,6.1],l:[0,1.35,.2],f:f0};const near=(n,k)=>{if(n)zoom=Math.max(zoom,k)};let zoom=0;
  const T=[{at:pt(a,.0,-.85),near,say:'뒤축이 한쪽으로 다 닳았다. 멀리까지 걸었고, 다시 걸어왔다.'}];if(b)T.push({at:pt(b,0,-.6),near,say:'이쪽은 땅을 밟은 적이 없다. 치수만 같은 새 신이다.'});T.push({at:pt(a,-.05,.72),near,say:'앞코에 붉은 흙이 박혀 있다. 언덕 집 마당 흙이다.'});
  await g.do(new Seek({r:.16,dwell:1.2,cur:[0,-.55],apply:c=>{g.ray.setFromCamera({x:c[0],y:c[1]},g.cam);L.position.copy(g.cam.position).addScaledVector(g.ray.ray.direction,4.6);L.quaternion.copy(g.cam.quaternion).multiply(Qe(Math.PI/2,0,0));g.camOv.f=f0-zoom*7;zoom*=.97},T,tip:'돋보기를 끌어 밑창을 살핀다'}));L.visible=false;g.camOv=null;g.lampHome();
  await g.say('돌아온 날 문 앞에 벗어 놓고 갔다. 맨발로 갔다.');
  await g.say('그럼 방파제의 신은 누가 새로 사서 놓았나. 부적을 깔고, 빨간 실로 꿰매서.');
  if(b){await g.tween(.8,k=>{b.position.x=.62+k*1.6;b.scale.setScalar(Math.max(.001,1-k));a.position.x=-.62*(1-k)});b.removeFromParent()}await g.poseTo(v(0,1.1,.2),E(.5,.6,0));
}
// 3-3
export async function sew(g,S){
  const o=model('sewing'),n=o.nodes;const art=decal(1024,512,(x,w,h)=>{x.drawImage(TEX.lacquer_c.image,0,0,w,h);rs(4);x.strokeStyle='#b8923f';x.lineWidth=4;for(let i=0;i<5;i++){x.beginPath();x.moveTo(140+i*170,h*.56);x.bezierCurveTo(180+i*170,h*.40,240+i*170,h*.70,300+i*170,h*.52);x.stroke();for(let k=0;k<5;k++){const a=k/5*6.283;x.fillStyle='#c9a552';x.beginPath();x.ellipse(220+i*170+Math.cos(a)*15,h*.5+Math.sin(a)*15,12,7,a,0,7);x.fill()}}serif(x,'갈 매 기 표',w*.5,h*.62,50,'#c9a552','center','700')});
  const body=MAT.lacquer.clone();body.map=art;setMat(o,'lacquer_art',body);const eye=new THREE.Object3D();eye.position.set(0,-.62,.03);n.needlebar.add(eye);
  // 박던 천: 앞부분은 이미 박혀 있다
  const TX='선영아 들어와라';const cw=1400,ch=260;const cc=cv(cw,ch),cx=cc.getContext('2d');const base=cv(cw,ch,(x,w,h)=>{rs(20);x.fillStyle='#d8cdb2';x.fillRect(0,0,w,h);x.globalAlpha=.6;for(let i=0;i<6;i++)x.drawImage(TEX.cotton_c.image,i*256,0,256,256);x.globalAlpha=1;age(x,w,h,{edge:.3,stain:3})});
  const red=cv(cw,ch,(x,w,h)=>{x.lineJoin='round';hand(x,TX,w/2,h/2+4,232,'#8e1216',0,'center');x.globalCompositeOperation='source-atop';x.strokeStyle='rgba(255,120,100,.42)';x.lineWidth=2;for(let i=-h;i<w;i+=7)line(x,i,0,i+h*.6,h)});
  const ct=tex(cc);const paint=k=>{cx.drawImage(base,0,0);const X=Math.max(1,k*cw);cx.save();cx.shadowColor='rgba(40,10,5,.55)';cx.shadowBlur=5;cx.shadowOffsetY=3;cx.drawImage(red,0,0,X,ch,0,0,X,ch);cx.restore();ct.needsUpdate=true};
  const LN=3.3,WD=.62;const G=new THREE.PlaneGeometry(LN,WD,60,1);G.setAttribute('color',new THREE.BufferAttribute(new Float32Array(G.attributes.position.count*3).fill(1),3));const strip=new THREE.Mesh(G,paperMat(ct,{normalMap:TEX.cotton_n}));strip.castShadow=strip.receiveShadow=true;const G0=G.attributes.position.array.slice();o.add(strip);let kk=0;
  const lay=k=>{const p=G.attributes.position;for(let i=0;i<p.count;i++){const s=G0[i*3]/LN+.5;const z=(s-k)*LN;const over=Math.max(0,Math.abs(z)-.5);const y=.602-Math.min(.55,over*over*.75)+Math.sin(z*5+g.time*1.3)*.012*Math.min(1,over*3);p.setXYZ(i,-1.08+G0[i*3+1],y,z*(1-Math.min(.25,over*.18)))}p.needsUpdate=true;G.computeVertexNormals()};
  const K0=.62;paint(K0);lay(K0);const uf=()=>lay(kk||K0);g.updates.add(uf);
  await bring(g,o,{rot:E(.32,.45,0),pos:v(.1,.15,.0),s:.78});
  await g.do(new Inspect([{p:[-.2,2.2,.28],n:[0,.4,1],say:'손틀이다. 어머니가 쓰던 것인데 세 번째 상자에 들어 있다.'},{p:[.55,2.5,.12],n:[0,.4,1],say:'빨간 실이다. 신발 끈 밑을 꿰맨 그 실이다.'}]));
  await g.poseTo(v(.3,.05,.1),E(.3,.5,0));g.say('실이 빠져 있다. 꿰면 박다 만 데부터 이을 수 있다.',{wait:false});
  const mt=MAT.redthread.clone();mt.vertexColors=false;const V=new Lace({parent:o,pts:[n.guide0,n.guide1,n.guide2,n.guide3,n.guide4,eye],first:v(.55,2.46,.15),mat:mt,r:.014,cap:.2,side:v(-.3,.05,.35),tip:'실 끝을 끌어 고리마다 차례로 건다'});await g.do(V);
  await g.say('어머니는 말년에 앞을 못 봤다. 그런데 이 천은 올겨울 것이다.'.replace('올겨울','작년 겨울'));
  await g.poseTo(v(-.35,.1,.1),E(.42,-.62,0),1.2);S.amb('sew');let last=0;const TN=7;
  await g.do(new Crank({at:()=>wp(n.wheel),turns:TN,r:.17,reach:.7,dir:-1,apply:a=>{const k=Math.min(1,a/(TN*6.2832));kk=K0+(1-K0)*k;n.wheel.rotation.x=a;n.needlebar.position.y=1.25-Math.max(0,Math.sin(a*2))*.16;paint(kk);if(V.L.length){V.L[V.L.length-1]=o.worldToLocal(wp(eye));V.draw()}const q=Math.floor(a/3.1416);if(q>last){last=q;Snd.play('sew',{at:'desk',g:.55,rate:.95+Math.random()*.1})}},tip:'손바퀴를 돌려 마저 박는다'}));
  await S.evDone();g.updates.delete(uf);
  g.lampFront();const fl=plane(LN*.6,WD*.6,paperMat(ct,{normalMap:TEX.cotton_n}),24);bend(fl,.02);g.scene.add(fl);const a0=wp(strip).add(v(-.4,.6,.6));Snd.play('cloth',{at:'desk',g:.5});strip.visible=false;const f2=()=>{const p=fl.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*3+g.time*1.6)*.03+Math.sin(p.getX(i)*7-g.time)*.012);p.needsUpdate=true;fl.geometry.computeVertexNormals()};g.updates.add(f2);
  try{await g.tween(1.2,k=>{fl.position.lerpVectors(a0,v(0,1.75,1.7),k);fl.quaternion.copy(Qe(-1.4+.75*k,0,0));g.hold.position.x=-.35-.75*k;g.hold.position.z=.1-1.9*k});await g.say('“선영아 들어와라.”');await g.say('눈먼 손으로 더듬어 박던 글씨다. 어머니도 알고 있었다.');await g.tween(.7,k=>fl.position.set(0,1.75-k*2,1.7-k*2))}finally{g.lampHome();fl.removeFromParent();g.updates.delete(f2)}strip.visible=true;
  await g.poseTo(v(0,.15,0),E(.32,.4,0));
}
// 3-4
export async function mirror(g,S){
  const o=model('mirror'),n=o.nodes;const bk=decal(1024,1024,(x,w,h)=>{x.drawImage(TEX.lacquer_c.image,0,0,w,h);rs(9);for(let i=0;i<7;i++){const a=i/7*6.283,X=w/2+Math.cos(a)*170,Y=h/2+Math.sin(a)*170;x.strokeStyle='#a9bba8';x.lineWidth=5;x.beginPath();x.moveTo(w/2,h/2);x.quadraticCurveTo(X,h/2,X,Y);x.stroke();for(let p=0;p<6;p++){const b=p/6*6.283;x.fillStyle=['#d3e2d6','#e8d3dc','#bcd3df'][p%3];x.beginPath();x.ellipse(X+Math.cos(b)*30,Y+Math.sin(b)*30,24,14,b,0,7);x.fill()}x.fillStyle='#caa04a';x.beginPath();x.arc(X,Y,11,0,7);x.fill()}});const bm=MAT.lacquer.clone();bm.map=bk;bm.iridescence=.6;setMat(o,'lacquer_art',bm);
  const old=meshOf(o,'glass_m');old.visible=false;
  const ft=decal(512,640,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.filter='blur(1px)';hand(x,'누나는',w/2,170,92,'#000',-.03,'center');hand(x,'김이 서린다',w/2,262,92,'#000',-.02,'center');hand(x,'그건',w/2,384,92,'#000',.01,'center');hand(x,'안 서린다',w/2,474,92,'#000',-.02,'center');x.filter='none'});ft.colorSpace=THREE.NoColorSpace;
  const sh={name:'mir',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},fg:{value:ft},k:{value:0},lampK:{value:1}},vertexShader:'uniform mat4 textureMatrix;varying vec4 q;varying vec2 u;void main(){u=vec2(position.x/1.52+.5,position.y/1.93+.5);q=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D tDiffuse,fg;uniform float k,lampK;varying vec4 q;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec2 c=q.xy/q.w;float d=length((u-vec2(.5,.52))*vec2(.9,1.));float m=clamp(k*1.6-d*1.25,0.,1.)*smoothstep(0.,.25,k);float L=texture2D(fg,u).r;m*=mix(.10,1.,L);m*=.82+.18*h(floor(u*260.));
    vec3 r=vec3(0.);float b=.0005+m*.03;for(int i=0;i<8;i++){float a=float(i)*2.4;r+=texture2D(tDiffuse,c+vec2(cos(a),sin(a))*b*sqrt(float(i))).rgb;}r/=8.;float sp=smoothstep(.90,1.,h(floor(u*90.)))*.25+smoothstep(.42,.52,d)*.35;r=r*vec3(.80,.86,.84)*(1.-sp)+.004;
    gl_FragColor=vec4(mix(r,vec3(.24,.235,.22)*lampK,m*.92),1.);}`};
  const sp=new THREE.Shape();for(let i=0;i<=60;i++){const a=i/60*6.2832;sp[i?'lineTo':'moveTo'](Math.cos(a)*.76,Math.sin(a)*.965)}const rf=new Reflector(new THREE.ShapeGeometry(sp),{textureWidth:g.gfx.low?384:768,textureHeight:g.gfx.low?512:1024,clipBias:.003,shader:sh,multisample:g.gfx.low?0:4});rf.rotation.x=-Math.PI/2;rf.position.set(0,.036,-.105);rf.userData.mat='mirror';o.add(rf);const U=rf.material.uniforms;o.userData.dispose=()=>rf.dispose();
  await bring(g,o,{rot:E(.55,.0,.12),pos:v(0,1.45,.3),s:.98});let tk=0,cur=0;const uf=dt=>{cur+=(tk-cur)*(1-Math.exp(-dt*(tk>cur?2.2:.45)));U.k.value=cur;U.lampK.value=g.room.lamp.k??1};g.updates.add(uf);
  await g.do(new Inspect([{p:[.0,.05,-.2],n:[0,1,0],say:'손거울이다. 기름 묻은 손가락으로 뭔가 쓴 자국이 있다.'},{p:[0,-.08,0],n:[0,-1,0],say:'뒷면은 자개다. 큰딸이 쓰던 것 같다.'}]));
  await g.poseTo(v(0,1.75,1.0),E(.72,0,0));
  await g.do(new Hold({at:()=>o.localToWorld(v(0,.04,-.1)),t:2.6,r:.5,sound:'breath',sg:.9,keep:true,apply:k=>{tk=k*1.05},tip:'거울을 꾹 눌러 입김을 분다'}));tk=1.05;await g.wait(1.4);
  await g.say('“누나는 김이 서린다. 그건 안 서린다.”');await g.say('아들은 창밖에 온 것을 이렇게 구별했다.');tk=0;await g.wait(1.0);
  // 김이 걷히면 등 뒤가 비친다
  const q0=g.hold.quaternion.clone(),q1=Qe(1.12,0,0);let armed=true;const put=()=>{g.fig.show(1.15,3.55,12.2,Math.PI+.1,1.25);g.fig.nod=.12;g.fig.tilt=-.12;g.vlight.position.set(-1.5,7.5,9.4);g.vlight.intensity=0};
  g.wait(1.5).then(()=>Snd.play('steps',{at:'behind',g:.35,lp:700})).catch(()=>{});let up=false;
  await g.do(new Rake({sx:0,sy:-.75,goal:.88,tol:.12,apply:k=>{g.hold.quaternion.slerpQuaternions(q0,q1,k);if(k>.3&&!up){up=true;put()}if(up)g.vlight.intensity=16*Math.max(0,k-.35);g.fearT=k*.5},tip:'거울을 아래로 끌어 기울인다'}));
  if(armed){armed=false;await g.scare(async()=>{g.fig.jit=.05;Snd.play('sting3',{at:'behind',g:1.5});g.fearT=.95;await g.wait(.85);g.room.lamp.flick=.6;await g.wait(.25);g.fig.hide()})}g.fig.hide();g.fig.jit=0;g.vlight.intensity=0;
  await g.wait(1);g.fearT=.1;await g.say('돌아보니 아무도 없다. 거울 속 그 입 앞에는 김이 없었다.');g.fearT=0;g.updates.delete(uf);cur=0;U.k.value=0;await g.poseTo(v(0,1.4,.3),E(.55,0,.1));
}
// 3-5
export async function tape2(g,S){
  const o=recorderModel(),n=o.nodes;const lb=meshOf(o,'cas_label');lb.material=lb.material.clone();lb.material.map=decal(512,220,(x,w,h)=>{rs(7);x.fillStyle='#e6dfcc';x.fillRect(0,0,w,h);x.fillStyle='#3f6a80';x.fillRect(0,0,w,34);hand(x,'같은 것  누나 들려줄 것',w/2,66,50,'#23285a',-.02,'center');age(x,w,h,{edge:.3});x.save();x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.beginPath();x.roundRect?x.roundRect(82,96,348,88,34):x.rect(82,96,348,88);x.fill();x.restore()});
  const D=n.door;const C=n.cassette,home=C.position.clone();C.position.set(0,.95,1.9);C.rotation.x=.25;D.rotation.x=-1.1;
  await bring(g,o,{rot:E(.55,.12,0),pos:v(0,.75,.3),s:.9});await g.say('같은 녹음이 하나 더 있다. 내 녹음기에 넣어 보자.');
  const a=C.position.clone();await g.do(new Pull({from:()=>o.localToWorld(a.clone()),to:()=>o.localToWorld(home.clone()),r:.5,apply:k=>{C.position.lerpVectors(a,home,k).y+=Math.sin(k*3.14)*.25;C.rotation.x=.25*(1-k)},clickS:'clack',tip:'테이프를 끌어 넣는다'}));await g.tween(.4,k=>D.rotation.x=-1.1*(1-k));Snd.play('clack',{at:'desk'});
  await g.poseTo(v(0,.9,.6),E(.62,0,0));const b=k=>({id:k,w:()=>wp(n['btn_'+k]),dn:d=>{n['btn_'+k].position.y=(n['btn_'+k].userData.y??=n['btn_'+k].position.y)-(d?.05:0)}});const V=new Press({keys:['rec','play','rew','ff','stop'].map(b),snd:'clack',next:()=>'play',on:id=>{if(id==='play')V.fin()},tip:'재생을 누른다'});await g.do(V);
  const R0=Snd.loop('t_rain','rain',{at:'desk',g:.9,band:1}),B0=Snd.loop('t_br','breaths3',{at:'desk',g:0}),H0=Snd.loop('t_h','hiss',{at:'desk',g:.7});const spin=dt=>{for(const r of[n.reelA,n.reelB,n.hubA,n.hubB])if(r)r.rotation.y-=dt*1.7};g.updates.add(spin);await g.wait(1.2);await g.say('빗소리에 묻혀 있던 데다. 소리를 걸러 보자.');let st=0;
  await g.do(new Dials({T:[{a:.18,b:.72,say:'비를 걷어 내니 숨소리가 남는다. 하나가 아니다.',fn(){st=1}},{a:.62,b:.30,say:'셋이다. 셋 다 문 안쪽에서 숨을 참고 있다.',fn(){st=2;Snd.play('iron',{at:'desk',band:1,g:.3})}},{a:.84,b:.80,say:'쇠가 떨린다. 누가 빗장을 붙들고 있다.',fn(){st=3;for(let i=0;i<9;i++)Snd.play('iron',{at:'desk',band:1,g:.10+.02*(i%3),rate:1.5,delay:i*.11})}}],
    apply:(x,y,c,i)=>{for(const[d,q]of[['dial0',x],['dial1',y]])if(n[d])n[d].rotation.x=q*4.2;R0.gain(.9-.78*Math.max(st/3,c)*c,.08);H0.gain(.7-.5*c,.08);B0.gain(.05+.95*c*c,.08);MAT.led.emissiveIntensity=.3+c*c*7},tip:'왼쪽과 오른쪽을 위아래로 민다. 불이 밝아지는 데서 멈춘다.'}));
  await g.wait(.8);Snd.say('엄마, 언니 목소리야.',{at:'desk',band:1,g:1,v:{f0:285,whisper:.4,shake:.4}});await g.say('“엄마, 언니 목소리야.”',{cls:'voice'});await g.wait(.7);Snd.say('쉿.',{at:'desk',band:1,g:.9,v:{f0:190,whisper:.95}});await g.say('“쉿.”',{cls:'voice'});
  Snd.play('clack',{at:'desk'});for(const k of['t_rain','t_br','t_h'])Snd.end(k,.1);g.updates.delete(spin);MAT.led.emissiveIntensity=0;
  await g.say('그날 밤 셋이 다 들었다. 아무도 열지 않았다.');await g.say('막내 목소리가 전화 속 그 목소리와 같다.');
}
// 3-6
export function tableSet({own=true}={}){const o=model('tray'),n=o.nodes;setMat(o,'wooddark_top',MAT.wooddark);const bowl=own?model('bowl'):new THREE.Group();if(own){for(const k of['brass_wipe','brass_wipe2','brass_mark'])setMat(bowl,k,MAT.brass);bowl.nodes.lid.visible=false;bowl.scale.setScalar(.64)}else{const s=n.soup.clone(true);s.position.set(0,0,0);s.scale.setScalar(1.02);bowl.add(s)}
  // 밥: 낟알을 하나하나 쌓는다
  const g=new THREE.CapsuleGeometry(.028,.05,3,6),N=420,m=new THREE.InstancedMesh(g,Object.assign(MAT.rice.clone(),{vertexColors:false}),N),d=new THREE.Object3D();rs(61);const r=own?.74:.52,y0=own?.74:.46;for(let i=0;i<N;i++){const a=R()*6.283,q=Math.sqrt(R()),h=Math.sqrt(Math.max(0,1-q*q));d.position.set(Math.cos(a)*q*r,y0+h*(own?.34:.24),Math.sin(a)*q*r);d.rotation.set(R()*6,R()*6,R()*6);d.updateMatrix();m.setMatrixAt(i,d.matrix)}m.castShadow=m.receiveShadow=true;const dome=new THREE.Mesh(new THREE.SphereGeometry(1,24,10,0,6.3,0,1.57),Object.assign(MAT.rice.clone(),{vertexColors:false}));dome.scale.set(r*.99,own?.33:.23,r*.99);dome.position.y=y0-.01;dome.receiveShadow=true;bowl.add(dome,m);o.add(bowl);o.bowl=bowl;return o}
// 밥은 왼쪽, 국은 오른쪽, 수저는 맨 오른쪽: 상 안에 모두 들어간다
export const SPOT=[v(-.72,1.27,.36),v(.46,1.27,.40),v(-.05,1.27,-.80),v(1.30,1.32,.05),v(1.10,1.32,.05)];
export const STAND={pos:v(-.72,2.50,.36),rot:Qe(-1.35,.3,0)};
export async function table(g,S){
  const own=S.s.fate.bowl!=='b';const o=tableSet({own}),n=o.nodes;const pc=[o.bowl,n.soup,n.cup,n.chop,n.spoon];n.soup.scale.setScalar(.86);n.chop.scale.setScalar(.8);n.spoon.scale.setScalar(.8);const to=SPOT.map(p=>p.clone());const at=[v(-1.1,.05,2.85),v(1.15,.05,2.75),v(.1,.05,2.5),v(1.5,.05,2.7),v(.15,.05,3.3)];pc.forEach(p=>p.visible=false);
  await bring(g,o,{rot:E(0,0,0),pos:v(-.30,.10,-.45),s:.66});g.camOv={p:[-.15,6.9,5.7],l:[-.15,.75,.2],f:48};
  await g.say('맨 밑에 작은 상이 있다. 밑판에 연필로 “누나 자리”라고 썼다.');pc.forEach((p,i)=>{p.visible=true;p.position.copy(at[i])});await g.say(own?'돌려주려던 놋그릇에 내 저녁밥을 떴다.':'놋그릇은 태웠다. 내 그릇에 저녁밥을 떴다.');
  const P=pc.slice(0,4).map((p,i)=>({o:p,to:to[i],at:at[i],anyTurn:true}));n.spoon.position.copy(at[4]);
  await g.do(new Fit({parent:o,P,plane:.9,lift:.25,snap:.6,pick:'ceramic',snd:'ceramic',tip:'그릇을 하나씩 상에 올린다'}));
  await g.say('숟가락이 남았다. 산 사람 밥이면 옆에 눕히고, 죽은 사람 밥이면 밥에 꽂는다.');
  const q={o:n.spoon,to:to[4],at:at[4],anyTurn:true,alts:[v(to[0].x,1.32,to[0].z)]};await g.do(new Fit({parent:o,P:[q],plane:.9,lift:.45,snap:.5,pick:'click',snd:'ceramic',pref:()=>g.pref==='dead'?q.alts[0]:null,onFit:()=>{const dead=Math.abs(q.pos.x-to[0].x)<.1;S.s.fl.table=dead?'dead':'live';if(dead){q.pos.copy(STAND.pos);q.base=STAND.rot.clone()}},tip:'숟가락을 옆에 놓거나, 밥에 꽂는다'}));
  if(S.s.fl.table==='dead'){Snd.play('bowl',{at:'desk',g:.4});await g.wait(1);await g.say('밥에 숟가락을 꽂았다. 상 밑이 조용해졌다.');Snd.play('chew',{at:'under',g:.5});await g.wait(1.6)}else await g.say('숟가락을 오른쪽에 눕혔다. 누가 와서 앉으면 바로 먹을 수 있게.');
  g.camOv=null;
}
export const LIST=[['label',label],['worn',worn],['sew',sew],['mirror',mirror],['tape2',tape2],['table',table]];
