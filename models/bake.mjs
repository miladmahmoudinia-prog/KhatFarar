import {PNG} from 'pngjs';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {NodeIO,getBounds} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import draco from 'draco3dgltf';
import {MeshoptSimplifier as optimizer} from 'meshoptimizer';
process.chdir(import.meta.dirname);
fs.mkdirSync('cache',{recursive:true});
fs.mkdirSync('../native/art',{recursive:true});
const sources=JSON.parse(fs.readFileSync('sources.json'));
for(const [file,[url,digest]] of Object.entries(sources)){
 const path='cache/'+file;
 if(!fs.existsSync(path))execFileSync('curl',['--retry','3','--max-time','120','-fsSL',url.startsWith('https://huggingface.co/')?url:'https://raw.githubusercontent.com/'+url,'-o',path]);
 if(createHash('sha256').update(fs.readFileSync(path)).digest('hex')!==digest)throw Error('Asset checksum mismatch: '+file);
}
const bug=JSON.parse(fs.readFileSync('cache/scene.gltf'));
bug.materials=bug.materials.map(({name})=>({name}));
for(const key of ['images','textures','samplers'])delete bug[key];
fs.writeFileSync('cache/body.gltf',JSON.stringify(bug));
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule()});
await optimizer.ready;
// Length, front orientation, axle fractions from min Z, radius, half-track.
const cars=[
 ['206',3.84,1,.163,.783,.309,.735],
 ['m5',4.98,1,.225,.818,.355,.803],
 ['urus-2019',5.11,1,.201,.791,.398,.85],
 ['f40',4.36,1,.201,.758,.322,.795],
 ['huracan',4.52,-1,.239,.82,.353,.797],
 ['f488',4.61,1,.171,.749,.354,.796],
 ['elva-2021',4.61,1,.18,.763,.348,.811],
 ['aventador',4.78,1,.218,.757,.353,.86],
 ['sf90',4.76,1,.194,.742,.353,.812],
 ['body',4.46,1,.19,.793,.356,.838]
];
function classify(name,id){
 if(id===9 && /Merged_materials|_plastic$|_gauge|_leather|_bump|headliner|_cloth|_stitch|_mottled/.test(name))return -1;
 if(/tyre|tires?|wheel|hubcap|^brake|caliper|^F40_Rrims|^Scene_-_|_rim|^rim_|brake_disk|F40_Brake|^super_brake_disk/i.test(name)&&!/trim|steering/.test(name))return -1;
 if(/rearred|rearligh|reartail|red_glass|red_light|tail_light|darkred|brakelight/i.test(name))return 3;
 if(/head_?light|front_light|lightemissive/i.test(name))return 4;
 if(/glass|window|windshield/i.test(name))return 2;
 if(/paint(?!_trim)|^body$|^Veyron_SS_body$/.test(name.toLowerCase())||name==='Veyron_SS_body'||(id===3&&name==='material'))return 0;
 if(/chrome|silver|steel|aluminum|mirror|exhaust|badge|logo/i.test(name))return 5;
 if(/light|lamp/i.test(name))return 6;
 return 1;
}
for(const [i,[name,len,dir,lo,hi,r,track]] of cars.entries()){
 const id=i,doc=await io.read('cache/'+(id===9?'body.gltf':name+'-'+name+'.glb'));
 const scene=doc.getRoot().listScenes()[0],b=getBounds(scene);
 const scale=len/(b.max[2]-b.min[2]),front=dir===1?hi:lo,rear=dir===1?lo:hi;
 const zf=(.5-front)*len*dir,zr=(.5-rear)*len*dir;
 const groups=Array.from({length:7},()=>({p:[],n:[],idx:[]}));
 const palette=id===0?PNG.sync.read(Buffer.from(doc.getRoot().listTextures()[0].getImage())):null;
 scene.traverse(node=>{
 if(id===0&&!node.getName().startsWith('Body'))return;
 const m=node.getWorldMatrix();
 const tr=(v,j)=>m[j]*v[0]+m[4+j]*v[1]+m[8+j]*v[2];
 const flip=(m[0]*(m[5]*m[10]-m[6]*m[9])-m[4]*(m[1]*m[10]-m[2]*m[9])+m[8]*(m[1]*m[6]-m[2]*m[5]))<0;
 for(const p of node.getMesh()?.listPrimitives()||[]){
 const key=id===0?0:classify(p.getMaterial()?.getName()||'',id);
 if(key<0)continue;
 const group=groups[key],pos=p.getAttribute('POSITION'),norm=p.getAttribute('NORMAL'),idx=p.getIndices()?.getArray();
 const count=pos.getCount(),o=group.p.length/3,vec=[];
 for(let j=0;j<count;j++){
 pos.getElement(j,vec);
 const q=[0,1,2].map(k=>(tr(vec,k)+m[12+k]-(k===1?b.min[k]:(b.min[k]+b.max[k])*.5))*scale*(k===1?1:-dir));
 if(id===0){q[0]*=.915;q[1]*=.83}
 group.p.push(...q);
 if(norm)norm.getElement(j,vec);else vec.splice(0,3,0,1,0);
 const n=[-dir*tr(vec,0),tr(vec,1),-dir*tr(vec,2)],mag=Math.hypot(...n)||1;
 group.n.push(...n.map(v=>v/mag));
 }
 for(let j=0;j<(idx?.length??count);j+=3){
 let a=o+(idx?idx[j]:j),b1=o+(idx?idx[j+1]:j+1),c=o+(idx?idx[j+2]:j+2);
 const [x,y,z]=[0,1,2].map(k=>(group.p[3*a+k]+group.p[3*b1+k]+group.p[3*c+k])/3);
 if(Math.abs(x)>track-.195 && Math.hypot(y-r,z-(z<0?zf:zr))<r*1.013)continue;

 if(palette){
  const uv=p.getAttribute('TEXCOORD_0');
  const coords=[a,b1,c].map(k=>uv.getElement(k-o,[]));
  const [u,v]=[0,1].map(k=>Math.min(.99999,Math.max(0,coords.reduce((t,item)=>t+item[k]/3,0))));
  const ix=4*(Math.floor(u*palette.width)+Math.floor(v*palette.height)*palette.width);
  const [red,green,blue]=palette.data.subarray(ix,ix+3);
  const slot=z>1.52&&Math.abs(x)>.51&&y>.65&&y<1.01?3:
   z< -1.48&&Math.abs(x)>.41&&y>.535&&y<.765&&green>95?4:
   red>green*1.35&&red>blue*1.25?0:green>155?5:y>.765?2:1;
  if(slot!==0){
   const g=groups[slot];
   for(const vertex of (flip?[a,b1,c]:[a,c,b1])){
    g.idx.push(g.p.length/3);
    g.p.push(...group.p.slice(vertex*3,vertex*3+3));
    g.n.push(...group.n.slice(vertex*3,vertex*3+3));
   }
   continue;
  }
 }
 if(flip)group.idx.push(a,b1,c);else group.idx.push(a,c,b1);
 }
 }
 });
 for(const traffic of (id<=3?[false,true]:[false])){
 const chunks=[],append=a=>chunks.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
 append(Float32Array.of(zf,zr,r,track,(b.max[1]-b.min[1])*scale*(id===0?.83:1)));
 let tris=0;
 for(const [key,g] of groups.entries()){
 if(!g.idx.length)continue;
 let indices=Uint32Array.from(g.idx),positions=Float32Array.from(g.p);
 // Weld UV seams before simplification, preserving material borders.
 const precision=traffic?14:5000;
 const remap=new Map();
 for(let j=0;j<indices.length;j++){
  const k=indices[j]*3, code=Math.round(positions[k]*precision)+','+Math.round(positions[k+1]*precision)+','+Math.round(positions[k+2]*precision);
  if(!remap.has(code))remap.set(code,indices[j]);
  indices[j]=remap.get(code);
 }
 const unique=[],seen=new Set();
 for(let j=0;j<indices.length;j+=3){
  const a=indices[j],b=indices[j+1],c=indices[j+2];
  if(a===b||a===c||b===c)continue;
  const code=[a,b,c].sort((a,b)=>a-b).join('/');
  if(!seen.has(code)){unique.push(a,b,c);seen.add(code)}
 }
 indices=Uint32Array.from(unique);
 if(!indices.length)continue;
 const cap=[27000,17000,5500,3200,3200,4500,4000][key];
 if(indices.length>cap*3)[indices]=optimizer.simplify(indices,positions,3,cap*3,.018);
 const ids=new Map(),vertices=[],normals=[];
 for(let j=0;j<indices.length;j++){
 const old=indices[j];
 if(!ids.has(old)){ids.set(old,ids.size);for(let k=0;k<3;k++){vertices.push(positions[old*3+k]);normals.push(g.n[old*3+k])}}
 indices[j]=ids.get(old);
 }
 tris+=indices.length/3;
 append(Uint32Array.of(key,ids.size,indices.length));append(Float32Array.from(vertices));append(Float32Array.from(normals));append(indices);
 }
 if(groups[0].idx.length<300)throw Error('No body '+name);
 fs.writeFileSync('../native/art/car'+id+(traffic?'_traffic':'')+'.bin',Buffer.concat(chunks));
 console.log(id,name,tris,'triangles');
 }
}
