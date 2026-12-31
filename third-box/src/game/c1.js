import {E,Qe,MID,mask,decal,bring,plane,paperMat,bend,bits,rakeLamp,THREE,Snd,model,MAT,TEX,layered,meshOf,setMat,pbr,cv,tex,hand,serif,age,line,R,rs,Cloth,K,v} from './kit.js';
import {photo,dial} from '../world/art.js';
const {Inspect,Rub,Pull,Fit,Lace,Crank,Hold,Rake,Unfold,Press}=K;
// 1-1
export async function bowl(g,S){
  const o=model('bowl'),n=o.nodes;const m1=mask(),m2=mask(),m3=mask();
  const dc=decal(1024,512,(x,w,h)=>{x.clearRect(0,0,w,h);const Y=t=>(1-t)*h;x.strokeStyle='rgba(74,48,18,.75)';x.lineWidth=2.4;for(const t of[.455,.44,.235])line(x,0,Y(t),w,Y(t));for(let i=0;i<12;i++){const X=(i+.5)*w/12,y=Y(.40);x.beginPath();x.arc(X,y,11,0,7);x.stroke();x.beginPath();x.arc(X,y,5,0,7);x.stroke()}
    rs(12);x.strokeStyle='rgba(58,34,12,.85)';for(let i=0;i<170;i++){const X=R()*w,a=.60+R()*.3;x.lineWidth=.8+R()*1.8;x.beginPath();x.moveTo(X,Y(a));x.quadraticCurveTo(X+(R()-.5)*16,Y(a-.06),X+(R()-.5)*22,Y(a-.10-R()*.08));x.stroke()}});
  const bd=decal(512,512,x=>{x.clearRect(0,0,512,512);x.translate(512,0);x.scale(-1,1);const c='rgba(48,28,10,.92)';serif(x,'선영',256,212,118,c,'center','700');serif(x,'1977 ―',262,330,62,c)});
  const M1=layered('tarnish','brass',m1.tex,{repA:3,repB:3,decal:dc,decalN:1.6}),M2=layered('tarnish','brass',m2.tex,{repA:3,repB:3}),M3=layered('tarnish','brass',m3.tex,{repA:.7,repB:.7,decal:bd,decalN:2.4});
  for(const[a,b]of[['brass_wipe',M1],['brass_wipe2',M2],['brass_mark',M3]])setMat(o,a,b);
  m1.ctx.fillStyle='#8c8c8c';m1.ctx.fillRect(0,0,256,256*.5);m1.tex.needsUpdate=true;
  await bring(g,o,{rot:E(.35,.3,0),pos:v(0,1.0,.2),s:1.04});
  await g.do(new Inspect([{p:[0,1.36,0],n:[0,1,.35],say:'놋밥그릇이다. 오래 쓰고, 오래 닦지 않았다.'},{p:[0,.0,0],n:[0,-1,.1],say:'바닥에 뭘 새겼다. 녹 때문에 읽을 수 없다.'},{p:[.96,.62,.25],n:[1,.1,.25],say:'한쪽 옆구리만 반들거린다. 늘 같은 손이 같은 자리를 쥐었다.'}]));
  await g.poseTo(v(0,1.0,.2),E(.42,.2,0));
  g.say('천으로 녹부터 닦자.',{wait:false});
  await g.do(new Rub({meshes:[meshOf(o,'lid_m')],ctx:m2.ctx,tex:m2.tex,ru:.05,rv:.13,region:(u,t)=>t>.12&&t<.72,need:.84,tip:'물건 위를 문지르면 닦이고, 빈 곳을 끌면 돌아간다'}));
  await g.poseTo(v(0,1.35,.2),E(.05,.2,0));
  await g.do(new Rub({meshes:[meshOf(o,'bowl')],ctx:m1.ctx,tex:m1.tex,ru:.05,rv:.06,region:(u,t)=>t>.17&&t<.46,need:.84}));
  await g.poseTo(v(0,1.0,.4),E(.75,0,0));Snd.play('bowl',{at:'desk',g:.35});
  const L=n.lid;await g.do(new Pull({from:()=>o.localToWorld(v(0,1.3,0)),to:()=>o.localToWorld(v(0,3.6,-.4)),apply:k=>{L.position.set(k*k*1.9,k*1.6,-k*.9);L.rotation.z=-k*.7},tip:'뚜껑을 위로 끈다',clickS:'ceramic'}));
  await g.tween(.7,k=>{L.position.set(1.9+k*2.2,1.6-k*1.2,-.9-k*2)});L.visible=false;
  await g.poseTo(v(0,.9,.8),E(1.0,0,0));
  await g.do(new Inspect([{p:[0,.35,.35],n:[0,1,.1],say:'안쪽에 긁힌 자국이 빽빽하다. 숟가락이 아니라 손톱으로 긁은 것 같다.'}],{tip:'안쪽을 본다'}));
  g.lampFront();await g.poseTo(v(0,2.3,.5),E(-2.05,Math.PI,0),1.2);
  await g.do(new Rub({meshes:[meshOf(o,'bowl_base')],ctx:m3.ctx,tex:m3.tex,ru:.16,rv:.16,grid:12,region:(u,t)=>Math.hypot(u-.5,t-.5)<.46,need:.88,auto:false,spinOK:false,tip:'바닥을 닦는다'}));
  await g.say('선영. 1977년에 태어났다.');await g.say('줄을 긋고, 그 뒤는 비워 두었다.');g.lampHome();L.visible=true;L.position.set(0,0,0);L.rotation.set(0,0,0);await g.poseTo(v(0,1,.2),E(.35,0,0));
}
// 1-2
const SH={moon:{pts:t=>Array.from({length:28},(_,i)=>[Math.cos(i/28*6.283)*.21,Math.sin(i/28*6.283)*.21])},
 crane:{pts:()=>[[-.58,-.15],[-.32,-.06],[-.19,.02],[-.33,.13],[-.44,.31],[-.30,.27],[-.25,.40],[-.14,.31],[-.05,.43],[.04,.28],[.10,.12],[.24,.13],[.37,.24],[.46,.26],[.59,.20],[.46,.185],[.39,.15],[.27,.04],[.11,-.04],[.07,-.20],[-.04,-.33],[-.08,-.22],[-.19,-.31],[-.20,-.17],[-.26,-.12],[-.42,-.155]]},
 pine:{pts:()=>[[-.05,-.46],[.05,-.46],[.05,-.26],[.30,-.28],[.38,-.18],[.24,-.08],[.10,-.08],[.10,.02],[.26,.02],[.30,.12],[.16,.20],[.06,.18],[.05,.26],[.14,.30],[.08,.42],[-.06,.42],[-.13,.30],[-.05,.24],[-.06,.12],[-.24,.14],[-.32,.04],[-.18,-.04],[-.06,-.04],[-.07,-.14],[-.30,-.14],[-.38,-.24],[-.26,-.30],[-.05,-.28]]},
 wave:{pts:()=>[[-.62,-.10],[-.44,.08],[-.26,.10],[-.16,.0],[-.02,.14],[.16,.14],[.26,.02],[.42,.14],[.62,.06],[.62,-.12],[.3,-.17],[-.2,-.17]]}};
// 자개 한 장: 여러 쪽으로 이어 붙인 조개껍데기와 칼로 새긴 선. 1.4 크기 정사각형이 그림 한 장
const inlay=k=>decal(512,512,(x,w,h)=>{const S=w/1.4,X=a=>(a+.7)*S,Y=b=>(.7-b)*S;rs(k.length*7+3);x.drawImage(TEX.nacre_c.image,0,0,w,h);for(let i=0;i<60;i++){const a=R()*w,b=R()*h,r=20+R()*50;x.fillStyle=['rgba(196,226,214,.30)','rgba(236,200,220,.28)','rgba(186,208,236,.30)','rgba(240,232,206,.30)'][i%4];x.beginPath();for(let q=0;q<5;q++){const t=q/5*6.283+R();x.lineTo(a+Math.cos(t)*r,b+Math.sin(t)*r)}x.fill()}
  x.strokeStyle='rgba(40,28,24,.95)';x.lineWidth=3.2;x.lineCap='round';const L=(...p)=>{x.beginPath();x.moveTo(X(p[0]),Y(p[1]));if(p.length>4)x.quadraticCurveTo(X(p[2]),Y(p[3]),X(p[4]),Y(p[5]));else x.lineTo(X(p[2]),Y(p[3]));x.stroke()};
  if(k==='crane'){for(const t of[[-.40,.28],[-.33,.27],[-.24,.36],[-.16,.31],[-.06,.39],[.0,.30]])L(t[0],t[1],t[0]*.6,t[1]*.55,t[0]*.25+.02,.06);for(const t of[[-.18,-.27],[-.13,-.24],[-.05,-.29],[.02,-.22]])L(t[0],t[1],t[0]*.6,t[1]*.6,t[0]*.3,-.05);for(let i=0;i<3;i++)L(-.16,.03-i*.03,-.02,.07-i*.03,.10,.05-i*.02);L(-.22,-.03,-.36,-.09,-.52,-.13);x.fillStyle='#a8352a';x.beginPath();x.arc(X(.435),Y(.245),8,0,7);x.fill();x.fillStyle='#1c1410';x.beginPath();x.arc(X(.465),Y(.222),4,0,7);x.fill()}
  if(k==='pine'){for(const[cx,cy,r]of[[.20,-.18,.15],[.16,.10,.12],[.02,.34,.10],[-.18,.05,.12],[-.22,-.22,.13]])for(let i=0;i<15;i++){const t=.15+i/14*2.84;L(cx,cy-.05,cx+Math.cos(t)*r,cy-.05+Math.sin(t)*r)}for(let i=0;i<5;i++)L(-.03+i*.015,-.44,-.03+i*.012,-.30,-.02+i*.01,-.12)}
  if(k==='wave')for(let i=0;i<5;i++){x.beginPath();for(let q=0;q<=48;q++){const a=-.6+q/48*1.2;x.lineTo(X(a),Y(-.13+i*.055+Math.sin(a*11+i*.7)*.028))}x.stroke()}
  if(k==='moon'){x.lineWidth=2;for(const r of[.17,.13]){x.beginPath();x.arc(X(0),Y(0),r*S,0,7);x.stroke()}L(-.10,.02,-.02,-.06,.09,-.02);L(-.06,-.05,.02,-.10,.08,-.07)}});
const smoothShape=p=>{const s=new THREE.Shape();s.setFromPoints(new THREE.SplineCurve([...p,p[0]].map(q=>new THREE.Vector2(...q))).getPoints(p.length*4));return s};
export async function chest(g,S){
  const o=model('chest'),n=o.nodes;const W=2.56,D=1.76;const T=[['moon',.78,.42],['crane',-.10,.28],['pine',-.76,-.04],['wave',.42,-.46]];
  const lidTex=(filled)=>decal(1024,704,(x,w,h)=>{rs(5);x.fillStyle='#170a09';x.fillRect(0,0,w,h);x.drawImage(TEX.lacquer_c.image,0,0,w,h);x.strokeStyle='#bfc9b8';x.lineWidth=5;x.strokeRect(34,34,w-68,h-68);x.lineWidth=2;x.strokeRect(48,48,w-96,h-96);for(let i=0;i<46;i++){const a=R()*w,b=R()<.5?41:h-41;x.fillStyle=['#cfe0d2','#e3cfd8','#b8cfdc'][i%3];x.beginPath();x.arc(60+R()*(w-120),b,3+R()*2,0,7);x.fill()}
    for(const[k,X,Z]of T){const P=smoothShape(SH[k].pts()).getPoints();x.beginPath();P.forEach((p,i)=>{const a=(p.x+X+W/2)/W*w,b=h-((p.y+Z+D/2)/D*h);i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath();x.fillStyle='#050203';x.fill();x.strokeStyle='rgba(150,108,72,.55)';x.lineWidth=3;x.stroke()}
    x.strokeStyle='rgba(190,205,190,.55)';x.lineWidth=2;for(let i=0;i<4;i++){x.beginPath();const y=h*.835+i*8;x.moveTo(330,y);for(let q=0;q<4;q++)x.quadraticCurveTo(344+q*28,y-8,358+q*28,y);x.stroke()}});
  const front=decal(1024,512,(x,w,h)=>{rs(7);x.drawImage(TEX.lacquer_c.image,0,0,w,h);const c=['#d3e2d6','#e8d3dc','#bcd3df','#e6e0c6'];for(let s=0;s<2;s++)for(let i=0;i<9;i++){const X=w*(s?.78:.22)+(R()-.5)*230,Y=h*.5+(R()-.5)*230;x.strokeStyle='#a9bba8';x.lineWidth=3;x.beginPath();x.moveTo(w*(s?.78:.22),h*.86);x.quadraticCurveTo(w*(s?.78:.22),Y,X,Y);x.stroke();for(let p=0;p<6;p++){const a=p/6*6.283+i;x.fillStyle=c[(i+p)%4];x.beginPath();x.ellipse(X+Math.cos(a)*17,Y+Math.sin(a)*17,14,8,a,0,7);x.fill()}x.fillStyle='#caa04a';x.beginPath();x.arc(X,Y,6,0,7);x.fill()}});
  const lac=(t)=>{const m=MAT.lacquer.clone();m.map=t;m.iridescence=.5;return m};setMat(o,'lacquer_lid',lac(lidTex()));setMat(o,'lacquer_art',lac(front));
  await bring(g,o,{rot:E(.5,.35,0),pos:v(0,1.0,.1),s:.92});
  await g.do(new Inspect([{p:[0,.8,.98],n:[0,.1,1],say:'자개함이다. 걸쇠가 걸려 있다.'},{p:[0,1.24,0],n:[0,1,.2],say:'뚜껑의 자개 네 조각이 떨어져 나갔다. 상자 바닥에 모아 두었다.'},{p:[1.28,.6,0],n:[1,.1,0],say:'옆면에 촛농이 떨어져 굳었다. 상 가까이 두던 물건이다.'}]));
  await g.poseTo(v(0,.35,-.15),E(.42,0,0));
  const lid=n.lid;const mats=T.map(([k],i)=>{const m=MAT.nacre.clone();m.color.set([0x9a9486,0x8c959c,0x86937f,0x82929a][i]);m.map=inlay(k);m.vertexColors=false;m.normalMap=null;m.roughnessMap=m.metalnessMap=null;m.metalness=.15;m.roughness=.32;m.envMapIntensity=1.1;return m});
  const P=T.map(([k,X,Z],i)=>{const geo=new THREE.ExtrudeGeometry(smoothShape(SH[k].pts()),{depth:.016,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2,curveSegments:6});{const p=geo.attributes.position,u=geo.attributes.uv;for(let q=0;q<p.count;q++)u.setXY(q,p.getX(q)/1.4+.5,p.getY(q)/1.4+.5)}geo.rotateX(-Math.PI/2);const m=new THREE.Mesh(geo,mats[i]);m.castShadow=m.receiveShadow=true;lid.add(m);const at=[[-.85,1.9],[.05,2.15],[.85,1.85],[-.1,2.75]][i];return {o:m,to:v(X,.125,.85-Z),at:v(at[0],-.25,at[1]),turn:[0,1,3,2][i],goal:0,anyTurn:k==='moon'}});
  await g.do(new Fit({parent:lid,P,plane:1.0,lift:.12,snap:.34,tip:'짚으면 돌아가고, 끌면 옮겨진다',onFit:(q,c)=>{if(c===2)S.amb?.('chest')}}));
  Snd.play('click',{at:'desk'});await g.poseTo(v(0,.55,.2),E(.62,0,0));
  const lk=n.lock;const h=n.hasp;await g.do(new Pull({from:()=>o.localToWorld(v(0,1.1,.95)),to:()=>o.localToWorld(v(0,1.9,1.0)),apply:k=>{if(h){h.rotation.x=-k*1.9;h.position.y=k*.12}},clickS:'click',tip:'걸쇠를 위로 젖힌다',ht:1}));
  // 사진
  const ph=plane(1.55,1.14,new THREE.MeshPhysicalMaterial({color:0xb4aca0,map:photo(0),transparent:true,alphaTest:.5,roughness:.45,clearcoat:.5,clearcoatRoughness:.3,vertexColors:true,side:THREE.FrontSide}),6);bend(ph,.03);const bk=decal(512,384,(x,w,h)=>{rs(3);x.fillStyle='#d9cdb0';x.fillRect(0,0,w,h);age(x,w,h);hand(x,'이제 네 식구',w/2,h*.42,64,'#2a2c3c',-.04,'center');x.globalCompositeOperation='destination-out';x.beginPath();x.ellipse(w*.504,h*.237,20,25,0,0,7);x.fill()});const pb=plane(1.55,1.14,paperMat(bk,{transparent:true,alphaTest:.5}));pb.rotation.y=Math.PI;pb.position.z=-.012;pb.material.side=THREE.FrontSide;const pg=new THREE.Group();pg.add(ph,pb);pg.rotation.x=-Math.PI/2;pg.position.set(0,.28,0);o.add(pg);
  await g.do(new Pull({from:()=>o.localToWorld(v(0,1.2,.85)),to:()=>o.localToWorld(v(0,2.6,-.6)),apply:k=>{lid.rotation.x=-k*1.95},sound:'creakS',sg:.35,tip:'뚜껑을 연다',clickS:'thud'}));
  await g.say('사진 한 장뿐이다.');const w=pg.getWorldPosition(v(0,0,0));g.hold.updateWorldMatrix(true,true);
  g.hold.remove(o);g.scene.add(o);o.position.copy(g.hold.position);o.quaternion.copy(g.hold.quaternion);g.setItem(pg,w,E(),1.0);pg.scale.setScalar(1.25);pg.position.set(0,0,0);pg.rotation.set(0,0,0);g.hold.quaternion.copy(Qe(-1,0,0));g.hold.position.copy(w);
  const q0=o.position.clone();await Promise.all([g.poseTo(v(0,1.9,1.1),Qe(-.55,0,0),1.3),g.tween(1.3,k=>o.position.set(q0.x,q0.y-.4*k,q0.z-1.8*k))]);
  await g.do(new Inspect([{p:[.055,.34,.03],n:[0,0,1],say:'한 사람만 얼굴을 도려냈다. 어깨를 보면 다 자란 사람이다.'},{p:[.55,-.44,.03],n:[0,0,1],say:'1998년 여름. 뒤에 배가 있다.'},{p:[0,.12,-.03],n:[0,0,-1],say:'뒷면에 연필로 적었다. “이제 네 식구.”'}]));
  o.removeFromParent();g.hold.remove(pg);g.item=null;lid.rotation.x=0;const gg=new THREE.Group();o.position.set(0,0,0);o.quaternion.identity();gg.add(o);g.setItem(gg,v(0,1,.1),E(.5,.3,0),1);
}
// 1-3
// 새로 한 빨간 바느질: 갑피 표면에 빛을 쏘아 땀을 얹는다
function stitch(o){const up=meshOf(o,'upper');o.updateMatrixWorld(true);const rc=new THREE.Raycaster();const M=MAT.redthread.clone();M.vertexColors=false;const G=new THREE.Group();o.add(G);o.st=G;const at=(x,z)=>{rc.set(v(x,2,z),v(0,-1,0));return rc.intersectObject(up)[0]?.point};for(let i=0;i<9;i++){const z=.62+i*.052,x=.20-i*.012;const a=at(x-.035,z),b=at(x+.045,z+.03);if(!a||!b)continue;a.y+=.012;b.y+=.012;const c=a.clone().lerp(b,.5);c.y+=.018;const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,c,b),6,.012,5),M);m.castShadow=true;G.add(m)}}
export function shoeModel(worn=false,m=null,bCol=0xd9d4c8){const o=model(worn?'shoeworn':'shoe');const mk=m||mask(256,'#fff');const cloth=layered('mud','cotton',mk.tex,{repA:2.2,repB:3.5,bColor:bCol,aH:1.4});setMat(o,'shoe_canvas',cloth);const t=pbr('cotton',{color:bCol});setMat(o,'shoe_canvas2',t);
  const sole=decal(512,1024,(x,w,h)=>{x.fillStyle=worn?'#7d7564':'#b8b09a';x.fillRect(0,0,w,h);x.strokeStyle=worn?'rgba(40,32,22,.35)':'rgba(60,50,36,.9)';x.lineWidth=worn?4:7;for(let i=0;i<34;i++){x.beginPath();for(let q=0;q<=14;q++)x.lineTo(q/14*w,i*32+(q%2)*20);x.stroke()}if(worn){rs(8);for(const[a,b,r]of[[.62,.16,120],[.40,.72,130]]){const G=x.createRadialGradient(a*w,b*h,10,a*w,b*h,r);G.addColorStop(0,'rgba(58,48,36,1)');G.addColorStop(.7,'rgba(74,62,46,.85)');G.addColorStop(1,'rgba(80,70,54,0)');x.fillStyle=G;x.fillRect(0,0,w,h)}}serif(x,'235',w*.48,h*.47,58,worn?'rgba(40,30,20,.45)':'rgba(50,40,28,.9)','center','700');age(x,w,h,{stain:worn?14:3,edge:.2})});
  setMat(o,'sole',new THREE.MeshStandardMaterial({map:sole,roughness:.85,side:THREE.DoubleSide}));setMat(o,'insole',pbr('cotton',{color:worn?0x6e5f4a:0xb7a98c,vertexColors:false}));if(!worn)stitch(o);o.mk=mk;return o}
export function fullLace(o,mat){const P=[];const e=i=>{const a=o.nodes['eye_'+(i%2?'R':'L')+(i>>1)];a.updateWorldMatrix(true,false);o.updateWorldMatrix(true,false);return o.worldToLocal(a.getWorldPosition(v(0,0,0)))};const order=[0,1,3,2,4,5,7,6,8,9];order.forEach((k,i)=>{const p=e(k);if(i){const q=P[P.length-1].clone().lerp(p,.5);q.y+=.05;P.push(q)}P.push(p)});P.push(P[P.length-1].clone().add(v(.12,.1,.12)),P[P.length-1].clone().add(v(.34,-.22,.25)));const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,false,'centripetal'),160,.024,7),mat);m.castShadow=true;o.add(m);return m}
export async function shoe(g,S){
  const m=mask();const o=shoeModel(false,m),n=o.nodes;o.st.visible=false;const rb=pbr('rubber',{color:0x6f5a42});setMat(o,'rubber',rb);const t2=meshOf(o,'tongue');t2.material=t2.material.clone();t2.material.color.set(0x7a6248);
  await bring(g,o,{rot:E(.5,.6,0),pos:v(0,1.1,.2),s:.98});
  await g.do(new Inspect([{p:[.1,.62,.7],n:[.2,.8,.6],say:'흰 운동화 한 짝. 흙이 두껍게 말라붙었다.'},{p:[0,0,0],n:[0,-1,0],say:'밑창 무늬가 그대로다. 몇 번 신지도 않았다.'},{p:[0,.45,-1.3],n:[0,.2,-1],say:'뒤축에 네모난 풀 자국이 남았다. 가격표를 뗀 자리다.'}]));
  await g.poseTo(v(0,1.1,.2),E(.7,.9,0));
  const B=bits(g);let q=0;
  await g.do(new Rub({meshes:[meshOf(o,'upper')],flipN:false,ctx:m.ctx,tex:m.tex,ru:.055,rv:.15,region:(u,t)=>t<.9,need:.8,tool:'brush',tr:[-.7,.2,-.5],toff:[.05,.5,.05],sound:'brush',sg:.6,dust:p=>{if(++q%2)B.emit(p)},onK:k=>{rb.color.set(0x6f5a42).lerp(new THREE.Color(0xffffff),k);t2.material.color.set(0x7a6248).lerp(new THREE.Color(0xd9d4c8),k);o.st.visible=k>.6;if(k>.45&&!S.f1){S.f1=1;S.amb?.('shoe')}},tip:'솔로 흙을 턴다'}));B.off();
  await g.say('산 흙이다. 모래도 소금기도 없다.');
  await g.poseTo(v(0,.75,.9),E(1.05,Math.PI*0,0));
  const mat=pbr('cotton',{color:0xe8e2d2});mat.vertexColors=false;const pts=[0,1,3,2,4,5,7,6,8,9].map(k=>n['eye_'+(k%2?'R':'L')+(k>>1)]);
  await g.do(new Lace({parent:o,pts,mat,r:.026,cap:.2,over:(a,b)=>[a.clone().lerp(b,.5).add(v(0,.06,0))],side:v(.35,.15,.4),tail:true,tip:'끈 끝을 끌어 구멍에 차례로 꿴다'}));
  const ls=g.hold.children[0].children.at(-1);
  await g.say('빨간 실로 덧꿰맨 데가 있다. 새로 한 바느질이다.');
  await g.poseTo(v(0,.9,.7),E(.95,Math.PI,0),1.2);
  // 안창 밑
  const tl=plane(.42,.9,paperMat(decal(256,512,(x,w,h)=>{rs(2);x.fillStyle='#d8b23c';x.fillRect(0,0,w,h);age(x,w,h,{edge:.35});x.save();x.translate(w/2,h/2);x.strokeStyle='#9d1410';x.lineWidth=9;x.beginPath();x.moveTo(-60,-190);x.bezierCurveTo(90,-180,-90,-120,50,-110);x.stroke();x.lineWidth=5;x.strokeRect(-78,-86,156,246);x.restore();'대답하지마라'.split('').forEach((c,i)=>serif(x,c,i<4?w*.62:w*.36,(i<4?200+i*56:228+(i-4)*62),46,'#9d1410','center','700'))}),{emissive:0x201000}));tl.rotation.set(-Math.PI/2,0,Math.PI);tl.position.set(0,.215,-.5);o.add(tl);
  const ins=n.insole;await g.do(new Pull({from:()=>o.localToWorld(v(0,.4,-.7)),to:()=>o.localToWorld(v(0,2.2,.2)),apply:k=>{ins.rotation.x=k*.0;ins.position.set(0,.2+k*1.5,-1.2+k*.5);ins.rotation.x=-k*.9},sound:'cloth',sg:.4,tip:'안창을 들어 올린다'}));
  ins.visible=false;const w0=tl.getWorldPosition(v(0,0,0));tl.removeFromParent();g.scene.add(tl);tl.position.copy(w0);tl.quaternion.copy(Qe(-1.2,0,0));Snd.play('paper',{at:'desk',g:.5});
  await g.tween(1.2,k=>{tl.position.lerpVectors(w0,v(0,2.5,1.6),k);tl.quaternion.slerp(Qe(-.55,0,0),k*.2);tl.scale.setScalar(1+k*.6)});await g.say('안창 밑에 부적을 깔았다. “대답하지 마라.”');await g.wait(.6);await g.tween(.7,k=>{tl.position.set(0,2.5-k*1.8,1.6-k)});tl.removeFromParent();ins.visible=true;ins.position.set(0,.2,-1.2);ins.rotation.x=0;
  await g.poseTo(v(0,1.1,.2),E(.5,.6,0));
}
// 1-4
export async function clock(g,S){
  const o=model('clock'),n=o.nodes;const dt=dial();setMat(o,'dial',new THREE.MeshStandardMaterial({color:0xd8d0c0,map:dt,emissiveMap:dt,emissive:0x5a4024,emissiveIntensity:.45,roughness:.7,side:THREE.DoubleSide,vertexColors:true}));
  const set=m=>{n.hand_m.rotation.z=-m/60*Math.PI*2;n.hand_h.rotation.z=-m/720*Math.PI*2};set(134);n.key.visible=false;let sw=0,amp=0;const f=dt=>{sw+=dt*3.6;n.pend.rotation.z=Math.sin(sw)*.13*amp};g.updates.add(f);
  await bring(g,o,{rot:E(-.42,0,0),pos:v(0,1.75,.0),s:.62});
  await g.do(new Inspect([{p:[0,.88,.4],n:[0,0,1],say:'괘종시계다. 두 시 십사 분에 멈춰 있다.'},{p:[0,-.4,-.48],n:[0,0,-1],say:'뒤판에 연필로 금을 그어 두었다. 해마다 하나씩, 스물일곱 개.'},{p:[.72,.2,0],n:[1,0,.1],say:'한쪽 옆판만 거뭇하게 그을렸다. 향을 피우던 쪽이다.'}]));
  g.lampFront();o.userData.pack=()=>{set(134);n.key.visible=false};await g.poseTo(v(0,1.45,.7),E(-.42,0,0));n.key.visible=true;Snd.play('click',{at:'desk'});
  await g.do(new Crank({at:()=>n.key.getWorldPosition(v(0,0,0)),turns:5,r:.17,reach:.62,apply:a=>{n.key.rotation.z=-a;amp=Math.min(1,a/20)},tickS:'ratchet',tip:'열쇠를 둥글게 돌려 태엽을 감는다'}));n.key.visible=false;
  let last=0;const tk=g.updates;const tkf=()=>{const s=Math.floor(sw/Math.PI);if(s!==last){last=s;Snd.play(s%2?'tick':'tock',{at:'desk',g:.45})}};tk.add(tkf);
  g.say('간다. 바늘을 다섯 시까지 돌려 본다.',{wait:false});let h=2;
  await g.do(new Crank({at:()=>n.hand_m.getWorldPosition(v(0,0,0)),r:.2,reach:.7,both:true,goal:(300-134)/60*Math.PI*2,max:(300-134)/60*Math.PI*2+.05,tol:.12,apply:a=>{const m=134+a/(Math.PI*2)*60;set(m);const hh=Math.floor(m/60+.004);if(hh>h){h=hh;S.chime?.(h)}},tickS:'tick',tg:.25,per:.52,tip:'긴바늘을 끌어 돌린다'}));
  await S.evDone?.();g.updates.delete(f);
  await g.say('두 시 십사 분. 그 시각에 멈추게 둔 것이다.');g.updates.delete(tkf);g.lampHome();await g.poseTo(v(0,1.7,.1),E(-.42,.25,0));
}
// 1-5
export function latchMarks(o){const pl=meshOf(o,'plank1');const c=k=>cv(1024,256,(x,w,h)=>{rs(6);if(k)x.drawImage(TEX.wooddark_c.image,0,300,1024,256,0,0,w,h);else{x.fillStyle='#000';x.fillRect(0,0,w,h)}for(let s=0;s<3;s++)for(let i=0;i<4;i++){const X=w*(.56+s*.105),Y=h*(.20+i*.19)+(R()-.5)*8;x.strokeStyle=k?'rgba(196,150,104,.85)':'#fff';x.lineWidth=k?5:7;x.lineCap='round';x.beginPath();x.moveTo(X+70,Y+R()*6);x.bezierCurveTo(X+44,Y+(R()-.5)*14,X+22,Y+(R()-.5)*12,X-16-R()*50,Y+(R()-.5)*18);x.stroke();if(k){x.strokeStyle='rgba(20,8,6,.7)';x.lineWidth=2;x.stroke()}}
    if(k){const G=x.createRadialGradient(w*.36,h*.5,10,w*.36,h*.5,190);G.addColorStop(0,'rgba(12,8,6,.6)');G.addColorStop(1,'rgba(12,8,6,0)');x.fillStyle=G;x.fillRect(0,0,w,h)}});
  const hc=c(false),x=hc.getContext('2d'),d=x.getImageData(0,0,1024,256),nn=cv(1024,256),y=nn.getContext('2d'),e=y.createImageData(1024,256);const H=(i,j)=>d.data[(Math.min(255,Math.max(0,j))*1024+Math.min(1023,Math.max(0,i)))*4]/255;for(let j=0;j<256;j++)for(let i=0;i<1024;i++){const q=(j*1024+i)*4,a=(H(i-1,j)-H(i+1,j))*-1,b=(H(i,j-1)-H(i,j+1));e.data[q]=128+a*120;e.data[q+1]=128+b*120;e.data[q+2]=220;e.data[q+3]=255}y.putImageData(e,0,0);
  const m=MAT.wooddark.clone();m.map=tex(c(true));m.normalMap=tex(nn,false);m.normalScale=new THREE.Vector2(.2,.2);m.roughnessMap=m.metalnessMap=null;m.metalness=0;m.roughness=.75;m.color.setScalar(.75);pl.material=m;return m}
export async function latch(g,S){
  const o=model('latch'),n=o.nodes;const wm=latchMarks(o);n.plate.rotation.z=0;n.plate.rotation.y=.10;n.plate.position.y+=.05;n.bolt.rotation.y=.10;n.bolt.position.x-=.25;for(let i=0;i<4;i++)n['screw'+i].position.y+=.13+.02*i;
  await bring(g,o,{rot:E(.75,.25,0),pos:v(0,1.1,.2),s:.76});
  await g.do(new Inspect([{p:[-.4,.32,.2],n:[0,1,.2],say:'문짝에서 통째로 뜯어낸 빗장이다. 나사가 다 풀려 덜렁거린다.'},{p:[.2,-.12,0],n:[0,-1,.1],say:'뒤판은 멀쩡하다. 바깥에서 부순 흔적은 없다.'}]));
  await g.poseTo(v(0,.75,.5),E(.85,0,0));const D=g.room.hand.driver;
  for(let i=0;i<4;i++){const s=n['screw'+i],y0=s.position.y,y1=.185;const at=()=>s.getWorldPosition(v(0,0,0));let r0=0;D.visible=true;const put=()=>{const p=at();const up=v(0,1,0).transformDirection(o.matrixWorld);D.position.copy(p).addScaledVector(up,.05);D.quaternion.setFromUnitVectors(v(0,1,0),up)};put();
    await g.do(new Hold({at,t:2.3,win:[.78,1],r:.28,sound:'squeak',sg:.10,okS:'iron',apply:k=>{s.position.y=y0+(y1-y0)*k;s.rotation.y=-k*14;D.rotation.y;put();D.rotateY(-k*14);if(i===3||i===1){}},onSlip:()=>g.say('너무 조였다. 헛돈다.',{wait:false}),tip:i?null:'나사를 눌러 조이고, 고리가 차오르면 놓는다'}));n.plate.position.y-=.0125;n.plate.rotation.y*=.55;n.bolt.rotation.y*=.55}
  D.visible=false;await g.say('다 조였다. 걸어 본다.');const bx=n.bolt.position.x;
  await g.do(new Pull({from:()=>n.bolt.localToWorld(v(-.05,.3,.3)),to:()=>n.bolt.localToWorld(v(.9-(n.bolt.position.x-bx),.3,.3)),apply:k=>{n.bolt.position.x=bx+k*.72},sound:'scrape',sg:.6,clickS:'iron',tip:'빗장을 옆으로 민다'}));
  await g.say('나무 결이 이상하다. 빛을 눕혀서 보자.');
  await g.poseTo(v(0,.9,.6),E(.7,0,0));
  await g.do(new Rake({apply:k=>{rakeLamp(g,k);wm.normalScale.setScalar(.2+k*2.6);wm.color.setScalar(.75+k*.5)},sx:.55,goal:.9,tip:'옆으로 끌어 스탠드를 눕힌다'}));
  await g.say('손톱자국이다. 집 안쪽에서 났다.');await g.say('누가 이 빗장을 온 힘으로 붙들고 있었다.');g.lampHome();wm.color.setScalar(.85);
}
// 1-6
export function wrapCloth(stain=true){const t=decal(1024,1024,(x,w,h)=>{rs(14);x.fillStyle='#cbbf9f';x.fillRect(0,0,w,h);x.globalAlpha=.55;for(let i=0;i<2;i++)for(let j=0;j<2;j++)x.drawImage(TEX.cotton_c.image,i*512,j*512,512,512);x.globalAlpha=1;x.strokeStyle='#8d2320';x.lineWidth=7;x.strokeRect(46,46,w-92,h-92);x.lineWidth=2;x.strokeRect(62,62,w-124,h-124);for(let c=0;c<4;c++){x.save();x.translate(w/2,h/2);x.rotate(c*Math.PI/2);for(let i=0;i<7;i++){const X=-330+i*110;x.strokeStyle='#3c5a45';x.lineWidth=3;x.beginPath();x.arc(X,-400,22,Math.PI,0);x.stroke();x.fillStyle='#9d2b27';x.beginPath();x.arc(X,-410,9,0,7);x.fill()}x.restore()}
    if(stain){for(const[a,b,r,k]of[[.5,.46,120,.32],[.33,.62,46,.4],[.66,.64,54,.4]]){const G=x.createRadialGradient(a*w,b*h,r*.6,a*w,b*h,r);G.addColorStop(0,`rgba(120,78,34,${k*.4})`);G.addColorStop(.9,`rgba(96,58,24,${k})`);G.addColorStop(1,'rgba(96,58,24,0)');x.fillStyle=G;x.fillRect(0,0,w,h)}x.fillStyle='rgba(236,230,210,.95)';for(let i=0;i<150;i++){const a=R()*6.28,r=.30+R()*.17;x.save();x.translate(w*(.5+Math.cos(a)*r*.9),h*(.56+Math.abs(Math.sin(a))*r*.85));x.rotate(R()*3);x.beginPath();x.ellipse(0,0,7,3,0,0,7);x.fill();x.restore()}
     x.fillStyle='rgba(84,52,24,.42)';for(const s of[-1,1])for(let i=0;i<4;i++){x.save();x.translate(w*(.5+s*(.10+i*.045)),h*(.90-Math.sin(i*.9+.4)*.05));x.rotate(s*(i-1.5)*.12);x.beginPath();x.ellipse(0,0,14,46,0,0,7);x.fill();x.restore()}}age(x,w,h,{edge:.3})});
  return new THREE.MeshStandardMaterial({map:t,normalMap:TEX.cotton_n,roughness:.95,side:THREE.DoubleSide,vertexColors:true})}
export async function cloth(g,S){
  const mat=wrapCloth();const N=25;const C=new Cloth(N,N,3.7,3.7,mat,{uvr:1,damp:.95,g:-22,iters:7});C.floor=.12;const grp=new THREE.Group();grp.add(C.mesh);grp.userData.soft=true;
  // 두 번 접은 상태로 놓는다
  const F=(u,w)=>{let x=(u-.5)*3.7,z=(w-.5)*3.7,y=.14;if(x>0){x=-x;y+=.09}if(z<0){z=-z;y+=.18-(x>0?0:0);}return v(x+.92,y+(u>.5&&w<.5?-.05:0),z-.75)};C.place(F);for(let i=0;i<20;i++)C.step(.016);grp.userData.pack=()=>{C.mesh.receiveShadow=false;C.place(F);for(let i=0;i<20;i++)C.step(.016);C.mesh.geometry.computeBoundingBox()};
  g.flaps(1);Snd.play('cloth',{at:'box',g:.6});g.go('work',2.4);g.setItem(grp,v(0,0,0),E(),1);await g.wait(1.2);await g.say('상을 덮던 보자기다. 작게 접어 두었다.');
  g.camOv={p:[0,6.9,4.6],l:[0,.1,.35],f:46};
  const I=(i,j)=>j*N+i;const row=(i0,i1,j)=>Array.from({length:i1-i0+1},(_,k)=>I(i0+k,j)),col=(i,j0,j1)=>Array.from({length:j1-j0+1},(_,k)=>I(i,j0+k));const e=N-1;
  await g.do(new Unfold({cloth:C,steps:[{v:row(6,18,0),to:v(0,0,-1.6),snap:1.1,fn:()=>S.amb?.('cloth')},{v:col(e,6,18),to:v(1.72,0,.3),snap:.95},{v:[I(0,e),I(1,e),I(0,e-1)],to:v(-1.62,0,2.1),snap:.9}],tip:'접힌 자락을 잡아 끌어 편다'}));
  await g.tween(1.2,k=>{C.step(.016);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=I(i,j)*3;const X=(i/e-.5)*3.6,Z=(j/e-.5)*3.6+.35;C.p[q]+=(X-C.p[q])*.05;C.p[q+2]+=(Z-C.p[q+2])*.05}});
  const sp=(x,z)=>v(x,.2,z+.35);const f2=()=>C.step(.012);g.updates.add(f2);
  await g.do(new Inspect([{p:[0,.2,.2],n:[0,1,0],on:grp,say:'밥그릇 놓였던 자리다. 한자리에만 수백 번 놓았다.'},{p:[-1.05,.2,1.3],n:[0,1,0],on:grp,say:'밥알이 앞쪽으로만 떨어져 있다. 먹는 쪽이 아니라, 상 밑으로.'},{p:[.45,.2,1.86],n:[0,1,0],on:grp,say:'자락 끝에 손자국이 있다. 아래에서 위로 움켜쥔 손이다.'}],{move(){},tip:'빛나는 곳을 짚는다'}));
  await S.evDone?.();g.updates.delete(f2);g.camOv=null;C.mesh.geometry.computeBoundingBox();
}
export const LIST=[['bowl',bowl],['chest',chest],['shoe',shoe],['clock',clock],['latch',latch],['cloth',cloth]];
