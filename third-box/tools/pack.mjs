// tools/raw/*.glb → 양자화 + meshopt 압축 → public/assets/models
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {dedup,prune,weld,reorder,quantize} from '@gltf-transform/functions';import {EXTMeshoptCompression} from '@gltf-transform/extensions';import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';import fs from 'fs';
await MeshoptEncoder.ready;const d=new URL('./raw/',import.meta.url).pathname,o=new URL('../public/assets/models/',import.meta.url).pathname;fs.mkdirSync(o,{recursive:true});
const io=new NodeIO().setLogger({debug(){},info(){},warn(){},error:console.error}).registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});let t=0;
for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.glb'))){const doc=await io.read(d+f);doc.setLogger({debug(){},info(){},warn(){},error:console.error});
 await doc.transform(dedup({propertyTypes:['Accessor','Mesh']}),weld(),reorder({encoder:MeshoptEncoder,target:'size'}),quantize({quantizePosition:14,quantizeNormal:10,quantizeTexcoord:12,quantizeColor:8}),prune({keepLeaves:true,keepAttributes:true}));
 doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER});
 await io.write(o+f,doc);t+=fs.statSync(o+f).size;}
console.log('models',(t/1e6).toFixed(2),'MB');
