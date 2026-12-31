import {Gfx} from './core/gfx.js';import {loadAll,TEX} from './core/assets.js';import {Snd} from './core/audio.js';import {Save} from './core/save.js';import {Stage,VIEWS,THREE} from './game/stage.js';import {Flow} from './game/flow.js';import {shoeModel} from './game/c1.js';import {model} from './core/assets.js';
const $=s=>document.querySelector(s),opt=Save.opt();const auto=(navigator.deviceMemory&&navigator.deviceMemory<=3)||false;const low=opt.low??auto;const TEST=location.hash.startsWith('#t');
let gfx,g,f,paused=true,inGame=false,last=0;
function fatal(s){const l=$('#load');l.hidden=false;l.textContent=s}
async function boot(){
  try{gfx=new Gfx($('#c'),low)}catch(e){fatal('이 브라우저에서는 3D 화면을 열 수 없습니다.');return}
  const fit=()=>gfx.resize(innerWidth,innerHeight);fit();addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,300));
  $('#c').addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);setTimeout(()=>location.reload(),600)});
  const fonts=document.fonts?Promise.all(['40px NanumPen','40px Gowun','700 40px Gowun'].map(x=>document.fonts.load(x,'가선영').catch(()=>{}))):0;
  try{await Promise.all([loadAll(gfx,p=>$('#load b').textContent=Math.round(p*100)),fonts])}catch(e){console.error(e);fatal('불러오지 못했습니다. 연결을 확인하고 새로 고쳐 주세요.');return}
  g=new Stage(gfx);f=new Flow(g);g.flow=f;const r=g.room;r.silA=TEX.sil_figA;r.silC=TEX.sil_figC;
  r.mkShoe=q=>{const o=shoeModel(false,null);o.scale.set(q,1,1);return o};r.bowl=model('bowl');r.bowl.scale.setScalar(.8);r.bowl.visible=false;for(const k of['bowl','lid_m','bowl_base'])r.bowl.nodes[k].material=r.bowl.nodes.lid_in.material;g.scene.add(r.bowl);
  g.vlight=new THREE.PointLight(0xa8b8cc,0,14,1.6);g.scene.add(g.vlight);g.pl=new THREE.PointLight(0xffc890,0,9,1.6);g.pl.position.set(6.6,4.2,3.6);g.scene.add(g.pl);
  // 처음 나타날 때 끊기지 않도록 미리 그려 둔다
  g.fig.show(0,3,-5);g.vis.show(3,-7,-5);g.hands.root.visible=true;try{await gfx.r.compileAsync(gfx.scene,gfx.cam)}catch{}if(!TEST)gfx.render(.016);g.fig.hide();g.vis.hide();g.hands.root.visible=false;
  g.hintOn=opt.hint!==false;$('#hint').checked=g.hintOn;$('#low').checked=low;$('#vol').value=opt.vol??80;$('#bri').value=opt.bri??100;Snd.volume((opt.vol??80)/100);Snd.preload();gfx.fx.exposure=(opt.bri??100)/100;
  title();if(!TEST){last=performance.now();requestAnimationFrame(loop)}
}
function title(){inGame=false;paused=false;Snd.suspend();document.body.classList.remove('play');$('#black').classList.remove('on');$('#title').classList.remove('off');$('#menu').hidden=true;$('#load').hidden=true;$('#card').classList.remove('on');const s=Save.load();$('#cont').hidden=!s;$('#new').hidden=false;$('#note').hidden=false;g.view='title';g.camOv=null;g.cp.set(...VIEWS.title.p);g.cl.set(...VIEWS.title.l);const n=(Save.opt().ends||[]).length;$('#note').firstChild.textContent=n?`세 가지 끝 가운데 ${n}가지를 보았습니다. 이어서 하면 마지막 문 앞에서 다시 고를 수 있습니다.`:'헤드폰을 쓰면 소리의 방향이 들립니다.'}
let arm=0;async function start(cont){if(!cont&&Save.load()&&!arm){arm=1;$('#new').textContent='저장을 지우고 처음부터';setTimeout(()=>{arm=0;$('#new').textContent='처음부터'},3500);return}
  arm=0;$('#new').textContent='처음부터';try{await Snd.init();Snd.resume()}catch(e){console.error(e)}if(!cont)Save.clear();$('#title').classList.add('off');document.body.classList.add('play');$('#black').classList.add('on');inGame=true;paused=false;
  try{navigator.wakeLock?.request('screen').catch(()=>{})}catch{}f.ended=null;f.start(cont).then?.(()=>{});}
f_done();function f_done(){const t=setInterval(()=>{if(f&&inGame&&f.ended&&f.idle){f.idle=false;f.stop();title()}},300)}
function pause(on){if(!inGame||paused===on)return;paused=on;$('#menu').hidden=!on;if(on)Snd.suspend();else{Snd.resume();last=performance.now()}}
function loop(t){requestAnimationFrame(loop);if(document.hidden||paused&&inGame)return;const dt=Math.min(.05,Math.max(.001,(t-last)/1000));const real=(t-last)/1000;last=t;g.update(dt);gfx.render(dt);gfx.adapt(real);if(gfx.q<=.5&&gfx.ft>34&&opt.low===undefined&&!low){opt.low=true;Save.opt({low:true})}}
$('#cont').onclick=()=>start(true);$('#new').onclick=()=>start(false);$('#pause').onclick=()=>pause(true);$('#res').onclick=()=>pause(false);
$('#quit').onclick=()=>{f.stop();title()};$('#vol').oninput=e=>{Snd.volume(e.target.value/100);Save.opt({vol:+e.target.value})};$('#bri').oninput=e=>{gfx.fx.exposure=e.target.value/100;Save.opt({bri:+e.target.value});gfx.render(.016)};$('#low').onchange=e=>{opt.low=e.target.checked;Save.opt({low:e.target.checked})};$('#hint').onchange=e=>{g.hintOn=e.target.checked;Save.opt({hint:g.hintOn})};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(inGame)pause(true);else Snd.suspend()}});addEventListener('pagehide',()=>pause(true));addEventListener('keydown',e=>{if(e.key==='Escape')pause(!paused)});
boot().then(()=>{if(TEST)window.T={g,f,gfx,Snd,Save,THREE,start,pause,title,get paused(){return paused}}});
