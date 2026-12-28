// Repeatable race simulations in a disposable Chromium profile. Reload afterwards.
(()=>{
 const original=localStorage.getItem('neon1'),results=[];
 try{
  save=newProfile();menu();garage(4);save.cash=5000;buyCar(1);
  if(save.car!==0)throw Error('locked car');
  save.open=5;buyCar(1);buyCar(1);if(save.cash!==3900||save.car!==1)throw Error('ownership');
  garage(0);previewColor=12;garage();mixPaint(12,143);confirmColor(12);
  if(save.cash!==2300||save.color!==12||save.mix[12]!==paints[12])throw Error('custom paint');
  for(const [index,motor,gear] of [[0,0,0],[3,2,1],[6,3,2],[8,4,2]])for(const style of ['steady','late','clean']){
   const ranks=[0,0,0,0];let hits=0;
   for(let trial=0;trial<10;trial++){
    stage=index;save={...newProfile(),motor,gear,grip:index>=6?1:0};seed=77+trial*3323;raceNumber=trial;
    start();let lane=-2;keys.g=true;
    for(let step=0;state==='run'&&step<6000;step++){
     if(style!=='steady'&&step%(style==='clean'?3:15)===0){
      const danger=bots.filter(a=>a.active&&a.s-s>=-5&&a.s-s<6+Math.max(0,v-a.v)*(style==='clean'?1.25:.92));
      const safe=l=>danger.every(a=>Math.abs(a.x-l)>2.2);
      if(!safe(lane))lane=[-6,-2,2,6].filter(safe).sort((a,b)=>Math.abs(x-a)-Math.abs(x-b))[0]??lane;
     }
     const error=lane-x-steer*.1*(5+v*.082);
     keys.r=error>.06;keys.l=error<-.06;keys.n=style==='clean'&&v>37&&boost>.01;
     tick(.016);
    }
    if(state!=='end')throw Error('race stalled');
    ranks[bots.slice(0,3).filter(a=>a.s>s).length]++;hits+=contacts;
   }
   results.push([index+1,style,...ranks,hits]);
  }
  return results;
 }finally{if(original===null)localStorage.removeItem('neon1');else localStorage.neon1=original;}
})();