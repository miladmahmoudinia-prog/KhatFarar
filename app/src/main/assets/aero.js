// Local geometry, shared by all five chassis scales.
const hoodMode={value:0};
function buildAero(){
 const nose=new T.Group(),skirts=new T.Group(),flames=new T.Group();
 player.add(nose,skirts,flames);
 const black=new T.MeshStandardMaterial({color:0x151923,metalness:.56,roughness:.33});
 const edge=new T.MeshBasicMaterial({color:0xff5428});
 box(nose,black,0,.143,-2.32,1.38,.09,.25);
 box(nose,edge,0,.133,-2.449,1.38,.016,.012);
 const cone=new T.ConeGeometry(1,1,10);cone.rotateX(Math.PI/2);cone.translate(0,0,.5);
 const plume=new T.MeshBasicMaterial({color:0x268aff,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 const core=plume.clone();core.color.set(0xc8faff);
 for(const k of [-1,1]){
  const corner=new T.Group();corner.position.set(k*.86,.143,-2.20);corner.rotation.y=-k*.57;nose.add(corner);
  box(corner,black,0,0,0,.57,.09,.25);
  box(corner,edge,0,-.01,-.129,.57,.016,.012);
  box(corner,black,k*.24,.074,0,.045,.19,.25).rotation.x=.32;
  box(skirts,black,k*1.084,.143,-.06,.17,.09,1.87);
  box(skirts,edge,k*1.17,.152,-.06,.012,.019,1.86);
  box(skirts,black,k*1.13,.23,.76,.08,.23,.18).rotation.x=.42;
  for(const mat of [plume,core]){
   const jet=new T.Mesh(cone,mat);jet.position.set(k*.74,.303,1.972);flames.add(jet);
  }
 }
 flames.visible=false;
 return {nose,skirts,flames,fire(power,time){
  flames.visible=power>.04;
  if(!flames.visible)return;
  plume.opacity=.63*power;core.opacity=.94*power;
  flames.children.forEach((jet,i)=>{
   const a=i%2?.58:1;
   jet.scale.set(.108*a,.058*a,a*power*(1.08+.16*Math.sin(time*41+(i>>1)*3)));
  });
 }};
}
const aeroItems=[['nose','سپر اسپرت',1,260],['skirts','رکاب اسپرت',2,340],['hood','کاپوت کربنی',4,620]];
function aeroPanel(){
 return '<p>کیت بدنه · فقط ظاهری، مشترک بین همهٔ تیپ‌ها</p>'+aeroItems.map(([key,name,gate,price])=>{
 const o=styleOffer(key,1),active=save[key]===1;
 const label=active?'باز کردن قطعه':o.owned?'نصب رایگان':save.open<gate?`برد مرحلهٔ ${gate} · ${price} سکه`:save.cash<price?`قیمت ${price} · کمبود ${price-save.cash} سکه`:`خرید و نصب · ${price} سکه`;
 return `<div class=row><b>${name}</b>${btn(label,`customize('${key}',${active?0:1})`,active?'on':'',o.locked)}</div>`;
 }).join('');
}
