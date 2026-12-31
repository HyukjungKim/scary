// 인물: 조각 모델 + 가닥 단위 머리카락 물리(안내 가닥 → 리본 다발)
import * as THREE from 'three';
import {model,MAT} from '../core/assets.js';
const V=THREE.Vector3;
export class Hair{
  constructor(head,{len=5.4,guides=64,per=9,color=0x0b0908,front=.55,body=true,gap=.30}={}){this.body=body;
    this.head=head;this.N=13;this.G=guides;this.per=per;this.len=len;const n=guides*this.N;this.p=new Float32Array(n*3);this.o=new Float32Array(n*3);this.root=[];this.off=[];let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let g=0;g<guides;g++){const a0=((g+.5)/guides-.5)*2,a=Math.sign(a0)*(gap+Math.abs(a0)*(Math.PI-gap)),ph=.25+R()*.85;const x=Math.sin(ph)*Math.sin(a),z=Math.sin(ph)*Math.cos(a),y=Math.cos(ph);const ft=Math.max(0,z);const L=len*(.75+.35*R())*(ft>.75&&R()>front?.45:1);
      this.root.push({q:new V(x*.80,.42+y*.86,z*.90-.10),L,ft});}
    const T=guides*per;for(let i=0;i<T;i++)this.off.push([(R()-.5)*.36,(R()-.5)*.36,R()*6.28,.006+R()*.011,(R()-.5)*.5]);
    const vc=T*this.N*2;this.geo=new THREE.BufferGeometry();this.P=new Float32Array(vc*3);this.Nn=new Float32Array(vc*3);const uv=new Float32Array(vc*2),ix=[];for(let i=0;i<T;i++)for(let k=0;k<this.N;k++){const b=(i*this.N+k)*2;uv[b*2]=0;uv[b*2+2]=1;uv[b*2+1]=uv[b*2+3]=k/(this.N-1);if(k<this.N-1)ix.push(b,b+1,b+2,b+1,b+3,b+2)}
    this.geo.setAttribute('position',new THREE.BufferAttribute(this.P,3));this.geo.setAttribute('normal',new THREE.BufferAttribute(this.Nn,3));this.geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));this.geo.setIndex(ix);
    const m=new THREE.MeshPhysicalMaterial({color,roughness:.55,side:THREE.DoubleSide,specularIntensity:.42,envMapIntensity:.5});
    this.mesh=new THREE.Mesh(this.geo,m);this.mesh.frustumCulled=false;this.mesh.castShadow=true;this.mesh.receiveShadow=true;
    // 두피에 붙은 젖은 머리: 가르마와 이마선이 있는 얇은 껍질
    {const A=72,B=22,q=[],u=[],ix2=[];for(let i=0;i<=A;i++){const a=i/A*6.2832,c=Math.cos(a),e=.92+.62*(1-Math.max(0,c)**1.6)+Math.sin(i*2.3)*.035+Math.sin(i*5.1)*.03;for(let j=0;j<=B;j++){const h=j/B*e,x=Math.sin(h)*Math.sin(a),z=Math.sin(h)*c,k=1.0-.035*(j/B)**6-.012*Math.exp(-((x/.03)**2))*(z>0?1:0);q.push(x*.815*k,.42+Math.cos(h)*.885*k,z*.915*k-.10);u.push(i/A*14,j/B*2)}}for(let i=0;i<A;i++)for(let j=0;j<B;j++){const s=i*(B+1)+j;ix2.push(s,s+1,s+B+1,s+1,s+B+2,s+B+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(q,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.setIndex(ix2);G.computeVertexNormals();const cm=new THREE.MeshStandardMaterial({color,roughness:.6,side:THREE.DoubleSide,envMapIntensity:.4});const cap=new THREE.Mesh(G,cm);cap.receiveShadow=true;head.add(cap)}
    this.first=true;this.wind=new V;this.m4=new THREE.Matrix4;this.t=0;
  }
  step(dt){const {N,p,o}=this;this.t+=dt;this.head.updateWorldMatrix(true,false);const M=this.head.matrixWorld,sc=M.getMaxScaleOnAxis();const c=new V(0,.16,-.04).applyMatrix4(M),r=1;const ex=.84*sc,ey=1.14*sc,ez=1.0*sc;const w=new V,nk=new V(0,-1.2,-.1).applyMatrix4(M),bd=new V(0,-2.5,-.2).applyMatrix4(M);const down=new V(0,-1,0);
    for(let g=0;g<this.G;g++){const R=this.root[g];w.copy(R.q).applyMatrix4(M);const l=R.L/(N-1)*sc;if(this.first){for(let k=0;k<N;k++){const i=(g*N+k)*3;const q=new V(R.q.x*(1+.12*Math.min(1,k/2)),R.q.y-Math.max(0,k-1)*R.L/(N-1),R.q.z*(1+.12*Math.min(1,k/2))).applyMatrix4(M);p[i]=o[i]=q.x;p[i+1]=o[i+1]=q.y;p[i+2]=o[i+2]=q.z}}
      const b=g*N*3;p[b]=w.x;p[b+1]=w.y;p[b+2]=w.z;
      for(let k=1;k<N;k++){const i=b+k*3;const vx=(p[i]-o[i])*.955,vy=(p[i+1]-o[i+1])*.955,vz=(p[i+2]-o[i+2])*.955;o[i]=p[i];o[i+1]=p[i+1];o[i+2]=p[i+2];const f=k/N;p[i]+=vx+(this.wind.x*f+Math.sin(this.t*1.1+g*.3)*.25*f)*dt*dt*4;p[i+1]+=vy-11*dt*dt+this.wind.y*f*dt*dt*4;p[i+2]+=vz+(this.wind.z*f+Math.cos(this.t*.8+g*.5)*.25*f)*dt*dt*4}
      for(let it=0;it<3;it++)for(let k=1;k<N;k++){const i=b+k*3,j=i-3;let dx=p[i]-p[j],dy=p[i+1]-p[j+1],dz=p[i+2]-p[j+2];let d=Math.hypot(dx,dy,dz)+1e-6;const f=(d-l)/d;const wj=k===1?0:.5,wi=1-wj;p[i]-=dx*f*wi;p[i+1]-=dy*f*wi;p[i+2]-=dz*f*wi;p[j]+=dx*f*wj;p[j+1]+=dy*f*wj;p[j+2]+=dz*f*wj;
        dx=(p[i]-c.x)/ex;dy=(p[i+1]-c.y)/ey;dz=(p[i+2]-c.z)/ez;d=Math.hypot(dx,dy,dz);if(d<1){const s=1/d;p[i]=c.x+dx*s*ex;p[i+1]=c.y+dy*s*ey;p[i+2]=c.z+dz*s*ez}
        if(this.body)for(const[q,rr]of[[nk,.52*sc],[bd,1.05*sc]]){dx=p[i]-q.x;dy=p[i+1]-q.y;dz=p[i+2]-q.z;d=Math.hypot(dx,dy,dz);if(d<rr){const s=rr/d;p[i]=q.x+dx*s;p[i+1]=q.y+dy*s;p[i+2]=q.z+dz*s}}}}
    this.first=false;this.skin(c,sc)}
  skin(c,sc){const {N,p,P,Nn,per}=this;let vi=0;const cx=c.x,cz=c.z;for(let g=0;g<this.G;g++){const g2=((g+1)%this.G);for(let s=0;s<per;s++){const O=this.off[g*per+s];let bl=s/per;const mid=g===(this.G>>1)-1;if(mid)bl=bl<.5?bl*.35:1-(1-bl)*.35;for(let k=0;k<N;k++){const a=(g*N+k)*3,b=(g2*N+k)*3;const f=k/(N-1);let x=p[a]+(p[b]-p[a])*bl+(O[0]*(.25+f)*.8+Math.sin(O[2]+k*.8)*.03)*sc,y=p[a+1]+(p[b+1]-p[a+1])*bl,z=p[a+2]+(p[b+2]-p[a+2])*bl+(O[1]*(.25+f)*.8+Math.cos(O[2]+k*.7)*.03)*sc;let nx=x-cx,nz=z-cz;const l=Math.hypot(nx,nz)+1e-5;nx/=l;nz/=l;const wd=O[3]*sc*(1-f*.8)*1.35*Math.min(1,.35+k*.5),ca=Math.cos(O[4]),sa=Math.sin(O[4]);const tx=-nz*ca+nx*sa,tz=nx*ca+nz*sa;P[vi]=x-tx*wd;P[vi+1]=y;P[vi+2]=z-tz*wd;P[vi+3]=x+tx*wd;P[vi+4]=y;P[vi+5]=z+tz*wd;Nn[vi]=Nn[vi+3]=nx;Nn[vi+1]=Nn[vi+4]=.15;Nn[vi+2]=Nn[vi+5]=nz;vi+=6}}}this.geo.attributes.position.needsUpdate=true;this.geo.attributes.normal.needsUpdate=true}
}
export class Figure{ // 젖은 머리의 형상
  constructor(scene,low){this.root=model('figA');this.n=this.root.nodes;this.g=new THREE.Group();this.g.add(this.root);scene.add(this.g);this.hair=new Hair(this.n.headpivot,{per:low?8:14});scene.add(this.hair.mesh);this.g.visible=this.hair.mesh.visible=false;this.t=0;this.tilt=0;this.nod=0;this.turn=0;this.jit=0;this.root.traverse(m=>{if(m.isMesh&&/rice/.test(m.name))m.castShadow=false})}
  show(x,y,z,ry=0,s=1){this.g.position.set(x,y,z);this.g.rotation.set(0,ry,0);this.g.scale.setScalar(s);this.g.visible=this.hair.mesh.visible=true;this.hair.first=true;this.hair.step(.016);for(let i=0;i<40;i++)this.hair.step(.03)}
  hide(){this.g.visible=this.hair.mesh.visible=false}
  get on(){return this.g.visible}
  update(dt){if(!this.on)return;this.t+=dt;const h=this.n.headpivot;h.rotation.set(this.nod+Math.sin(this.t*.6)*.03+(this.jit?Math.sin(this.t*43)*this.jit:0),this.turn+(this.jit?Math.sin(this.t*37)*this.jit:0),this.tilt+Math.sin(this.t*.43)*.03);const b=this.n.bodypivot;b.scale.set(1+Math.sin(this.t*1.1)*.008,1,1+Math.sin(this.t*1.1)*.02);this.hair.step(Math.min(dt,.033))}
}
export class Visitor{ // 우비 입은 사람
  constructor(scene){this.root=model('figC');this.n=this.root.nodes;this.g=new THREE.Group();this.g.add(this.root);scene.add(this.g);this.g.visible=false;this.hair=new Hair(this.n.headpivot,{per:6,guides:44,len:1.5,color:0x15100c,front:.1,body:false,gap:.95});scene.add(this.hair.mesh);this.hair.mesh.visible=false;this.t=0;this.nod=.22;this.turn=0}
  show(x,y,z,ry=0){/* y는 발바닥 높이 */this.g.position.set(x,y+14.2,z);this.g.rotation.y=ry;this.g.visible=this.hair.mesh.visible=true;this.hair.first=true;for(let i=0;i<40;i++)this.hair.step(.03)}
  hide(){this.g.visible=this.hair.mesh.visible=false}
  update(dt){if(!this.g.visible)return;this.t+=dt;this.n.headpivot.rotation.set(this.nod+Math.sin(this.t*.8)*.015,this.turn,0);this.n.bodypivot.scale.set(1+Math.sin(this.t*1.7)*.006,1,1+Math.sin(this.t*1.7)*.016);this.hair.step(Math.min(dt,.033))}
}
export class Hands{ // 책상 모서리를 짚는 손
  constructor(scene){this.root=model('figB');this.n=this.root.nodes;scene.add(this.root);this.root.visible=false;this.t=0;this.creep=0}
  update(dt){if(!this.root.visible)return;this.t+=dt;const a=this.n.gripL,b=this.n.gripR;a.rotation.z=Math.sin(this.t*1.3)*.03;b.rotation.z=Math.sin(this.t*1.1+1)*.03}
}
