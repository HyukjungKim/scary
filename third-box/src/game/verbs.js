// 조작 모음. 각 조작은 down/move/up으로 입력을 받고 hint()로 다음 손짓을 알려준다.
import * as THREE from 'three';
import {Snd} from '../core/audio.js';
const V=THREE.Vector3,Q=THREE.Quaternion;const v=(x,y,z)=>new V(x,y,z);const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const W=x=>typeof x==='function'?x():x;
class Verb{done=false;fin(){this.done=true}spin(p,k=2.3){const g=this.g,c=g.cam;const up=v(0,1,0).applyQuaternion(c.quaternion),r=v(1,0,0).applyQuaternion(c.quaternion);const q=new Q().setFromAxisAngle(up,p.dx*k*g.gfx.w/g.gfx.h*1.6).multiply(new Q().setFromAxisAngle(r,-p.dy*k));g.hold.quaternion.premultiply(q);this.vel=[p.dx,p.dy]}
  coast(dt){if(this.vel&&!this.g.ptr.on){const f=Math.exp(-dt*4);this.vel[0]*=f;this.vel[1]*=f;if(Math.abs(this.vel[0])+Math.abs(this.vel[1])>.0004)this.spinV(this.vel)}}spinV(a){const s=this.vel;this.spin({dx:a[0],dy:a[1]});this.vel=s}
  near(p,w,r=.26){const s=this.g.scr(w);const a=this.g.gfx.w/this.g.gfx.h;return Math.hypot((p.x-s.x)*Math.max(a,.46)*1.7,p.y-s.y)<r}
  camLocal(n){return n.clone().applyQuaternion(this.g.cam.quaternion.clone().invert())}
  turnHint(n){const c=this.camLocal(n);let x=-c.x,y=-c.y;if(c.z<-.75&&Math.hypot(x,y)<.5){x=1;y=0}const l=Math.hypot(x,y)+1e-5;const d=.62;return {k:'drag',from:[-x/l*d*.7,-y/l*d*.5+.05],to:[x/l*d*.7,y/l*d*.5+.05],t:1.1}}}

let glintT=null;const glint=()=>{if(!glintT){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,30);g.addColorStop(0,'rgba(255,240,205,1)');g.addColorStop(.14,'rgba(255,214,150,.65)');g.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=g;x.fillRect(0,0,64,64);glintT=new THREE.CanvasTexture(c)}return glintT};
/** 돌려 보며 눈에 걸리는 곳을 짚는다 */
export class Inspect extends Verb{
  constructor(spots,o={}){super();this.S=spots.map(s=>({...s,p:v(...s.p),n:v(...(s.n||s.p)).normalize()}));Object.assign(this,o);this.tip??='끌어서 돌리고, 빛나는 곳을 짚는다'}
  start(){for(const s of this.S){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glint(),transparent:true,opacity:0,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));m.scale.setScalar(.34);m.position.copy(s.p);(s.on||this.g.item).add(m);const ws=m.getWorldScale(v(0,0,0)).x;m.scale.setScalar(.34*.34/ws);s.m=m}}
  world(s){s.m.updateWorldMatrix(true,false);const P=s.m.getWorldPosition(v(0,0,0));const n=s.n.clone().transformDirection(s.m.parent.matrixWorld);const f=n.dot(this.g.cam.position.clone().sub(P).normalize());return {P,n,f}}
  update(dt){this.coast(dt);const t=this.g.time;for(const s of this.S){if(s.ok){s.m.material.opacity*=.9;continue}const w=this.world(s);s.f=w.f;s.m.material.opacity+=((w.f>.38?.42+.3*Math.sin(t*2.6+s.p.x*3):0)-s.m.material.opacity)*.12}if(!this.busy&&this.S.every(s=>s.ok))this.fin()}
  move(p){this.spin(p)}
  async up(p,tap){if(!tap||this.busy)return;let b=null,d=.24;for(const s of this.S){if(s.ok||!(s.f>.3))continue;const c=this.g.scr(this.world(s).P);const q=Math.hypot((c.x-p.x)*.8,c.y-p.y);if(q<d){d=q;b=s}}if(!b)return;b.ok=true;this.busy=true;Snd.play('key',{g:.35});b.fn?.();try{if(b.say)await this.g.say(b.say)}catch{return}this.busy=false}
  hint(){const L=this.S.filter(s=>!s.ok);if(!L.length||this.busy)return null;const a=L.map(s=>({s,...this.world(s)})).sort((x,y)=>y.f-x.f)[0];return a.f>.42?{k:'tap',at:a.P}:this.turnHint(a.n)}
  end(){for(const s of this.S)s.m?.removeFromParent()}
}
/** 문질러 겉을 벗기거나 드러낸다: UV 마스크 칠하기 */
export class Rub extends Verb{
  constructor(o){super();Object.assign(this,{need:.8,ru:.05,rv:.09,amt:.5,grid:22,sound:'rub',sg:.5,auto:true,tool:null},o)}
  start(){this.cells=new Map();const G=this.grid;const A=v(0,0,0),B=v(0,0,0),C=v(0,0,0);for(const m of this.meshes){m.updateWorldMatrix(true,false);const g=m.geometry,p=g.attributes.position,u=g.attributes.uv,ix=g.index;const N=ix?ix.count:p.count;for(let i=0;i<N;i+=3){const I=[0,1,2].map(k=>ix?ix.getX(i+k):i+k);A.fromBufferAttribute(p,I[0]);B.fromBufferAttribute(p,I[1]);C.fromBufferAttribute(p,I[2]);const U=I.map(k=>[u.getX(k),u.getY(k)]);const n=B.clone().sub(A).cross(C.clone().sub(A)).normalize();const ext=Math.max(...[0,1].map(k=>Math.max(U[0][k],U[1][k],U[2][k])-Math.min(U[0][k],U[1][k],U[2][k])));const S=Math.min(26,Math.max(1,Math.ceil(ext*G*1.6)));for(let a=0;a<=S;a++)for(let b=0;b<=S-a;b++){const wa=(a+.33)/(S+1),wb=(b+.33)/(S+1),wc=1-wa-wb;if(wc<0)continue;const uu=U[0][0]*wa+U[1][0]*wb+U[2][0]*wc,vv=U[0][1]*wa+U[1][1]*wb+U[2][1]*wc;const cu=((uu%1)+1)%1*G|0,cv=((vv%1)+1)%1*G|0;const k=cv*G+cu;if(this.cells.has(k))continue;if(this.region&&!this.region((cu+.5)/G,(cv+.5)/G))continue;const nn=n.clone();if(this.flipN)nn.negate();this.cells.set(k,{m,u:uu,v:vv,p:A.clone().multiplyScalar(wa).addScaledVector(B,wb).addScaledVector(C,wc),n:nn,x:0})}}}
    this.k=0;this.snd=Snd.play(this.sound,{loop:true,g:0,at:'desk',wet:.12});this.sp=0;if(this.tool){this.T=this.g.room.hand[this.tool];if(this.T)this.T.visible=false}}
  world(c){const P=c.p.clone().applyMatrix4(c.m.matrixWorld),n=c.n.clone().transformDirection(c.m.matrixWorld);return {P,n,f:n.dot(this.g.cam.position.clone().sub(P).normalize())}}
  at(p){return this.g.cast(p,this.meshes)}
  down(p){this.on=!!this.at(p)||this.spinOK===false;this.last=null;if(this.on)this.move(p)}
  move(p){if(!this.on){if(this.spinOK!==false)this.spin(p);return}const h=this.at(p);if(!h||!h.uv){this.last=null;return}const a=[h.uv.x,h.uv.y];const b=this.last||a;let du=a[0]-b[0];if(Math.abs(du)>.5||Math.abs(a[1]-b[1])>.35){this.last=a;return}const L=Math.hypot(du/this.ru,(a[1]-b[1])/this.rv),n=Math.max(1,Math.ceil(L*2));for(let i=1;i<=n;i++)this.dab(b[0]+du*i/n,b[1]+(a[1]-b[1])*i/n,cl(L/n*1.6+.05));this.last=a;this.sp=Math.min(1,this.sp+L*.25);this.tex.needsUpdate=true;
    if(this.T){this.T.visible=true;this.T.position.copy(h.point);const c=this.g.cam.quaternion;this.T.quaternion.copy(c).multiply(new Q().setFromEuler(new THREE.Euler(...(this.tr||[-.9,.0,-.45]))));if(this.toff)this.T.position.add(v(...this.toff).applyQuaternion(this.T.quaternion))}this.dust?.(h.point)}
  dab(u,w,s){const x=this.ctx,S=x.canvas.width,H=x.canvas.height;const V1=1-w;const col=this.paint||'255,255,255';for(const o of[0,-1,1]){const cx=(u+o)*S,cy=V1*H;if(cx<-S*this.ru*2||cx>S*(1+this.ru*2))continue;x.save();x.translate(cx,cy);x.scale(1,this.rv*H/(this.ru*S));const r=this.ru*S*1.25,g=x.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${col},${this.amt*s})`);g.addColorStop(.6,`rgba(${col},${this.amt*s*.6})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(-r,-r,r*2,r*2);x.restore()}
    let hit=0;const G=this.grid;for(const c of this.cells.values()){let du=Math.abs(c.u-u);du=Math.min(du,1-du);const d=(du/this.ru)**2+((c.v-w)/this.rv)**2;if(d<1.3)c.x=Math.min(1,c.x+this.amt*s*(1.3-d*.7))}}
  update(dt){this.sp*=Math.exp(-dt*7);this.snd.gain(this.sp*this.sg,.03);this.snd.rate(.85+this.sp*.35);if(this.T&&!this.g.ptr.on)this.T.visible=false;this.coast(dt);let s=0,n=0;const D=v(0,0,0);for(const c of this.cells.values()){n++;const q=Math.min(1,c.x/.55);s+=q;if(q<.8&&this.auto)D.addScaledVector(c.n.clone().transformDirection(c.m.matrixWorld),1-q)}this.k=n?s/n:1;this.onK?.(this.k);
    if(this.auto&&!this.g.ptr.on&&D.lengthSq()>.0001&&this.k>.04){const h=this.hc();if(h&&h.f<.45){const c=this.g.cam.position.clone().sub(this.g.hold.position).normalize();const a=h.n;const ax=a.clone().cross(c);if(ax.lengthSq()>1e-5){this.g.hold.quaternion.premultiply(new Q().setFromAxisAngle(ax.normalize(),Math.min(.9*dt,a.angleTo(c))))}}}
    if(this.k>=this.need&&!this.g.ptr.on||this.k>.97)this.fin()}
  hc(){let b=null,bs=-9;for(const c of this.cells.values()){if(c.x>=.42)continue;const w=this.world(c);const s=w.f-(c.x*.5);if(s>bs){bs=s;b={...w,c}}}return b}
  hint(){const h=this.hc();if(!h)return null;if(h.f<.22)return this.spinOK===false?{k:'scrub',at:h.P,r:this.hr||.16}:this.turnHint(h.n);return {k:'scrub',at:h.P,r:this.hr||.16,n:4,t:1.2}}
  end(){this.snd.stop();if(this.T)this.T.visible=false}
}
/** 한 방향으로 끌어 여닫거나 밀어 넣는다 */
export class Pull extends Verb{
  constructor(o){super();Object.assign(this,{r:.34,k:0,sg:.5,stiff:9},o);this.t=0}
  start(){this.apply(0);if(this.sound)this.snd=Snd.play(this.sound,{loop:true,g:0,at:this.sat||'desk'})}
  A(){return this.g.scr(W(this.from))}B(){return this.g.scr(W(this.to))}
  down(p){const a=this.A(),b=this.B();const x=a.x+(b.x-a.x)*this.t,y=a.y+(b.y-a.y)*this.t;const c=this.any||Math.hypot((p.x-x)*.8,p.y-y)<this.r;this.on=c;this.o=[p.x,p.y,this.t]}
  move(p){if(!this.on){if(this.spinOK)this.spin(p);return}const a=this.A(),b=this.B(),dx=(b.x-a.x)*.8,dy=b.y-a.y,L=dx*dx+dy*dy+1e-6;this.t=cl(this.o[2]+((p.x-this.o[0])*.8*dx+(p.y-this.o[1])*dy)/L);if(this.ratchet)this.t=Math.max(this.t,this.k)}
  up(){if(!this.on)return;this.on=false;if(this.t>.8)this.t=1;else if(!this.stay)this.t=this.back??0}
  update(dt){const o=this.k;this.k+=(this.t-this.k)*(1-Math.exp(-dt*this.stiff));this.apply(this.k);const s=Math.abs(this.k-o)/Math.max(dt,1e-4);this.snd?.gain(cl(s*1.3)*this.sg,.04);this.snd?.rate(.8+cl(s)*.5);if(this.k>.985){this.apply(1);if(this.clickS)Snd.play(this.clickS,{at:this.sat||'desk',g:.8});this.fin()}}
  hint(){const a=this.A(),b=this.B();const c=[a.x+(b.x-a.x)*this.t,a.y+(b.y-a.y)*this.t];return {k:'drag',from:c,to:[c[0]+(b.x-a.x)*(1.12-this.t),c[1]+(b.y-a.y)*(1.12-this.t)],t:this.ht||1.6}}
  end(){this.snd?.stop()}
}
/** 조각을 집어 돌리고 제자리에 놓는다 */
export class Fit extends Verb{
  constructor(o){super();Object.assign(this,{snap:.42,step:Math.PI/2,axis:'y',lift:.35,plane:.2},o)}
  start(){for(const q of this.P){q.o.position.copy(q.at);q.tn=q.turn||0;q.a=q.tn*this.step;q.base=q.rot?q.rot.clone():new Q();q.pos=q.at.clone();q.ok=false;this.pose(q,1)}}
  pose(q,k){const A={x:v(1,0,0),y:v(0,1,0),z:v(0,0,1)}[this.axis];const t=q.tn*this.step;q.a+=(t-q.a)*k;q.o.quaternion.copy(q.base).multiply(new Q().setFromAxisAngle(A,q.a));q.o.position.lerp(q.pos,k)}
  wp(q,at){return this.parent.localToWorld(at.clone())}
  down(p){const L=this.P.filter(q=>!q.ok);const h=this.g.cast(p,L.map(q=>q.o));let q=null;if(h)q=L.find(x=>{let o=h.object;while(o){if(o===x.o)return true;o=o.parent}return false});if(!q){let d=.2;for(const x of L){const s=this.g.scr(this.wp(x,x.pos));const e=Math.hypot((s.x-p.x)*.7,s.y-p.y);if(e<d){d=e;q=x}}}this.c=q;if(q){Snd.play(this.pick||'drop',{at:'desk',g:.35});this.off=q.pos.clone().sub(this.loc(p,q))}}
  loc(p,q){let w;if(this.face){w=this.g.facePlane(p,this.wp(q,q.pos))}else w=this.g.plane(p,this.py??(this.parent.getWorldPosition(v(0,0,0)).y+this.plane));return w?this.parent.worldToLocal(w):q.pos.clone()}
  move(p){const q=this.c;if(!q){if(this.spinOK)this.spin(p);return}if(p.moved<.045)return;q.drag=true;const l=this.loc(p,q).add(this.off);if(!this.face)l.y=Math.max(q.to.y,q.at.y)+this.lift;q.pos.copy(l)}
  up(p,tap){const q=this.c;this.c=null;if(!q)return;if(tap||!q.drag){q.tn=(q.tn+1)%Math.round(6.2832/this.step);Snd.play('key',{at:'desk',g:.4});return}q.drag=false;const d=Math.hypot(q.pos.x-q.to.x,q.pos.z-q.to.z,this.face?q.pos.y-q.to.y:0);const alt=q.alts?.find(a=>Math.hypot(q.pos.x-a.x,q.pos.z-a.z)<this.snap);const R=Math.round(6.2832/this.step);const ok=q.anyTurn||((q.tn%R)+R)%R===(q.goal||0);const near=this.face?(()=>{const a=this.g.scr(this.wp(q,q.pos)),b=this.g.scr(this.wp(q,q.to));return Math.hypot((a.x-b.x)*.8,a.y-b.y)<(this.snapS||.13)})():d<this.snap;if((near||alt)&&ok&&(!this.order||this.order(q))){q.ok=true;q.pos.copy(alt||q.to);Snd.play(this.snd||'clack',{at:'desk',g:.8});this.onFit?.(q,this.P.filter(x=>x.ok).length)}else{if(near&&!ok){Snd.play('thud',{at:'desk',g:.3});q.wob=1}if(!this.free||Math.abs(q.pos.x)>2.1||Math.abs(q.pos.z)>2.6)q.pos.copy(q.at);else q.pos.y=q.at.y}}
  update(dt){const k=1-Math.exp(-dt*14);for(const q of this.P)this.pose(q,k);if(this.P.every(q=>q.ok)&&this.P.every(q=>q.o.position.distanceTo(q.pos)<.02)){for(const q of this.P)this.pose(q,1);this.fin()}}
  hint(){const L=this.P.filter(x=>!x.ok&&(!this.order||this.order(x)));const q=L[0];if(!q)return null;const R=Math.round(6.2832/this.step);if(!q.anyTurn&&((q.tn%R)+R)%R!==(q.goal||0))return {k:'tap',at:this.wp(q,q.pos)};const a=this.wp(q,q.pos),b=this.wp(q,this.pref?.(q)||q.to);if(!this.face){/* 끌 때는 수평면 위를 움직인다: 물건이 기울어 있어도 목표의 x,z에 닿는 화면 위치를 푼다 */const T=this.pref?.(q)||q.to,y=this.py??(this.parent.getWorldPosition(v(0,0,0)).y+this.plane),s0=this.g.scr(a),l0=this.loc({x:s0.x,y:s0.y},q);const X=T.x-(q.pos.x-l0.x),Z=T.z-(q.pos.z-l0.z);const o=this.parent.localToWorld(v(X,0,Z)),u=this.parent.localToWorld(v(X,1,Z)).sub(o);return {k:'drag',from:a,to:o.addScaledVector(u,(y-o.y)/u.y),t:1.5}}return {k:'drag',from:a,to:b,t:1.5}}
}
/** 구멍을 차례로 지나며 끈·실을 꿴다 */
export class Lace extends Verb{
  constructor(o){super();Object.assign(this,{r:.03,cap:.13,i:0,sag:.12,rad:7},o);this.L=[]}
  start(){this.m=new THREE.Mesh(new THREE.BufferGeometry(),this.mat);this.m.castShadow=true;this.m.frustumCulled=false;this.parent.add(this.m);this.L=[this.first?.clone()||this.pt(0)];if(!this.first)this.i=1;this.draw()}
  pt(i){const P=this.pts[i];return P instanceof V?P.clone():this.parent.worldToLocal(P.getWorldPosition(v(0,0,0)))}
  tipP(){return this.L[this.L.length-1]}
  down(p){this.on=this.near(p,this.parent.localToWorld(this.tipP().clone()),.36);if(this.on)this.move(p)}
  move(p){if(!this.on){if(this.spinOK)this.spin(p);return}const tw=this.parent.localToWorld(this.pt(Math.min(this.i,this.pts.length-1)));this.live=this.parent.worldToLocal(this.g.facePlane(p,tw));const s=this.g.scr(tw);if(Math.hypot((s.x-p.x)*.8,s.y-p.y)<this.cap*.62&&this.i<this.pts.length){const a=this.tipP(),b=this.pt(this.i);const mid=this.over?.(a,b,this.i);if(mid)this.L.push(...mid);this.L.push(b);this.i++;Snd.play('cloth',{at:'desk',g:.35,rate:1.7});this.onPass?.(this.i);if(this.i>=this.pts.length){this.live=null;this.on=false}}}
  up(){this.on=false;this.live=null}
  draw(){const P=this.L.slice();if(this.live){const a=this.tipP(),b=this.live;P.push(a.clone().lerp(b,.5).add(v(0,-this.sag*a.distanceTo(b)*.35,0)),b.clone())}else if(this.i<this.pts.length||this.tail){const a=this.tipP();const s=this.side||v(.4,-.1,.5);P.push(a.clone().addScaledVector(s,.4),a.clone().addScaledVector(s,.9).add(v(0,-.25,0)))}if(P.length<2)return;const c=new THREE.CatmullRomCurve3(P,false,'centripetal');this.m.geometry.dispose();this.m.geometry=new THREE.TubeGeometry(c,Math.min(420,P.length*9),this.r,this.rad)}
  update(){this.draw();if(this.i>=this.pts.length)this.fin()}
  hint(){if(this.i>=this.pts.length)return null;const a=this.parent.localToWorld(this.tipP().clone()),b=this.parent.localToWorld(this.pt(this.i));return {k:'drag',from:a,to:b,t:1.0}}
}
/** 둥글게 돌린다(태엽·바늘) */
export class Crank extends Verb{
  constructor(o){super();Object.assign(this,{turns:4,dir:-1,r:.26,a:0,both:false,per:.32},o);this.lastS=0}
  start(){this.apply(this.a);this.sw=0}
  ang(p){const c=this.g.scr(W(this.at)),as=this.g.gfx.w/this.g.gfx.h;return Math.atan2(p.y-c.y,(p.x-c.x)*as)}
  down(p){const c=this.g.scr(W(this.at));this.on=Math.hypot(p.x-c.x,p.y-c.y)<(this.reach||.75);this.l=this.ang(p)}
  move(p){if(!this.on){if(this.spinOK)this.spin(p);return}const a=this.ang(p);let d=a-this.l;d=Math.atan2(Math.sin(d),Math.cos(d));this.l=a;d*=this.dir*-1*-1;const f=d*1;if(Math.abs(d)>1.4)return;if(!this.both&&f<0)return;this.a+=f;if(this.max)this.a=Math.min(this.a,this.max);while(this.a-this.lastS>this.per){this.lastS+=this.per;this.tickS&&Snd.play(this.tickS,{at:'desk',g:this.tg??.5,rate:.95+Math.random()*.1})}if(this.a<this.lastS)this.lastS=this.a}
  update(dt){this.apply(this.a);if(this.goal!==undefined){const e=Math.abs(this.a-this.goal);if(e<(this.tol||.13)&&!this.g.ptr.on){this.a=this.goal;this.apply(this.a);this.fin()}}else if(this.a>=this.turns*6.2832)this.fin()}
  hint(){const c=W(this.at);if(this.goal!==undefined){const d=this.goal-this.a;const as=this.g.gfx.w/this.g.gfx.h;const s=this.g.scr(c);const n=d/6.2832;const r=this.r;const N=Math.max(6,Math.ceil(Math.abs(n)*18));const st=1.57;const pts=[];for(let i=0;i<=N;i++){const q=st+this.dir*d*i/N;pts.push([s.x+Math.cos(q)*r,s.y+Math.sin(q)*r*as])}return {k:'path',pts,t:Math.max(.8,Math.abs(n)*1.8)}}return {k:'circle',at:c,r:this.r,dir:this.dir,n:2,t:2.4}}
}
/** 꾹 누른다. win이 있으면 알맞을 때 놓아야 한다 */
export class Hold extends Verb{
  constructor(o){super();Object.assign(this,{t:1.8,k:0,r:.3,sg:.5},o)}
  start(){this.apply?.(0);if(this.sound)this.snd=Snd.play(this.sound,{loop:true,g:0,at:'desk'})}
  down(p){this.on=this.near(p,W(this.at),this.r);if(this.on)this.P=[p.x,p.y]}
  move(p){if(!this.on&&this.spinOK)this.spin(p)}
  up(){if(!this.on)return;this.on=false;this.g.ring(null);if(this.win){if(this.k>=this.win[0]&&this.k<=this.win[1]){this.apply?.(1);Snd.play(this.okS||'clack',{at:'desk',g:.9});this.fin()}else this.k=Math.max(0,this.k-.25)}else if(!this.keep)this.back=1}
  update(dt){if(this.on){this.k+=dt/this.t;this.snd?.gain(this.sg);this.snd?.rate(.8+this.k*.5);const s=this.P;this.g.ring({x:s[0],y:s[1]+.17},cl(this.k));if(this.win&&this.k>this.win[1]){Snd.play('squeak',{at:'desk',g:.9});this.k=.35;this.on=false;this.g.ring(null);this.onSlip?.()}if(!this.win&&this.k>=1){this.on=false;this.g.ring(null);this.fin()}}else{this.snd?.gain(0);if(!this.win&&!this.keep)this.k=Math.max(0,this.k-dt*.4)}this.apply?.(cl(this.k))}
  hint(){const f=this.win?(this.win[0]+this.win[1])/2:1.08;return {k:'hold',at:W(this.at),t:Math.max(.15,(f-this.k)*this.t)}}
  end(){this.snd?.stop();this.g.ring(null)}
}
/** 스탠드를 끌어 눕힌다: 비스듬한 빛 */
export class Rake extends Verb{
  constructor(o){super();Object.assign(this,{k:0,goal:.86,tol:.10,dw:0},o)}
  down(p){this.on=true}move(p){this.k=cl(this.k+(p.dx*(this.sx??.55)+p.dy*(this.sy??0)))}
  update(dt){this.kk=(this.kk||0)+(this.k-(this.kk||0))*(1-Math.exp(-dt*6));this.apply(this.kk);if(Math.abs(this.kk-this.goal)<this.tol){this.dw+=dt;if(this.dw>1.5)this.fin()}else this.dw=0}
  hint(){const d=this.goal-this.k;if(Math.abs(d)<this.tol*.6)return null;const x=(this.sx??.55),y=(this.sy??0),L=x*x+y*y;const X=d*x/L,Y=d*y/L;const m=Math.min(1,.8/Math.max(Math.abs(X)/1.6,Math.abs(Y),.01));return {k:'drag',from:[-X/2*m,.45-Y/2*m],to:[X/2*m,.45+Y/2*m],t:1.6}}
}
/** 누름쇠·글쇠 */
export class Press extends Verb{
  constructor(o){super();Object.assign(this,{r:.13},o)}
  down(p){let b=null,d=this.r;for(const k of this.keys){const s=this.g.scr(k.w());const e=Math.hypot((s.x-p.x)*.75,s.y-p.y);if(e<d){d=e;b=k}}if(!b){this.miss=1;return}this.miss=0;b.dn?.(1);Snd.play(this.snd||'key',{at:'desk',g:.6});this.c=b}
  move(p){if(this.miss&&this.spinOK)this.spin(p)}
  up(){if(this.c){this.c.dn?.(0);const c=this.c;this.c=null;this.on(c.id,this)}}
  hint(){const n=this.next();const k=this.keys.find(x=>x.id===n);return k?{k:'tap',at:k.w()}:null}
}
/** 종이를 등에 가까이 대어 덥힌다 */
export class Heat extends Verb{
  constructor(o){super();Object.assign(this,{G:9,need:.86},o);this.c=new Float32Array(this.G*this.G)}
  start(){this.p0=this.o.position.clone();this.tp=this.p0.clone()}
  down(p){this.on=true}
  move(p){const s=this.g.gfx.w/this.g.gfx.h;this.tp.x=cl(this.tp.x+p.dx*2.3*s*1.3,-2.4,2.6);this.tp.y=cl(this.tp.y+p.dy*2.2,this.p0.y-1.2,this.p0.y+3.2)}
  hot(){return W(this.bulb)}
  uvAt(){this.o.updateWorldMatrix(true,false);const h=this.o.worldToLocal(this.hot().clone());return [h.x/this.w+.5,h.y/this.h+.5,h.z]}
  update(dt){this.o.position.lerp(this.tp,1-Math.exp(-dt*8));const[u,w,z]=this.uvAt();const G=this.G;let s=0;for(let j=0;j<G;j++)for(let i=0;i<G;i++){const d=Math.hypot(((i+.5)/G-u)*this.w,((j+.5)/G-w)*this.h);const q=j*G+i;if(d<1.05)this.c[q]=Math.min(1,this.c[q]+dt*(1.05-d)*.62);s+=this.c[q]}const k=s/G/G;this.k=k;this.draw(this.c,G);this.onK?.(k,u>0&&u<1&&w>0&&w<1);if(k>this.need)this.fin()}
  hint(){const G=this.G;let b=null,m=.72;const[u,w]=this.uvAt();let bd=99;for(let j=0;j<G;j++)for(let i=0;i<G;i++)if(this.c[j*G+i]<.8){const d=Math.hypot((i+.5)/G-u,(j+.5)/G-w);if(d<bd){bd=d;b=[(i+.5)/G,(j+.5)/G]}}if(!b)return null;const s=this.g.gfx.w/this.g.gfx.h;const dx=(u-b[0])*this.w,dy=(w-b[1])*this.h;let X=dx/(2.3*s*1.3),Y=dy/2.2;if(Math.abs(X)<.06&&Math.abs(Y)<.06){X=0;Y=.02}const f=Math.max(1,Math.abs(X)/1.3,Math.abs(Y)/1.3);X/=f;Y/=f;return {k:'drag',from:[-X/2,-.2-Y/2],to:[X/2,-.2+Y/2],t:.8}}
}
/** 짧게 여러 번 긋는다(연필로 감기, 성냥) */
export class Stroke extends Verb{
  constructor(o){super();Object.assign(this,{need:1,len:.2,n:0,k:0,dir:[0,-1],r:.5,fast:0},o)}
  start(){this.apply?.(0,0)}
  down(p){this.on=this.near(p,W(this.at),this.r);this.a=0;this.t0=this.g.time}
  move(p){if(!this.on){if(this.spinOK)this.spin(p);return}const d=p.dx*this.dir[0]+p.dy*this.dir[1];if(d>0||this.two){const e=Math.abs(d);this.a+=e;this.k+=e;this.v=e;this.apply?.(this.k,this.n);if(this.a>this.len){const sp=this.a/Math.max(.001,this.g.time-this.t0);if(sp>=this.fast){this.a=0;this.n++;this.t0=this.g.time;this.sound&&Snd.play(this.sound,{at:this.sat||'desk',g:this.sg||.5,rate:.92+Math.random()*.16});this.onN?.(this.n)}else this.a=0}}}
  update(dt){this.idleF?.(dt);if(this.n>=this.need)this.fin()}
  hint(){const c=this.g.scr(W(this.at)),d=this.dir,L=this.hl||Math.max(.34,this.len*1.5);if(this.two){const pts=[];for(let i=0;i<7;i++){const s=i%2?1:-1;pts.push([c.x+d[0]*s*L/2,c.y+d[1]*s*L/2])}return {k:'path',pts,t:1.5}}return {k:'drag',from:[c.x-d[0]*L/2,c.y-d[1]*L/2],to:[c.x+d[0]*L/2,c.y+d[1]*L/2],t:this.ht||.45}}
}
/** 빛·돋보기를 움직여 찾는다 */
export class Seek extends Verb{
  constructor(o){super();Object.assign(this,{r:.17,dwell:1.1,cur:[0,.1]},o);this.T=this.T.map(t=>({...t,d:0}))}
  start(){this.apply(this.cur)}
  down(p){this.on=true;this.off=[this.cur[0]-p.x,this.cur[1]-p.y]}move(p){this.cur=[cl(this.off[0]+p.x,-1,1),cl(this.off[1]+p.y,-1,1)]}
  async update(dt){this.apply(this.cur);if(this.busy)return;for(const t of this.T){if(t.ok)continue;const s=this.g.scr(W(t.at));const n=Math.hypot((s.x-this.cur[0])*.7,s.y-this.cur[1])<this.r;t.d=n?t.d+dt:Math.max(0,t.d-dt);t.near?.(n,cl(t.d/this.dwell));if(t.d>this.dwell){t.ok=true;this.busy=true;Snd.play('key',{g:.35});t.fn?.();try{if(t.say)await this.g.say(t.say)}catch{return}this.busy=false;break}}if(this.T.every(t=>t.ok))this.fin()}
  hint(){const t=this.T.find(t=>!t.ok);if(!t||this.busy)return null;const s=this.g.scr(W(t.at));const c=this.cur;if(Math.hypot(s.x-c[0],s.y-c[1])<.07)return null;const dx=cl(s.x-c[0],-1.4,1.4),dy=cl(s.y-c[1],-1.4,1.4);const x0=cl(c[0],-.7,.7),y0=cl(c[1],-.7,.7);return {k:'drag',from:[x0,y0],to:[x0+dx,y0+dy],t:1.2}}
}
/** 두 손잡이로 소리를 거른다 */
export class Dials extends Verb{
  constructor(o){super();Object.assign(this,{a:.5,b:.5,i:0,dw:0,tol:.09},o)}
  start(){this.apply(this.a,this.b,0)}
  down(p){this.s=p.x<0?'a':'b';this.l=0}move(p){this[this.s]=cl(this[this.s]+p.dy*.62);this.l+=Math.abs(p.dy);if(this.l>.05){this.l=0;Snd.play('tick',{at:'desk',g:.18,rate:1.4})}}
  async update(dt){if(this.busy)return;const T=this.T[this.i];if(!T)return;const e=Math.max(Math.abs(this.a-T.a),Math.abs(this.b-T.b));const c=cl(1-e/.5);this.apply(this.a,this.b,c,this.i);if(e<this.tol){this.dw+=dt;if(this.dw>(this.dwell||2.2)){this.dw=0;this.busy=true;T.fn?.();try{if(T.say)await this.g.say(T.say)}catch{return}this.busy=false;this.i++;if(this.i>=this.T.length)this.fin()}}else this.dw=0}
  hint(){const T=this.T[this.i];if(!T||this.busy)return null;for(const[s,x]of[['a',-.5],['b',.5]]){const d=T[s]-this[s];if(Math.abs(d)>this.tol*.5){const L=cl(d/.62,-1,1);return {k:'drag',from:[x,-.1-L/2],to:[x,-.1+L/2],t:1.1}}}return null}
}
/** 접힌 천의 귀를 잡아 편다 */
export class Unfold extends Verb{
  constructor(o){super();Object.assign(this,{i:0},o)}
  start(){this.next()}
  next(){const s=this.steps[this.i];if(!s)return;s.go?.()}
  P(i){const p=this.cloth.p;return v(p[i*3],p[i*3+1],p[i*3+2])}
  down(p){const s=this.steps[this.i];if(!s)return;const w=this.P(s.v[s.v.length>>1]);this.on=this.near(p,w,.4);if(this.on)Snd.play('cloth',{at:'desk',g:.5})}
  move(p){if(!this.on)return;const s=this.steps[this.i];const w=this.g.plane(p,.55);if(!w)return;const c=this.P(s.v[s.v.length>>1]);this.tgt=w}
  up(){if(!this.on)return;this.on=false;const s=this.steps[this.i];const c=this.P(s.v[s.v.length>>1]);const d=Math.hypot(c.x-s.to.x,c.z-s.to.z);this.tgt=null;if(d<(s.snap||.8)){for(const i of s.v)this.cloth.free(i);Snd.play('cloth',{at:'desk',g:.7,rate:.8});this.settle={s,t:0};this.i++;s.fn?.();this.next()}else for(const i of s.v)this.cloth.free(i)}
  update(dt){const C=this.cloth;if(this.on&&this.tgt){const s=this.steps[this.i],m=this.P(s.v[s.v.length>>1]);const k=1-Math.exp(-dt*10);const dx=(this.tgt.x-m.x)*k,dz=(this.tgt.z-m.z)*k,dy=(.75-m.y)*k;for(const i of s.v){C.pin(i);const q=this.P(i);C.setPin(i,q.x+dx,q.y+dy,q.z+dz)}}
    if(this.settle){const S=this.settle;S.t+=dt;const m=this.P(S.s.v[S.s.v.length>>1]);if(S.t<.8)for(const i of S.s.v){const k=i*3;C.p[k]+=(S.s.to.x-m.x)*.06;C.p[k+2]+=(S.s.to.z-m.z)*.06}else this.settle=null}
    C.step(Math.min(dt,.03));if(this.i>=this.steps.length&&!this.settle)this.fin()}
  hint(){const s=this.steps[this.i];if(!s)return null;const a=this.P(s.v[s.v.length>>1]);return {k:'drag',from:a,to:s.to.clone().setY(.55),t:1.6}}
}
export {Verb,v,cl};
