'use strict';
let duel=false,escapeUntil=0;
function escapeGate(pos=s){
 const d=stages[stage][2];
 return pos<d*.35?d*.35:pos<d*.72?d*.72:0;
}
function duelGap(){
 const gap=bots[0].s-s;
 return `${crews[zoneId(stage)].name} ${Math.round(Math.abs(gap))} متر ${gap>0?'جلوتر':'عقب‌تر'}`;
}
function duelResult(win){
 const n=zoneId(stage),c=crews[n],best=save.duelBest[n],reward=win?(best?180:600+200*n):0;
 if(win){save.duelBest[n]=Math.min(best||Infinity,t).toFixed(2);save.cash+=reward;store()}
 panel(`<h2>${win?'دوئل را بردی!':heat>=1?'دستگیر شدی!':c.name+' زودتر رسید'}</h2>${badge(n)}<p>${duelGap()} · ${t.toFixed(2)} ثانیه</p><p>${win?reward+' سکه'+(!best?' · طرح '+c.name+' آزاد شد':''):'هم از پلیس فرار کن، هم زودتر از رقیب برس.'}</p><div class=row>${btn('تکرار دوئل','start(true)','main')}${btn('طرح بدنه','garage(0)')}${btn('منو','menu()')}</div>`);
}
function duelBrief(i){
 const n=zoneId(i),c=crews[n];
 panel(`<h2>دوئل با ${c.name}</h2>${badge(n)}<p>${c.tip} · ${stages[i][2]} متر</p><p>قبل از ${c.name} به پایان برس و نگذار نوار تعقیب پر شود. با سرعت کافی از دو نقطهٔ گریز عبور کن تا فشار پلیس کم شود.</p><p>${save.duelBest[n]?'رکورد دوئل: '+save.duelBest[n]+' ثانیه · برد دوباره: ۱۸۰ سکه':'اولین برد: طرح '+c.name+' و '+(600+n*200)+' سکه'}</p><div class=row>${btn('شروع دوئل',`pick(${i-stage});start(true)`,'main')}${btn('بازگشت',`atlas(${i})`)}</div>`);
}
const crews=[
 {name:'آذر',zone:'اسکلهٔ غربی',color:'#ff733d',burst:.17,line:'همون اول فاصله می‌گیرم. جا نمونی!',tip:'شتاب زودهنگام'},
 {name:'موج',zone:'جزیرهٔ شرقی',color:'#28ebdf',burst:.5,line:'نیمهٔ راه که رسیدی، آینه رو نگاه کن.',tip:'حمله در میانهٔ مسیر'},
 {name:'سایه',zone:'مرکز شهر',color:'#c387ff',burst:.86,line:'تا خط پایان، هیچ فاصله‌ای امن نیست.',tip:'نیترو در بخش پایانی'}
];
const zoneId=n=>Math.floor(n/3);
const mapPoints=[[115,640],[260,444],[172,168],[527,165],[662,377],[547,624],[922,636],[1034,380],[943,143]];
function badge(n){return `<img class=badge src="${posters['face'+n]}" alt="${crews[n].name}">`}
function assignment(i){
 const n=zoneId(i),c=crews[n],race=stages[i][1]===0;
 return `<div class=assignment style="--tint:${c.color}">${badge(n)}<div><strong>${c.name}</strong> · ${c.zone}<div>${race?c.line:['','زمان ثبت‌شدهٔ گروه را بشکن.','تعقیب را پشت سر بگذار.'][stages[i][1]]}</div></div></div>`;
}
function atlas(i=stage){
 const n=zoneId(i),c=crews[n],locked=i>save.open,done=i<save.open,[name,m,d]=stages[i];
 const nodes=mapPoints.map(([x,y],j)=>`<button class="node ${j<save.open?'taken':j===save.open?'ready':''} ${j===i?'focus':''}" style="left:${x/12}%;top:${y/8}%" aria-label="${stages[j][0]}" onclick="atlas(${j})">${j+1}</button>`).join('');
 panel(`<section class=city style="--tint:${c.color}"><header><strong>فتح بندر · ${Math.floor(save.open/3)} از ۳ محله</strong><small dir=ltr>PORT CITY</small></header><div class=board><div><div class=chart style="background-image:url(${posters.atlas})">${nodes}</div><footer>${crews.map((r,j)=>`<span style="color:${r.color}">${save.open>=3*j+3?'✓ ':''}${r.zone}</span>`).join('')}</footer></div><div class=brief>${badge(n)}<b>${c.name} · ${c.zone}</b><div>${m?modes[m]:c.tip} · ${skyLabel(i)}</div><h3>${i+1} · ${name}</h3>${target(i)}<p>${d} متر · ${done?'بهترین زمان: '+save.best[i]+' ثانیه':locked?'قفل · اول مرحلهٔ '+i+' را ببر':'آمادهٔ شروع'}</p><div class=row>${btn(done?'تکرار':'شروع',`pick(${i-stage});start()`,'main',locked)}${btn('بازگشت','menu()')}</div>${i%3===2?btn(done?'دوئل با '+c.name+(save.duelBest[n]?' ✓':''):'دوئل پس از فتح محله',`duelBrief(${i})`,'duel',!done):''}</div></div></section>`);
}
function territory(first){
 const n=zoneId(stage),c=crews[n];
 return first&&stage%3===2?`<div class=assignment style="--tint:${c.color}">${badge(n)}<strong>محلهٔ ${c.zone} فتح شد!<br>دوئل در نقشه آزاد شد · ${n===2?'تمام بندر در اختیار توست.':'رقیب بعدی: '+crews[n+1].name}</strong></div>`:'';
}
