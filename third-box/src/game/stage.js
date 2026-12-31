// 한 판의 상태: 카메라 시점, 손에 든 물건, 자막, 시간, 입력. 모든 대기는 취소 가능(실패하면 저장 지점으로).
import * as THREE from 'three';
import {Snd} from '../core/audio.js';import {Room} from '../world/room.js';import {Figure,Visitor,Hands} from '../world/figure.js';import {Fire,burnable} from '../world/fire.js';import {model,MAT} from '../core/assets.js';
const V=THREE.Vector3;export const v=(x,y,z)=>new V(x,y,z);const $=s=>document.querySelector(s);
export const DESK=.095;export class Abort extends Error{}
export const VIEWS={desk:{p:[0,6.0,8.0],l:[0,1.9,-1.8],f:58},work:{p:[0,5.4,6.1],l:[0,1.35,.2],f:42},door:{p:[-1,5.0,3.4],l:[-15,2.4,2],f:60},window:{p:[0,5.2,1.6],l:[0,5.6,-9.5],f:60},phone:{p:[5.0,5.4,3.4],l:[10.2,-.4,1.5],f:50},under:{p:[0,-1.9,6.6],l:[0,-5.4,-1.6],f:62},tin:{p:[5.4,6.4,6.4],l:[6.3,1.3,-.5],f:50},tray:{p:[-5.4,6.2,6.0],l:[-6.1,.5,.2],f:50},seal:{p:[0,5.4,6.1],l:[0,1.1,.2],f:44},title:{p:[1.6,4.6,8.6],l:[-.5,2.6,-2],f:56}};
export class Stage{
  constructor(gfx){this.gfx=gfx;this.scene=gfx.scene;this.cam=gfx.cam;this.room=new Room(gfx);const low=gfx.low;this.fig=new Figure(this.scene,low);this.vis=new Visitor(this.scene);this.hands=new Hands(this.scene);this.fire=new Fire(this.scene,v(6.4,.25,-.6));this.fireT=0;
    this.gen=0;this.time=0;this.waits=[];this.view='title';this.cp=v(...VIEWS.title.p);this.cl=v(...VIEWS.title.l);this.cf=56;this.camK=3.2;this.lookOff=[0,0];this.sway=1;this.hold=new THREE.Group();this.scene.add(this.hold);this.verb=null;this.item=null;this.capQ=0;this.idle=0;this.fear=0;this.fearT=0;this.speed=1;this.tick=0;this.updates=new Set();this.scares=0;this.hintOn=true;this.sealed=[];this.kept=[];
    this.box=model('cbox');this.scene.add(this.box);this.box.position.set(1.75,0,-2.0);this.box.rotation.y=-.24;this.box.scale.setScalar(.62);this.flaps(0);this.others=[];
    for(const[x,z,ry]of[[-9.4,-5.4,.3],[-5.6,-6.6,-.15]]){const b=model('cbox');b.scale.setScalar(1);b.position.set(x,-7.4,z);b.rotation.y=ry;this.scene.add(b);this.others.push(b);this.flaps(0,b)}
    this.ray=new THREE.Raycaster();this.ptr={x:0,y:0,on:false,id:null};this.bindInput();this.setAnimated();
    this.w3=new THREE.Vector3;
  }
  flaps(k,b=this.box){/* 0: 덮임. 1: 앞날개는 안으로 접고 나머지는 밖으로 젖혀 늘어뜨림 */const n=b.nodes,P=Math.PI;n.flapF.rotation.x=P-k*1.5;n.flapK.rotation.x=P-k*(P+.75);n.flapL.rotation.z=-P+k*(P+1.2);n.flapR.rotation.z=P-k*(P+1.1);n.flapL.position.y=n.flapR.position.y=2.24;b.k=k}
  setAnimated(){this.updates.clear()}
  // ---- 물건이 책상 속으로 꺼지지 않게 ----
  /** 메시마다 여러 방향의 끝점만 뽑아 두고, 가장 낮은 점이 책상보다 낮으면 그만큼 들어 올린다 */
  hull(G){if(G.userData.hull&&G.userData.hv===G.attributes.position.count)return G.userData.hull;const p=G.attributes.position,D=[];for(const x of[-1,0,1])for(const y of[-1,0,1])for(const z of[-1,0,1])if(x||y||z)D.push([x,y,z,-1e9,0]);const st=Math.max(1,p.count/6000|0);for(let i=0;i<p.count;i+=st){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);for(const d of D){const k=x*d[0]+y*d[1]+z*d[2];if(k>d[3]){d[3]=k;d[4]=i}}}G.userData.hv=p.count;return G.userData.hull=[...new Set(D.map(d=>d[4]))].map(i=>new V().fromBufferAttribute(p,i))}
  lowest(root){let m=1e9;const w=this.wq??=new V;root.updateWorldMatrix(true,true);const f=o=>{if(!o.visible||o.userData.soft||o.isSprite)return;if(o.isMesh&&!o.isInstancedMesh&&o.geometry.attributes.position?.count){for(const q of this.hull(o.geometry)){const y=w.copy(q).applyMatrix4(o.matrixWorld).y;if(y<m)m=y}}for(const c of o.children)f(c)};f(root);return m}
  keepAbove(){if(!this.item||this.view!=='work'||this.item.userData.soft)return;const y=this.lowest(this.hold);if(y<DESK)this.hold.position.y+=DESK-y}
  // ---- 시간 ----
  wait(s){const g=this.gen;return new Promise((res,rej)=>this.waits.push({t:this.time+s,res,rej,g}))}
  until(f,to=1e9){const g=this.gen;return new Promise((res,rej)=>this.waits.push({f,t:this.time+to,res,rej,g}))}
  abort(){this.gen++;const w=this.waits;this.waits=[];for(const x of w)x.rej(new Abort);this.verb?.end?.();this.verb=null;this.capGen=(this.capGen||0)+1;$('#cap').className='';$('#tip').className='';this.actsOff();this.updates.clear();Snd.endAll();this.fireT=0;this.fig.hide();this.vis.hide();this.hands.root.visible=false;this.fearT=0;this.clearItem();for(const n in this.room.hand)this.room.hand[n].visible=false}
  tween(s,f,ease=x=>x*x*(3-2*x)){const t0=this.time;const g=this.gen;return new Promise((res,rej)=>{this.waits.push({f:()=>{const k=Math.min(1,(this.time-t0)/s);f(ease(k));return k>=1},t:1e9,res,rej,g})})}
  update(dt){
    dt*=this.speed;this.time+=dt;this.tick++;const w=this.waits;this.waits=[];for(const x of w){let ok=false;try{ok=x.f?x.f():false}catch(e){console.error(e);ok=true}if(ok||this.time>=x.t)x.res(ok);else this.waits.push(x)}
    for(const u of[...this.updates])if(u(dt)===false)this.updates.delete(u);
    this.room.view=this.view;if(this.pl){this.pl.intensity+=((this.view==='phone'?5:0)-this.pl.intensity)*Math.min(1,dt*2)}this.room.update(dt);this.fig.update(dt);this.vis.update(dt);this.hands.update(dt);this.fire.update(dt,this.fireT);
    if(this.verb){this.idle+=dt;this.verb.update?.(dt);this.hintUI(dt)}else $('#ghostf').style.opacity=0;this.keepAbove();
    this.camera(dt);this.fear+=(this.fearT-this.fear)*(1-Math.exp(-dt*1.4));this.gfx.fx.fear=Math.min(1,this.fear);if(this.view!=='title')Snd.mood(this.fear,this.time);
  }
  camera(dt){const W=this.camOv||VIEWS[this.view];const k=1-Math.exp(-dt*this.camK);const a=this.gfx.w/this.gfx.h;const wide=Math.max(0,a-.5);this.cp.lerp(this.w3.set(...W.p),k);this.cl.lerp(this.w3.set(...W.l),k);this.cf+=((W.f+Math.max(0,.46-a)*60)-this.cf)*k;
    const t=this.time,s=this.sway*(1+this.fear*1.5);const lx=this.lookOff[0],ly=this.lookOff[1];this.cam.position.set(this.cp.x+Math.sin(t*.43)*.035*s,this.cp.y+Math.sin(t*.95)*.028*s,this.cp.z+Math.sin(t*.31)*.02*s);this.w3.copy(this.cl);const d=this.w3.clone().sub(this.cam.position),L=d.length();const r=v(0,1,0).cross(d).normalize();this.w3.addScaledVector(r,-lx*L*.5).y+=ly*L*.5;this.cam.up.set(Math.sin(t*.37)*.0035*s,1,0);if(Math.abs(this.cam.fov-this.cf)>.01){this.cam.fov=this.cf;this.cam.updateProjectionMatrix()}this.cam.lookAt(this.w3);this.cam.updateMatrixWorld();
    const f=this.w3.sub(this.cam.position).normalize();Snd.listener(this.cam.position,f,this.cam.up);const fx=this.gfx.fx;const fd=this.focus??L;fx.focus+=(fd-fx.focus)*(1-Math.exp(-dt*5));fx.aperture+=((this.view==='work'||this.view==='seal'?.62:.34)-fx.aperture)*k}
  go(view,k=3.2){if(this.view===view&&!this.camOv)return;const away=this.view===this.home&&view!==this.home,back=view===this.home&&this.view!==view;if(away)this.savedOv=this.camOv;this.prev=this.view;this.view=view;this.camOv=back?this.savedOv||null:null;if(back)this.savedOv=null;this.camK=k;this.lookOff=[0,0];this.onView?.(view);this.edges()}
  edges(){const on=this.edgeOn&&!this.locked;const w=this.view==='work'||this.view==='desk';for(const e of document.querySelectorAll('.edge')){const b=e.id==='eB';e.classList.toggle('on',!!on&&(b?!w:w))}}
  // ---- 글 ----
  say(s,{t,cls='',wait=true,hold=false}={}){const c=$('#cap');const id=this.capGen=(this.capGen||0)+1;c.textContent=s;c.className='on '+cls;this.lastCap=s;(this.log??=[]).push(s);const d=t??(1.8+s.length*.108);const p=hold?Promise.resolve():this.wait(d).then(()=>{if(this.capGen===id)c.className=cls});p.catch(()=>{});return wait?p:Promise.resolve()}
  hush(){this.capGen=(this.capGen||0)+1;$('#cap').className=''}
  tip(s){const t=$('#tip');if(!s){t.className='';return}t.textContent=s;t.className='on';const id=this.tipG=(this.tipG||0)+1;this.wait(7).then(()=>{if(this.tipG===id)t.className=''}).catch(()=>{})}
  acts(list,{holdT=0}={}){const a=$('#acts');a.innerHTML='';this.actList=list;return new Promise((res,rej)=>{const g=this.gen;const done=i=>{if(this.gen!==g||this.actList!==list)return;this.actsOff();res(i)};list.forEach((s,i)=>{const b=document.createElement('button');b.innerHTML='<span></span>';b.firstChild.textContent=s;a.append(b);if(!holdT){b.onclick=()=>{Snd.play('key',{g:.5});done(i)}}else{let on=false,p=0;const st=e=>{e.preventDefault();if(on)return;on=true;const f=dt=>{if(!on||this.gen!==g||this.actList!==list){b.style.setProperty('--p',0);return false}p+=dt/holdT;b.style.setProperty('--p',Math.min(1,p));if(p>=1){done(i);return false}};p=0;this.updates.add(f)};b.addEventListener('pointerdown',st);for(const q of['pointerup','pointerleave','pointercancel'])b.addEventListener(q,()=>on=false);b.oncontextmenu=e=>e.preventDefault()}});this.actPick=done;a.classList.add('on');document.body.classList.add('asking');this.waits.push({f:()=>this.actList!==list,t:1e9,res:()=>res(-1),rej,g})})}
  actsOff(){this.actList=null;document.body.classList.remove('asking');$('#acts').className=''}
  black(on,t=.8){const b=$('#black');b.style.transitionDuration=t/Math.max(1,this.speed)+'s';b.classList.toggle('on',on);return this.wait(t)}
  async card(h,s='',t=3.2){const c=$('#card');c.innerHTML='';const b=document.createElement('div');const x=document.createElement('b');x.textContent=h;b.append(x);if(s){const m=document.createElement('small');m.textContent=s;b.append(m)}c.append(b);c.classList.add('on');await this.wait(t);c.classList.remove('on');await this.wait(1.2)}
  // ---- 입력 ----
  bindInput(){const c=this.gfx.r.domElement;const P=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2]};
    c.addEventListener('pointerdown',e=>{e.preventDefault();if(this.ptr.on)return;this.ptr.id=e.pointerId;try{c.setPointerCapture(e.pointerId)}catch{}const[x,y]=P(e);this.down(x,y)});c.addEventListener('pointermove',e=>{if(!this.ptr.on||e.pointerId!==this.ptr.id)return;const[x,y]=P(e);this.move(x,y)});const u=e=>{if(!this.ptr.on||e.pointerId!==this.ptr.id)return;const[x,y]=P(e);this.up(x,y)};c.addEventListener('pointerup',u);c.addEventListener('pointercancel',u);
    for(const n of['touchstart','touchmove','gesturestart','contextmenu','dblclick'])document.addEventListener(n,e=>{if(!e.target.closest?.('input,button,label'))e.preventDefault()},{passive:false});
    for(const e of document.querySelectorAll('.edge'))e.addEventListener('click',()=>{Snd.play('cloth',{g:.12,rate:1.3});this.turn(e.dataset.v)})}
  turn(v){if(!this.edgeOn||this.locked)return;this.go(v==='back'?(this.home||'work'):v)}
  down(x,y){const p=this.ptr;Object.assign(p,{on:true,x,y,dx:0,dy:0,sx:x,sy:y,t:this.time,moved:0});this.idle=0;const w=this.view==='work'||this.view===this.home||this.view==='seal'||this.view==='tin'||this.view==='tray';if(this.tapView&&!w){this.tapView(x,y);return}if(w||this.verb?.anyView)this.verb?.down?.(p)}
  move(x,y){const p=this.ptr;p.dx=x-p.x;p.dy=y-p.y;p.x=x;p.y=y;p.moved+=Math.hypot(p.dx,p.dy);this.idle=0;const w=this.view==='work'||this.view===this.home||this.view==='seal'||this.view==='tin'||this.view==='tray';if(w||this.verb?.anyView)this.verb?.move?.(p);else{this.lookOff[0]=Math.max(-.35,Math.min(.35,this.lookOff[0]-p.dx*.25));this.lookOff[1]=Math.max(-.3,Math.min(.3,this.lookOff[1]-p.dy*.25))}}
  up(x,y){const p=this.ptr;p.on=false;p.x=x;p.y=y;this.idle=0;const tap=p.moved<.05&&this.time-p.t<.6*Math.max(1,this.speed);this.verb?.up?.(p,tap)}
  cast(p,objs,rec=true){this.ray.setFromCamera({x:p.x,y:p.y},this.cam);return this.ray.intersectObjects(Array.isArray(objs)?objs:[objs],rec).find(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent}return true})||null}
  plane(p,y=0,out=v(0,0,0)){this.ray.setFromCamera({x:p.x,y:p.y},this.cam);const r=this.ray.ray;const t=(y-r.origin.y)/r.direction.y;return t>0&&t<60?r.at(t,out):null}
  facePlane(p,at,out=v(0,0,0)){this.ray.setFromCamera({x:p.x,y:p.y},this.cam);const n=this.cam.getWorldDirection(v(0,0,0));const d=at.clone().sub(this.ray.ray.origin).dot(n)/this.ray.ray.direction.dot(n);return this.ray.ray.at(d,out)}
  scr(w){const q=w.clone().project(this.cam);return {x:q.x,y:q.y,z:q.z}}
  // ---- 손짓 안내(시험용 자동 조작과 같은 자료) ----
  hintUI(dt){const g=$('#ghostf');const on=this.hintOn&&!this.ptr.on&&this.idle>11&&(this.view==='work'||this.view===this.home||this.view==='seal'||this.view==='tin'||this.view==='tray');if(!on){g.style.opacity=0;this.hg=null;return}
    if(!this.hg||this.hg.t>=this.hg.path.d){const h=this.verb.hint?.();this.hg=h?{path:this.gesture(h),t:0}:null;if(!this.hg)return}
    const G=this.hg;G.t+=dt/this.speed;const q=G.path.at(Math.min(1,G.t/G.path.d));const x=(q[0]+1)/2*this.gfx.w,y=(1-q[1])/2*this.gfx.h;const f=G.t/G.path.d;g.style.transform=`translate(${x}px,${y}px) scale(${f<.12?1.5-f*4:1})`;g.style.opacity=Math.min(.9,f*8,(1-f)*6)}
  gesture(h){const S=w=>{if(Array.isArray(w))return w;const s=this.scr(w);return [s.x,s.y]};if(h.k==='tap'){const a=S(h.at);return {d:1.0,at:()=>a,k:'tap'}}if(h.k==='hold'){const a=S(h.at);return {d:h.t||1.6,at:()=>a,k:'hold'}}
    if(h.k==='drag'){const a=S(h.from),b=S(h.to);return {d:h.t||1.5,at:u=>{const e=u*u*(3-2*u);return [a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e]},k:'drag'}}
    if(h.k==='path'){const P=h.pts.map(S);return {d:h.t||P.length*.35,at:u=>{const f=u*(P.length-1),i=Math.min(P.length-2,f|0),w=f-i;return [P[i][0]+(P[i+1][0]-P[i][0])*w,P[i][1]+(P[i+1][1]-P[i][1])*w]},k:'drag'}}
    if(h.k==='circle'){const c=S(h.at),r=h.r||.2,n=h.n||1.5,s=h.dir||-1,a=this.gfx.w/this.gfx.h;return {d:h.t||1.6*n,at:u=>[c[0]+Math.cos(1.57+s*u*n*6.283)*r,c[1]+Math.sin(1.57+s*u*n*6.283)*r*a],k:'drag'}}
    if(h.k==='scrub'){const c=S(h.at),r=h.r||.2;return {d:h.t||1.8,at:u=>[c[0]+Math.sin(u*(h.n||5)*6.283)*r,c[1]+(u-.5)*r*1.1],k:'drag'}}}
  ring(p,k){const r=$('#ring');if(!p){r.style.opacity=0;return}r.style.opacity=1;r.style.transform=`translate(${(p.x+1)/2*this.gfx.w}px,${(1-p.y)/2*this.gfx.h}px)`;r.style.setProperty('--o',163.4*(1-k))}
  // ---- 동작 실행 ----
  async do(verb){this.verb=verb;this.idle=0;this.hg=null;verb.g=this;await verb.start?.();if(verb.tip)this.tip(verb.tip);await this.until(()=>verb.done);verb.end?.();if(this.verb===verb)this.verb=null;$('#tip').className='';return verb}
  // ---- 물건 ----
  clearItem(){this.savedOv=null;if(this.item){this.hold.remove(this.item);this.item.userData.dispose?.()}this.item=null;for(const c of[...this.hold.children])this.hold.remove(c);this.hold.position.set(0,0,0);this.hold.quaternion.identity();this.hold.scale.setScalar(1);this.focus=undefined;this.lampHome()}
  setItem(o,pos,rot,s=1){this.item=o;this.lampHome();o.scale.multiplyScalar(s);this.hold.add(o);this.hold.position.copy(pos);this.hold.quaternion.setFromEuler(rot||new THREE.Euler());this.homeP=pos.clone();this.homeQ=this.hold.quaternion.clone()}
  poseTo(pos,rot,t=.9){const p0=this.hold.position.clone(),q0=this.hold.quaternion.clone(),q1=rot instanceof THREE.Quaternion?rot:new THREE.Quaternion().setFromEuler(rot);return this.tween(t,k=>{this.hold.position.lerpVectors(p0,pos,k);this.hold.quaternion.slerpQuaternions(q0,q1,k)})}
  lampTo(h,a){const l=this.room.lamp;l.tHead.copy(h);l.tAim.copy(a)}lampHome(){if(this.item)this.lampTo(v(-2.0,4.45,.75),v(.12,1.35,.45));else this.lampTo(v(-1.7,4.7,-1.9),v(.15,0,.7))}
  lampFront(){this.lampTo(v(-1.9,4.35,1.15),v(.1,1.6,.6))}
  async scare(f){if(this.scares>=3)return false;this.scares++;this.onScare?.(this.scares);await f();return true}
}
export {burnable,THREE,Snd,model,MAT};
