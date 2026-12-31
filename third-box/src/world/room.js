// 작업실: 스탠드(역운동학), 창(빗물 굴절 + 김), 젖빛 유리문, 커튼(천 시뮬레이션), 먼지, 빛줄기
import * as THREE from 'three';
import {model,MAT,TEX} from '../core/assets.js';
import {Cloth} from './cloth.js';
import * as art from './art.js';
const V=THREE.Vector3,Q=THREE.Quaternion;const v=(x,y,z)=>new V(x,y,z);
export const LIGHT_K=0.0464*1;
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
export class Room{
  constructor(gfx){
    this.gfx=gfx;const r=this.root=model('room');this.n=r.nodes;gfx.scene.add(r);this.t=0;
    // 라이트맵
    this.lms=[];r.traverse(m=>{if(m.isMesh){let p=m,lm=false;while(p){if(p.name?.startsWith('LM_'))lm=true;p=p.parent}
      if(lm&&(m.geometry.attributes.uv1||m.geometry.attributes.uv2)){const k=m.userData.mat;const mm=this.lms.find(x=>x.k==k)?.m||(()=>{const c=MAT[k].clone();c.lightMap=TEX.light;c.lightMapIntensity=1;this.lms.push({k,m:c});return c})();m.material=mm;m.castShadow=/^LM_(dk|apr|leg|modest)/.test(m.name)||/^LM_(dk|apr|leg|modest)/.test(m.parent.name)}
      const pn=(m.parent?.name||'')+m.name;if(/bulb|shade|winglass|doorglass|wl|rod/.test(pn))m.castShadow=false;}});
    // 등
    const l=this.lamp={head:v(-1.7,4.7,-1.9),aim:v(.15,0,.7),on:1,flick:0,power:1,base:v(-3.1,.55,-2.7)};l.tHead=l.head.clone();l.tAim=l.aim.clone();
    const s=this.spot=new THREE.SpotLight(0xffc08a,1,60,.92,.75,1.65);s.castShadow=true;const low=gfx.low;s.shadow.mapSize.set(low?1024:2048,low?1024:2048);s.shadow.camera.near=.35;s.shadow.camera.far=22;s.shadow.bias=-.0006;s.shadow.normalBias=.018;s.shadow.radius=3.2;gfx.scene.add(s,s.target);
    const f=this.fill=new THREE.PointLight(0xffa25e,1,26,1.7);gfx.scene.add(f);
    const w=this.moon=new THREE.DirectionalLight(0x6f8fc4,.34);w.position.set(3,9,-22);w.target.position.set(0,0,0);gfx.scene.add(w,w.target);
    this.hemi=new THREE.HemisphereLight(0x3c4a63,0x3a2614,.16);gfx.scene.add(this.hemi);
    this.bulb=MAT.bulbglow;this.shade=MAT.lampwhite;
    this.window();this.doorGlass();this.curtain();this.dust();this.cone();this.phone();this.decor();this.pose(1);
  }
  pose(k){const l=this.lamp;l.head.lerp(l.tHead,k);l.aim.lerp(l.tAim,k);const a=3,b=2.6,B=l.base;let H=l.head.clone(),d=H.clone().sub(B);let L=d.length();if(L>a+b-.02){d.setLength(a+b-.02);H=B.clone().add(d);L=d.length()}
    const u=d.clone().normalize(),ca=(a*a+L*L-b*b)/(2*a*L);const up=v(-.75,0,-.66);up.addScaledVector(u,-up.dot(u)).normalize();const E=B.clone().addScaledVector(u,a*ca).addScaledVector(up,a*Math.sqrt(Math.max(0,1-ca*ca)));
    const y=v(0,1,0),q1=new Q().setFromUnitVectors(y,E.clone().sub(B).normalize()),q2=new Q().setFromUnitVectors(y,H.clone().sub(E).normalize()),dir=l.aim.clone().sub(H).normalize(),qh=new Q().setFromUnitVectors(v(0,-1,0),dir);
    this.n.arm1.quaternion.copy(q1);this.n.arm2.quaternion.copy(q1.clone().invert().multiply(q2));this.n.lhead.quaternion.copy(q2.clone().invert().multiply(qh));
    this.H=H;this.dir=dir;this.spot.position.copy(H).addScaledVector(dir,.42);this.spot.target.position.copy(H).addScaledVector(dir,6);this.fill.position.copy(H).addScaledVector(dir,1.5);
    if(this.coneM){this.coneM.position.copy(H).addScaledVector(dir,.6);this.coneM.quaternion.setFromUnitVectors(v(0,-1,0),dir)}}
  window(){
    const g=this.glassU={t:{value:0},fog:{value:null},face:{value:0},sil:{value:TEX.sil_figC},sx:{value:0},sk:{value:0},lamp:{value:1},wipe:{value:0},sc:{value:1},dawn:{value:0}};
    const fc=this.fogC=document.createElement('canvas');fc.width=256;fc.height=256;this.fogX=fc.getContext('2d');this.fogX.fillStyle='#000';this.fogX.fillRect(0,0,256,256);this.fogT=new THREE.CanvasTexture(fc);g.fog.value=this.fogT;
    // 창밖 밤거리(깊이 있는 단순 배경) + 유리의 빗방울
    const m=new THREE.ShaderMaterial({uniforms:g,transparent:true,depthWrite:false,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
     fragmentShader:`varying vec2 u;varying vec3 w;uniform float t,sx,sk,lamp,sc,dawn;uniform sampler2D fog,sil;${NOISE}
      vec3 drops(vec2 p,float T){vec2 a=vec2(6.,1.),st=p*a;float col=h21(vec2(floor(st.x*2.),1.));vec2 gr=st*vec2(2.,1.);gr.y+=T*(.12+.2*col)+col*7.;vec2 id=floor(gr);float n=h21(id);vec2 f=fract(gr)-.5;float y=(fract(T*(.05+.1*n)+n)-.5)*.7;y+=sin(f.x*6.)*.04;float x=(n-.5)*.7+sin(p.y*30.+n*6.)*.06;vec2 q=(f-vec2(x,-y))/a.yx*vec2(.5,1.);float d=smoothstep(.055,.02,length((f-vec2(x,-y))*vec2(.5,1.)*.55));float tr=smoothstep(.1,.0,abs(f.x-x))*smoothstep(-y-.02,-y+.3,f.y)*smoothstep(.5,.1,f.y);return vec3((f-vec2(x,-y))*d*.5,max(d,tr*.35));}
      vec3 street(vec2 p){vec3 c=mix(vec3(.010,.014,.024),vec3(.022,.026,.036),smoothstep(.2,1.,p.y));
        float roof=.34+.05*step(.3,p.x)+.09*step(.62,p.x)-.06*step(.85,p.x)+.012*sin(p.x*40.);float b=smoothstep(roof+.02,roof-.02,p.y);c=mix(c,vec3(.004,.005,.008),b);
        vec2 L=vec2(.71,.60);float d=length((p-L)*vec2(1.,1.1));c+=vec3(1.,.55,.22)*(.010/(d*d+.006)*.10+exp(-d*5.)*.05);c+=vec3(1.,.6,.3)*smoothstep(.02,.012,d)*1.2;
        float po=smoothstep(.008,.004,abs(p.x-.735))*step(p.y,.66);c*=1.-po*.8;float wl=smoothstep(.004,.001,abs(p.y-.70-.05*(p.x-.5)*(p.x-.5)));c*=1.-wl*.7;
        vec2 wq=(p-vec2(.2,.22))*vec2(9.,9.);if(abs(wq.x)<.5&&abs(wq.y)<.4)c+=vec3(.5,.34,.14)*.10;return c;}
      void main(){vec3 dr=drops(u*vec2(1.,1.),t)+drops(u*vec2(1.7,1.6)+3.1,t*1.2)*.8;float st=vn(u*170.);float still=smoothstep(.80,.92,vn(u*vec2(90.,84.)))*.6;
        vec2 off=dr.xy*.6+(vec2(vn(u*90.),vn(u*90.+9.))-.5)*.02*(1.+still);vec2 par=(cameraPosition.xy-w.xy)*vec2(.006,.004);vec3 c=street(u+off-par);c+=dawn*mix(vec3(.10,.13,.18),vec3(.34,.36,.40),smoothstep(.30,.75,(u+off).y))*step(.0,1.)*(.35+.65*smoothstep(.33,.42,(u+off-par).y));
        float f=texture2D(fog,u).r;f=clamp(f*(1.-dr.z*.8),0.,1.);
        if(sk>.001){vec2 q=vec2((u.x-sx)*1.95*sc+.5,u.y*1.02*sc-.03+(1.-sc)*.05);float s=0.;for(int i=0;i<12;i++){float a=float(i)*2.4;s+=texture2D(sil,clamp(q+vec2(cos(a),sin(a))*.012*sqrt(float(i))+off*.7,0.,1.)).r;}c=mix(c,vec3(.0025,.003,.0045),s/12.*sk);}
        c+=(dr.z*.05+still*.02)*vec3(1.,.62,.34);c=mix(c,vec3(.075,.085,.10)*(.7+lamp*.5),f*.85);
        // 실내 반사
        float fr=pow(1.-abs(normalize(cameraPosition-w).z),3.);c+=lamp*vec3(.05,.028,.012)*(.12+fr)*smoothstep(1.2,.1,length((u-vec2(.30,.12))*vec2(1.,1.5)));
        gl_FragColor=vec4(c*1.15,1.);}`});
    this.root.traverse(o=>{if(o.isMesh&&o.userData.mat==='winglass'){o.material=m;o.receiveShadow=false;this.winMesh=o}});
  }
  breathFog(x,y,r,a){const c=this.fogX,g=c.createRadialGradient(x*256,(1-y)*256,0,x*256,(1-y)*256,r*256);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,256,256);this.fogT.needsUpdate=true}
  fogFade(k){this.fogX.fillStyle=`rgba(0,0,0,${k})`;this.fogX.fillRect(0,0,256,256);this.fogT.needsUpdate=true}
  doorGlass(){
    const g=this.doorU={t:{value:0},sil:{value:TEX.sil_figA},near:{value:0},vis:{value:0},x:{value:.5},hall:{value:.35},hand:{value:0},fog:{value:0},fy:{value:.62},sc:{value:1}};
    const m=this.doorMat=new THREE.ShaderMaterial({uniforms:g,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
     fragmentShader:`varying vec2 u;varying vec3 w;uniform float t,near,vis,x,hall,hand,sc,fog,fy;uniform sampler2D sil;${NOISE}
      void main(){vec2 p=vec2(1.-u.x,u.y);vec2 g=floor(p*vec2(46.,52.));vec2 f=fract(p*vec2(46.,52.))-.5;vec2 rf=f*.030+(vec2(h21(g),h21(g+3.7))-.5)*.022;vec2 q=p+rf;
       vec3 c=vec3(.10,.125,.16)*hall*(.35+.9*smoothstep(0.,1.2,q.y))*(.8+.4*vn(q*3.+t*.05));c+=vec3(.5,.30,.13)*hall*exp(-length((q-vec2(.82,.92))*vec2(1.,1.3))*3.)*.9;
       float s=0.;float bl=mix(.075,.012,near);for(int i=0;i<16;i++){float a=float(i)*2.4+h21(g)*6.;vec2 o=vec2(cos(a),sin(a))*bl*sqrt(float(i)/16.);vec2 k=vec2((q.x-x)*.62*sc+.5,(q.y-.0)*.42*sc+.52)+o*.7;k.x+=.004*sin(t*.9+k.y*7.);s+=texture2D(sil,clamp(k,0.,1.)).r;}s=s/16.*vis;
       c=mix(c,c*.05+vec3(.004),s);float hd=length((q-vec2(x+.17,.34))*vec2(1.,.8));c=mix(c,vec3(.12,.105,.09)*(.6+hall),hand*smoothstep(.09,.05,hd+vn(q*30.)*.02));
       float fd=length((p-vec2(x+.02,fy))*vec2(1.,1.35));c=mix(c,vec3(.17,.185,.20)*(.55+hall),fog*smoothstep(.15,.02,fd+vn(p*26.)*.03));float e=.6+.8*length(f);vec3 V=normalize(cameraPosition-w);c+=vec3(.05,.03,.015)*pow(max(0.,1.-abs(V.x)),2.)*e;c+=vec3(.012,.008,.005)*smoothstep(.42,.5,max(abs(f.x),abs(f.y)));
       gl_FragColor=vec4(c*.85,1.);}`});
    this.root.traverse(o=>{if(o.isMesh&&o.userData.mat==='doorglass')o.material=m});this.doorAng=0;this.doorT=0;
  }
  curtain(){
    this.cloths=[-1,1].map(s=>{const c=new Cloth(18,24,s<0?3.4:3.0,11.6,MAT.curtain,{gather:.52,damp:.982});c.mesh.position.set(0,0,0);const X=s<0?-6:3.0;
      c.pins=[];for(let i=0;i<c.w;i++){const k=i;c.pin(k)}c.place((u,vv)=>v(X+u*3.0,12.25-vv*11.6,-8.72+Math.sin(u*34)*.16*(1-vv*.2)));c.s=s;c.X=X;c.closed=0;c.tc=0;c.wind=0;this.gfx.scene.add(c.mesh);c.mesh.castShadow=false;return c});
  }
  dust(){const N=this.gfx.low?160:320,p=new Float32Array(N*3),s=new Float32Array(N);for(let i=0;i<N;i++){p[i*3]=(Math.random()-.5)*9;p[i*3+1]=Math.random()*7;p[i*3+2]=(Math.random()-.5)*8;s[i]=Math.random()}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('s',new THREE.BufferAttribute(s,1));
    this.dustU={t:{value:0},H:{value:v(0,0,0)},D:{value:v(0,-1,0)},on:{value:1},px:{value:900}};
    const m=new THREE.ShaderMaterial({uniforms:this.dustU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute float s;uniform float t,on,px;uniform vec3 H,D;varying float a;void main(){vec3 p=position;p.x+=sin(t*.13+s*40.)*.7;p.y=mod(p.y+sin(t*.09+s*20.)*.4-t*.03*(s+.2),7.);p.z+=cos(t*.11+s*33.)*.7;vec3 d=p-H;float l=length(d);float c=dot(d/l,D);a=smoothstep(.62,.86,c)*on*6./(1.+l*l*.25)*(.3+.7*s);vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=max(1.,px*(.012+.014*s)/-q.z);gl_Position=projectionMatrix*q;}`,fragmentShader:`varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.72,.45)*a*smoothstep(.5,.0,d)*.55,1.);}`});
    this.dustP=new THREE.Points(g,m);this.dustP.frustumCulled=false;this.gfx.scene.add(this.dustP)}
  cone(){const g=new THREE.CylinderGeometry(.72,5.0,6.2,48,1,true);g.translate(0,-3.1,0);this.coneU={t:{value:0},on:{value:1}};
    const m=new THREE.ShaderMaterial({uniforms:this.coneU,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'varying vec3 n,e,p;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:`varying vec3 n,e,p;uniform float t,on;${NOISE}void main(){float f=abs(dot(normalize(n),normalize(e)));float k=1.+p.y/6.2;float s=vn(vec2(atan(p.x,p.z)*2.,p.y*.8-t*.12))*.5+vn(p.xz*1.5+t*.1)*.5;gl_FragColor=vec4(vec3(1.,.66,.36)*pow(f,2.4)*k*k*.050*on*(.6+.7*s),1.);}`});
    this.coneM=new THREE.Mesh(g,m);this.coneM.renderOrder=5;this.gfx.scene.add(this.coneM)}
  phone(){ // 꼬인 전화선: 매달린 사슬을 나선으로 감싼다
    const h=this.n.handset;this.hs={h,home:h.position.clone(),lift:0,t:0,shake:0};const N=26;this.cord={N,p:Array.from({length:N},(_,i)=>v(0,0,0)),o:[]};const pts=this.cordEnds();for(let i=0;i<N;i++)this.cord.p[i].lerpVectors(pts[0],pts[1],i/(N-1));this.cord.o=this.cord.p.map(p=>p.clone());
    const seg=260,rad=5;this.cordG=new THREE.BufferGeometry();this.cordG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(seg*rad*3),3));this.cordG.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(seg*rad*3),3));const ix=[];for(let i=0;i<seg-1;i++)for(let k=0;k<rad;k++){const a=i*rad+k,b=i*rad+(k+1)%rad;ix.push(a,b,a+rad,b,b+rad,a+rad)}this.cordG.setIndex(ix);this.cord.seg=seg;this.cord.rad=rad;
    const m=new THREE.Mesh(this.cordG,new THREE.MeshStandardMaterial({color:0x6a5f42,roughness:.5}));m.frustumCulled=false;m.castShadow=true;this.gfx.scene.add(m);this.cordM=m}
  cordEnds(){const p=this.n.phone,h=this.n.handset;p.updateWorldMatrix(true,true);return [p.localToWorld(v(-1.05,.3,.1)),h.localToWorld(v(-1.05,-.2,.05))]}
  cordStep(dt){const c=this.cord,[A,B]=this.cordEnds(),L=.125;for(let i=1;i<c.N-1;i++){const p=c.p[i],o=c.o[i],vx=(p.x-o.x)*.96,vy=(p.y-o.y)*.96,vz=(p.z-o.z)*.96;o.copy(p);p.x+=vx;p.y+=vy-9*dt*dt;p.z+=vz}
    for(let k=0;k<6;k++){c.p[0].copy(A);c.p[c.N-1].copy(B);for(let i=0;i<c.N-1;i++){const a=c.p[i],b=c.p[i+1],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)+1e-6,f=(d-L)/d*.4;a.x+=dx*f;a.y+=dy*f;a.z+=dz*f;b.x-=dx*f;b.y-=dy*f;b.z-=dz*f}for(const p of c.p)if(p.y<-1.38)p.y=-1.38}
    const P=this.cordG.attributes.position.array,N=this.cordG.attributes.normal.array,t=v(0,0,0),x=v(0,0,0),y=v(0,0,0),pp=[];for(let s=0;s<c.seg;s++){const f=s/(c.seg-1)*(c.N-1),i=Math.min(c.N-2,f|0),w=f-i;const a=c.p[i],b=c.p[i+1];t.subVectors(b,a).normalize();x.set(t.y*.95-t.z*.1,t.z*.3-t.x*.95,t.x*.1-t.y*.3).normalize();y.crossVectors(t,x);const an=s*1.05;pp.push(v(a.x+(b.x-a.x)*w,a.y+(b.y-a.y)*w,a.z+(b.z-a.z)*w).addScaledVector(x,Math.cos(an)*.11).addScaledVector(y,Math.sin(an)*.11))}
    for(let s=0;s<c.seg;s++){const a=pp[Math.max(0,s-1)],b=pp[Math.min(c.seg-1,s+1)];t.subVectors(b,a).normalize();x.set(-t.z,.02,t.x).normalize();y.crossVectors(t,x);for(let k=0;k<c.rad;k++){const an=k/c.rad*6.283,co=Math.cos(an),si=Math.sin(an),j=(s*c.rad+k)*3;N[j]=x.x*co+y.x*si;N[j+1]=x.y*co+y.y*si;N[j+2]=x.z*co+y.z*si;P[j]=pp[s].x+N[j]*.03;P[j+1]=pp[s].y+N[j+1]*.03;P[j+2]=pp[s].z+N[j+2]*.03}}
    this.cordG.attributes.position.needsUpdate=true;this.cordG.attributes.normal.needsUpdate=true}
  decor(){
    this.cal=art.calendar();this.setTex('calendar',this.cal,.9);this.setPic(0);
    const k=['1','2','3','4','5','6','7','8','9','*','0','#'];for(let i=0;i<12;i++){const m=this.root.getObjectByName('pk'+i);m&&m.traverse(o=>{if(o.isMesh)o.material=art.keyMat(k[i],'#cfc6ae','#33302a')})}
    // 책상 소품
    const T=this.tools=model('tools').nodes;const put=(n,x,z,ry=0,y=0)=>{const o=T[n];o.position.set(x,y,z);o.rotation.set(0,ry,0);this.gfx.scene.add(o);return o};
    this.tin=put('tin',6.4,-.6);this.tray=put('returntray',-6.2,.2);this.mug=put('mug',3.0,-2.6,.6);this.mb=put('matchbox',4.55,.9,.35);this.stamp=put('stamp',-4.25,.9);this.spool=put('spoolred',2.55,2.2,.2);
    this.hand={};for(const n of['brush','driver','match','pencil','loupe']){const o=T[n];o.visible=false;o.position.set(0,0,0);this.gfx.scene.add(o);this.hand[n]=o}
    T.matchbox.traverse(o=>{if(o.isMesh&&o.userData.mat==='matchbox')o.material=art.matchboxMat()});
  }
  setTex(mat,tex,rough=.85,o={}){this.root.traverse(m=>{if(m.isMesh&&m.userData.mat===mat)m.material=new THREE.MeshStandardMaterial({map:tex,roughness:rough,vertexColors:true,side:THREE.DoubleSide,...o})})}
  setPic(i){this.setTex('framepic',art.framePhoto(i),.25,{envMapIntensity:1.4})}
  update(dt){
    this.t+=dt;const l=this.lamp;this.pose(1-Math.exp(-dt*7));
    let k=l.on*l.power;if(l.flick>0){l.flick-=dt;k*=(Math.sin(this.t*61)*Math.sin(this.t*37.3)>.1)?.12:1}k*=.985+.015*Math.sin(this.t*9.1)*Math.sin(this.t*5.3);l.k=l.k===undefined?k:l.k+(k-l.k)*Math.min(1,dt*30);k=l.k;
    this.spot.intensity=135*k;this.fill.intensity=3.4*k;this.bulb.emissiveIntensity=26*k+.01;this.shade.emissiveIntensity=1.4*k;this.coneU.on.value=k;this.dustU.on.value=k;this.glassU.lamp.value=k;
    const e=this.gfx.scene;e.environmentIntensity=.08+.62*k;for(const x of this.lms)x.m.lightMapIntensity=LIGHT_K*66*(k+.05);this.hemi.intensity=.16+.16*k;
    this.dustU.t.value=this.coneU.t.value=this.glassU.t.value=this.doorU.t.value=this.t;this.dustU.H.value.copy(this.H);this.dustU.D.value.copy(this.dir);this.dustU.px.value=this.gfx.H;
    // 문
    this.doorAng+=(this.doorT-this.doorAng)*(1-Math.exp(-dt*2.6));this.n.door.rotation.y=this.doorAng;
    const kn=this.n.knob;if(kn){this.knobA=(this.knobA||0)+((this.knobT||0)-(this.knobA||0))*Math.min(1,dt*9);kn.rotation.x=this.knobA}
    // 수화기
    const h=this.hs;h.lift+=(h.t-h.lift)*(1-Math.exp(-dt*6));h.h.position.set(h.home.x+h.lift*.3,h.home.y+h.lift*1.7+(h.shake>0?Math.abs(Math.sin(this.t*48))*.018:0),h.home.z+h.lift*1.5);h.h.rotation.set(h.lift*.9,h.lift*.3,h.lift*.5+(h.shake>0?Math.sin(this.t*52)*.012:0));
    const lv=this.view||'';if(lv==='phone'||h.lift>.01)this.cordStep(Math.min(dt,.03));
    if(lv!=='work')for(const c of this.cloths){c.closed+=(c.tc-c.closed)*(1-Math.exp(-dt*3));const w=c.w;for(let i=0;i<w;i++){const u=i/(w-1);const wd=3+c.closed*1.9,X=c.s<0?-6:6-wd;c.setPin(i,X+u*wd,12.25,-8.72+Math.sin(u*34)*.16*(1-c.closed*.5))}c.step(Math.min(dt,.033),(x,y,z,o)=>{const g=Math.sin(this.t*.7+x*.5)*.5+Math.sin(this.t*1.9+y*.4)*.35;o.z=(g*.8+c.wind*5)*(1.1);o.x=g*.4;o.y=0});}
  }
}
