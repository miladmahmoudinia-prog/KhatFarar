(()=>{
 const old=localStorage.getItem('neon1'),check=(ok,k)=>{if(!ok)throw Error(k)};
 try{
  save=newProfile();stage=0;menu();garage(1);
  for(const [key,,gate,cost] of aeroItems){
   save.open=gate-1;save.cash=cost;customize(key,1);check(!save[key],'locked '+key);
   save.open=gate;save.cash--;customize(key,1);check(!save[key],'funds '+key);
   save.cash++;customize(key,1);check(save[key]&&save.cash===0,'purchase '+key);
   customize(key,0);check(!save[key],'remove');customize(key,1);check(save[key]&&!save.cash,'reinstall');
  }
  save=JSON.parse(localStorage.neon1);menu();start();check(player.aero.nose.visible&&player.aero.skirts.visible&&hoodMode.value===1,'persistence');
  player.aero.fire(1,2);check(player.aero.flames.visible,'nitro');player.aero.fire(0,3);check(!player.aero.flames.visible,'idle');return '3 parts, locks, prices, reinstall, persistence and nitro';
 }finally{if(old===null)localStorage.removeItem('neon1');else localStorage.neon1=old;save=Object.assign(newProfile(),JSON.parse(old||'{}'));stage=0;menu()}
})();
