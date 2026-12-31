// 인물: 조각 모델 + 가닥 단위 머리카락 물리(안내 가닥 → 리본 다발)
import * as THREE from 'three';
import {model,MAT,SDF} from '../core/assets.js';
const V=THREE.Vector3;
/** 성긴 거리장: 머리·옷의 실제 모양을 피해 가게 한다. 값은 블렌더 축(x, 뒤, 위) */
class Field{
  constructor(buf,off){const h=new Float32Array(buf,off,7);this.n=[h[0],h[1],h[2]];this.lo=[h[3],h[4],h[5]];this.h=h[6];const c=h[0]*h[1]*h[2];this.d=new Int8Array(buf,off+28,c);this.end=off+28+c+(-c&3);this.g=[0,0,0]}
  /** three 축 좌표. 거리를 돌려주고 this.g에 기울기를 남긴다 */
  at(x,y,z){const[nx,ny,nz]=this.n,L=this.lo,h=this.h;const a=(x-L[0])/h,b=(-z-L[1])/h,c=(y-L[2])/h;if(!(a>=0&&b>=0&&c>=0&&a<nx-1&&b<ny-1&&c<nz-1))return 9;const i=a|0,j=b|0,k=c|0,u=a-i,v=b-j,w=c-k,D=this.d,sy=nz,sx=ny*nz,q=i*sx+j*sy+k;
    const a0=D[q],a1=D[q+1],b0=D[q+sy],b1=D[q+sy+1],c0=D[q+sx],c1=D[q+sx+1],d0=D[q+sx+sy],d1=D[q+sx+sy+1];const e00=a0+(a1-a0)*w,e01=b0+(b1-b0)*w,e10=c0+(c1-c0)*w,e11=d0+(d1-d0)*w;const f0=e00+(e01-e00)*v,f1=e10+(e11-e10)*v;
    const gx=f1-f0,gy=(e01-e00)*(1-u)+(e11-e10)*u,gz=((a1-a0)*(1-v)+(b1-b0)*v)*(1-u)+((c1-c0)*(1-v)+(d1-d0)*v)*u;const l=Math.hypot(gx,gy,gz)+1e-6;const G=this.g;G[0]=gx/l;G[1]=gz/l;G[2]=-gy/l;return (f0+(f1-f0)*u)*.32/127}
}
const fields={};const fieldsOf=k=>{if(!fields[k]){const b=SDF[k],a=new Field(b,0);fields[k]=[a,a.end<b.byteLength?new Field(b,a.end):null]}return fields[k]};
/** 가닥 다발 한 장: 가는 올 여럿과 고르지 않은 끝 */
let strandT=null;const strands=()=>{if(strandT)return strandT;const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle='rgba(120,112,104,.004)';x.fillRect(0,0,128,512);x.lineCap='round';
  for(let i=0;i<46;i++){const X=6+R()*116,e=300+R()*212,b=70+R()*150|0,w=1.2+R()*3.2,k=(R()-.5)*14;for(let q=0;q<14;q++){const a=q/14,z=(q+1)/14;x.strokeStyle=`rgb(${b},${b*.95|0},${b*.9|0})`;x.lineWidth=w*(1-a*.75);x.beginPath();x.moveTo(X+k*a*a+Math.sin(a*5+i)*2,a*e);x.lineTo(X+k*z*z+Math.sin(z*5+i)*2,z*e+1);x.stroke()}}
  strandT=new THREE.CanvasTexture(c);strandT.colorSpace=THREE.SRGBColorSpace;strandT.flipY=false;strandT.anisotropy=8;return strandT};
export class Hair{
  constructor(head,{len=5.4,guides=64,per=9,color=0x2a221c,front=.55,gap=.30,kind='figA',torso=null,wide=1}={}){
    [this.fh,this.fb]=fieldsOf(kind);this.torso=torso;this.head=head;this.N=13;this.G=guides;this.per=per;this.len=len;const n=guides*this.N;this.p=new Float32Array(n*3);this.o=new Float32Array(n*3);this.root=[];this.off=[];let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let g=0;g<guides;g++){const a0=((g+.5)/guides-.5)*2,a=Math.sign(a0)*(gap+Math.abs(a0)*(Math.PI-gap)),ph=.25+R()*.85;const x=Math.sin(ph)*Math.sin(a),z=Math.sin(ph)*Math.cos(a),y=Math.cos(ph);const ft=Math.max(0,z);const L=len*(.75+.35*R())*(ft>.75&&R()>front?.45:1);
      this.root.push({q:new V(x*.83,.42+y*.90,z*.93-.10),L,ft});}
    const T=guides*per;for(let i=0;i<T;i++)this.off.push([(R()-.5)*.36,(R()-.5)*.36,R()*6.28,(.026+R()*.030)*wide,(R()-.5)*.5,.018+R()*.05]);
    const vc=T*this.N*2;this.geo=new THREE.BufferGeometry();this.P=new Float32Array(vc*3);this.Nn=new Float32Array(vc*3);const uv=new Float32Array(vc*2),ix=[];for(let i=0;i<T;i++){const u0=R()*.6,u1=u0+.4;for(let k=0;k<this.N;k++){const b=(i*this.N+k)*2;uv[b*2]=u0;uv[b*2+2]=u1;uv[b*2+1]=uv[b*2+3]=.02+.97*k/(this.N-1);if(k<this.N-1)ix.push(b,b+1,b+2,b+1,b+3,b+2)}}
    this.geo.setAttribute('position',new THREE.BufferAttribute(this.P,3));this.geo.setAttribute('normal',new THREE.BufferAttribute(this.Nn,3));this.geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));this.geo.setIndex(ix);
    const map=strands();const m=new THREE.MeshPhysicalMaterial({color,map,alphaTest:.42,roughness:.62,side:THREE.DoubleSide,specularIntensity:.5,envMapIntensity:.5});
    this.mesh=new THREE.Mesh(this.geo,m);this.mesh.frustumCulled=false;this.mesh.castShadow=true;this.mesh.receiveShadow=true;
    // 두피에 붙은 젖은 머리: 가르마가 있고 이마 쪽은 올올이 풀리는 껍질
    {const A=96,B=24,q=[],u=[],ix2=[];for(let i=0;i<=A;i++){const a=i/A*6.2832,c=Math.cos(a),e=(kind==='figC'?1.28:.86)+.70*(1-Math.max(0,c)**1.6)+Math.sin(i*2.3)*.035+Math.sin(i*.9+1)*.03+Math.sin(i*5.1)*.02;for(let j=0;j<=B;j++){const h=j/B*e,x=Math.sin(h)*Math.sin(a),z=Math.sin(h)*c,k=1-.035*(j/B)**6-.014*Math.exp(-((x/.03)**2))*(z>0?1:0);q.push(x*.815*k,.42+Math.cos(h)*.885*k,z*.915*k-.10);u.push(i/A*16,.02+(j/B)**2.2*.93)}}for(let i=0;i<A;i++)for(let j=0;j<B;j++){const s=i*(B+1)+j;ix2.push(s,s+1,s+B+1,s+1,s+B+2,s+B+1)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(q,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.setIndex(ix2);G.computeVertexNormals();
      const cm=new THREE.MeshStandardMaterial({color:color,map:map.clone(),roughness:.68,side:THREE.DoubleSide,envMapIntensity:.4,alphaTest:.3});cm.map.wrapS=THREE.RepeatWrapping;
      // 정수리는 빈틈없이 덮고, 가장자리에서만 올이 갈라진다
      cm.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a=max(diffuseColor.a,1.-smoothstep(.30,.62,vMapUv.y));\n#include <alphatest_fragment>')};
      const cap=new THREE.Mesh(G,cm);cap.receiveShadow=true;head.add(cap)}
    this.first=true;this.wind=new V;this.t=0;this.Hi=new THREE.Matrix4;this.Bi=new THREE.Matrix4;this.q=[0,0,0];
  }
  /** 세계 좌표 q를 거리장 바깥 m만큼 밀어낸다 */
  out(F,M,I,m,sc){const q=this.q,e=I.elements,x=q[0],y=q[1],z=q[2];let a=e[0]*x+e[4]*y+e[8]*z+e[12],b=e[1]*x+e[5]*y+e[9]*z+e[13],c=e[2]*x+e[6]*y+e[10]*z+e[14],hit=false;for(let i=0;i<3;i++){const d=F.at(a,b,c);if(d>=m)break;hit=true;const G=F.g,k=m-d+.002;a+=G[0]*k;b+=G[1]*k;c+=G[2]*k}if(hit){const w=M.elements;q[0]=w[0]*a+w[4]*b+w[8]*c+w[12];q[1]=w[1]*a+w[5]*b+w[9]*c+w[13];q[2]=w[2]*a+w[6]*b+w[10]*c+w[14]}return hit}
  step(dt,skin=true){const {N,p,o,q}=this;this.t+=dt;this.head.updateWorldMatrix(true,false);const M=this.head.matrixWorld,sc=M.getMaxScaleOnAxis();this.Hi.copy(M).invert();let BM=null;if(this.fb&&this.torso){this.torso.updateWorldMatrix(true,false);BM=this.torso.matrixWorld;this.Bi.copy(BM).invert()}const c=this.c??=new V;c.set(0,.16,-.04).applyMatrix4(M);const w=this.w??=new V;
    for(let g=0;g<this.G;g++){const R=this.root[g];w.copy(R.q).applyMatrix4(M);const l=R.L/(N-1)*sc;if(this.first){for(let k=0;k<N;k++){const i=(g*N+k)*3;const q=new V(R.q.x*(1+.12*Math.min(1,k/2)),R.q.y-Math.max(0,k-1)*R.L/(N-1),R.q.z*(1+.12*Math.min(1,k/2))).applyMatrix4(M);p[i]=o[i]=q.x;p[i+1]=o[i+1]=q.y;p[i+2]=o[i+2]=q.z}}
      const b=g*N*3;p[b]=w.x;p[b+1]=w.y;p[b+2]=w.z;
      for(let k=1;k<N;k++){const i=b+k*3;const vx=(p[i]-o[i])*.955,vy=(p[i+1]-o[i+1])*.955,vz=(p[i+2]-o[i+2])*.955;o[i]=p[i];o[i+1]=p[i+1];o[i+2]=p[i+2];const f=k/N;p[i]+=vx+(this.wind.x*f+Math.sin(this.t*1.1+g*.3)*.25*f)*dt*dt*4;p[i+1]+=vy-11*dt*dt+this.wind.y*f*dt*dt*4;p[i+2]+=vz+(this.wind.z*f+Math.cos(this.t*.8+g*.5)*.25*f)*dt*dt*4}
      for(let it=0;it<3;it++)for(let k=1;k<N;k++){const i=b+k*3,j=i-3;let dx=p[i]-p[j],dy=p[i+1]-p[j+1],dz=p[i+2]-p[j+2];let d=Math.hypot(dx,dy,dz)+1e-6;const f=(d-l)/d;const wj=k===1?0:.5,wi=1-wj;p[i]-=dx*f*wi;p[i+1]-=dy*f*wi;p[i+2]-=dz*f*wi;p[j]+=dx*f*wj;p[j+1]+=dy*f*wj;p[j+2]+=dz*f*wj;
        q[0]=p[i];q[1]=p[i+1];q[2]=p[i+2];let h=this.out(this.fh,M,this.Hi,.06);if(BM)h=this.out(this.fb,BM,this.Bi,.07)||h;if(h){p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2];/* 닿은 자리의 마찰 */o[i]+=(p[i]-o[i])*.35;o[i+1]+=(p[i+1]-o[i+1])*.35;o[i+2]+=(p[i+2]-o[i+2])*.35}}}
    this.first=false;if(skin)this.skin(c,sc,M,BM)}
  skin(c,sc,M,BM){const {N,p,P,Nn,per,q}=this;let vi=0;const cx=c.x,cz=c.z;for(let g=0;g<this.G;g++){const g2=((g+1)%this.G);for(let s=0;s<per;s++){const O=this.off[g*per+s];let bl=s/per;const mid=g===(this.G>>1)-1;if(mid)bl=bl<.5?bl*.35:1-(1-bl)*.35;for(let k=0;k<N;k++){const a=(g*N+k)*3,b=(g2*N+k)*3;const f=k/(N-1);q[0]=p[a]+(p[b]-p[a])*bl+(O[0]*(.25+f)*.8+Math.sin(O[2]+k*.8)*.03)*sc;q[1]=p[a+1]+(p[b+1]-p[a+1])*bl;q[2]=p[a+2]+(p[b+2]-p[a+2])*bl+(O[1]*(.25+f)*.8+Math.cos(O[2]+k*.7)*.03)*sc;
      this.out(this.fh,M,this.Hi,O[5]);if(BM&&k>2)this.out(this.fb,BM,this.Bi,O[5]+.02);
      const x=q[0],y=q[1],z=q[2];let nx=x-cx,nz=z-cz;const l=Math.hypot(nx,nz)+1e-5;nx/=l;nz/=l;const wd=O[3]*sc*(1-f*.45)*Math.min(1,.55+k*.3),ca=Math.cos(O[4]),sa=Math.sin(O[4]);const tx=-nz*ca+nx*sa,tz=nx*ca+nz*sa;P[vi]=x-tx*wd;P[vi+1]=y;P[vi+2]=z-tz*wd;P[vi+3]=x+tx*wd;P[vi+4]=y;P[vi+5]=z+tz*wd;
      // 다발 가운데가 볼록한 것처럼 양옆 법선을 벌린다
      const s1=.45;Nn[vi]=nx-tx*s1;Nn[vi+3]=nx+tx*s1;Nn[vi+1]=Nn[vi+4]=.15;Nn[vi+2]=nz-tz*s1;Nn[vi+5]=nz+tz*s1;vi+=6}}}this.geo.attributes.position.needsUpdate=true;this.geo.attributes.normal.needsUpdate=true}
}
export class Figure{ // 젖은 머리의 형상
  constructor(scene,low){this.root=model('figA');this.n=this.root.nodes;this.g=new THREE.Group();this.g.add(this.root);scene.add(this.g);this.hair=new Hair(this.n.headpivot,{per:low?6:10,torso:this.n.bodypivot});scene.add(this.hair.mesh);this.g.visible=this.hair.mesh.visible=false;this.t=0;this.tilt=0;this.nod=0;this.turn=0;this.jit=0;this.root.traverse(m=>{if(m.isMesh&&/rice/.test(m.name))m.castShadow=false})}
  show(x,y,z,ry=0,s=1){this.g.position.set(x,y,z);this.g.rotation.set(0,ry,0);this.g.scale.setScalar(s);this.g.visible=this.hair.mesh.visible=true;this.hair.first=true;this.hair.step(.016,false);for(let i=0;i<40;i++)this.hair.step(.03,i===39)}
  hide(){this.g.visible=this.hair.mesh.visible=false}
  get on(){return this.g.visible}
  update(dt){if(!this.on)return;this.t+=dt;const h=this.n.headpivot;h.rotation.set(this.nod+Math.sin(this.t*.6)*.03+(this.jit?Math.sin(this.t*43)*this.jit:0),this.turn+(this.jit?Math.sin(this.t*37)*this.jit:0),this.tilt+Math.sin(this.t*.43)*.03);const b=this.n.bodypivot;b.scale.set(1+Math.sin(this.t*1.1)*.008,1,1+Math.sin(this.t*1.1)*.02);this.hair.step(Math.min(dt,.033))}
}
export class Visitor{ // 우비 입은 사람
  constructor(scene){this.root=model('figC');this.n=this.root.nodes;this.g=new THREE.Group();this.g.add(this.root);scene.add(this.g);this.g.visible=false;this.hair=new Hair(this.n.headpivot,{kind:'figC',per:4,guides:44,len:1.25,color:0x2e241b,front:.1,gap:.95,wide:.75});scene.add(this.hair.mesh);this.hair.mesh.visible=false;this.t=0;this.nod=.22;this.turn=0}
  show(x,y,z,ry=0){/* y는 발바닥 높이 */this.g.position.set(x,y+14.2,z);this.g.rotation.y=ry;this.g.visible=this.hair.mesh.visible=true;this.hair.first=true;for(let i=0;i<40;i++)this.hair.step(.03,i===39)}
  hide(){this.g.visible=this.hair.mesh.visible=false}
  update(dt){if(!this.g.visible)return;this.t+=dt;this.n.headpivot.rotation.set(this.nod+Math.sin(this.t*.8)*.015,this.turn,0);this.n.bodypivot.scale.set(1+Math.sin(this.t*1.7)*.006,1,1+Math.sin(this.t*1.7)*.016);this.hair.step(Math.min(dt,.033))}
}
export class Hands{ // 책상 모서리를 짚는 손
  constructor(scene){this.root=model('figB');this.n=this.root.nodes;scene.add(this.root);this.root.visible=false;this.t=0;this.creep=0}
  update(dt){if(!this.root.visible)return;this.t+=dt;const a=this.n.gripL,b=this.n.gripR;a.rotation.z=Math.sin(this.t*1.3)*.03;b.rotation.z=Math.sin(this.t*1.1+1)*.03}
}
