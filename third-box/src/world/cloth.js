// 베를레 적분 천. 구조·전단·굽힘 제약, 바닥/구 충돌, 잡아끌기.
import * as THREE from 'three';
export class Cloth{
  constructor(w,h,W,H,mat,{gather=1,damp=.985,g=-14,uvr=2,iters=5}={}){
    this.w=w;this.h=h;const n=w*h;this.p=new Float32Array(n*3);this.o=new Float32Array(n*3);this.im=new Float32Array(n).fill(1);this.damp=damp;this.g=g;this.iters=iters;this.c=[];this.floor=null;
    const dx=W/gather/(w-1),dy=H/(h-1);const I=(i,j)=>j*w+i;const add=(a,b,l,k)=>this.c.push(a,b,l,k);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(i<w-1)add(I(i,j),I(i+1,j),dx,1);if(j<h-1)add(I(i,j),I(i,j+1),dy,1);if(i<w-1&&j<h-1){const d=Math.hypot(dx,dy);add(I(i,j),I(i+1,j+1),d,.5);add(I(i+1,j),I(i,j+1),d,.5)}if(i<w-2)add(I(i,j),I(i+2,j),dx*2,.12);if(j<h-2)add(I(i,j),I(i,j+2),dy*2,.12)}
    this.c=new Float32Array(this.c);const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(this.p,3));const uv=new Float32Array(n*2),ix=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){uv[I(i,j)*2]=i/(w-1)*(uvr===1?1:W/gather*.35);uv[I(i,j)*2+1]=(1-j/(h-1))*(uvr===1?1:H*.35);if(i<w-1&&j<h-1)ix.push(I(i,j),I(i,j+1),I(i+1,j),I(i+1,j),I(i,j+1),I(i+1,j+1))}
    g2.setAttribute('uv',new THREE.BufferAttribute(uv,2));g2.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));g2.setIndex(ix);g2.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));
    this.mesh=new THREE.Mesh(g2,mat);this.mesh.frustumCulled=false;this.mesh.receiveShadow=this.mesh.castShadow=true;this.f={x:0,y:0,z:0};
  }
  pin(i){this.im[i]=0}free(i){this.im[i]=1}
  setPin(i,x,y,z){this.p[i*3]=x;this.p[i*3+1]=y;this.p[i*3+2]=z}
  place(f){for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){const q=f(i/(this.w-1),j/(this.h-1)),k=(j*this.w+i)*3;this.p[k]=this.o[k]=q.x;this.p[k+1]=this.o[k+1]=q.y;this.p[k+2]=this.o[k+2]=q.z}this.normals()}
  step(dt,force){const {p,o,im,c}=this,n=this.w*this.h,d2=dt*dt,f=this.f;for(let i=0;i<n;i++){if(!im[i])continue;const k=i*3;const x=p[k],y=p[k+1],z=p[k+2];force?force(x,y,z,f):(f.x=f.y=f.z=0);p[k]+=(x-o[k])*this.damp+f.x*d2;p[k+1]+=(y-o[k+1])*this.damp+(f.y+this.g)*d2;p[k+2]+=(z-o[k+2])*this.damp+f.z*d2;o[k]=x;o[k+1]=y;o[k+2]=z}
    for(let q=0;q<this.iters;q++){for(let i=0;i<c.length;i+=4){const a=c[i]*3,b=c[i+1]*3,wa=im[c[i]],wb=im[c[i+1]],s=wa+wb;if(!s)continue;const dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-7,g=(d-c[i+2])/d*c[i+3]/s;p[a]+=dx*g*wa;p[a+1]+=dy*g*wa;p[a+2]+=dz*g*wa;p[b]-=dx*g*wb;p[b+1]-=dy*g*wb;p[b+2]-=dz*g*wb}
      if(this.floor!==null)for(let i=0;i<n;i++){const k=i*3;if(p[k+1]<this.floor){p[k+1]=this.floor;const fr=.45;o[k]+=(p[k]-o[k])*fr;o[k+2]+=(p[k+2]-o[k+2])*fr}}}
    this.normals()}
  normals(){const {p,w,h}=this,N=this.mesh.geometry.attributes.normal.array;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const l=(j*w+Math.max(0,i-1))*3,r=(j*w+Math.min(w-1,i+1))*3,u=(Math.max(0,j-1)*w+i)*3,d=(Math.min(h-1,j+1)*w+i)*3;const ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[d]-p[u],by=p[d+1]-p[u+1],bz=p[d+2]-p[u+2];let x=by*az-bz*ay,y=bz*ax-bx*az,z=bx*ay-by*ax;const m=Math.sqrt(x*x+y*y+z*z)+1e-9,k=(j*w+i)*3;N[k]=x/m;N[k+1]=y/m;N[k+2]=z/m}
    const g=this.mesh.geometry;g.attributes.position.needsUpdate=true;g.attributes.normal.needsUpdate=true}
}
