// Run in the game console on a disposable profile, then reload.
(() => {
 const old=localStorage.getItem('neon1'),oldSeed=seed;
 const results=[];
 try {
  save=newProfile(); seed=77;
  const buy=['','motor','gear','motor','grip','gear','motor','tank','motor'];
  for(stage=0;stage<stages.length;stage++){
   const k=buy[stage];if(k){if(save.cash<cost(k))throw Error('budget '+stage);upgrade(k)}
   start();keys.g=true;let lane=-2;
   for(let step=0;step<6000&&state==='run';step++){
    const danger=bots.filter(a=>a.active&&a.s-s>=-5&&a.s-s<6+Math.max(0,v-a.v)*1.25);
    const safe=l=>danger.every(a=>Math.abs(a.x-l)>2.2);
    if(!safe(lane))lane=[-6,-2,2,6].filter(safe).sort((a,b)=>Math.abs(x-a)-Math.abs(x-b))[0]??lane;
    const error=lane-x-steer*.1*(5+v*.082);
    keys.r=error>.06;keys.l=error<-.06;keys.n=v>37&&boost>.01;
    tick(.016);
   }
   results.push([stage+1,t.toFixed(2),contacts,save.cash,save.open===stage+1]);
   if(save.open!==stage+1)break;
  }
  return results;
 }finally{seed=oldSeed;stage=0;if(old===null)localStorage.removeItem('neon1');else localStorage.neon1=old;}
})();