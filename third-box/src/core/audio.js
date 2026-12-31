// 실제 녹음(assets/snd)을 먼저 쓰고, 못 불러온 것은 실시간 합성으로 대신한다. 머리전달함수(HRTF)로 방 안에 배치하고, 마지막에 압축기 + 하드 상한을 건다.
const SR=32000;let ctx=null,out,verb,L,cache={},loops={},vol=.8;const TAU=Math.PI*2;
let s0=12345;const rnd=()=>{s0=(s0*1103515245+12345)&0x7fffffff;return s0/0x7fffffff*2-1};
const buf=(sec,f)=>{const n=(sec*SR)|0,b=ctx.createBuffer(1,n,SR),d=b.getChannelData(0);f(d,n);return b};
const norm=(d,p=.9)=>{let m=0;for(const v of d)m=Math.max(m,Math.abs(v));if(m>0)for(let i=0;i<d.length;i++)d[i]*=p/m;const F=Math.min(200,d.length>>2);for(let i=0;i<F;i++){d[d.length-1-i]*=i/F}return d};
const bp=(d,f,q,out=null)=>{const o=out||new Float32Array(d.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<d.length;i++){const fr=typeof f==='function'?f(i/SR,i/d.length):f;const w=TAU*fr/SR,al=Math.sin(w)/(2*q),a0=1+al;const y=(al*(d[i]-x2)+2*Math.cos(w)*y1-(1-al)*y2)/a0;x2=x1;x1=d[i];y2=y1;y1=y;o[i]=y}return o};
const lp=(d,f)=>{let y=0;const o=new Float32Array(d.length);for(let i=0;i<d.length;i++){const fr=typeof f==='function'?f(i/SR):f;const a=1-Math.exp(-TAU*fr/SR);y+=a*(d[i]-y);o[i]=y}return o};
const noise=n=>{const d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=rnd();return d};const add=(a,b,g=1,o=0)=>{for(let i=0;i<b.length&&i+o<a.length;i++)a[i+o]+=b[i]*g;return a};
const modal=(d,at,modes,amp=1)=>{const s=(at*SR)|0;for(const[f,dec,g]of modes)for(let i=s;i<d.length;i++){const t=(i-s)/SR;const e=Math.exp(-t/dec);if(e<.0004)break;d[i]+=Math.sin(TAU*f*t)*e*g*amp}return d};
const burst=(d,at,len,f,q,g)=>{const n=(len*SR)|0;const b=bp(noise(n),f,q);for(let i=0;i<n;i++)b[i]*=Math.exp(-i/n*5);return add(d,b,g,(at*SR)|0)};
const WOOD=[[92,.09,1],[148,.07,.7],[231,.05,.5],[377,.035,.35],[610,.02,.25],[1180,.01,.15]],GLASS=[[430,.05,.5],[1120,.06,.6],[2350,.035,.5],[3900,.02,.3],[190,.06,.7]];
const knocks=(times,modes,len,amps)=>buf(len,d=>{times.forEach((t,i)=>{const a=(amps?.[i]??1);modal(d,t,modes.map(([f,e,g])=>[f*(1+rnd()*.012),e,g]),a);burst(d,t,.03,900,.8,.8*a)});norm(d,.95)});
const S={
 knock3:()=>knocks([.05,.85,1.65],WOOD,2.4),knock22:()=>knocks([.05,.42,2.1,2.48],WOOD,3.1,[.8,.9,.7,.8]),knock1:()=>knocks([.02],WOOD,.7),
 glass3:()=>knocks([.05,.85,1.65],GLASS,2.4),glass22:()=>knocks([.05,.40,2.0,2.36],GLASS,3,[.7,.8,.6,.7]),under3:()=>knocks([.05,.85,1.65],WOOD.map(([f,d,g])=>[f*.8,d*1.3,g]),2.6),box3:()=>knocks([.04,.7,1.36],[[210,.03,1],[330,.025,.8],[520,.02,.5]],2),
 slam:()=>buf(1.6,d=>{modal(d,.01,WOOD.map(([f,e,g])=>[f*.55,e*3,g]),1);burst(d,.01,.2,300,.5,3);for(let k=0;k<7;k++)burst(d,.1+k*.06+Math.abs(rnd())*.03,.04,2400,3,.5*Math.exp(-k*.4));norm(d)}),
 rub:()=>buf(1.2,(d,n)=>{const a=bp(noise(n),t=>2600+900*Math.sin(t*9),.9),b=bp(noise(n),900,1.2);for(let i=0;i<n;i++)d[i]=(a[i]+b[i]*.6)*(.6+.4*Math.sin(i/SR*31+Math.sin(i/SR*7)*2));norm(d,.5)}),
 brush:()=>buf(1.2,(d,n)=>{const a=bp(noise(n),4200,.6);for(let i=0;i<n;i++)d[i]=a[i]*(.5+.5*Math.max(0,Math.sin(i/SR*22)));for(let k=0;k<30;k++)burst(d,Math.abs(rnd())*1.1,.01,2500+rnd()*900,3,.7);norm(d,.45)}),
 pencil:()=>buf(1,(d,n)=>{const a=bp(noise(n),3300,1.6),b=bp(noise(n),700,2);for(let i=0;i<n;i++)d[i]=(a[i]+.4*b[i])*(.5+.5*Math.abs(Math.sin(i/SR*24)));norm(d,.4)}),
 creak:()=>buf(1.7,(d,n)=>{let ph=0;const o=new Float32Array(n);for(let i=0;i<n;i++){const t=i/SR,r=26+22*Math.sin(t*2.1)+10*Math.sin(t*7);ph+=r/SR;if(ph>1){ph-=1;o[i]=1+rnd()*.5}}const a=bp(o,t=>620+180*Math.sin(t*2.3),9),b=bp(o,t=>1310+260*Math.sin(t*1.9),12),c=bp(o,240,5);for(let i=0;i<n;i++)d[i]=(a[i]+.7*b[i]+.8*c[i])*Math.sin(Math.PI*i/n)**.6;norm(d,.7)}),
 creakS:()=>buf(.7,(d,n)=>{let ph=0;const o=new Float32Array(n);for(let i=0;i<n;i++){ph+=(48+30*i/n)/SR;if(ph>1){ph-=1;o[i]=1}}const a=bp(o,880,8),b=bp(o,1900,10);for(let i=0;i<n;i++)d[i]=(a[i]+.5*b[i])*Math.sin(Math.PI*i/n);norm(d,.5)}),
 click:()=>buf(.12,d=>{burst(d,0,.02,2600,1.5,2);modal(d,0,[[1900,.008,.6],[640,.012,.5]]);norm(d,.6)}),clack:()=>buf(.25,d=>{burst(d,0,.03,1500,1,2);modal(d,0,[[420,.03,.8],[1150,.015,.6]]);burst(d,.06,.02,2300,1.5,1);norm(d,.75)}),
 key:()=>buf(.08,d=>{burst(d,0,.012,3400,2,1);modal(d,0,[[980,.006,.5]]);norm(d,.35)}),beep:()=>buf(.13,(d,n)=>{for(let i=0;i<n;i++)d[i]=(Math.sin(TAU*1318*i/SR)+.3*Math.sin(TAU*2637*i/SR))*Math.min(1,i/200)*Math.min(1,(n-i)/600);norm(d,.22)}),
 iron:()=>buf(.9,d=>{modal(d,.0,[[310,.1,.8],[742,.16,.6],[1390,.12,.5],[2510,.07,.4],[3980,.04,.2]]);burst(d,0,.04,1800,1,1.4);norm(d,.8)}),ratchet:()=>buf(.09,d=>{burst(d,0,.012,3100,3,1);modal(d,.002,[[2100,.01,.6],[820,.015,.5]]);norm(d,.45)}),
 squeak:()=>buf(.32,(d,n)=>{let p=0;for(let i=0;i<n;i++){const t=i/n;p+=TAU*(1450+500*t+90*Math.sin(t*50))/SR;d[i]=(Math.sin(p)+.5*Math.sin(p*2.01))*Math.sin(Math.PI*t)*(.7+.3*rnd())}norm(d,.22)}),
 chime:()=>buf(4.2,d=>{modal(d,.01,[[196,1.6,1],[392.6,1.2,.6],[523,1.0,.4],[787,.7,.35],[1181,.4,.2],[98,1.9,.5]]);burst(d,0,.03,1400,1,.8);for(let i=0;i<d.length;i++)d[i]*=1+.12*Math.sin(TAU*3.1*i/SR);norm(d,.8)}),
 tick:()=>buf(.06,d=>{burst(d,0,.008,3300,4,1);modal(d,0,[[1700,.006,.5]]);norm(d,.4)}),tock:()=>buf(.06,d=>{burst(d,0,.008,2400,4,1);modal(d,0,[[1250,.007,.5]]);norm(d,.4)}),
 ring:()=>buf(2,(d,n)=>{for(let i=0;i<n;i++){const t=i/SR;const on=t<.95?1:Math.exp(-(t-.95)*9);const g=(t*19%1)<.5?1:0;const f=g?1290:1530;d[i]=(Math.sin(TAU*f*t)+.5*Math.sin(TAU*f*2.76*t)+.25*Math.sin(TAU*f*5.4*t))*on*(.6+.4*Math.exp(-(t*19%1*.5)*4))}norm(d,.6)}),
 vibr:()=>buf(1.2,(d,n)=>{for(let i=0;i<n;i++){const t=i/SR;d[i]=Math.sign(Math.sin(TAU*158*t))*.4*(t<.8?1:0)+rnd()*.06*(t<.8?1:0)}add(d,lp(d,700));norm(d,.35)}),
 lift:()=>buf(.35,d=>{burst(d,0,.03,1300,1,1.5);modal(d,0,[[340,.03,.8],[880,.02,.5]]);burst(d,.12,.03,2100,1,.8);norm(d,.6)}),dial:()=>buf(1.6,(d,n)=>{for(let i=0;i<n;i++){const t=i/SR;d[i]=(Math.sin(TAU*350*t)+Math.sin(TAU*440*t))*.5}norm(d,.16)}),
 match:()=>buf(1.7,(d,n)=>{const a=bp(noise(n),4200,.7),b=lp(noise(n),900);for(let i=0;i<n;i++){const t=i/SR;d[i]=a[i]*(t<.28?.6*Math.abs(Math.sin(t*60)):0)+(t>.24?(a[i]*2.2+b[i]*2)*Math.exp(-(t-.24)*3.6):0)}norm(d,.7)}),
 fire:()=>buf(6,(d,n)=>{const a=lp(noise(n),240),b=bp(noise(n),900,.5);for(let i=0;i<n;i++){const t=i/SR;d[i]=(a[i]*2.6+b[i]*.35)*(.7+.3*Math.sin(t*2.1)*Math.sin(t*3.7))}for(let k=0;k<70;k++){burst(d,Math.abs(rnd())*5.8,.004+Math.abs(rnd())*.012,1800+rnd()*1400,2,Math.abs(rnd())**2*2.4)}norm(d,.55)}),
 paper:()=>buf(.6,(d,n)=>{const a=bp(noise(n),3800,.5);let e=0;for(let i=0;i<n;i++){if(i%420===0)e=Math.abs(rnd())**2;d[i]=a[i]*e*Math.sin(Math.PI*i/n)}norm(d,.5)}),tear:()=>buf(.5,(d,n)=>{const a=bp(noise(n),3000,.4);for(let i=0;i<n;i++)d[i]=a[i]*(i%90<30?1:.25)*Math.sin(Math.PI*i/n);norm(d,.5)}),
 cloth:()=>buf(.9,(d,n)=>{const a=bp(noise(n),t=>900+900*t,.6);for(let i=0;i<n;i++)d[i]=a[i]*Math.sin(Math.PI*i/n)**2*(.7+.3*Math.sin(i/SR*40));norm(d,.4)}),
 thud:()=>buf(.5,d=>{modal(d,0,[[78,.07,1],[124,.05,.6]]);burst(d,0,.05,420,.7,1.6);norm(d,.8)}),stamp:()=>buf(.4,d=>{modal(d,0,[[118,.05,1],[240,.03,.6]]);burst(d,0,.03,900,.7,1.4);norm(d,.8)}),
 ceramic:()=>buf(.5,d=>{modal(d,0,[[1510,.07,.7],[2790,.05,.6],[4410,.03,.4],[820,.04,.4]]);burst(d,0,.008,4200,1,.8);norm(d,.5)}),bowl:()=>buf(5,d=>{modal(d,.0,[[612,1.9,1],[1684,1.2,.5],[3170,.7,.25],[614.6,1.9,.6]]);burst(d,0,.01,3000,1,.4);norm(d,.55)}),
 scrape:()=>buf(1.6,(d,n)=>{const a=bp(noise(n),t=>1500+500*Math.sin(t*5),3),b=bp(noise(n),420,2);for(let i=0;i<n;i++){const t=i/n;d[i]=(a[i]+.8*b[i])*(.4+.6*Math.max(0,Math.sin(t*21)))*Math.sin(Math.PI*t)}norm(d,.6)}),
 drag:()=>buf(2.6,(d,n)=>{const a=lp(noise(n),380),b=bp(noise(n),700,1.4);for(let i=0;i<n;i++){const t=i/n;d[i]=(a[i]*3+b[i]*.6)*(.3+.7*Math.max(0,Math.sin(t*9.4))**2)}norm(d,.7)}),
 chew:()=>buf(3.2,(d,n)=>{for(let k=0;k<9;k++){const t=.1+k*.33+rnd()*.03;for(let j=0;j<16;j++)burst(d,t+Math.abs(rnd())*.13,.006+Math.abs(rnd())*.01,1500+Math.abs(rnd())*3000,3,.5+Math.abs(rnd()));burst(d,t+.14,.09,500,2,1.3)}norm(d,.55)}),
 rice:()=>buf(1.2,(d,n)=>{for(let k=0;k<130;k++)burst(d,Math.abs(rnd())**1.5*1.1,.005,3000+rnd()*1500,4,Math.abs(rnd()));norm(d,.4)}),
 steps:()=>buf(3,d=>{for(let k=0;k<4;k++){const t=.05+k*.72;modal(d,t,[[70,.06,1],[110,.05,.5]]);burst(d,t,.06,500,.7,.9);burst(d,t+.12,.05,1700,1.4,.35)}norm(d,.6)}),
 breath:()=>buf(3.6,(d,n)=>{const a=bp(noise(n),t=>1100+500*Math.sin(t*1.7),1.2),b=bp(noise(n),2400,1.5);for(let i=0;i<n;i++){const t=i/SR;const e=t<1.5?Math.sin(Math.PI*t/1.5)**1.5:t<1.8?0:Math.sin(Math.PI*(t-1.8)/1.8)**1.2*.8;d[i]=(a[i]+.4*b[i])*e}norm(d,.85)}),
 breaths3:()=>buf(8,(d,n)=>{[[1,900,0],[1.35,1300,.4],[1.7,1750,.9]].forEach(([r,f,o])=>{const a=bp(noise(n),f,1.6);for(let i=0;i<n;i++){const t=i/SR*r+o;const p=t%3;const e=p<1.3?Math.sin(Math.PI*p/1.3)**2:p<1.6?0:Math.sin(Math.PI*(p-1.6)/1.4)**2*.7;d[i]+=a[i]*e}});norm(d,.5)}),
 hiss:()=>buf(3,(d,n)=>{const a=bp(noise(n),5200,.4),b=lp(noise(n),160);for(let i=0;i<n;i++)d[i]=a[i]*.5+b[i]*.5;norm(d,.14)}),wind:()=>buf(1,d=>{for(let k=0;k<8;k++)burst(d,k*.11,.02,2600,3,.5);norm(d,.3)}),
 rain:()=>buf(7,(d,n)=>{const a=bp(noise(n),1500,.35),b=bp(noise(n),5200,.6);for(let i=0;i<n;i++)d[i]=a[i]*.5+b[i]*.2;for(let k=0;k<420;k++)burst(d,Math.abs(rnd())*6.9,.004,1800+Math.abs(rnd())*3800,3,Math.abs(rnd())**2*1.6);norm(d,.42)}),
 room:()=>buf(8,(d,n)=>{const a=lp(noise(n),70),b=lp(noise(n),200);for(let i=0;i<n;i++){const t=i/SR;d[i]=a[i]*5*(.8+.2*Math.sin(t*TAU/8))+b[i]*.5+Math.sin(TAU*60*t)*.05+Math.sin(TAU*120*t)*.035}norm(d,.4)}),
 buzz:()=>buf(1,(d,n)=>{for(let i=0;i<n;i++){const t=i/SR;d[i]=Math.sin(TAU*120*t)*.6+Math.sin(TAU*240*t)*.3+Math.sin(TAU*360*t)*.24+Math.sin(TAU*600*t)*.12}norm(d,.2)}),
 heart:()=>buf(1.05,d=>{modal(d,.02,[[46,.09,1],[70,.05,.4]]);modal(d,.29,[[52,.07,.7],[80,.04,.3]]);norm(d,.8)}),
 drone:()=>buf(9,(d,n)=>{for(const[f,g]of[[41,1],[43.4,.8],[61.7,.5],[87,.3],[130.2,.14]]){let p=rnd()*3;for(let i=0;i<n;i++)d[i]+=Math.sin(TAU*f*i/SR+p+Math.sin(i/SR*TAU/9*2)*.8)*g}const a=bp(noise(n),t=>300+120*Math.sin(t*TAU/9),5);for(let i=0;i<n;i++)d[i]+=a[i]*.8;norm(d,.6)}),
 sting:()=>buf(2.4,(d,n)=>{const a=bp(noise(n),t=>700+2600*Math.exp(-t*4),.7);for(const f of[233,247,262,466,494,987,1046]){let p=0;for(let i=0;i<n;i++){const t=i/SR;p+=TAU*f*(1+.02*Math.sin(t*31))*(1-t*.04)/SR;d[i]+=Math.sin(p)*Math.exp(-t*2.1)*.5}}for(let i=0;i<n;i++)d[i]+=a[i]*2*Math.exp(-i/SR*4);modal(d,0,[[48,.5,3]]);norm(d,.95)}),
 sew:()=>buf(.22,d=>{burst(d,0,.02,1700,1.4,1);modal(d,0,[[260,.03,.7],[930,.015,.5]]);burst(d,.09,.02,1200,1.4,.7);norm(d,.5)}),drop:()=>buf(.3,d=>{modal(d,0,[[1100,.02,.6]]);burst(d,0,.02,3000,1,.6);norm(d,.4)}),
 // 짧은 노래(새로 지은 가락): 콧노래
 hum:()=>buf(9.6,(d,n)=>{const N=[[0,.8],[2,.4],[4,.8],[2,.4],[0,1.2],[-3,1.2],[0,.8],[2,.4],[0,1.2],[-3,.8],[-5,1.6]];let t0=0,p=0;for(const[k,l]of N){const f=220*2**(k/12);for(let i=0;i<l*SR;i++){const j=((t0*SR)|0)+i;if(j>=n)break;const t=i/SR;p+=TAU*f*(1+.008*Math.sin(t*33)*Math.min(1,t*3))/SR;const e=Math.min(1,t*9)*Math.min(1,(l-t)*8);d[j]+=(Math.sin(p)+.35*Math.sin(2*p)+.12*Math.sin(3*p))*e*.5}t0+=l}add(d,bp(noise(n),900,.6),.04);norm(d,.5)}),
};
// ---------- 한글 → 포먼트 음성(말소리 결) ----------
const VW={ㅏ:[820,1300,2600],ㅐ:[560,1900,2600],ㅑ:[780,1500,2600],ㅒ:[560,1950,2600],ㅓ:[620,1050,2550],ㅔ:[510,1950,2600],ㅕ:[600,1250,2600],ㅖ:[500,2000,2650],ㅗ:[430,800,2500],ㅘ:[720,1150,2500],ㅙ:[560,1700,2500],ㅚ:[500,1700,2400],ㅛ:[430,900,2500],ㅜ:[350,850,2400],ㅝ:[540,1000,2450],ㅞ:[500,1700,2450],ㅟ:[340,1900,2400],ㅠ:[350,1000,2400],ㅡ:[380,1350,2450],ㅢ:[340,1800,2600],ㅣ:[310,2250,3000]};
const VL='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',CL='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
export function speech(text,{f0=200,whisper=0,rate=1,shake=0}={}){
  const syl=[];for(const c of text){const k=c.charCodeAt(0)-0xac00;if(k<0||k>11171){syl.push({p:/[.,…?!]/.test(c)?.34:.1});continue}syl.push({c:CL[(k/588)|0],v:VL[((k%588)/28)|0],f:k%28,p:0})}
  let len=.1;for(const s of syl)len+=s.p||(.165+(s.f?.04:0))/rate;
  return buf(len+.15,(d,n)=>{const src=new Float32Array(n),F=[new Float32Array(n),new Float32Array(n),new Float32Array(n)],A=new Float32Array(n);let t=.05,ph=0;const total=len;let cur=[500,1500,2500];
    for(const s of syl){const L=s.p||(.165+(s.f?.04:0))/rate;const a=(t*SR)|0,b=((t+L)*SR)|0;if(s.p){for(let i=a;i<b&&i<n;i++)for(let k=0;k<3;k++)F[k][i]=cur[k];t+=L;continue}
      const tg=VW[s.v],nas='ㄴㅁ'.includes(s.c),st='ㄱㄲㄷㄸㅂㅃㅋㅌㅍㅈㅉㅊ'.includes(s.c),fr='ㅅㅆㅎㅊㅈ'.includes(s.c);const from=cur.slice();
      for(let i=a;i<b&&i<n;i++){const u=(i-a)/(b-a),e=Math.min(1,u*4);for(let k=0;k<3;k++){cur[k]=from[k]+(tg[k]-from[k])*e;F[k][i]=cur[k]}let g=Math.min(1,u*7)*Math.min(1,(1-u)*(s.f?3:6)+.25);if(st&&u<.2)g=0;if(nas&&u<.25)g*=.55;A[i]=g;
        if(fr&&u<.28)src[i]+=rnd()*.55;if(st&&u>.16&&u<.24)src[i]+=rnd()*.9}
      t+=L}
    const pr=f0*(1-.12);for(let i=0;i<n;i++){const u=i/n;const f=(pr+f0*.16*Math.sin(u*9+1)*Math.cos(u*4)-f0*.12*u)*(1+shake*.05*Math.sin(i/SR*38));ph+=f/SR;if(ph>=1)ph-=1;const gl=(ph<.6?Math.sin(Math.PI*ph/.6)**2:0)-.3;src[i]+=A[i]*(gl*(1-whisper)*1.2+rnd()*(.05+whisper*.55))}
    for(let k=0;k<3;k++){const y=bp(src,(t,q)=>Math.max(200,F[k][Math.min(n-1,(q*n)|0)]||500),[7,9,9][k]);add(d,y,[1,.7,.35][k])}norm(d,.8)});
}
// ---------- 녹음 ----------
const REC=['bed','box3','chew','creak','creakS','drag','far1','far2','far3','far4','iron','knock1','knock22','knock3','scrape','slam','steps','sting','sting2','sting3','under3','voices'],LOOPS=new Set(['bed','voices']),rec={};let raw=null;
const fetchRec=()=>raw??=Promise.all(REC.map(k=>fetch('./assets/snd/'+k+'.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>[k,b]).catch(()=>[k,null])));
/** 끝과 처음을 겹쳐 이음매 없이 돌게 한다 */
const seam=(b,sec=1.2)=>{const d=b.getChannelData(0),r=b.sampleRate,p=(.06*r)|0,x=(sec*r)|0,n=d.length-p*2-x,o=ctx.createBuffer(1,n,r),q=o.getChannelData(0);for(let i=0;i<n;i++)q[i]=d[p+i];for(let i=0;i<x;i++){const k=i/x*Math.PI/2;q[i]=d[p+i]*Math.sin(k)+d[p+n+i]*Math.cos(k)}return o};
const decodeRec=async()=>{for(const[k,b]of await fetchRec()){if(!b)continue;try{const a=await new Promise((y,n)=>{const p=ctx.decodeAudioData(b.slice(0),y,n);p?.then?.(y,n)});rec[k]=LOOPS.has(k)?seam(a):a}catch(e){console.warn('소리 대신 합성음을 씁니다',k)}}};
const get=k=>rec[k]||(cache[k]??=(S[k]||S[k.replace(/\d$/,'')]||S.room)());
const FAR=[['far1','ceil',.3,1800],['far2','shelf',.36,1500],['far3',[14,10,-6],.26,1600],['far4',[-6,3,-34],.75,1300]];
export const Snd={
  ready:false,pos:{door:[-15,2,2],window:[0,5,-9.5],phone:[9.9,-1,1.5],under:[0,-5,-1],desk:[0,0,0],box:[2,1,-2],lamp:[-2,4,-2],behind:[2,2,16],shelf:[13,4,9],ceil:[0,16,0]},
  async init(){if(ctx){ctx.resume();return}const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC({latencyHint:'interactive'});try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    out=ctx.createGain();out.gain.value=vol;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=8;comp.ratio.value=12;comp.attack.value=.002;comp.release.value=.18;
    const ws=ctx.createWaveShaper();const c=new Float32Array(2049);const CEIL=.62;for(let i=0;i<2049;i++){const x=i/1024-1;c[i]=CEIL*Math.tanh(x/CEIL)}ws.curve=c;ws.oversample='2x';this.an=ctx.createAnalyser();this.an.fftSize=2048;
    out.connect(comp).connect(ws).connect(this.an).connect(ctx.destination);
    verb=ctx.createConvolver();const n=(1.3*ctx.sampleRate)|0,ir=ctx.createBuffer(2,n,ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const t=i/ctx.sampleRate;const a=.25+.6*Math.exp(-t*7);y+=a*(rnd()-y);d[i]=y*Math.exp(-t*6.5)*(t<.012?.2:1)}for(const e of[.007,.011,.017,.023,.031])d[(e*(1+ch*.13)*ctx.sampleRate)|0]+=.5*(rnd()>0?1:-1)}verb.buffer=ir;const vg=ctx.createGain();vg.gain.value=.55;verb.connect(vg).connect(out);
    await ctx.resume();this.ready=true;decodeRec().then(()=>this.warm())},
  preload(){fetchRec()},has:k=>!!rec[k],
  warm(){const ks=Object.keys(S).filter(k=>!rec[k]);let i=0;const f=()=>{const t=performance.now();while(i<ks.length&&performance.now()-t<10)get(ks[i++]);if(i<ks.length)setTimeout(f,30)};setTimeout(f,300)},
  volume(v){vol=v;if(out)out.gain.setTargetAtTime(v,ctx.currentTime,.05)},
  listener(p,f,u){if(!ctx)return;const l=ctx.listener,t=ctx.currentTime;if(l.positionX){const s=(a,v)=>a.setTargetAtTime(v,t,.04);s(l.positionX,p.x/10);s(l.positionY,p.y/10);s(l.positionZ,p.z/10);s(l.forwardX,f.x);s(l.forwardY,f.y);s(l.forwardZ,f.z);s(l.upX,u.x);s(l.upY,u.y);s(l.upZ,u.z)}else{l.setPosition(p.x/10,p.y/10,p.z/10);l.setOrientation(f.x,f.y,f.z,u.x,u.y,u.z)}},
  play(k,{at=null,g=1,rate=1,loop=false,wet=.25,lp:lpf=0,hp=0,band=0,delay=0,offset=0,b=null}={}){if(!ctx||!this.ready)return NUL;const s=ctx.createBufferSource();s.buffer=b||get(k);s.playbackRate.value=rate;s.loop=loop;const G=ctx.createGain();G.gain.value=g;let e=s;const fl=(t,f,q=.7)=>{const x=ctx.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;e.connect(x);e=x;return x};const F={};if(band){fl('highpass',380);fl('lowpass',3000);fl('peaking',1500,1).gain.value=6}if(lpf)F.lp=fl('lowpass',lpf);if(hp)F.hp=fl('highpass',hp);e.connect(G);let P=null;
    const xyz=typeof at==='string'?this.pos[at]:at;if(xyz){P=ctx.createPanner();P.panningModel='HRTF';P.distanceModel='inverse';P.refDistance=.6;P.rolloffFactor=.8;P.positionX?(P.positionX.value=xyz[0]/10,P.positionY.value=xyz[1]/10,P.positionZ.value=xyz[2]/10):P.setPosition(xyz[0]/10,xyz[1]/10,xyz[2]/10);G.connect(P).connect(out);const w=ctx.createGain();w.gain.value=wet;G.connect(w).connect(verb)}else G.connect(out);
    s.start(ctx.currentTime+delay,offset);const h={s,G,P,F,dur:s.buffer.duration/rate,gain(v,t=.1){G.gain.setTargetAtTime(v,ctx.currentTime,t)},rate(v){s.playbackRate.setTargetAtTime(v,ctx.currentTime,.05)},move(x,y,z){P&&P.positionX&&(P.positionX.setTargetAtTime(x/10,ctx.currentTime,.05),P.positionY.setTargetAtTime(y/10,ctx.currentTime,.05),P.positionZ.setTargetAtTime(z/10,ctx.currentTime,.05))},stop(t=.1){try{G.gain.setTargetAtTime(0,ctx.currentTime,t/3);s.stop(ctx.currentTime+t*2)}catch{}}};return h},
  // 방에 깔리는 불안. 두려움이 커질수록 배경이 다가온다. 뜻이 있는 소리(두드림·씹는 소리·숨)는 여기서 쓰지 않는다.
  mood(fear,t){if(!ctx||!this.ready||ctx.state!=='running'||ctx.currentTime-(this.mt||0)<.2)return;this.mt=ctx.currentTime;const f=Math.min(1,fear);
    /* 무서워질수록 빗소리가 물러나 방 안이 조용해진다 */loops.rain?.gain(.75*(1-.72*f),1.4);
    if(rec.bed)this.loop('bed','bed',{g:.0001}).gain(.10+.34*f,.8);if(rec.voices)this.loop('voices','voices',{g:.0001,lp:2600}).gain(f<.12?0:.42*(f-.12)**1.3,1.1);
    if(!this.next||t<this.next-200)this.next=t+25+Math.random()*25;if(t<this.next)return;this.next=t+38+Math.random()*55;if(f>.35)return;
    const L=FAR.filter(x=>rec[x[0]]&&x!==this.lastFar);if(!L.length)return;const x=this.lastFar=L[(Math.random()*L.length)|0];this.play(x[0],{at:x[1],g:x[2],lp:x[3],rate:.86+Math.random()*.2,wet:.7})},
  say(text,o={}){if(!ctx||!this.ready)return NUL;const k='sp'+text+JSON.stringify(o.v||{});const b=cache[k]??=speech(text,o.v);return this.play(null,{...o,b})},
  loop(id,k,o={}){if(!ctx||!this.ready)return NUL;if(!loops[id])loops[id]=this.play(k,{loop:true,...o});return loops[id]},
  end(id,t=.3){loops[id]?.stop(t);delete loops[id]},endAll(){for(const k in loops)this.end(k)},
  peak(){if(!this.an)return 0;const d=new Float32Array(2048);this.an.getFloatTimeDomainData(d);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));return m},
  duck(v,t=.4){out&&out.gain.setTargetAtTime(vol*v,ctx.currentTime,t)},suspend(){ctx?.suspend()},resume(){ctx?.resume()},get ctx(){return ctx},
};
const NUL={dur:1,gain(){},rate(){},move(){},stop(){},F:{}};
