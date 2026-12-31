// 작업 중에 생기는 일. 멈추고 대응할지, 계속할지는 플레이어가 정한다.
import {THREE,Snd,E,Qe,K,v} from './kit.js';import {Abort} from './stage.js';
const wrong={cls:'wrong'};
// 지정한 시점에서만 선택지를 보인다. 시간이 다 되면 -1.
export function choose(f,view,list,to=1e9){const g=f.g;let pick=null,mine=null;const u=()=>{if(pick!==null)return false;if(g.view===view&&!g.actList){mine=list;const L=[...list];mine=L;g.acts(L).then(i=>{if(i>=0)pick=i}).catch(()=>{})}else if(g.view!==view&&mine&&g.actList===mine)g.actsOff()};g.updates.add(u);f.offer={view,list};return g.until(()=>pick!==null,to).then(()=>{g.updates.delete(u);f.offer=null;if(pick===null){if(mine&&g.actList===mine)g.actsOff();return -1}return pick})}
const call=(f,lines,o={})=>(async()=>{const g=f.g,L=g.locked;g.locked=true;g.edges();for(const l of lines){if(l[0]==='>'){await g.say(l.slice(1));continue}Snd.say(l,{at:'phone',band:1,g:.8,v:{f0:o.f0||232}});await g.say(l,{cls:'voice'})}g.locked=L;g.edges()})();
const pickup=async(f)=>{const g=f.g;Snd.end('ring',.05);g.room.hs.shake=0;Snd.play('lift',{at:'phone',g:.9});g.room.hs.t=1;await g.wait(.7)};const hang=async f=>{const g=f.g;g.room.hs.t=0;Snd.play('lift',{at:'phone',g:.8,rate:.85});await g.wait(.6)};
const ringing=f=>{f.g.room.hs.shake=1;const g=f.g;let t=0;const u=dt=>{if(!g.room.hs.shake)return false;t-=dt;if(t<=0){t=3.4;f.rh=Snd.play('ring',{at:'phone',g:.75});}};g.updates.add(u)};
const quiet=f=>{f.g.room.hs.shake=0;f.rh?.stop(.1)};
const knock=(k,at='door',g=1)=>Snd.play(k,{at,g});
const moan=(f,text,at='door',o={})=>{Snd.say(text,{at,g:o.g||.8,wet:.5,v:{f0:o.f0||168,whisper:.72,rate:.72,shake:1}});return f.g.say(text,{...wrong,wait:o.wait??true,t:o.t})};
export const phone={call,pickup,hang,ringing,quiet};
export async function phoneCall(f,{lines,view=true}){const g=f.g;ringing(f);const i=await choose(f,'phone',['받는다'],1e9);quiet(f);await pickup(f);await call(f,lines);return i}

export async function intro(f){const g=f.g;g.edgeOn=false;g.edges();g.view='desk';await g.wait(1.6);await g.say('밤 열한 시. 오늘은 한 집 것만 하면 된다.');await g.say('상자 셋. 그런데 이 집에서 죽은 사람은 둘뿐이다.');
  await g.wait(.6);ringing(f);g.home='desk';g.edgeOn=true;g.edges();g.tip('가장자리의 글자를 짚으면 고개를 돌린다');await g.until(()=>g.view==='phone');await choose(f,'phone',['받는다']);quiet(f);g.locked=true;g.edges();await pickup(f);
  await call(f,['늦게까지 죄송해요. 상자 세 개, 다 갔죠?','돌아가신 분들 거예요. 엄마하고, 오빠요.','>세 번째 상자는 누구 것인지 물었다.','…그건 맨 나중에 하세요.','돌려줄 건 돌려주시고요. 태울 건 태우고, 애매하면 그냥 봉해 주세요.','아, 큰언니 물건도 섞였을 거예요. 어릴 때 물에 빠져 죽었어요.']);await hang(f);g.locked=false;g.edges();g.tip('작업대로 돌아간다');await g.until(()=>g.view==='desk',14);g.go('desk')}

export const during={
  async shoe(f,S){const g=f.g;await g.wait(2);ringing(f);const i=await choose(f,'phone',['받는다'],26);quiet(f);if(i<0){f.s.fl.missed=1;return}await pickup(f);await call(f,['저, 혹시 신발 나왔어요? 하얀 거요.','그건 보지 말고 태워 주세요.']);f.s.fl.askShoe=1;await hang(f);await g.say('신발 얘기는 꺼낸 적이 없다.')},
  async cloth(f,S){const g=f.g;await g.wait(5);await under(f,1)},
  async sew(f,S){const g=f.g;await g.wait(4);await door2(f)},
  async pig(f,S){const g=f.g;await g.wait(6);if(Object.values(f.s.fate).includes('s')){Snd.play('box3',{at:[7,1,-1],g:.9});await g.wait(2.6);await g.say('묶어 둔 것 안에서 두드린다. 세 번.',{wait:true});}else{Snd.play('steps',{at:[-14,-5,9],g:.6,lp:900});await g.wait(3)}},
  async lamp(f,S){await windowFace(f)},
};
export const after={
  // 문단속. 이 빗장은 마지막에 다시 만진다.
  async bowl(f){const g=f.g;Snd.play('creakS',{at:'door',g:.8});g.room.doorT=-.16;await g.wait(1.4);await g.say('문이 덜 닫혔다. 바람이 들어온다.');await choose(f,'door',['문을 닫고 빗장을 건다'],40);g.room.doorT=0;Snd.play('creakS',{at:'door',g:.7});await g.wait(.7);Snd.play('iron',{at:'door',g:.9});await g.wait(.9);await g.say('걸었다. 아침까지 열 일은 없다.');g.go('desk');await g.wait(1)},
  // 떨어진 밥
  async chest(f){const g=f.g;await g.say('저녁을 걸렀다. 도시락을 열어 몇 술 뜬다.');Snd.play('ceramic',{at:'desk',g:.4});await g.wait(1.6);Snd.play('rice',{at:'under',g:.6});await g.say('밥 한 덩이가 책상 밑으로 떨어졌다.');const i=await choose(f,'under',['주워서 버린다','나중에 치운다'],22);if(i===0){f.s.fl.rice='up';await g.wait(.6);Snd.play('cloth',{at:'under',g:.4});await g.say('주워서 휴지에 쌌다. 바닥이 이상하게 차다.');g.go('desk');await g.wait(1.2)}else{f.s.share++;f.s.fl.rice='left';if(g.view==='under')g.go('desk');await g.wait(3);Snd.play('chew',{at:'under',g:.5});await g.wait(2.6);await g.say('책상 밑에서 무슨 소리가 났다. 다시 보니 밥이 없다.')}},
  // 불이 나간 동안
  async bill(f){const g=f.g,l=g.room.lamp;await g.wait(1);l.flick=1.2;Snd.play('buzz',{at:'lamp',g:.5});await g.wait(1.2);l.flick=0;l.on=0;Snd.play('click',{at:'lamp',g:.7});g.fearT=.35;await g.wait(1.8);g.edgeOn=false;g.edges();g.say('전구가 풀렸다. 더듬어 조인다.',{wait:false});let k0=0,st=0;const sealed=Object.values(f.s.fate).includes('s');
    await g.do(new K.Hold({at:()=>l.head,t:7,r:.6,sound:'squeak',sg:.12,apply:k=>{if(k>.22&&st<1){st=1;Snd.play('drag',{at:[-7,-5,3],g:.5})}if(k>.5&&st<2){st=2;Snd.play(sealed?'box3':'drag',{at:sealed?[7,1,-1]:[-2,-5,4],g:.7})}if(k>.78&&st<3){st=3;Snd.play('breath',{at:'behind',g:.7})}},tip:'꾹 눌러 전구를 조인다'}));l.on=1;l.flick=.25;Snd.play('click',{at:'lamp',g:.8});await g.wait(.5);l.flick=0;g.fearT=0;await g.wait(.8);await g.say('방은 그대로다. 의자가 조금 돌아가 있던가.')},
  // 구청 당직실
  async note(f){const g=f.g;await g.wait(1);ringing(f);const i=await choose(f,'phone',['받는다'],24);quiet(f);if(i<0){f.s.fl.office=0;return}f.s.fl.office=1;await pickup(f);await call(f,['구청 당직실입니다. 표재국 씨 유품이 그리로 갔죠?','찾으러 가실 분이 계셔서 주소를 알려 드렸어요.'],{f0:128});const j=await choose(f,'phone',['누구냐고 묻는다','알겠다고 한다']);if(j===0){await call(f,['가족이라고 하셨는데… 서류에는 없는 분으로 나오네요.','어쨌든 비가 와서 늦으신대요.'],{f0:128})}else await call(f,['비가 와서 늦으신대요. 부탁드립니다.'],{f0:128});await hang(f);g.go('desk');await g.wait(.6)},
  // 이름을 따라 읽는다
  async label(f){const g=f.g;await g.wait(1.6);g.fearT=.25;await moan(f,'표… 선…','under',{t:3});await g.wait(1.2);await moan(f,'선…','under',{t:2.4});const i=await choose(f,'under',['이름을 마저 읽어 준다','입을 다문다'],24);if(i===0){f.s.share++;f.s.fl.name=1;await g.say('“영.”');Snd.play('chew',{at:'under',g:.9});await g.wait(1.4);await moan(f,'영.','under',{t:2});await g.say('받아 갔다. 이제 저것도 그 글자를 안다.')}else{await moan(f,'선… 선…','under',{t:2.6});await g.say('거기서 더 나아가지 못한다. 주지 않으면 갖지 못하는 것 같다.')}g.fearT=0;g.go('desk');await g.wait(1)},
  // 그날 밤의 세 번째 숨
  async tape2(f){const g=f.g;await g.wait(1.2);ringing(f);const i=await choose(f,'phone',['받는다'],26);quiet(f);if(i<0){f.s.fl.third=0;return}await pickup(f);await call(f,['아직 안 끝났어요? 뭘 그렇게 오래 보세요.']);const j=await choose(f,'phone',['숨소리가 셋이었다고 한다','다 끝나 간다고 한다']);if(j===0){f.s.fl.third=1;await g.wait(1.6);await call(f,['…저 그때 열여섯이었어요.','엄마가 빗장을 잡고, 오빠가 저를 봤어요. 제가 고개를 저었어요.']);await g.say('전화기 너머에서 오래 숨을 참는다.')}else{f.s.fl.third=2;f.s.share++;await call(f,['네. 부탁드려요.']);Snd.play('chew',{at:'under',g:.5});await g.wait(1.6)}await hang(f);g.go('desk');await g.wait(.6)},
  async latch(f){const g=f.g;await g.wait(1);knock('glass22','window',.75);g.room.glassU.sil.value=g.room.silC;g.room.glassU.sx.value=.62;await g.tween(.6,k=>g.room.glassU.sk.value=k*.8);g.home='desk';let fog=0,seen=0;const u=dt=>{fog-=dt;if(fog<0){fog=2.4;g.room.breathFog(.62,.55,.11,.75)}else g.room.fogFade(.012);if(g.view==='window')seen+=dt};g.updates.add(u);await g.wait(5);knock('glass22','window',.8);await g.until(()=>seen>2.2,7);if(seen>1){f.s.fl.sawFog=1;await g.say('유리에 김이 서렸다. 내 숨이 닿을 거리가 아니다.')}else await g.say('이번엔 창이다. 두 번, 쉬고, 두 번.');g.updates.delete(u);await g.tween(1.6,k=>g.room.glassU.sk.value=.8*(1-k));const u2=()=>{g.room.fogFade(.02)};g.updates.add(u2);g.wait(6).then(()=>g.updates.delete(u2)).catch(()=>{});if(g.view==='window')await g.wait(1.5);g.go('desk')},
  async tape(f){await voiceCall(f)},
  async worn(f){await client3(f)},
};
export function chime(f,S,h){const g=f.g;for(let i=0;i<h;i++)Snd.play('chime',{at:'desk',g:.55,delay:i*1.25/Math.max(1,g.speed)});if(h===3)S.run(door1)}
// 문: 첫 번째. 대답만 하지 않으면 간다.
async function door1(f){const g=f.g,U=g.room.doorU;await g.wait(4.6);knock('knock3');U.sil.value=g.room.silA;U.x.value=.5;U.near.value=.25;U.sc.value=.95;g.fearT=.25;await g.tween(1.5,k=>U.vis.value=k*.85);const start=g.time;let quietT=0;const pend=choose(f,'door',['대답한다','숨을 죽인다'],34);let done=false;
  const drive=(async()=>{await g.wait(5.5);if(done)return;await moan(f,'얘.','door',{t:2});if(done)return;await g.wait(4);if(done)return;knock('knock3','door',1);await g.wait(4);if(done)return;await moan(f,'얘, 안에 있지.','door',{t:2.4});g.room.knobT=.7;Snd.play('creakS',{at:'door',g:.6});await g.wait(1);g.room.knobT=0;if(done)return;await g.wait(3);knock('knock3','door',1);})();drive.catch(()=>{});
  const i=await pend;done=true;g.room.knobT=0;if(i===0){await g.say('“네.” 하고 대답했다.');g.room.doorT=-.9;Snd.play('creak',{at:'door',g:1});await g.wait(1.6);await f.fail('대답을 받아 갔다.');throw new Abort}
  if(i===1){f.s.fl.held=1;g.fearT=.45;Snd.play('heart',{g:.5});Snd.play('heart',{g:.5,delay:1.1});await g.tween(2.4,k=>U.near.value=.25+k*.6);Snd.play('breath',{at:'door',g:.5});await g.wait(2.2);await g.tween(2.5,k=>{U.vis.value=.85*(1-k);U.near.value=.85*(1-k)});await g.say('갔다. 유리에는 아무 자국도 남지 않았다.')}else{f.s.fl.ignored=1;await g.tween(2.5,k=>U.vis.value=.85*(1-k));await g.say('소리가 그쳤다. 대답을 기다린 것 같다.')}g.fearT=0;Snd.play('steps',{at:[-19,-5,4],g:.5,lp:800});if(g.view==='door'){await g.wait(1);g.go('work')}}
// 작업대 아래: 떨어진 것을 받아먹는다. 불빛을 내리면 물러난다.
export async function under(f,n){const g=f.g,H=g.hands;Snd.play('rice',{at:'under',g:.7});await g.wait(1.5);const lp=Snd.loop('chew','chew',{at:'under',g:.55});let lit=false,t0=g.time,lvl=0;H.root.visible=true;H.root.position.set(0,-6.9,-.6);H.root.rotation.set(0,0,0);H.root.scale.setScalar(1.2);const creep=dt=>{if(lit)return false;const a=Math.min(1,(g.time-t0)/62);H.root.position.z=-.6+a*2.6;Snd.loop('chew','chew').gain(.5+a*.6,.2);g.fearT=a*.55;if(a>.5&&lvl<1){lvl=1;Snd.play('scrape',{at:'under',g:.9})}if(a>.8&&lvl<2){lvl=2;Snd.play('under3',{at:'under',g:1});g.room.lamp.flick=.5}};g.updates.add(creep);
  const i=await choose(f,'under',['스탠드를 내린다','손을 뻗어 본다'],64);
  if(i===-1){f.s.share++;await f.fail('발목을 잡혔다.');throw new Abort}
  if(i===1){Snd.play('scrape',{at:'under',g:1});await g.tween(.5,k=>H.root.position.z=1.5+k*2.5);await f.fail('내 손을 받아 갔다.');throw new Abort}
  lit=true;Snd.play('creakS',{at:'lamp',g:.6});g.lampTo(v(-.6,1.1,4.9),v(0,-6.6,-1.2));const l=g.room.lamp;l.base0??=l.base.clone();
  if(n===1&&g.scares<3){await g.wait(.7);await g.scare(async()=>{g.fig.show(.1,-4.55,-1.0,0,1);g.fig.nod=-.25;Snd.play('sting',{at:'under',g:1});g.fearT=.9;await g.wait(.95);g.room.lamp.flick=.7;await g.wait(.3);g.fig.hide();H.root.visible=false})}else{H.root.visible=false}
  Snd.end('chew',.1);Snd.play('drag',{at:[0,-5,-3],g:.8,rate:1.4});await g.wait(1.6);g.fearT=.1;await g.say(n===1?'빛이 닿자 물러났다. 바닥에 밥알만 남았다.':'불빛에는 손을 못 댄다.');g.lampHome();g.go(g.home,2.6);await g.wait(.8);g.fearT=0}
// 전화: 이름을 못 댄다
async function voiceCall(f){const g=f.g;await g.wait(1.5);ringing(f);const i=await choose(f,'phone',['받는다','두고 본다'],24);quiet(f);
  if(i===0){await pickup(f);g.fearT=.3;await g.wait(1.2);Snd.play('breath',{at:'phone',band:1,g:.5});await g.wait(2.6);moan(f,'엄마.','phone',{wait:false});await g.wait(2.2);await moan(f,'엄마, 나야.','phone');const j=await choose(f,'phone',['누구냐고 묻는다','그래, 하고 답한다','끊는다']);if(j===1){await g.say('“그래.”');Snd.play('chew',{at:'phone',band:1,g:1});await g.wait(1.2);await f.fail('엄마 자리를 내주고 말았다.');throw new Abort}
    if(j===0){g.locked=true;await g.wait(1.4);await moan(f,'…나야.','phone');await g.wait(1);await moan(f,'나라니까.','phone');await g.say(f.hasName()?'한참 만에 이름을 댄다. 내가 태운 물건에 적혀 있던 이름이다.':'이름을 대지 못한다. 테이프 속 여자는 제 이름부터 말했다.');f.s.fl.asked=1;g.locked=false}
    await hang(f)}else{Snd.play('beep',{at:'phone',g:.6});await g.wait(1);await moan(f,'엄마. …나야.','phone',{t:4});await g.say('이름은 끝내 말하지 않는다.');f.s.fl.asked=1}g.fearT=0;g.go('desk')}
// 창: 얼굴이 있어도 김은 없다
async function windowFace(f){const g=f.g,U=g.room.glassU;await g.wait(1);knock('glass3','window',.9);U.sil.value=g.room.silA;U.sx.value=.32;U.sc.value=.8;await g.tween(1.2,k=>U.sk.value=k*.9);g.fearT=.25;let shown=false,t0=g.time;const u=()=>{if(g.view==='window'&&!shown&&g.time-t0>2){shown=true;(async()=>{await g.wait(1.6);if(!f.wf)return;await g.scare(async()=>{U.sk.value=0;g.fig.show(-1.35,5.15,-10.35,.12,1);g.fig.nod=.05;g.fig.tilt=.18;g.vlight.intensity=9;g.vlight.position.set(-.6,5.4,-7.8);Snd.play('sting2',{at:'window',g:1.3});g.fearT=.85;await g.wait(1.0);g.fearT=.45})})().catch(()=>{})}};f.wf=true;g.updates.add(u);const drv=(async()=>{await g.wait(9);if(!f.wf)return;knock('glass3','window',1);await moan(f,'추워. 열어 줘.','window',{t:2.6});await g.wait(8);if(!f.wf)return;knock('glass3','window',1.1)})();drv.catch(()=>{});
  const i=await choose(f,'window',['커튼을 친다','창을 연다'],38);f.wf=false;g.updates.delete(u);if(i===1){Snd.play('scrape',{at:'window',g:1});for(const c of g.room.cloths)c.wind=1;await g.wait(1.4);await f.fail('들어오라는 말을 받아 갔다.');throw new Abort}
  if(i===0){const fog=g.fig.on;for(const c of g.room.cloths)c.tc=1;Snd.play('cloth',{at:'window',g:.9});await g.wait(1.6);g.fig.hide();g.vlight.intensity=0;U.sk.value=0;await g.say(fog?'코끝이 유리에 닿아 있었다. 그런데 김이 서리지 않았다.':'커튼 너머로 손톱이 유리를 훑고 지나간다.');f.s.fl.nofog=1;await g.wait(1.5);for(const c of g.room.cloths)c.tc=0}else{f.s.share++;await g.tween(1.5,k=>U.sk.value=.9*(1-k));g.fig.hide();g.vlight.intensity=0;await g.say('창밖이 조용해졌다. 유리는 끝까지 맑았다.')}g.fearT=0;if(g.view==='window')g.go(g.home)}
// 의뢰인의 재촉: 거짓말은 먹이가 된다
async function client3(f){const g=f.g;await g.wait(1);ringing(f);const i=await choose(f,'phone',['받는다'],22);quiet(f);if(i<0){f.s.fl.c3='none';return}await pickup(f);await call(f,['세 번째 상자요. 설마 열어 보셨어요?']);const j=await choose(f,'phone',['열었다고 한다','안 열었다고 한다']);if(j===0){f.s.fl.c3='truth';await call(f,['…거기 있는 거 다 태우세요. 돈은 더 드릴게요.','그래야 끝나요. 우리는 다 그렇게 하기로 했어요.'])}else{f.s.fl.c3='lie';f.s.share++;await call(f,['다행이다. 그대로 태우시면 돼요.']);Snd.play('chew',{at:'under',g:.6});await g.wait(1.6);await g.say('거짓말을 하자마자 책상 밑에서 씹는 소리가 났다.')}await hang(f);g.go('desk')}
// 문: 두 번, 쉬고, 두 번. 대답이 없으면 기다리다 돌아선다.
async function door2(f){const g=f.g,U=g.room.doorU;knock('knock22');U.sil.value=g.room.silC;U.x.value=.5;U.near.value=.5;U.sc.value=1;await g.tween(1,k=>U.vis.value=k*.8);let seen=0;const u=dt=>{if(g.view==='door')seen+=dt};g.updates.add(u);const i=await choose(f,'door',['누구냐고 묻는다','숨을 죽인다'],20);g.updates.delete(u);if(i===0){f.s.fl.askDoor=1;await g.say('물었다. 밖에서 숨을 들이쉬는 소리가 난다.');Snd.play('breath',{at:'door',g:.5});await g.wait(1.6);Snd.say('저기, 여기 표씨네 짐이 와 있나요?',{at:'door',lp:1500,v:{f0:205}});await g.say('저기, 여기 표씨네 짐이 와 있나요?',{cls:'voice'});await g.say('대답하기 전에 전화가 울렸다. 문밖의 발소리가 물러난다.');Snd.play('ring',{at:'phone',g:.6})}else if(seen>1)await g.say('물에 젖은 우비다. 고개를 숙이고 기다린다.');else await g.say('두 번 두드리고, 기다린다.');await g.tween(2,k=>U.vis.value=.8*(1-k));Snd.play('steps',{at:[-19,-5,4],g:.6,lp:1200});if(g.view==='door')g.go(g.home)}

export async function closing(f,c){const g=f.g;g.home='desk';g.go('desk');g.edgeOn=true;g.edges();
  if(c===1){await g.wait(1);await g.say('죽은 딸이 밤마다 찾아왔고, 어머니는 문을 잠갔다. 그런 집이다.');ringing(f);await choose(f,'phone',['받는다']);quiet(f);g.locked=true;await pickup(f);await call(f,['엄마 건 끝났어요? 엄마는 마당에서 얼어 죽었어요.','오빠가 집에 있었는데, 안 나가 봤대요.','언니 때도 엄마 혼자 봤대요. “내가 봤다” 하고 신고했어요.']);await g.say(f.s.fate.shoe==='b'?'신발은 태웠다고 했다. 전화기 너머로 길게 숨을 내쉰다.':'신발은 태우지 않았다고 했다. 전화가 끊겼다.');g.locked=false;await hang(f);g.go('desk')}
  if(c===2){await g.wait(1);await g.say('큰딸은 살아 있었다. 아들 혼자 알고 있었다.');await g.say('그러면 그동안 그 밥은 누가 먹었나.');Snd.play('chew',{at:'under',g:.5});await g.wait(2.6);ringing(f);await choose(f,'phone',['받는다']);quiet(f);g.locked=true;await pickup(f);await call(f,['오빠 거에 테이프는 없었죠?','세 번째는 열지 말고 상자째 태우세요.']);await g.say('테이프 얘기도 한 적이 없다.');g.locked=false;await hang(f);g.go('desk')}
  g.edgeOn=false;g.edges();await g.wait(1)}

// 방은 아주 조금씩 바뀐다. 알려 주지 않는다. 보고 있지 않을 때만 바뀐다.
export function applyShift(f,n,now){const g=f.g,r=g.room,N=r.n;const s=f.s.share;
  r.setPicI!==Math.min(3,n>=14?3:n>=8?2:n>=3?1:0)&&(r.setPicI=Math.min(3,n>=14?3:n>=8?2:n>=3?1:0),r.setPic(r.setPicI));
  const ch=N.chair;if(ch){ch.userData.p??=ch.position.clone();ch.userData.r??=ch.rotation.y;const k=n>=16?1:n>=10?.6:n>=2?.12*Math.min(4,n-1):0;ch.rotation.y=ch.userData.r+(1.9-ch.userData.r)*Math.min(1,k*1.5);ch.position.copy(ch.userData.p).lerp(v(-8.6,-7.4,1.5),k*.8)}
  const co=N.coat;if(co){co.userData.y??=co.position.y;co.position.y=co.userData.y-(n>=6?.5:0)-(n>=12?.9:0);co.rotation.x=n>=9?.05:0;co.visible=n<15}
  if(N.calendar)N.calendar.rotation.x=n>=5?.045:0;if(N.wardrobe)N.wardrobe.userData.open=n>=7;
  r.mug.rotation.y=.6+n*.17;r.mug.position.x=3.0+Math.min(.35,n*.02);if(!r.pair){r.pair=[-1,1].map(q=>{const o=r.mkShoe(q);g.scene.add(o);return o})}
  r.pair.forEach((o,i)=>{o.visible=n>=4;const a=n>=13?1:n>=9?.5:0;o.position.set(-12.6+a*3.4,-7.22,(i?2.9:2.3)-a*.4);o.rotation.set(0,(n>=9?Math.PI/2:-Math.PI/2)+(i?.07:-.05),0)});
  if(r.bowl){r.bowl.visible=n>=11&&f.s.fate.bowl!=='b'||n>=13;r.bowl.position.set(8.75,-1.45,3.6-(n>=15?1.0:0))}
}
