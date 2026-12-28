'use strict';
// One shared chassis. Each edition has its own proportions, aero kit and drivetrain.
const editions=[
 ['01 / STREET',0,0,0,0,.94,1.06,.94],['02 / SPORT',2,1100,1.8,.55,.98,1.02,.98],
 ['03 / GT',4,2100,3.6,1.1,1,1,1],['04 / RS',6,3200,5.4,1.65,1.025,.97,1.025],
 ['05 / APEX',8,4600,7.2,2.2,1.045,.93,1.06]
];
let showCar=0,draft=null,kit;
function topSpeed(n,id=save.car){return 53+n*4.5+editions[id][3]}
function thrust(n,id=save.car){return 12+n*1.35+save.motor*.5+editions[id][4]}
function buyCar(id){
 const e=editions[id];if(!e||save.open<e[1])return;
 if(!save.cars.includes(id)){
  if(save.cash<e[2])return;
  save.cash-=e[2];save.cars.push(id);
 }
 showCar=save.car=id;store();garage();
}
function dealer(){
 const id=showCar,[name,gate,price]=editions[id],owned=save.cars.includes(id),locked=save.open<gate;
 return `<div class="row models" dir=ltr>${btn('<span class="arrow prev"></span>قبلی',`showCar=${id-1};garage()`,'',!id)}<strong dir=ltr style="flex:2;text-align:center">${name}</strong>${btn('بعدی<span class="arrow"></span>',`showCar=${id+1};garage()`,'',id===editions.length-1)}</div>
 <div class=detail>تیپ ${id+1} از ۵ · ${owned?'در مالکیت شما':price+' سکه'}<br>حداکثر سرعت <b dir=ltr>${Math.round(topSpeed(save.motor,id)*3.6)} km/h</b><br>شتاب اولیه <b dir=ltr>${thrust(save.gear,id).toFixed(2)} m/s²</b><br>ارتقاها بین تیپ‌ها مشترک‌اند.</div><div class=row>${btn(id===save.car?'در حال استفاده':owned?'انتخاب':locked?`قفل · مرحله ${gate} را ببر`:price>save.cash?`کمبود ${price-save.cash} سکه`:`خرید و انتخاب · ${price}`,`buyCar(${id})`,'main',id===save.car||locked||!owned&&price>save.cash)}</div>`;
}
function fitEdition(id){
 if(!kit){
  kit=Array.from({length:4},()=>{const g=new T.Group();player.add(g);return g});
  const satin=new T.MeshStandardMaterial({color:0x171a21,roughness:.31,metalness:.55});
  for(const side of [-1,1]){
   box(kit[0],satin,side*1.05,.172,-.06,.11,.07,1.92);
   box(kit[1],player.paint,side*1.096,.218,-.06,.036,.056,1.86);
   box(kit[1],satin,side*.85,.166,1.82,.36,.06,.18);
   box(kit[2],satin,side*1.105,.23,.85,.05,.18,.31).rotation.x=.58;
   for(let n=0;n<3;n++)box(kit[3],satin,side*(.43+n*.115),.191,1.92,.024,.152,.23).rotation.x=.31;
  }
  box(kit[2],satin,0,.158,-2.03,1.86,.043,.24);
 }
 kit.forEach((g,i)=>g.visible=id>i);
 const e=editions[id];player.scale.set(e[5],e[6],e[7]);
 player.wing.scale.set(.86+id*.055,.66+id*.1,.86+id*.055);
 player.wing.position.set(0,.81*(1-player.wing.scale.y),1.65*(1-player.wing.scale.z));
}
const hues=['آلبالویی','یخی','یاسی','لیمویی','صدفی','سرمه‌ای','لاجوردی','نارنجی','یشمی','تمشکی','تیتانیوم','مس','سفارشی ۱','سفارشی ۲','سفارشی ۳'];
const paintGate=i=>save.owned.includes(i)?0:[0,1,2,4,6,1,2,3,1,2,3,4,5,7,9][i];
const hexColor=n=>'#'+n.toString(16).padStart(6,'0');
function restoreMix(){for(let i=12;i<15;i++)if(Number.isInteger(save.mix[i]))paints[i]=save.mix[i]}
function mixPaint(i,h){
 const color=new T.Color().setHSL(h/360,.88,.5,T.SRGBColorSpace);
 draft=color.getHex();player.paint.color.copy(color);
 if(save.wing===1)player.wingMat.color.copy(color);
 $('sample'+i).style.backgroundColor=hexColor(draft);bayDirty=true;
}
function confirmColor(i){
 if(save.open<paintGate(i)||!save.owned.includes(i)&&save.cash<colorsCost[i])return;
 if(i>=12&&draft!==null)paints[i]=draft;
 paint(i);
}
function palette(i){
 const owned=save.owned.includes(i),price=colorsCost[i],lock=save.open<paintGate(i),current=i===save.color&&draft===null;
 const chips=paints.map((n,j)=>`<button id="sample${j}" aria-label="${hues[j]}" aria-pressed="${i===j}" style="background-color:${hexColor(j===i?draft??n:n)}" class="${j===i?'on':''}" onclick="draft=null;previewColor=${j};garage()">${j===save.color?'✓':j>=12?'✦':''}</button>`).join('');
 const hue=Math.round(new T.Color(draft??paints[i]).getHSL({},T.SRGBColorSpace).h*360);
 return `<div class=chips>${chips}</div><div>${hues[i]} · ${owned?'موجود':price?price+' سکه':'رایگان'}</div>${i>=12?`<input aria-label="طیف رنگ" class=spectrum type=range min=0 max=359 value=${hue} oninput="mixPaint(${i},this.value);document.getElementById('mixApply').disabled=${lock||!owned&&price>save.cash}">`:''}<div class=row><button id=mixApply class=main onclick="confirmColor(${i})" ${current&&i<12||lock||!owned&&price>save.cash?'disabled':''}>${lock?'قفل · برد مرحله '+paintGate(i):current&&i<12?'نصب شده':owned||!price?'ذخیره و نصب':price>save.cash?`کمبود ${price-save.cash} سکه`:'خرید و نصب'}</button>${previewColor!==null?btn('لغو','garage(0)'):''}</div>`;
}
