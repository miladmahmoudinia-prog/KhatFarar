'use strict';
// Independent from cosmetic RNG. Drivers never read player rank or receive catch-up speed.
let raceNumber=0;
function gridDriver(a,i){
 a.s=[0,5.5,5.5][i];a.lane=a.x;a.v=0;a.lateral=0;a.nextMove=.35+i*.18;
 const form=Math.sin(raceNumber*2.7+i*11+stage)*.85;
 a.limit=(duel?[56,63,71][zoneId(stage)]:stages[stage][3])+form-[0,1.15,2.25][i];
 a.power=11.75+stage*.54+i*.53;
 const driver=crews[(zoneId(stage)+i)%3];
 a.paint.color.set(driver.color);a.detail.paint.color.set(driver.color);
 a.burstAt=stages[stage][2]*driver.burst;
}
function driveRival(a,dt){
 const bend=Math.abs(curve(a.s+28)+curve(a.s-12)-2*curve(a.s+8))/400;
 let target=a.limit*(1-Math.min(.085,bend*17));
 if(a.s>a.burstAt&&a.s<a.burstAt+125)target+=6;
 const others=bots.filter(b=>b!==a&&b.active&&b.s-a.s<75&&b.s-a.s>-24);
 if(Math.abs(s-a.s)<75)others.push({x,s,v});
 const obstruct=(b,lane)=>Math.abs(b.x-lane)<2.22||Math.abs(b.lane-lane)<2.22;
 const blocked=others.some(b=>b.s>a.s&&b.s-a.s<12+Math.max(0,a.v-b.v)*1.68&&obstruct(b,a.lane));
 if(t>=a.nextMove&&Math.abs(a.x-a.lane)<.12&&blocked){
  const choices=[a.lane-4,a.lane+4].filter(l=>Math.abs(l)<=6&&others.every(b=>!obstruct(b,l)||b.s-a.s>9+Math.max(0,a.v-b.v)*1.48||a.s-b.s>7+Math.max(0,b.v-a.v)*.85));
  if(choices.length)a.lane=choices[0];
  a.nextMove=t+(choices.length?1.12:.16);
 }
 const shift=clamp((a.lane-a.x)*5,-5,5);
 a.lateral+=(shift-a.lateral)*Math.min(1,dt*10);a.x+=a.lateral*dt;
 for(const b of others){
  const gap=b.s-a.s;
  if(gap<=0||Math.abs(a.x-b.x)>2.08)continue;
  const margin=Math.max(0,gap-5.6);
  target=Math.min(target,b.v+Math.min(margin*2,Math.sqrt(46*margin)));
 }
 a.v+=clamp(target-a.v,-28*dt,a.power*dt*(1-.41*(a.v/a.limit)**2));
 a.s+=a.v*dt;
}
