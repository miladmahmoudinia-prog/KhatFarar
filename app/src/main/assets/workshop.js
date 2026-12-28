'use strict';
let helmId=null,turn=0,bayDirty=true,bay,angle=-.94,pitch=.21,tab=0,previewColor,closeView=false;
function releaseHelm(){helmId=null;turn=0}
function installControls(){
 const helm=$('helm');
 helm.innerHTML=`<svg viewBox="0 0 200 200" pointer-events="none"><defs>
 <linearGradient id="steel" x2=".7" y2="1"><stop stop-color="#505967"/><stop offset=".27" stop-color="#eef5fb"/><stop offset=".54" stop-color="#646e7c"/><stop offset=".75" stop-color="#c3c8cb"/><stop offset="1" stop-color="#38414b"/></linearGradient>
 <linearGradient id="hide" x2=".1" y2="1"><stop stop-color="#606673"/><stop offset=".28" stop-color="#191d25"/><stop offset=".7" stop-color="#10141a"/><stop offset="1" stop-color="#313643"/></linearGradient>
 <pattern id="grip" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#000a"/></pattern></defs>
 <path id="spokes" d="M12 76L77 84H123L188 76L183 109L134 118L117 141L112 189H88L83 141L66 118L17 109Z" fill="url(#steel)" stroke="#080a0d" stroke-width="3"/>
 <path d="M14 80L183 80V102L122 114L106 138V182H94V138L78 114L14 102Z" fill="#131821"/>
 <g fill="none"><circle cx="100" cy="100" r="86" stroke="#06080b" stroke-width="26"/><circle cx="100" cy="100" r="87" stroke="url(#hide)" stroke-width="20"/><circle cx="100" cy="100" r="87" stroke="url(#grip)" stroke-width="18"/><circle cx="100" cy="100" r="77" stroke="#b34430" stroke-dasharray="3 3"/><circle cx="100" cy="100" r="95" stroke="#ffffff48" stroke-width="1.6"/></g>
 <path d="M96 3h8v22h-8z" fill="#ff522a"/><path d="M34 88h24m-24 5h24m84-5h24m-24 5h24" stroke="#818993" stroke-width="2"/>
 <path d="M65 84Q65 65 100 66Q135 65 135 84L129 112Q100 157 71 112Z" fill="url(#hide)" stroke="#070a0e" stroke-width="3"/><text x="100" y="106" text-anchor="middle" fill="#e9eef3" font-family="Arial" font-size="18" font-weight="900" font-style="italic">N<tspan fill="#ff522a">/</tspan>S</text></svg>`;
 let centerX,centerY,r,lastAngle,linear,origin;
 helm.onpointerdown=e=>{if(helmId!==null)return;helmId=e.pointerId;helm.setPointerCapture(helmId);
 const rect=helm.getBoundingClientRect();centerX=rect.x+rect.width/2;centerY=rect.y+rect.height/2;r=helm.offsetWidth/2;
 origin=e.clientX;linear=Math.hypot(origin-centerX,e.clientY-centerY)<r*.54;lastAngle=Math.atan2(e.clientY-centerY,origin-centerX);turn=steer};
 helm.onpointermove=e=>{if(e.pointerId!==helmId)return;
 if(linear){turn=clamp((e.clientX-origin)/r,-1,1);return}
 const a=Math.atan2(e.clientY-centerY,e.clientX-centerX),d=a-lastAngle;lastAngle=a;
 turn=clamp(turn+Math.atan2(sin(d),cos(d))/(110*PI/180),-1,1)};
 helm.onpointerup=helm.onpointercancel=helm.onlostpointercapture=e=>{if(e.pointerId===helmId)releaseHelm()};
 for(const gas of [false,true]){
 const w=gas?72:118,h=gas?162:100;
 document.querySelector(gas?'#pedal':'[data-k=b]').innerHTML=`<svg viewBox="0 0 ${w} ${h}" pointer-events="none"><rect x="3" y="4" width="${w-6}" height="${h-7}" rx="14" fill="#171a1f" stroke="#06090d" stroke-width="5"/><rect x="6" y="4" width="${w-12}" height="${h-13}" rx="11" fill="url(#steel)" stroke="#bfc7cc"/><rect x="8" y="7" width="${w-16}" height="${h-20}" rx="8" fill="url(#grip)" opacity=".22"/>
 ${Array.from({length:gas?9:5},(_,i)=>`<rect x="14" y="${19+i*14}" width="${w-28}" height="9" rx="4" fill="#12161a" stroke="#ffffff66"/><path d="M18 ${22+i*14}h${w-36}" stroke="#40454c" stroke-width="2"/>`).join('')}
 ${[15,w-15].map(x=>[12,h-17].map(y=>`<circle cx="${x}" cy="${y}" r="3" fill="#202328" stroke="#eef4fc"/>`).join('')).join('')}<rect x="${w/2-13}" y="${h-19}" width="26" height="4" rx="2" fill="var(--ink)"/></svg>`;
 }
 const area=$('orbit');let id,x0,y0,lastX,lastY,dragged;
 area.onpointerdown=e=>{if(!e.isPrimary)return;id=e.pointerId;area.setPointerCapture(id);lastX=x0=e.clientX;lastY=y0=e.clientY;dragged=false};
 area.onpointermove=e=>{
  if(id!==e.pointerId||!area.hasPointerCapture(id))return;
  if(!dragged&&Math.hypot(e.clientX-x0,e.clientY-y0)<6)return;
  dragged=true;
  if(tab===3)spin+=(e.clientX-lastX)*.016;
  else{angle-=(e.clientX-lastX)*.011;pitch=clamp(pitch+(e.clientY-lastY)*.004,.06,.66)}
  lastX=e.clientX;lastY=e.clientY;bayDirty=true;
 };
 area.onpointerup=e=>{if(id===e.pointerId&&tab===3&&!dragged)stockTap(e.clientX,e.clientY);id=null};
 // Keep the accent lighting local to the player's car.
 player.ambientKit=[-1,1].map(k=>{const light=pavement(player,0x00ffff,k*.96,0,2.4,5,.88);light.material.blending=T.AdditiveBlending;light.renderOrder=3;light.position.y=.037;return light});
 player.carbon=player.blade.material;
 player.aero=buildAero();
}
// Paint-space graphics follow the original mesh and all edition scales.
const liveryID={value:0};
function installLivery(paint){
 paint.onBeforeCompile=shader=>{
  shader.uniforms.nsKit=liveryID;shader.uniforms.nsHood=hoodMode;
  shader.vertexShader='varying vec3 nsPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nnsPos=position;');
  shader.fragmentShader='uniform float nsKit,nsHood; varying vec3 nsPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(nsKit>.5){
    float u=abs(nsPos.x),z=nsPos.z;
    float p=nsKit<1.5?abs(u-.18):nsKit<2.5?abs(u-.37-.14*sin(3.*z)):abs(u-.12-.46*abs(fract(z*.72)-.5));
    vec3 ink=nsKit<1.5?vec3(1.,.16,.02):nsKit<2.5?vec3(.02,.94,.85):vec3(.55,.18,1.);
    float aa=clamp(fwidth(p),.002,.06);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008),1.-smoothstep(.102-aa,.102+aa,p));
    diffuseColor.rgb=mix(diffuseColor.rgb,ink,1.-smoothstep(.072-aa,.072+aa,p));
   }
   if(nsHood>.5 && nsPos.z< -1.62 && nsPos.z> -2.29 && nsPos.y>.625 && abs(nsPos.x)<.57+.21*(nsPos.z+2.29)){
    vec2 thread=vec2(nsPos.x+nsPos.z,nsPos.x-nsPos.z)*122.;
    float weave=sin(thread.x)*sin(thread.y)*(1.-smoothstep(.6,3.,length(fwidth(thread))));
    diffuseColor.rgb=vec3(.024,.032,.043)*(1.+.53*weave);
   }`);
 };
 paint.needsUpdate=true;
}
function equipKit(id){
 if(id&&!save.duelBest[id-1])return;
 save.livery=id;store();garage();
}
function liveries(){
 return `<div>طرح بدنه · جایزهٔ دوئل</div><div class=row>${['ساده',...crews.map(c=>c.name)].map((name,i)=>{
  const locked=i&&!save.duelBest[i-1];
  return btn(`<b style="color:${i?crews[i-1].color:'white'}">${name}</b><br><small>${locked?'دوئل '+i:save.livery===i?'نصب شده':'نصب'}</small>`,`equipKit(${i})`,save.livery===i?'on':'',locked);
 }).join('')}</div>`;
}
function applyStyle(){
 const paint=player.paint;
 if(!paint.userData.nsInstalled){installLivery(paint);paint.userData.nsInstalled=true}
 liveryID.value=save.livery||0;
 hoodMode.value=save.hood;player.aero.nose.visible=!!save.nose;player.aero.skirts.visible=!!save.skirts;
 paint.roughness=[.26,.75,.14][save.finish];paint.metalness=[.56,.17,.85][save.finish];paint.clearcoat=save.finish===1?0:1;
 player.rim.color.set([0x787f84,0x201f21,0xc59149,0xcad3da][save.rim]);
 player.wing.visible=save.wing!==2;player.blade.material=save.wing===1?paint:player.carbon;
 player.wingMat.color.set(save.wing===1?paints[save.color]:0x141722);
 for(const light of player.ambientKit){light.visible=!!save.neon;light.material.color.set([0,0x01efff,0xc028ff,0xff1906][save.neon])}
}
const stylePrices={finish:[[0,0],[2,370],[4,730]],rim:[[0,0],[1,180],[3,390],[5,520]],wing:[[0,0],[3,440],[1,130]],neon:[[0,0],[2,300],[4,540],[6,760]]};
for(const [key,,gate,cost] of aeroItems)stylePrices[key]=[[0,0],[gate,cost]];
function styleOffer(k,i){
 const [gate,price]=stylePrices[k][i],owned=!i||save.styles.includes(k+i);
 return {price,owned,locked:!owned&&(save.open<gate||price>save.cash),label:owned?'موجود':`${price} سکه`+(save.open<gate?` · برد ${gate}`:'')};
}
function customize(k,i){
 const offer=styleOffer(k,i);
 if(offer.locked)return;
 if(!offer.owned){save.cash-=offer.price;save.styles.push(k+i)}
 save[k]=i;
 if(aeroItems.some(([key])=>key===k)){angle=k==='skirts'?-1.58:-2.63;pitch=k==='hood'?.56:.18}
 store();garage();
}
function garage(next){
 if(state!=='garage'){angle=-.94;pitch=.21;tab=0;closeView=false;previewColor=null}
 if(next!==undefined){tab=next===2?3:next;previewColor=null}
 if(previewColor===null)draft=null;
 if(tab!==4)showCar=save.car;
 fitEdition(showCar);
 if(tab!==3){spin=0;zoomPart=false}
 $('orbit').textContent=tab===3?'لمس برای انتخاب یا زوم · کشیدن برای چرخش':'↔ برای چرخش نما روی خودرو بکش';
 state='garage';instruments(false);$('flash').style.opacity=0;applyStyle();bayDirty=true;
 const selected=previewColor??save.color;
 player.paint.color.set(draft??paints[selected]);if(save.wing===1)player.wingMat.color.set(draft??paints[selected]);
 const options=(key,title,items)=>`<div style="margin-top:10px;color:#a8c0ce">${title}</div><div class=row>${items.map((name,i)=>{const o=styleOffer(key,i);return btn(`<img src="${posters[key+i]}" alt="">${name}<span>${save[key]===i?'نصب شده':o.label}</span>`,`customize('${key}',${i})`,'styleItem '+(save[key]===i?'on':''),o.locked)}).join('')}</div>`;
 let content=tab===4?dealer():tab===0?palette(selected)+options('finish','پوشش بدنه',['براق','مات','متالیک'])+liveries():tab===1?aeroPanel()+options('rim','رنگ رینگ',['فابریک','مشکی','برنز','نقره‌ای'])+options('wing','بال عقب',['کربن','هم‌رنگ','حذف'])+options('neon','نور زیر بدنه',['خاموش','آبی','بنفش','قرمز']):stockUI();
 const scroll=next===undefined?$('panel').scrollTop:0;
 panel(`<div class=row dir=ltr><h3>SHIFT <span style="color:#ff673b">/</span> LAB</h3><b dir=rtl>${save.cash} سکه</b></div><div class=row>${['رنگ','ظاهر','انبار','نمایشگاه'].map((name,i)=>btn(name,`garage(${[0,1,3,4][i]})`,tab===[0,1,3,4][i]?'on':'')).join('')}</div>${content}<div class=row style="border-top:1px solid #72819166;padding-top:9px">${btn('بازگشت','menu()')}${tab===3?btn(zoomPart?'نمای قفسه':'نمای نزدیک','zoomPart=!zoomPart;garage()'):btn('نمای جلو','angle=-2.32;bayDirty=true')+btn('نمای عقب','angle=-.94;bayDirty=true')}</div>`);
 $('panel').scrollTop=scroll;
}
function buildBay(){
 const room=new T.Scene();room.background=new T.Color(0x151c27);
 const dark=new T.MeshStandardMaterial({color:0x252b36,roughness:.6}),red=new T.MeshStandardMaterial({color:0xcf3015}),steel=new T.MeshStandardMaterial({color:0x647080,metalness:.45});
 const wall=texture(2048,768,g=>{
 const grad=g.createLinearGradient(0,0,0,768);grad.addColorStop(0,'#101620');grad.addColorStop(.47,'#596270');grad.addColorStop(.75,'#323e4b');grad.addColorStop(1,'#101621');g.fillStyle=grad;g.fillRect(0,0,2048,768);
 g.fillStyle='#141c27';g.fillRect(0,548,2048,220);g.fillStyle='#e94a20';g.fillRect(0,531,2048,11);
 for(let i=0;i<2048;i+=128){g.fillStyle='#10142177';g.fillRect(i,0,3,768);g.fillStyle='#ffffff15';g.fillRect(i+3,0,2,768)}
 g.fillStyle='#11151b';g.fillRect(665,224,718,544);
 for(let j=242;j<768;j+=14){g.fillStyle='#343d46';g.fillRect(683,j,681,12);g.fillStyle='#69717b';g.fillRect(683,j,681,2)}
 g.font='italic 900 96px Arial';g.fillStyle='#e5effa';g.fillText('SHIFT',210,420);g.fillStyle='#ff5529';g.fillText('//',485,420);g.font='bold 174px Arial';g.fillText('07',1550,494);
 g.font='bold 23px Arial';g.fillStyle='#c8d6e1';g.fillText('P O R T   /   M O T O R W O R K S',210,465);g.fillText('S E R V I C E    B A Y',1545,340);
 for(let j=0;j<80000;j++){g.fillStyle=j%2?'#0002':'#fff1';g.fillRect(Math.random()*2048,Math.random()*768,2,2)}
 });
 const floorMap=texture(1536,1536,g=>{
 const grad=g.createRadialGradient(768,768,180,768,768,800);grad.addColorStop(0,'#697583');grad.addColorStop(.76,'#343c46');grad.addColorStop(1,'#11171e');g.fillStyle=grad;g.fillRect(0,0,1536,1536);
 for(let i=0;i<1536;i+=128){g.fillStyle='#161b2266';g.fillRect(i,0,2,1536);g.fillRect(0,i,1536,2)}
 g.translate(768,768);g.strokeStyle='#cedae2';g.lineWidth=3;g.beginPath();g.arc(0,0,304,0,7);g.stroke();g.strokeStyle='#eb5523';g.lineWidth=8;g.setLineDash([41,7]);g.beginPath();g.arc(0,0,317,0,7);g.stroke();
 for(let i=0;i<240000;i++){g.fillStyle=i%2?'#0002':'#fff1';g.fillRect(Math.random()*1536-768,Math.random()*1536-768,2,2)}
 });
 const floor=new T.Mesh(new T.PlaneGeometry(16,16),new T.MeshStandardMaterial({map:floorMap,roughness:.37,metalness:.25}));floor.rotation.x=-PI/2;room.add(floor);room.reflect=polishedFloor(room,floor);
 const panelMat=new T.MeshBasicMaterial({map:wall});
 for(let i=0;i<4;i++){
 const side=new T.Group();room.add(side);side.rotation.y=i*PI/2;
 box(side,panelMat,0,3,-8,16,6,.1);
 for(const k of [-1,1]){
 box(side,dark,k*3,3,-7.6,.36,6,.6);box(side,0xfff7ea,k*2.88,2,-7.28,.07,3.66,.04);
 box(side,dark,k*4.8,3.98,-7.31,3.7,.18,.49);box(side,0xe4f8ff,k*4.8,3.9,-7.05,3.4,.074,.07);
 box(side,steel,k*6.6,2.65,-7.6,.1,5.3,.12);
 }
 box(side,red,4.75,.58,-6.86,2.4,1.16,.84);box(side,dark,4.75,1.18,-6.86,2.52,.09,.93);
 for(let j=0;j<6;j++)box(side,steel,4.75,.21+j*.16,-6.42,2.25,.028,.045);
 for(let j=0;j<4;j++){let tire=new T.Mesh(new T.TorusGeometry(.36,.14,10,36),dark);tire.rotation.x=PI/2;tire.position.set(-5.1,j*.28+.14,-6.5);side.add(tire)}
 for(let j=-1;j<=1;j++)box(side,0xedf9ff,j*1.25,4.25,-2.6,1.24,.05,.1);
 box(side,0x131820,0,4.8,-3,16,.32,.22);
 }
 room.add(new T.HemisphereLight(0xf1f7ff,0x9097b0,1.35));
 for(const [x,z,c,power] of [[-3,2,0xffffff,78],[3,-3,0xa2cfff,98],[1,4,0xff8f58,45]]){const light=new T.PointLight(c,power,11);light.position.set(x,3.7,z);room.add(light)}
 const env=texture(1024,512,g=>{g.fillStyle='#313742';g.fillRect(0,0,1024,512);g.fillStyle='#89909a';g.fillRect(0,270,1024,242);for(let j=0;j<8;j++){g.fillStyle='#fff';g.fillRect(j*128+8,130,108,14);g.fillRect(j*128+8,170,108,9);g.fillRect(j*128,191,6,74)}});
 env.mapping=T.EquirectangularReflectionMapping;room.environment=env;return room;
}
function renderBay(){
 bay??=buildBay();bayDirty=false;
 const portrait=matchMedia('(orientation: portrait)').matches,w=innerWidth,h=innerHeight;
 const shift=portrait?0:$('panel').getBoundingClientRect().right*.5;
 if(tab===3){rack??=buildRack(bay);rack.group.visible=true;return renderStock(w,h,shift,portrait)}
 if(rack)rack.group.visible=false;
 // Keep the camera inside the room; widen its lens instead of backing through walls.
 const distance=6.1;
 const halfHeight=Math.max(2.96*h/(w-2*shift),(1.63+1.52*sin(pitch))/(portrait?.46:1));
 cam.fov=2*Math.atan(halfHeight/distance)*180/PI;cam.position.set(sin(angle)*distance*cos(pitch),.66+distance*sin(pitch),cos(angle)*distance*cos(pitch));cam.lookAt(0,.66,0);
 cam.setViewOffset(w,h,-shift,portrait?h*.265:0,w,h);
 bay.add(player);player.position.set(0,0,0);player.rotation.set(0,0,0);player.visible=true;player.brake(false);rotateTires(player,0);jets.forEach(j=>j.visible=false);
 try{bay.reflect();renderer.render(bay,cam)}finally{scene.add(player);cam.clearViewOffset()}
}
