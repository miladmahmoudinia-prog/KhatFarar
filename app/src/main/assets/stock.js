'use strict';
// Independent of the campaign's seeded traffic RNG. Textures are painted once, offline.
const stockKeys=['grip','brakes','tank','motor','gear'],stockNames=['لاستیک','ترمز','نیترو','موتور','گیربکس'];
const partCodes=['VECTOR R','DISC KIT','NITRO','V8 SPORT','SHIFT 6'];
const poses=[-.55,-.25,0,-.55,.36];
let zoomPart=false;
let slot=0,spin=0,rack,stockTyre;
function stockUI(){
 const k=stockKeys[slot],level=save[k],price=cost(k);
 const metric=n=>[`${10*n}٪ کاهش انحراف در پیچ`,`${30+3.5*n} m/s² قدرت ترمز`,`${((1+n*.22)/.34).toFixed(1)} ثانیه نیترو`,`${Math.round(topSpeed(n)*3.6)} km/h بدون نیترو`,`${thrust(n).toFixed(2)} m/s² شتاب اولیه`][slot];
 const cards=stockNames.map((name,i)=>`<button aria-pressed="${slot===i}" class="${slot===i?'on':''}" onclick="selectStock(${i})"><img draggable="false" alt="" src="${partPhotos[stockKeys[i]]}">${name}<span dir=ltr>${save[stockKeys[i]]} / 4</span></button>`).join('');
 return `<div class=parts dir=ltr>${cards}</div><div class=detail><strong>${stockNames[slot]} · سطح ${level} از ۴</strong> <small dir=ltr>${partCodes[slot]}</small><br>فعلی: ${metric(level)}<br><em>${level<4?'بعد از نصب: '+metric(level+1):'بالاترین سطح نصب شده'}</em></div><div class=row>${btn(level===4?'کامل':save.open<partGate(k)?`برد مرحله ${partGate(k)} · ${price} سکه`:`خرید و نصب · ${price} سکه`,`upgrade('${k}')`,'main',level===4||save.cash<price||save.open<partGate(k))}${price>save.cash&&save.open>=partGate(k)?`<b>کمبود: ${price-save.cash}</b>`:''}</div>`;
}
function selectStock(i){zoomPart=i===slot&&!zoomPart;slot=i;spin=0;garage(3)}
function stockTap(x,y){
 if(!rack)return;
 const ray=new T.Raycaster();ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},rack.camera);
 const hit=ray.intersectObjects(rack.targets,false)[0];if(hit)selectStock(hit.object.userData.index);
}
function meshAt(parent,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
function tyreModel(){
 if(stockTyre)return stockTyre.clone();
 const tire=stockTyre=new T.Group();
 const tread=texture(512,1024,g=>{
  g.fillStyle='#33373d';g.fillRect(0,0,512,1024);
  for(let i=0;i<50000;i++){g.fillStyle=i%2?'#fff1':'#0002';g.fillRect(Math.random()*512,Math.random()*1024,2,2)}
  for(const x of [92,198,300,406]){g.fillStyle='#07080a';g.fillRect(x,0,14,1024);g.fillStyle='#555960';g.fillRect(x+14,0,2,1024)}
  for(let side=0;side<2;side++){
   g.save();if(side){g.translate(512,0);g.scale(-1,1)}
   for(let y=-64;y<1088;y+=64)for(const [offset,width,c] of [[3,9,'#50565c'],[0,8,'#080a0d'],[24,2,'#12151a']]){
    g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(0,y+offset);g.lineTo(88,y+offset+12);g.lineTo(164,y+offset+42);g.lineTo(202,y+offset+68);g.stroke();
   }g.restore();
  }
 });tread.wrapS=tread.wrapT=T.RepeatWrapping;tread.repeat.set(1,4);tread.anisotropy=8;
 const rubber=new T.MeshStandardMaterial({color:0x212329,roughness:.78});
 const strip=new T.MeshStandardMaterial({map:tread,bumpMap:tread,bumpScale:.015,roughness:.76});
 const tube=new T.CylinderGeometry(.49,.49,.32,96,1,true);tube.rotateX(PI/2);
 const uv=tube.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i));meshAt(tire,tube,strip);
 const sidewall=texture(768,768,g=>{
  g.translate(384,384);g.fillStyle='#25282d';g.fillRect(-384,-384,768,768);
  for(const r of [246,251,262,269,334,342,349,358,364]){g.beginPath();g.arc(0,0,r,0,PI*2);g.strokeStyle='#494b4e';g.lineWidth=2;g.stroke()}
  g.textAlign='center';g.font='italic 900 34px Arial';
  for(const text of ['VECTOR   R','285/35 ZR20','N / SHIFT','RADIAL • XL']){g.save();g.rotate(-text.length*.051);for(const c of text){g.fillStyle='#080a0d';g.fillText(c,1,-287);g.fillStyle=text==='VECTOR   R'||text==='N / SHIFT'?'#d5d7ce':'#888b8d';g.fillText(c,0,-289);g.rotate(.102)}g.restore();g.rotate(PI/2)}
 });
 const ring=new T.RingGeometry(.31,.462,96);const coords=ring.attributes.position;for(let i=0;i<coords.count;i++)ring.attributes.uv.setXY(i,.5+coords.getX(i),.5+coords.getY(i));
 const face=new T.MeshStandardMaterial({map:sidewall,roughness:.66});
 for(const s of [-1,1]){
  meshAt(tire,ring,face,0,0,.18*s).rotation.y=s<0?PI:0;
  meshAt(tire,new T.TorusGeometry(.456,.034,12,96),rubber,0,0,.148*s);
  meshAt(tire,new T.TorusGeometry(.31,.014,10,80),rubber,0,0,.17*s);
 }
 const inside=new T.CylinderGeometry(.307,.307,.35,72,1,true);inside.rotateX(PI/2);rubber.side=T.DoubleSide;meshAt(tire,inside,rubber);return tire.clone();
}
function buildRack(room){
 const group=new T.Group();room.add(group);group.position.set(0,1.38,-6.65);
 const alloy=(color,metalness=.6,roughness=.3)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const steel=alloy(0xaab2bb),black=alloy(0x171d27),red=alloy(0xdc260c,.32),blue=alloy(0x137ada,.45,.19),brass=alloy(0xedb054);
 const disc=new T.Group(),tank=new T.Group();
 function cylinder(root,mat,r,h,x,y,z,horizontal=false){const m=meshAt(root,new T.CylinderGeometry(r,r,h,64),mat,x,y,z);if(horizontal)m.rotation.x=PI/2;return m}
 const brushed=texture(768,768,g=>{g.translate(384,384);for(let i=385;i>0;i--){g.fillStyle=`hsl(213,6%,${55+Math.random()*20}%)`;g.beginPath();g.arc(0,0,i,0,7);g.fill()}
 for(let i=0;i<28;i++){g.rotate(PI/14);for(let j=0;j<4;j++){g.beginPath();g.arc(250+j*35,12*j,8,0,7);g.fillStyle='#11151a';g.fill();g.strokeStyle='#dedede';g.stroke()}}});
 cylinder(disc,new T.MeshStandardMaterial({map:brushed,metalness:.68,roughness:.36}),.425,.095,0,0,0,true);
 cylinder(disc,black,.214,.167,0,0,0,true);cylinder(disc,steel,.118,.19,0,0,0,true);cylinder(disc,black,.093,.195,0,0,0,true);
 for(let j=0;j<6;j++)cylinder(disc,steel,.022,.04,.16*cos(j*PI/3),.16*sin(j*PI/3),.09,true);
 for(let j=-1;j<=1;j++){box(disc,red,.33,j*.14,.08,.18,.15,.13).rotation.z=j*.38;cylinder(disc,red,.086,.14,.34-.03*Math.abs(j),j*.14,.081,true)}
 box(disc,red,.31,0,.15,.12,.35,.03);
 cylinder(tank,blue,.182,.66,0,-.065,0);for(const y of [-.39,.26])meshAt(tank,new T.SphereGeometry(.182,40,20),blue,0,y,0).scale.y=.6;
 for(const y of [-.33,.19])cylinder(tank,steel,.188,.035,0,y,0);
 cylinder(tank,brass,.065,.09,0,.38,0);box(tank,brass,0,.428,0,.24,.048,.057);cylinder(tank,red,.09,.033,0,.475,0);
 const label=texture(512,256,g=>{g.fillStyle='#0d1726';g.fillRect(0,0,512,256);g.fillStyle='#ff5728';g.fillRect(0,0,512,22);g.fillRect(0,213,512,43);g.fillStyle='#fff';g.textAlign='center';g.font='italic 900 116px Arial';g.fillText('N₂O',256,149);g.font='bold 25px Arial';g.fillText('SHIFT  /  COMPETITION',256,192);g.fillText('HIGH PRESSURE',256,244)});
 meshAt(tank,new T.CylinderGeometry(.184,.184,.31,48,1,true,-1.45,2.9),new T.MeshStandardMaterial({map:label}),0,-.06,0);
 const motor=new T.Group(),gear=new T.Group();
 box(motor,black,0,-.11,0,.53,.47,.62);
 for(const s of [-1,1]){
  const head=new T.Group();motor.add(head);head.rotation.z=-s*.54;head.position.set(.23*s,.105,0);
  box(head,steel,0,0,0,.28,.28,.72);box(head,red,0,.155,0,.3,.085,.75);
  for(let j=-1;j<=1;j++)box(head,black,j*.057,.204,0,.026,.015,.61);
  for(let j=-1.5;j<=1.5;j++){
   const pipe=new T.CatmullRomCurve3([new T.Vector3(.32*s,.065,j*.16),new T.Vector3(.46*s,-.04,j*.15),new T.Vector3(.41*s,-.22,j*.098),new T.Vector3(.3*s,-.32,-.25+j*.05)]);
   meshAt(motor,new T.TubeGeometry(pipe,14,.04,10,false),steel);
  }
  cylinder(motor,steel,.115,.08,.21*s,.08,.38,true);cylinder(motor,black,.092,.09,.21*s,.08,.39,true);
 }
 box(motor,steel,0,.29,0,.24,.19,.56);cylinder(motor,black,.105,.12,0,.305,.3,true);
 cylinder(motor,steel,.148,.14,0,-.18,.36,true);cylinder(motor,black,.116,.15,0,-.18,.37,true);
 for(let j=0;j<8;j++)cylinder(motor,steel,.015,.025,.083*cos(j*PI/4),-.18+.083*sin(j*PI/4),.45,true);
 for(const s of [-1,1]){
  const x=s*.2;cylinder(gear,steel,.055,.97,x,0,0);
  for(let j=0;j<4;j++){
   const r=.179+s*(j-1.5)*.044,y=j*.216-.32;
   cylinder(gear,steel,r,.112,x,y,0);cylinder(gear,brass,r*.67,.127,x,y,0);cylinder(gear,black,.079,.18,x,y,0);
   const count=Math.round(68*r);for(let z=0;z<count;z++){
    const a=2*PI*(z+(s>0?.5:0))/count;box(gear,steel,x+r*sin(a),y,r*cos(a),.044,.109,.053).rotation.set(.08,a,.18,'YXZ');
   }
  }
 }
 const items=[tyreModel(),disc,tank,motor,gear],targets=[],bars=[],plates=[];
 const backing=texture(1024,512,g=>{g.fillStyle='#222a34';g.fillRect(0,0,1024,512);for(let i=0;i<1024;i+=15)for(let j=0;j<512;j+=15){g.fillStyle='#0d1118';g.fillRect(i,j,5,5)}g.font='italic 900 42px Arial';g.fillStyle='#f0f4fb';g.fillText('SHIFT   /   PERFORMANCE',55,67);g.fillStyle='#fe642b';g.fillText('B–06',851,67)});
 box(group,new T.MeshBasicMaterial({map:backing}),0,.08,-.56,4.76,2.38,.1);
 for(let i=-2;i<=2;i+=4)box(group,red,i*1.17,0,-.15,.085,3,.82);
 for(let y of [-.73,1.34])box(group,black,0,y,0,4.7,.11,1.22);
 box(group,0xeafaff,0,.83,-.46,4.56,.025,.06);
 items.forEach(item=>group.add(item));
 for(let i=0;i<3;i++){
  const x=1.48*(i-1);
  cylinder(group,black,.595,.12,x,-.62,0);cylinder(group,steel,.58,.025,x,-.554,0);
  bars.push(box(group,new T.MeshBasicMaterial(),x,-.745,.616,1.41,.04,.02));
  const hit=box(group,black,x,0,0,1.4,1.32,.92);hit.visible=false;targets.push(hit);
 }
 items.forEach((item,i)=>{
  const plate=texture(512,96,g=>{g.fillStyle='#111721';g.fillRect(0,0,512,96);g.fillStyle='#ff673b';g.font='900 46px Arial';g.fillText('0'+(i+1),25,65);g.fillStyle='#f1f7ff';g.fillText(partCodes[i],119,65)});
  plates.push(box(group,new T.MeshBasicMaterial({map:plate}),0,-.9,.55,1.31,.245,.03));
 });
 const light=new T.PointLight(0xe3f4ff,12,5);light.position.set(-1,1.65,1.8);group.add(light);
 return {group,items,targets,bars,plates};
}
function renderStock(w,h,shift,portrait){
 const distance=zoomPart?Math.max(portrait?4.7:2.3,2.65*h/(w-2*shift)):Math.max(4.9,8.65*h/(w-2*shift));
 cam.fov=36;cam.position.set(0,1.38+distance*.115,-6.65+distance);cam.lookAt(0,1.38,-6.65);cam.setViewOffset(w,h,-shift,portrait?h*.265:0,w,h);
 rack.items.forEach((o,i)=>{
  const pos=(i-slot+7)%5-2;
  o.visible=rack.plates[i].visible=Math.abs(pos)<=1;
  if(!o.visible)return;
  rack.targets[pos+1].userData.index=i;
  o.rotation.y=poses[i]+(pos?0:spin);o.scale.setScalar(pos?.91:1.1);
  o.position.set(pos*1.48,pos?-.075:.035,0);rack.plates[i].position.x=o.position.x;
  rack.bars[pos+1].material.color.set(pos?0x415166:0x56ffdf);
 });
 renderer.render(bay,cam);
 rack.camera??=cam.clone();rack.camera.copy(cam);cam.clearViewOffset();
}
