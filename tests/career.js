// Run in an isolated browser profile; reload afterwards.
(async()=>{
 const original=localStorage.getItem('neon1');
 const check=(ok,label)=>{if(!ok)throw Error(label)};
 try{
  save=newProfile();stage=0;menu();eventsMenu();
  check(document.querySelectorAll('.node').length===9,'map nodes');
  for(const src of Object.values(posters)){const img=new Image();img.src=src;await img.decode()}
  for(let i=0;i<9;i++){
   if(i<8){document.querySelectorAll('.node')[i+1].click();check(document.querySelector('.brief .main').disabled,'lock '+i)}
   document.querySelectorAll('.node')[i].click();document.querySelector('.brief .main').click();
   check(state==='run'&&stage===i,'start '+i);
   check(bots[0].burstAt===stages[i][2]*crews[zoneId(i)].burst,'boost '+i);
   t=25;finish(true);check(!!document.querySelector('.assignment')===(i%3===2),'capture '+i);
   menu();eventsMenu();check(document.querySelectorAll('.taken').length===i+1,'progress '+i);
  }
  for(const tabId of [0,1]){garage(tabId);const imgs=[...document.querySelectorAll('.styleItem img')];check(imgs.length===(tabId?11:3),'items');await Promise.all(imgs.map(img=>img.decode()))}
  return '9 stages, 3 captures, 14 item images';
 }finally{if(original===null)localStorage.removeItem('neon1');else localStorage.neon1=original}
})();
