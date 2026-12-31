// 렌더러와 후처리: HDR 렌더 → SSAO → 다운샘플 체인(블룸 + 피사계 심도 겸용) → 합성(색보정·필름)
import * as THREE from 'three';
const VS=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));tri.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
const pass=(fs,u)=>{const m=new THREE.Mesh(tri,new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,depthWrite:false}));m.frustumCulled=false;const s=new THREE.Scene();s.add(m);return {s,u,m:m.material}};
export class Gfx{
  constructor(canvas,low){
    const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false,depth:false});
    r.outputColorSpace=THREE.LinearSRGBColorSpace;r.toneMapping=THREE.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.info.autoReset=false;
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x010203);this.scene.fog=new THREE.FogExp2(0x05070a,.012);
    this.cam=new THREE.PerspectiveCamera(56,.5,.08,90);this.ocam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    this.maxPR=Math.min(window.devicePixelRatio||1,low?1.25:2);this.q=low?.72:1;this.low=low;this.t=0;this.ft=16;this.cool=2;this.shadowEvery=1;
    this.fx={fade:1,fear:0,focus:8,aperture:.5,ca:.0,warm:1,flash:0,exposure:1.0};
    this.build();
  }
  build(){
    const samples=this.low?2:4;
    const rt=(d)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:!!d,samples:d?samples:0,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
    this.main=rt(1);this.main.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);this.main.depthTexture.minFilter=this.main.depthTexture.magFilter=THREE.NearestFilter;
    this.ao=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
    this.dn=[0,1,2,3,4].map(()=>rt());this.up=[0,1,2,3].map(()=>rt());
    this.pDown=pass(`uniform sampler2D t;uniform vec2 px;uniform float first;
      vec3 s(vec2 o){vec3 c=min(texture2D(t,v+o*px).rgb,vec3(40.));return first>.5?c/(1.+max(c.r,max(c.g,c.b))*.25):c;}
      void main(){vec3 a=s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.));vec3 b=s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.));vec3 c=a*.17+b*.08;gl_FragColor=vec4(first>.5?c/max(1.-max(c.r,max(c.g,c.b))*.25,.03):c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},first:{value:0}});
    this.pUp=pass(`uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float w=(i==0?2.:1.)*(j==0?2.:1.)/16.;c+=texture2D(t,v+vec2(i,j)*px).rgb*w;}gl_FragColor=vec4(mix(texture2D(b,v).rgb,c,k),1.);}`,{t:{value:null},b:{value:null},px:{value:new THREE.Vector2()},k:{value:.55}});
    this.pAO=pass(`uniform sampler2D d;uniform vec2 px,nf;uniform vec2 pj;uniform float time;
      float z(vec2 u){float q=texture2D(d,u).x;return nf.x*nf.y/(nf.y-q*(nf.y-nf.x));}
      vec3 P(vec2 u){float q=z(u);return vec3((u*2.-1.)/pj*q,-q);}
      void main(){vec3 p=P(v);if(-p.z>40.){gl_FragColor=vec4(1.);return;}
       vec3 dx=P(v+vec2(px.x,0.))-p,dx2=p-P(v-vec2(px.x,0.)),dy=P(v+vec2(0.,px.y))-p,dy2=p-P(v-vec2(0.,px.y));
       vec3 n=normalize(cross(abs(dx.z)<abs(dx2.z)?dx:dx2,abs(dy.z)<abs(dy2.z)?dy:dy2));
       float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,o=0.;
       float R=.55*clamp(-p.z*.12,.35,1.6);vec2 rad=R*pj/(-p.z)*.5;
       for(int i=0;i<10;i++){float f=(float(i)+.5)/10.;float a=an+float(i)*2.39996;vec2 u=v+vec2(cos(a),sin(a))*rad*sqrt(f);vec3 w=P(u)-p;float l2=dot(w,w);o+=max(0.,dot(w,n)-.025+p.z*.0012)/(l2+.02)*max(0.,1.-l2/(R*R))*R;}
       gl_FragColor=vec4(vec3(clamp(1.-o*.26,0.,1.)),1.);}`,{d:{value:null},px:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2()},pj:{value:new THREE.Vector2()},time:{value:0}});
    this.pFin=pass(`uniform sampler2D t,b0,b1,b2,ao,d;uniform vec2 nf,res,apx;uniform float time,fade,fear,focus,aperture,ca,warm,flash,exposure;
      float z(vec2 u){float q=texture2D(d,u).x;return nf.x*nf.y/(nf.y-q*(nf.y-nf.x));}
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 aces(vec3 x){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(B*x,0.,1.);}
      void main(){vec2 u=v,c=u-.5;float r2=dot(c,c);
       u+=c*(fear*.018*sin(time*2.3)*r2*4.)+vec2(sin(u.y*17.+time*3.),cos(u.x*13.+time*2.))*fear*.0012;
       float D=z(u);float coc=clamp(abs(D-focus)/D*aperture,0.,1.);
       vec2 o=c*(.0022+ca+fear*.006)*r2*4.;
       vec3 s=vec3(texture2D(t,u+o).r,texture2D(t,u).g,texture2D(t,u-o).b);
       float a=0.;for(int i=0;i<4;i++)a+=texture2D(ao,u+(vec2(i/2,i-i/2*2)-.5)*2.*apx).r;s*=mix(vec3(.05,.045,.06),vec3(1.),a*.25);
       vec3 l0=texture2D(b0,u).rgb,l1=texture2D(b1,u).rgb,l2=texture2D(b2,u).rgb;
       s=mix(s,l0,smoothstep(.04,.3,coc));s=mix(s,l1,smoothstep(.28,.75,coc));
       s+=l2*.075+l1*.03;s*=exposure*(1.+flash*3.);
       float L=dot(s,vec3(.2126,.7152,.0722));s=mix(s*vec3(.80,.97,1.16),s*vec3(1.05,1.,.93),smoothstep(.0,.28,L)*warm+(1.-warm)*.2);
       s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,.94-fear*.35);
       s*=1.-smoothstep(.10,.62,r2*(1.+fear*.9))*.82;
       s=aces(s*1.55);s=pow(s,vec3(1./2.2));
       float g=h(gl_FragCoord.xy+fract(time*7.13)*vec2(311.,173.))-.5;s+=g*(.045+fear*.05)*(1.-.6*dot(s,vec3(.333)));
       gl_FragColor=vec4(s*fade,1.);}`,{t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},ao:{value:null},d:{value:null},nf:{value:new THREE.Vector2()},res:{value:new THREE.Vector2()},apx:{value:new THREE.Vector2()},time:{value:0},...Object.fromEntries(Object.keys(this.fx).map(k=>[k,{value:0}]))});
  }
  resize(w,h){this.w=w;this.h=h;const pr=this.maxPR*this.q;this.r.setPixelRatio(1);const W=Math.max(2,Math.round(w*pr)),H=Math.max(2,Math.round(h*pr));this.r.setSize(W,H,false);this.main.setSize(W,H);this.ao.setSize(W>>1,H>>1);let a=W,b=H;this.dn.forEach((t,i)=>{a=Math.max(2,a>>1);b=Math.max(2,b>>1);t.setSize(a,b);if(this.up[i])this.up[i].setSize(a,b)});this.W=W;this.H=H;this.cam.aspect=w/h;this.cam.updateProjectionMatrix();}
  draw(p,t){this.r.setRenderTarget(t);this.r.render(p.s,this.ocam);}
  adapt(dt){ // 프레임이 밀리면 해상도를 낮춘다
    this.ft+=(Math.min(dt,.1)*1000-this.ft)*.05;this.cool-=dt;
    if(this.cool<0&&!this.fixed){if(this.ft>27&&this.q>.5){this.q=Math.max(.5,this.q-.12);this.cool=2.5;this.resize(this.w,this.h);}else if(this.ft<18&&this.q<(this.low?.8:1)&&this.cool<-12){this.q=Math.min(1,this.q+.08);this.cool=6;this.resize(this.w,this.h);}}
  }
  render(dt){
    this.t+=dt;const {r,cam,fx}=this;r.info.reset();
    r.setRenderTarget(this.main);r.clear();r.render(this.scene,cam);this.calls=r.info.render.calls;this.tris=r.info.render.triangles;
    const n=cam.near,f=cam.far;const A=this.pAO.u;A.d.value=this.main.depthTexture;A.px.value.set(1/this.W,1/this.H);A.nf.value.set(n,f);A.pj.value.set(cam.projectionMatrix.elements[0],cam.projectionMatrix.elements[5]);this.draw(this.pAO,this.ao);
    let src=this.main;for(const[i,t]of this.dn.entries()){this.pDown.u.t.value=src.texture;this.pDown.u.px.value.set(1/src.width,1/src.height);this.pDown.u.first.value=i?0:1;this.draw(this.pDown,t);src=t;}
    for(let i=3;i>=0;i--){const lo=i==3?this.dn[4]:this.up[i+1];this.pUp.u.t.value=lo.texture;this.pUp.u.b.value=this.dn[i].texture;this.pUp.u.px.value.set(1/lo.width,1/lo.height);this.pUp.u.k.value=[.25,.5,.6,.6][i];this.draw(this.pUp,this.up[i]);}
    const F=this.pFin.u;F.t.value=this.main.texture;F.b0.value=this.up[0].texture;F.b1.value=this.up[1].texture;F.b2.value=this.up[2].texture;F.ao.value=this.ao.texture;F.d.value=this.main.depthTexture;F.nf.value.set(n,f);F.apx.value.set(1/this.ao.width,1/this.ao.height);F.time.value=this.t%100;for(const k in fx)F[k].value=fx[k];
    this.draw(this.pFin,null);
  }
}
