// 자동 완주기: 화면의 손짓 안내와 같은 자료(hint)를 읽어 실제 입력 경로(down/move/up)로 조작한다.
const SAFE={'대답한다':1,'스탠드를 내린다':0,'커튼을 친다':0,'열었다고 한다':0,'주워서 버린다':0,'이름을 마저 읽어 준다':1};
window.Bot=class{
  constructor(P={}){this.P={fate:()=>0,pick:()=>undefined,ignore:[],dt:1/30,limit:200,...P};this.G=null;this.log=[];this.caps=[];this.verbs=[];this.cool=0;this.t0=0;this.peak=0}
  flush(){return new Promise(r=>{const c=this.ch??=new MessageChannel;c.port1.onmessage=()=>r();c.port2.postMessage(0)})}
  async run(stop,max=1e9){const {g,f}=T;this.start=g.time;let n=0;while(!stop()&&g.time-this.start<max){const dt=this.P.dt;g.update(dt);if(n%2===0)g.scene.updateMatrixWorld();for(let i=0;i<3;i++)await 0;if(n%3===0)await this.flush();this.act(dt);n++;if(window.__err)return {err:window.__err};if(this.stuck)return {stuck:this.stuck}}return {t:g.time-this.start}}
  act(dt){const {g,f}=T,H=this.P.human;if(g.lastCap!==this.lc||(g.log?.length||0)!==this.ll){this.lc=g.lastCap;this.ll=g.log?.length||0;if(g.lastCap)this.caps.push(g.lastCap)}
    const v=g.verb;if(v!==this.v){if(this.v)this.verbs.push([f.S?.key||f.s?.ch+'-'+f.s?.i,this.v.constructor.name,+(g.time-this.vt).toFixed(1)]);this.v=v;this.vt=g.time;if(H&&v)this.cool=Math.max(this.cool,H.look);this.G=null;if(g.ptr.on)g.up(g.ptr.x,g.ptr.y)}
    if(v&&g.time-this.vt>this.P.limit&&!f.offer){this.stuck={at:f.s.ch+'-'+f.s.i,verb:v.constructor.name,view:g.view,hint:JSON.stringify(v.hint?.()),cap:g.lastCap};return}
    this.cool-=dt;if(this.cool>0)return;
    if(this.G){const G=this.G;G.t+=dt/(G.p.k==='drag'&&H?.slow||1);const p=G.p.at(Math.min(1,G.t/G.p.d));if(G.p.k==='drag')g.move(p[0],p[1]);if(G.t>=G.p.d||g.verb!==G.v||g.actList){const q=G.p.at(1);g.up(...(G.p.k==='drag'?q:p));this.G=null;this.cool=H?H.rest:.25}return}
    if(g.actList){const L=g.actList;if(H&&this.al!==L){this.al=L;this.cool=H.choose;return}const i=this.P.pick(L,f)??SAFE[L[0]]??(L[0]==='돌려준다'?this.P.fate(f.s.ch,f.s.i,f):0);this.cool=.8;if(i>=0){this.log.push(L[i]);g.actPick(i)}return}
    const want=f.offer&&!this.P.ignore.includes(f.offer.list[0])?f.offer.view:(g.room.hs.shake&&!f.offer?'phone':null);
    if(want&&g.view!==want&&g.edgeOn&&!g.locked){if(!(this.P.lag>0&&(this.lg=(this.lg||0)+dt)<this.P.lag)){this.lg=0;g.turn(want);this.cool=.7}return}
    if(!want&&g.edgeOn&&!g.locked&&['door','phone','window','under'].includes(g.view)&&g.view!==g.home&&!g.camOv&&(v||g.time-(this.bk||0)>3)){this.bk=g.time;g.turn('back');this.cool=.7;return}
    if(v){const h=v.hint?.();if(!h){this.cool=.15;return}const p=g.gesture(h);if(p.k==='tap')p.d=.12;const a=p.at(0);if(a.some(x=>!isFinite(x))){this.stuck={nan:1,verb:v.constructor.name};return}this.G={p,t:0,v};g.down(a[0],a[1])}}
};
