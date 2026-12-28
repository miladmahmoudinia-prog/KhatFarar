'use strict';
// District scenery is baked into the existing material batches.
function buildDistrict(){
 const orange=new T.MeshStandardMaterial({color:0xc65621,roughness:.65});
 const signage=['QUAY  07','EAST  /  4','NORTH  LOOP'].map((title,i)=>new T.MeshBasicMaterial({map:texture(768,192,g=>{
  g.fillStyle=['#142735','#174046','#222632'][i];g.fillRect(0,0,768,192);
  g.fillStyle=['#ff8640','#80ebe8','#ffdb74'][i];g.fillRect(0,0,18,192);g.fillRect(38,28,82,8);
  g.font='bold 24px Arial';g.fillText('P O R T    C I T Y',140,42);g.fillStyle='#f8f4e9';g.font='bold 80px Arial';g.fillText(title,34,143);g.fillText('↗',655,143);
 })}));
 const freight=[0x963c28,0x295362,0x9b8465].map(color=>new T.MeshStandardMaterial({color,roughness:.65}));
 strips.forEach((p,i)=>{
  if(i===8||i===27)return;
  for(const k of [-1,1]){
   box(p,bridge,k*12,-.52,0,8,.66,12.25);
   if((i+2*k)%6===0){
    box(p,girder,k*10,2.6,0,.23,5.3,.24);
    box(p,signage[Math.floor(i/12)],k*10,4.4,0,4.5,1.12,.12).rotation.y=-k*.42;
   }
   if(i%6===1){
    const x=k*(57+i%4*4),height=53+(i*19+k*7)%44;
    box(p,towers[(i+k+4)%4],x,height/2-4,0,17,height,15);
    box(p,girder,x,height-4,0,17.3,1,15.5);
    box(p,rail,x,height+1,0,.18,10,.18);box(p,0xff482a,x,height+6,0,.42,.49,.42);
   }
  }
  if(i<9){
   for(let n=0;n<1+i%3;n++){
    const y=1.08+n*2.52,mat=freight[(n+i)%3];
    box(p,mat,-13,y,0,2.52,2.48,10.3);
    for(let z=-5;z<=5;z+=.4)box(p,mat,-11.707,y,z,.12,2.34,.21);
    box(p,0xdcd3be,-11.62,y+.62,4,.025,.4,1.14);
   }
  }
  if(i===2||i===7){
   for(const z of [-2,2]){
    for(const dx of [-1,1])box(p,orange,-16+dx*2,10,z,.46,21,.55).rotation.z=dx*.1;
    box(p,orange,-18,20,z,23,.7,.6);box(p,orange,-16,23,z,.42,8,.4);
    for(const d of [-1,1])box(p,girder,-16+d*4.5,23.5,z,.1,11.4,.1).rotation.z=d*.92;
    box(p,girder,-9.4,16.7,z,.06,6.4,.06);
   }
   box(p,orange,-9.4,13.6,0,1,.74,4.7);box(p,bridge,-26,21,0,5,2,5);
  }
  if(i>=12&&i<24){
   for(const k of [-1,1]){
    box(p,girder,k*9.6,1.55,0,.32,.44,12.25);
    if(i%2===0)box(p,bridge,k*9.6,5,0,.6,11,.7);
    box(p,rail,k*9.6,10.3,0,.27,.32,12.35);
    box(p,rail,k*9.6,6,0,.14,14.75,.14).rotation.x=i%2?.95:-.95;
    box(p,0xffcc87,k*9.37,1.72,0,.1,.065,11.8);
   }
  }
 });
}
function dressTraffic(car,id){
 const glass=new T.MeshStandardMaterial({color:0x243243,metalness:.85,roughness:.16,envMapIntensity:2.3});
 const rubber=new T.MeshStandardMaterial({color:0x13171b,roughness:.84});
 for(const mesh of car.children){
  if(mesh.geometry?.type==='CylinderGeometry')mesh.material=rubber;
  if(mesh.material?.isMeshPhongMaterial&&mesh.material!==car.paint)mesh.material=glass;
 }
 const plate=texture(256,72,g=>{g.fillStyle='#d7dad7';g.fillRect(0,0,256,72);g.fillStyle='#16243a';g.font='bold 55px Arial';g.fillText('PC  '+(290+id*17),27,56)});
 box(car,new T.MeshBasicMaterial({map:plate}),0,.514,2.084,.48,.13,.016);
 for(const k of [-1,1]){
  for(const z of [-1.38,1.36]){
   const hub=new T.Mesh(new T.CylinderGeometry(.236,.236,.026,20),rail);hub.rotation.z=PI/2;hub.position.set(k*1.08,.35,z);car.add(hub);
  }
  box(car,car.paint,k*1.025,.87,-.53,.26,.12,.17);
  box(car,0xf6faff,k*.65,.43,-2.22,.45,.073,.052);
  box(car,rail,k*.73,.22,2.14,.24,.092,.066);
  pavement(car,0xff2727,k*.65,2.45,1.35,3,.34);
  if(id===9){box(car,0xdce9ee,k*1.046,.592,0,.052,.23,1.94);glow(car,0xe4faff,k*.65,.44,-2.28,1.8,.75)}
 }
}
// Mirror pass only on garage redraws, not every race frame.
function polishedFloor(room,floor){
 const target=new T.WebGLRenderTarget(768,432),eye=new T.PerspectiveCamera();
 const projection=new T.Matrix4();
 floor.material.onBeforeCompile=shader=>{
  shader.uniforms.reflected={value:target.texture};shader.uniforms.projector={value:projection};
  shader.vertexShader='uniform mat4 projector;varying vec4 mirrorPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  mirrorPoint=projector*modelMatrix*vec4(transformed,1.);`);
  shader.fragmentShader='uniform sampler2D reflected;varying vec4 mirrorPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec2 p=mirrorPoint.xy/mirrorPoint.w*.5+.5;
  vec3 reflection=texture2D(reflected,p).rgb*.32;
  for(int i=1;i<=2;i++){vec2 d=vec2(.001,.003)*float(i);reflection+=.17*(texture2D(reflected,p+d).rgb+texture2D(reflected,p-d).rgb);}
  outgoingLight=mix(outgoingLight,reflection,.23);
  #include <opaque_fragment>`);
 };
 return ()=>{
  eye.copy(cam);eye.clearViewOffset();eye.fov=50;eye.updateProjectionMatrix();eye.position.y*=-1;
  eye.quaternion.set(-cam.quaternion.x,cam.quaternion.y,-cam.quaternion.z,cam.quaternion.w);eye.updateMatrixWorld();
  projection.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
  floor.visible=false;renderer.setRenderTarget(target);
  try{renderer.render(room,eye)}finally{renderer.setRenderTarget(null);floor.visible=true}
 };
}
