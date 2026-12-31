// 모델·질감 불러오기와 물리 기반 재질 사전
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {setFamily} from '../world/art.js';
const B='./assets/';const texL=new THREE.TextureLoader(),gl=new GLTFLoader();gl.setMeshoptDecoder(MeshoptDecoder);
export const TEX={},GLB={},MAT={},SDF={};export let ENV=null;
const TN=['desk','wooddark','woodlight','floor','wall','brass','tarnish','iron','steel','cotton','canvas','curtain','paper','card','lacquer','nacre','ceramic','plastic','leather','rubber','mud','skin'];
const GN=['room','bowl','chest','shoe','shoeworn','clock','latch','flip','recorder','flash','mirror','sewing','tray','tools','cbox','figA','figB','figC','pig'];
export async function loadAll(gfx,onP){
  let n=0;const total=TN.length*3+GN.length+5;const tick=x=>(onP(++n/total),x);const an=Math.min(8,gfx.r.capabilities.getMaxAnisotropy());
  const lt=(name,srgb,wrap=true)=>texL.loadAsync(B+'tex/'+name+'.webp').then(t=>{t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=an;TEX[name]=t;return tick(t)});
  const jobs=[];for(const k of TN)jobs.push(lt(k+'_c',1),lt(k+'_n',0),lt(k+'_r',0));
  jobs.push(lt('light',1,false).then(t=>{t.channel=1;t.flipY=false}),lt('family',1,false).then(t=>setFamily(t.image)),lt('sil_figA',0,false),lt('sil_figC',0,false));
  for(const k of['figA','figC'])jobs.push(fetch(B+'models/'+k+'.sdf').then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()}).then(b=>{SDF[k]=b;tick()}));
  for(const k of GN)jobs.push(gl.loadAsync(B+'models/'+k+'.glb').then(g=>{fixUV(g.scene);GLB[k]=g.scene;tick()}));
  jobs.push(new HDRLoader().loadAsync(B+'env.hdr').then(t=>{t.mapping=THREE.EquirectangularReflectionMapping;/* 아래쪽 반구에 비친 작업대가 너무 밝고 푸르게 되비치지 않게 가라앉힌다 */{const d=t.image.data,W=t.image.width,H=t.image.height,F=d instanceof Uint16Array,g=x=>F?THREE.DataUtils.fromHalfFloat(x):x,s=x=>F?THREE.DataUtils.toHalfFloat(x):x,q=d.length/W/H;for(let y=0;y<H;y++){const k=Math.min(1,Math.max(0,(y/H-.5)/.08));for(let x=0;x<W;x++){const i=(y*W+x)*q;d[i]=s(g(d[i])*(1-.36*k));d[i+1]=s(g(d[i+1])*(1-.56*k));d[i+2]=s(g(d[i+2])*(1-.44*k))}}t.needsUpdate=true}const p=new THREE.PMREMGenerator(gfx.r);ENV=p.fromEquirectangular(t).texture;t.dispose();p.dispose();tick()}));
  await Promise.all(jobs);gfx.scene.environment=ENV;gfx.scene.environmentIntensity=.55;defs();
}
function fixUV(o){const done=new Set();o.traverse(m=>{if(!m.isMesh||done.has(m.geometry))return;done.add(m.geometry);const a=m.geometry.attributes.uv;if(!a)return;const f=new Float32Array(a.count*2);for(let i=0;i<a.count;i++){f[i*2]=a.getX(i);f[i*2+1]=1-a.getY(i)}m.geometry.setAttribute('uv',new THREE.BufferAttribute(f,2))})}
export function pbr(tex,o={},Cls=THREE.MeshStandardMaterial){
  const {rep,...p}=o;const g=s=>{const t=TEX[tex+s];if(!rep)return t;const c=t.clone();c.repeat.set(rep,rep);return c};
  const m=new Cls({map:g('_c'),normalMap:g('_n'),roughnessMap:g('_r'),metalnessMap:g('_r'),metalness:1,roughness:1,vertexColors:true,...p});return m;
}
const flat=(color,rough=.5,o={},Cls=THREE.MeshStandardMaterial)=>new Cls({color,roughness:rough,vertexColors:true,...o});
function defs(){
  const P=THREE.MeshPhysicalMaterial,D=THREE.DoubleSide;const pl=(c,r=1)=>pbr('plastic',{color:c,metalness:0,roughness:r});
  Object.assign(MAT,{
    desk:pbr('desk',{},P),wooddark:pbr('wooddark'),woodlight:pbr('woodlight'),floor:pbr('floor'),wall:pbr('wall'),plaster:flat(0x8c887a,.95),
    brass:pbr('brass'),tarnish:pbr('tarnish'),iron:pbr('iron'),steel:pbr('steel'),steelworn:pbr('steel',{color:0x9c958a}),steel_ridge:pbr('steel',{color:0xb9b6ae}),
    cotton:pbr('cotton',{side:D}),canvas:pbr('canvas'),curtain:pbr('curtain',{side:D}),paper:pbr('paper',{side:D}),card:pbr('card',{side:D}),card_front:pbr('card',{side:D}),
    lacquer:pbr('lacquer',{clearcoat:1,clearcoatRoughness:.12},P),nacre:pbr('nacre',{iridescence:1,iridescenceIOR:1.7,iridescenceThicknessMinimum:180,iridescenceThicknessMaximum:520,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.6},P),
    ceramic:pbr('ceramic',{clearcoat:.8,clearcoatRoughness:.1},P),leather:pbr('leather'),rubber:pbr('rubber'),mud:pbr('mud'),
    plastic_dark:pl(0x3a3c40),plastic_mid:pl(0x7d7b76),plastic_cream:pl(0xd8c79a),plastic_clear:pl(0x8a8378,.7),keycap:pl(0xc9c2b2),keycap2:pl(0x8f8c86),keyred:pl(0xa52a1e),reelwhite:pl(0xe8e4d8),glossblack:flat(0x050506,.08,{clearcoat:1},P),
    velvet:flat(0x3c0d14,.95,{sheen:1,sheenColor:new THREE.Color(0x9a3a44),sheenRoughness:.45},P),
    handblack:flat(0x0a0a0b,.55),glass:new P({color:0x050505,roughness:.05,transparent:true,opacity:.10,envMapIntensity:2.0,depthWrite:false}),
    chrome:flat(0xf2f2f2,.12,{metalness:1}),bulb:flat(0xfff2d8,.1,{transparent:true,opacity:.6}),contact:pbr('steel'),
    redthread:flat(0x9c1216,.75,{sheen:1,sheenColor:new THREE.Color(0xff6a5a),sheenRoughness:.5},P),pencilpaint:flat(0x1d4a35,.35,{clearcoat:.7},P),graphite:flat(0x26262a,.35,{metalness:.4}),eraser:flat(0xb0605c,.85),
    bristle:flat(0x3a2c20,.8,{side:D}),striker:flat(0x35201c,.95),matchbox:flat(0xb23a24,.7),ash:flat(0x3a3836,1),coffee:flat(0x120804,.06,{clearcoat:1},P),
    lampgreen:flat(0x10382f,.28,{clearcoat:1,clearcoatRoughness:.15,metalness:.2},P),lampwhite:new THREE.MeshStandardMaterial({color:0xfff0d6,emissive:0xffb060,emissiveIntensity:1.4,roughness:.5,side:D}),bulbglow:new THREE.MeshStandardMaterial({color:0xffe0b0,emissive:0xffb868,emissiveIntensity:26}),
    led:flat(0x200604,.3,{emissive:0xff2a10,emissiveIntensity:0}),heatrod:flat(0x2a120c,.6,{emissive:0xff3a10,emissiveIntensity:.35}),coat:flat(0x1b1d22,.95,{side:D,normalMap:TEX.curtain_n,sheen:.5,sheenColor:new THREE.Color(0x35383f)},P),
    skin:skin(0xffffff),skin_b:skin(0xf4dccb,.7),lip_b:flat(0x7d5148,.38,{clearcoat:.5,clearcoatRoughness:.4},P),eyeball:flat(0xa89c90,.10,{clearcoat:1,clearcoatRoughness:.04},P),iris:flat(0x2a160c,.08,{clearcoat:1,clearcoatRoughness:.03},P),pupil:flat(0x040303,.05,{clearcoat:1,clearcoatRoughness:.03},P),browhair:flat(0x2b2019,.8,{side:D}),nail:flat(0x8f8168,.3,{clearcoat:.5},P),rice:flat(0xf3efe2,.25,{clearcoat:.9,clearcoatRoughness:.2,transmission:0,sheen:1,sheenColor:new THREE.Color(0xfff6e0)},P),
    shroud:pbr('cotton',{side:D,color:0x8f8a80}),shroud2:pbr('cotton',{side:D,color:0xc9b48e}),raincoat:flat(0x47505a,.3,{side:D,clearcoat:.8,clearcoatRoughness:.3,normalMap:TEX.leather_n,normalScale:new THREE.Vector2(.25,.25)},P),
    pencil:flat(0xffffff),batteryD:flat(0x7a1f16,.4,{metalness:.3}),
  });
  for(const k in MAT){MAT[k].name=k;MAT[k].side=D}
}
// 피부: 감싸는 확산 + 붉은 투과로 표면하 산란을 흉내
function skin(color,scatter=.55){
  const m=pbr('skin',{color,metalness:0,normalScale:new THREE.Vector2(.42,.42),clearcoat:.25,clearcoatRoughness:.38,sheen:.35,sheenRoughness:.5,sheenColor:new THREE.Color(0x8c5b52)},THREE.MeshPhysicalMaterial);
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
   #undef RE_Direct
   #define RE_Direct RE_Direct_Skin
   void RE_Direct_Skin(const in IncidentLight L,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gcn,const in PhysicalMaterial mt,inout ReflectedLight R){
     RE_Direct_Physical(L,gp,gn,gv,gcn,mt,R);float w=dot(gn,L.direction);vec3 wr=max(vec3(0.),(vec3(w)+vec3(.55,.25,.18))/(1.+vec3(.55,.25,.18)))-max(w,0.);
     R.directDiffuse+=max(wr,vec3(0.))*L.color*mt.diffuseColor*vec3(1.,.5,.4)*RECIPROCAL_PI*${scatter.toFixed(2)};}`)};
  return m;
}
const cache={};
/** 구운 구석 그늘은 살리되, 틈에 끼운 부품이 새까맣게 묻히지 않도록 바닥값을 둔다. 글자가 있는 부품은 거의 그대로 보이게 */
function liftAO(g,k){const c=g.attributes.color;if(!c||g.userData.lift)return;g.userData.lift=1;const f=/^(dial|keycap2?|keyred|reclabel|caslabel|lip_b|eyeball|iris|pupil|screen2?)$/.test(k)?.86:.24;for(let i=0;i<c.count;i++)c.setXYZ(i,f+(1-f)*c.getX(i),f+(1-f)*c.getY(i),f+(1-f)*c.getZ(i))}
export function model(name){ // 매번 새 사본. 재질은 이름으로 공유 사전에서.
  const o=GLB[name].clone(true);o.traverse(m=>{if(m.isMesh){const k=m.material.name||m.material;const mm=MAT[k]||(cache[k]??=Object.assign(flat(0x888888,.6),{name:k,side:THREE.DoubleSide}));m.material=mm;m.userData.mat=k;if(name!=='room'&&(!name.startsWith('fig')||/^(lip_b|eyeball|iris|pupil)$/.test(k)))liftAO(m.geometry,k);const t=mm.transparent;m.castShadow=!t;m.receiveShadow=true;if(!m.geometry.attributes.color&&mm.vertexColors)m.geometry.setAttribute('color',new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*3).fill(1),3))}});
  o.nodes={};o.traverse(n=>{if(n.name)o.nodes[n.name]??=n});return o;
}
export function setMat(root,name,mat){root.traverse(m=>{if(m.isMesh&&m.userData.mat===name)m.material=mat})}
export function meshOf(root,name){let r=null;root.traverse(m=>{if(!r&&m.isMesh&&(m.name===name||m.userData.mat===name))r=m});return r}

// 두 겹 재질: A(겉: 녹·흙·먼지) 위에서 mask가 지워질수록 B(속)가 드러난다. decal은 속층의 새김.
export function layered(a,b,mask,{repA=2,repB=2,decal=null,decalN=0,aH=1,bColor=0xffffff,aColor=0xffffff,unique=true,wet=0}={},props={}){
  const m=new THREE.MeshPhysicalMaterial({map:TEX[b+'_c'],normalMap:TEX[b+'_n'],roughnessMap:TEX[b+'_r'],metalnessMap:TEX[b+'_r'],metalness:1,roughness:1,vertexColors:true,side:THREE.DoubleSide,...props});
  const U=m.userData.u={mA:{value:TEX[a+'_c']},nA:{value:TEX[a+'_n']},rA:{value:TEX[a+'_r']},mk:{value:mask},dc:{value:decal},rA2:{value:new THREE.Vector4(repA,repA,repB,repB)},cA:{value:new THREE.Color(aColor)},cB:{value:new THREE.Color(bColor)},dn:{value:decalN},aH:{value:aH}};
  m.defines={...m.defines,USE_LAYER:1};if(decal)m.defines.USE_DECAL=1;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      uniform sampler2D mA,nA,rA,mk,dc;uniform vec4 rA2;uniform vec3 cA,cB;uniform float dn,aH;float gK;vec4 gD;`)
    .replace('#include <map_fragment>',`vec2 uA=vMapUv*rA2.xy,uB=vMapUv*rA2.zw;float mk0=texture2D(mk,vMapUv).r;vec3 a0=texture2D(mA,uA).rgb;float hA=dot(a0,vec3(.6,.6,.6))+texture2D(mA,uA*3.1).g*.5;
      gK=smoothstep(.0,.35,mk0*1.7-hA*.75*(1.-mk0));gK=mix(gK,1.,step(.995,mk0));
      vec3 b0=texture2D(map,uB).rgb*cB;gD=vec4(0.);
      #ifdef USE_DECAL
      gD=texture2D(dc,vMapUv);b0=mix(b0,gD.rgb,gD.a);
      #endif
      diffuseColor.rgb*=mix(a0*cA,b0,gK);`)
    .replace('#include <roughnessmap_fragment>',`vec3 orA=texture2D(rA,uA).rgb,orB=texture2D(roughnessMap,uB).rgb;float roughnessFactor=mix(orA.g,orB.g,gK);`)
    .replace('#include <metalnessmap_fragment>',`float metalnessFactor=metalness*mix(orA.b,orB.b*(1.-gD.a*.7),gK);`)
    .replace('#include <normal_fragment_maps>',`vec3 nm=mix(texture2D(nA,uA).xyz,texture2D(normalMap,uB).xyz,gK)*2.-1.;
      vec2 e=vec2(1./256.,0.);float kx=texture2D(mk,vMapUv+e.xy).r-texture2D(mk,vMapUv-e.xy).r,ky=texture2D(mk,vMapUv+e.yx).r-texture2D(mk,vMapUv-e.yx).r;nm.xy+=vec2(kx,ky)*aH*1.2;
      #ifdef USE_DECAL
      vec2 e2=vec2(1./1024.,0.);nm.xy+=vec2(texture2D(dc,vMapUv+e2.xy).a-texture2D(dc,vMapUv-e2.xy).a,texture2D(dc,vMapUv+e2.yx).a-texture2D(dc,vMapUv-e2.yx).a)*dn*gK;
      #endif
      normal=normalize(tbn*normalize(nm));`);
  };
  m.customProgramCacheKey=()=>'layer'+(decal?1:0);return m;
}
