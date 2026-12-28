(()=>{
 const old=localStorage.getItem('neon1'),check=(ok,k)=>{if(!ok)throw Error(k)};
 try{
 save=newProfile();
 for(let i=0;i<3;i++){
  stage=2+i*3;menu();start(true);check(state==='menu','locked');equipKit(i+1);check(save.livery===i,'kit lock');
  save.open=stage+1;atlas();document.querySelector('.duel').click();document.querySelector('#panel .main').click();
  check(duel&&state==='run'&&bots[0].active&&!bots[1].active&&!bots[2].active,'start');
  pause();start(duel);t=3;heat=.55;s=escapeGate()-.1;v=52;x=0;tick(.016);check(heat<.35,'escape');
  t=40;s=stages[stage][2];tick(.016);check(state==='end'&&save.duelBest[i]&&!save.best[stage],'separate record');
  const paid=save.cash;finish(true);check(save.cash===paid,'no duplicate');garage(0);equipKit(i+1);check(liveryID.value===i+1,'kit');
  start(true);t=40;bots[0].s=stages[stage][2];tick(.016);check(state==='end'&&save.cash===paid,'rival wins');
  start(true);t=4;heat=.999;tick(.016);check(state==='end'&&save.cash===paid,'arrest');
 }
 return '3 duels, gates, rewards, liveries, rival wins and arrests';
 }finally{if(old===null)localStorage.removeItem('neon1');else localStorage.neon1=old;stage=0;menu()}
})();