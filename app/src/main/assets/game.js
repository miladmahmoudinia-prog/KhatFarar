"use strict";
const $ = (id) => document.getElementById(id),
  T = THREE,
  renderer = new T.WebGLRenderer({ canvas: $("view"), antialias: false }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(60, 2, 0.1, 500);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  { sin, cos, PI } = Math;
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cam.aspect < 1 ? 79 : 49;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1920 / innerWidth, 2));
  renderer.setSize(innerWidth, innerHeight, false);
}
resize();
onresize = () => {
  resize();
  draw();
};
let seed = 77;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function texture(w, h, paint) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d"), w, h);
  let t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const nightStage=i=>[0,2,5,6,8].includes(i);
const skyLabel=i=>nightStage(i)?'شب':'روز';
const nightSky=scene.background = texture(1600, 900, (g, w, h) => {
  let a = g.createLinearGradient(0, 0, 0, 490);
  ["#030818", "#112452", "#483972", "#935282"].forEach((c, i) =>
    a.addColorStop(i / 3, c),
  );
  g.fillStyle = a;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 350; i++) {
    g.fillStyle = "#fff9";
    g.fillRect(rnd() * w, rnd() * 250, 1.6, 1.6);
  }
  g.shadowBlur = 55;
  g.shadowColor = "#97ceff";
  g.fillStyle = "#dbf2ff";
  g.beginPath();
  g.arc(940, 135, 32, 0, 7);
  g.fill();
  g.shadowBlur = 0;
  for (let i = 0; i < 3; i++) {
    g.fillStyle = ["#643665", "#382855", "#191b40"][i];
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 10)
      g.lineTo(
        x,
        324 +
          44 * i +
          33 * sin(0.012 * x + i) +
          12 * sin(0.04 * x) +
          rnd() * 13,
      );
    g.lineTo(w, h);
    g.fill();
  }
  // A deterministic skyline, independent of traffic and track generation.
  for(let j=0;j<100;j++){
    const x=j*16,y=315+Math.floor(48*sin(j*12.31)+21*sin(j*2));
    g.fillStyle='#101c36';g.fillRect(x,y,17,h-y);
    if(j%5===0){g.fillRect(x+7,y-28,2,28);g.fillStyle='#ff557d';g.fillRect(x+7,y-29,2,3)}
    for(let a=2;a<15;a+=4)for(let b=y+5;b<435;b+=6){
      if(sin(a*32+b*5+j)>.46){g.fillStyle=j%3?'#8acfff88':'#ffc58caa';g.fillRect(x+a,b,2,2)}
    }
  }
});
const skyLight=new T.HemisphereLight(0xd6e6ff, 0x504946, .77);
scene.fog = new T.FogExp2(0xc9ad99, 0.008);
scene.add(skyLight);
let sun = new T.DirectionalLight(0xffcb99, 2.1);
sun.position.set(4, 3, -8);
scene.add(sun);
const cube = new T.BoxGeometry(),
  flat = (c) => new T.MeshBasicMaterial({ color: c }),
  mats = {};
function box(parent, c, x, y, z, w, h, d) {
  let mat = c.isMaterial ? c : (mats[c] ??= flat(c));
  let a = new T.Mesh(cube, mat);
  a.position.set(x, y, z);
  a.scale.set(w, h, d);
  parent.add(a);
  return a;
}
const glowTex = texture(128, 128, (g) => {
  let a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  a.addColorStop(0, "white");
  a.addColorStop(0.22, "#ffffff65");
  a.addColorStop(1, "#fff0");
  g.fillStyle = a;
  g.fillRect(0, 0, 128, 128);
});
function glow(p, c, x, y, z, w, h) {
  let s = new T.Sprite(
    new T.SpriteMaterial({
      map: glowTex,
      color: c,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  s.scale.set(w, h, 1);
  s.position.set(x, y, z);
  p.add(s);
  return s;
}
function pavement(p, t, x, z, w, d, opacity) {
  let a = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: glowTex,
      color: t,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
  a.position.set(x, 0.026, z);
  a.rotation.x = -PI / 2;
  p.add(a);
  return a;
}
const asphalt = texture(512, 512, (g, w, h) => {
  g.fillStyle = "#242338";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 38000; i++) {
    g.fillStyle = rnd() > 0.5 ? "#9495c21c" : "#00031a2c";
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 6);
  }
  for (let i = 0; i < 4; i++) {
    let a = g.createLinearGradient(128 * i, 0, 128 * i + 128, 0);
    a.addColorStop(0, "#0000");
    a.addColorStop(0.5, "#8877af33");
    a.addColorStop(1, "#0000");
    g.fillStyle = a;
    g.fillRect(128 * i, 0, 128, h);
  }
});
const windows = facade(), film=filmCamera(), spray=sprayRig();
const cement=surface('wall');cement.colorSpace=T.SRGBColorSpace;
const barrier=new T.MeshBasicMaterial({map:cement,color:0x838999});
const rail=new T.MeshStandardMaterial({color:0x9399a4,metalness:.62,roughness:.38});
const direction=new T.MeshBasicMaterial({map:texture(1024,256,g=>{
 g.fillStyle='#0b4946';g.fillRect(0,0,1024,256);g.strokeStyle='#dde8de';g.lineWidth=8;g.strokeRect(10,10,1004,236);
 g.fillStyle='#f3f4eb';g.font='bold 76px Arial';g.fillText('Port District',55,106);g.font='48px Arial';g.fillText('East Expressway',56,190);
 g.font='bold 138px Arial';g.fillText('↑   ↑',689,164);
})});
windows.wrapS=windows.wrapT=T.RepeatWrapping;
windows.anisotropy=4;
const roadMat=wetTrack();
const towers=[0xd8dce0,0xa8bdc5,0xccb292,0x78848e].map(towerGlass);
const bridge=new T.MeshStandardMaterial({map:cement,color:0x918b80,roughness:.91});
const girder=new T.MeshStandardMaterial({color:0x454b4b,roughness:.72});
// Each strip follows the local tangent; the camera stays in a small coordinate space.
const strips = [];
for (let i = 0; i < 36; i++) {
  let p = new T.Group();
  scene.add(p);
  strips.push(p);
  box(p, roadMat, 0, -0.11, 0, 16, 0.22, 12.19);
  if(i===8||i===27){
    box(p,bridge,0,7.8,0,80,.74,10);
    for(let z=-4;z<=4;z+=2){
      box(p,girder,0,7,z,79,.91,.19);
      box(p,girder,0,6.55,z,79,.12,.62);
    }
    for(let side of [-1,1]){
      box(p,bridge,side*10,2.68,0,1.75,6.6,4.6);
      box(p,bridge,side*10,6,0,2.6,.99,9.4);
      box(p,bridge,0,8.49,side*4.86,80,.69,.28);
      box(p,rail,0,9.11,side*4.86,80,.12,.1);
      for(let j=-30;j<=30;j+=3)box(p,rail,j,8.95,side*4.86,.08,.42,.09);
    }
    pavement(p,0x0a0c10,0,0,43,23,.78);
  }
  if(i%12===4){
    for(let side of [-1,1])box(p,rail,side*8,3.6,0,.29,7.2,.32);
    for(let y of [5.56,6.84])box(p,rail,0,y,0,16,.18,.27);
    for(let j=-7;j<=7;j++)box(p,rail,j,6.2,0,.08,1.68,.085).rotation.z=(j%2?.69:-.69);
    box(p,direction,2.9,6.3,.24,7.3,1.82,.12);
  }
  for (let x of [-4, 0, 4]) box(p, 0xbab7ae, x, 0.006, 0, 0.13, 0.012, 4.7);
  for (let k of [-1, 1]) {
    let neon = 0xffe3b8;
    box(p, 0xe7c98a, k * 7.45, 0.012, 0, 0.14, 0.02, 12.15);
    box(p, barrier, k*8,.37,0,.46,.74,12.2);
    box(p, rail,k*8,.95,0,.18,.16,12.21);
    for(let z of [-4,0,4]){
      box(p,rail,k*8,.82,z,.1,.25,.13);
      box(p,0xff9d37,k*7.72,.55,z,.095,.12,.08);
    }
    if (i % 2 === 0 && i!==8) {
      box(p, rail,k*8.1,3.65,0,.12,7.3,.12);
      box(p,rail,k*7.18,7.37,0,2,.09,.11).rotation.z=-k*.16;
      box(p,0x343a40,k*6.06,7.55,0,.98,.15,.32);
      box(p,neon,k*6.06,7.47,0,.86,.04,.28);
      glow(p,neon,k*6.06,7.45,0,2.9,1.22);
      pavement(p,neon,k*6.7,0,4,17,.14);
    }
    let h = 7 + rnd() * 42,
      z = rnd() * 6,
      x = k * (19 + rnd() * 34);
    const width=8+rnd()*9, style=(i+(k>0?1:0))%4;
    if(Math.abs(i-8)<1||i===27)continue;
    box(p,towers[style],x,h*.5-4,z,width,h,11);
    if(style===1){
      for(let y=2;y<h-4;y+=3.4)box(p,0x46454a,x,y,z,width+.24,.26,11.2);
    }else if(style===3){
      for(let j=-2;j<=2;j++)box(p,0x283440,x+j*width*.245,h*.5-4,z+5.5,.18,h,.2);
      box(p,0x283440,x,h-4,z,width+.4,.42,11.3);
    }
    if(i%3===0)box(p,0x333c48,x,h-3,z,6,2.2,5);
  }
}
buildDistrict();
// Batch the repeating roadside geometry by material.
const batches = new Map();
for (const p of strips)
  for (const child of [...p.children])
    if (child.geometry === cube) {
      let mat = child.material;
      if (!batches.has(mat)) batches.set(mat, []);
      child.updateMatrix();
      batches.get(mat).push({ p, local: child.matrix });
      p.remove(child);
    }
for (const [mat, list] of batches) {
  list.mesh = new T.InstancedMesh(cube, mat, list.length);
  list.mesh.frustumCulled = false;
  scene.add(list.mesh);
}
const matrix = new T.Matrix4();
const trees=boulevard(strips);
function batch() {
  for (let p of strips) p.updateMatrix();
  trees();
  for (let list of batches.values()) {
    list.forEach(({ p, local }, i) =>
      list.mesh.setMatrixAt(i, matrix.multiplyMatrices(p.matrix, local)),
    );
    list.mesh.instanceMatrix.needsUpdate = true;
  }
}
function car(color, full) {
  let p = new T.Group();
  scene.add(p);
  let paint = (p.paint = new T.MeshStandardMaterial({color,metalness:.53,roughness:.25,envMapIntensity:1.55,side:T.DoubleSide}));
  // Faceted body built from longitudinal cross-sections.
  function loft(rows, mat) {
    let verts = [];
    let prev;
    for (let [z, w, low, hi] of rows) {
      let ring = [
        [-w, low, z],
        [-w, hi - 0.115, z],
        [-w * 0.83, hi, z],
        [w * 0.83, hi, z],
        [w, hi - 0.115, z],
        [w, low, z],
      ];
      if (prev)
        for (let i = 0; i < 6; i++) {
          let j = (i + 1) % 6;
          verts.push(
            ...prev[i],
            ...ring[i],
            ...prev[j],
            ...prev[j],
            ...ring[i],
            ...ring[j],
          );
        }
      for (let i = 1; i < 5; i++)
        if (!prev || z === rows.at(-1)[0])
          verts.push(...ring[0], ...ring[i], ...ring[i + 1]);
      prev = ring;
    }
    let geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geo.computeVertexNormals();
    mat.side = T.DoubleSide;
    p.add(new T.Mesh(geo, mat));
  }
  loft(
    [
      [-2.21, 0.91, 0.18, 0.53],
      [-1.36, 1.04, 0.15, 0.81],
      [0, 0.99, 0.17, 0.76],
      [1.26, 1.1, 0.18, 0.91],
      [2.04, 1.01, 0.24, 0.82],
    ],
    paint,
  );
  loft(
    [
      [-1.32, 0.91, 0.61, 0.72],
      [-0.42, 0.8, 0.68, 1.23],
      [0.42, 0.78, 0.69, 1.27],
      [1.57, 0.89, 0.71, 0.86],
    ],
    new T.MeshPhongMaterial({ color: 0x101933, specular: 0x939aff }),
  );
  box(p, paint, 0, 1.253, 0.05, 1.32, 0.052, 0.86);
  box(p, 0x090d19, 0, 0.57, 2.048, 1.99, 0.29, 0.05);
  box(p, 0x090a12, 0, 0.226, 2.02, 1.94, 0.21, 0.2);
  pavement(p, 0x030311, 0, 0, 4, 7, 0.95);
  for (let k of [-1, 1]) {
    for (let z of [-1.38, 1.36]) {
      let wheel = new T.Mesh(
        new T.CylinderGeometry(0.346, 0.346, 0.33, 16),
        flat(0x090a13),
      );
      wheel.rotation.z = PI / 2;
      wheel.position.set(k * 0.91, 0.35, z);
      p.add(wheel);
      if (full) {
        let hub = new T.Mesh(
          new T.CylinderGeometry(0.215, 0.215, 0.03, 12),
          flat(0x756983),
        );
        hub.rotation.z = PI / 2;
        hub.position.set(k * 1.082, 0.35, z);
        p.add(hub);
      }
    }
    box(p, 0xff234d, k * 0.61, 0.64, 2.085, 0.68, 0.08, 0.03);
    box(p, 0xffcebc, k * 0.61, 0.662, 2.102, 0.63, 0.023, 0.01);
    glow(p, 0xff103d, k * 0.64, 0.62, 2.16, 1.55, 0.62);
    if (full) {
      pavement(p, 0xff1246, k * 0.75, 2.7, 1.1, 4, 0.56);
      box(p, 0x0b101c, k * 0.69, 0.97, 1.79, 0.06, 0.29, 0.22);
      box(p, paint, k * 1.04, 0.89, -0.47, 0.24, 0.13, 0.18);
      box(p, 0x737686, k * 0.76, 0.25, 2.16, 0.29, 0.15, 0.16);
      box(p, 0x020414, k * 0.76, 0.25, 2.25, 0.23, 0.11, 0.05);
    }
  }
  if (full) {
    box(p, 0x121321, 0, 1.124, 1.78, 2.36, 0.071, 0.33);
    box(p, paint, 0, 1.14, 1.95, 2.35, 0.034, 0.03);
    for (let x = -3; x <= 3; x++)
      box(p, 0x272a3a, x * 0.161, 0.196, 2.11, 0.035, 0.18, 0.22);
    for (let j = 0; j < 4; j++)
      box(
        p,
        0x171c31,
        0,
        1.23 - j * 0.074,
        0.62 + j * 0.206,
        1.41,
        0.035,
        0.085,
      );
    box(p, 0xffe8cb, 0, 0.55, 2.09, 0.34, 0.104, 0.018);
  }
  return p;
}
const player = studioCar(),
  jets = [-1, 1].map((k) =>
    glow(player, 0xffac6a, k * 0.74, 0.303, 1.974, .29, .135),
  );
const bots = [
  0x53657a, 0xd29431, 0xc7c9cb, 0xaaaac0, 0x5667ab, 0xe1e4ef, 0x971b36,
  0x474761, 0xe38f41,
].map((c,i) => {
 const bot=car(c,false);
 if(i<3){
  bot.detail=rival(c);bot.detail.scale.set(.92+i*.023,1.02-i*.045,.94+i*.02);
  bot.detail.children[player.children.indexOf(player.wing)].visible=i!==2;
  bot.detail.paint.roughness=.17+.065*i;
 }
 else if(i%3===0){
  box(bot,0x44505b,0,1.34,.47,1.75,.53,2.53);
  box(bot,0x121c25,0,1.37,1.75,1.53,.36,.035);
  for(let k of [-1,1])box(bot,rail,k*.72,1.65,.51,.06,.09,2.1);
 }else if(i%3===1)bot.scale.set(.92,.92,.89);
 dressTraffic(bot,i);
 return bot;
});
const police = car(0x152247, false);
dressTraffic(police,9);
box(police, 0xeeeeff, 0, 0.72, -1.54, 1.56, 0.08, 0.61);
box(police, 0x101423, 0, 1.31, 0, 1.26, 0.08, 0.26);
const lamps = [-1, 1].map((k) => {
  let c = k < 0 ? 0x238aff : 0xff1624;
  box(police, c, k * 0.34, 1.4, 0, 0.55, 0.12, 0.26);
  return glow(police, c, k * 0.34, 1.49, 0, 3, 1.7);
});
const gate = new T.Group();
scene.add(gate);
for (let k of [-1, 1]) box(gate, 0x4fffee, k * 7.8, 3, 0, 0.25, 6, 0.5);
for (let j = 0; j < 2; j++)
  for (let i = 0; i < 32; i++)
    box(
      gate,
      (i + j) % 2 ? 0xffffff : 0x060614,
      i * 0.5 - 7.75,
      5 + j * 0.5,
      0,
      0.5,
      0.5,
      0.4,
    );
const stages = [
  ["بندر آفتاب", 0, 1400, 51.6],
  ["آخرین خروجی", 1, 1700, 40],
  ["خط قرمز", 2, 1900, 43],
  ["پل شرقی", 0, 2100, 61],
  ["وقت اضافه", 1, 2300, 45],
  ["خاموشی", 2, 2600, 45],
  ["حلقهٔ شهر", 0, 2900, 66],
  ["تا سپیده", 1, 3200, 55],
  ["تاج بندر", 0, 3600, 70.5],
];
const paints = [0xbc2011,0x28ded2,0x9970ff,0xfddd30,0xf7f7ff,0x152033,0x1570ff,0xff5014,0x168554,0xea1867,0xa4b2cc,0xc98a40,0x7228fe,0x17ceaa,0xff3088];
const prices={motor:[450,850,1450,2300],gear:[330,610,960,1540],grip:[260,500,800,1300],tank:[350,670,1080,1750],brakes:[220,420,710,1100]};
const colorsCost=[0,390,580,820,1250,190,310,420,240,340,490,690,1600,2300,3200];
function newProfile(){return {nose:0,skirts:0,hood:0,duelBest:[],livery:0,styles:[],car:0,cars:[0],mix:{},arrows:false,rim:0,finish:0,wing:0,neon:0,open:0,cash:0,motor:0,tank:0,brakes:0,gear:0,grip:0,color:0,owned:[0],best:[],auto:false,tilt:false,sensitivity:1};}
let save=newProfile();
try {
  Object.assign(save, JSON.parse(localStorage.neon1 || "{}"));
} catch (e) {}
restoreMix();
for(const k of ['rim','wing','finish','neon'])if(save[k]&&!save.styles.includes(k+save[k]))save.styles.push(k+save[k]);
if(!save.owned.includes(save.color))save.owned.push(save.color);
let storageOK = true;
function store() {
  try {
    localStorage.neon1 = JSON.stringify(save);
  } catch (e) {
    storageOK = false;
  }
}
let stage = Math.min(8, save.open),
  state = "menu",
  s = 0,
  x = 0,
  v = 0,
  t = 0,
  boost = 1,
  steer = 0,
  hit = 0,
  heat = 0,
  keys = {},
  nitro = false;
function panel(html) {
  $('ui').classList.toggle('hub',state==='menu');
  $('ui').classList.toggle('bay',state==='garage');
  $("dash").hidden = true;
  $("ui").style.display = "flex";
  $('panel').scrollTop=0;
  $("panel").innerHTML = html + (!storageOK ? "ذخیره‌سازی در دسترس نیست" : "");
  clearKeys();
}
function btn(name, action, cls = "", disabled = false) {
  return `<button class="${cls}" onclick="${action}" ${disabled ? "disabled" : ""}>${name}</button>`;
}
function target(i=stage) {
  let [, m, d, a] = stages[i];
  return [
    `از هر سه رقیب جلو بزن`,
    `زیر ${a} ثانیه تمام کن`,
    "قبل از پُر شدن نوار تعقیب فرار کن",
  ][m];
}
const modes=['رقابت خیابانی','رکورد زمانی','فرار از پلیس'];
function eventsMenu(){atlas()}
function menu() {
  duel=false;
  state = "menu";
  reset();
  let [name, m, d] = stages[stage];
  panel(
    `<header dir=ltr><small>PORT CITY / 1.2.1</small><b dir=rtl>${save.cash} سکه</b></header>
    <h1 dir=rtl style="letter-spacing:normal;line-height:1.35;font-family:Tahoma,sans-serif">خط <i>فرار</i></h1>
    <div class=track>${stages.map((_,i)=>`<span class="${i===stage?'active':i<save.open?'done':''}"></span>`).join('')}</div>
    ${assignment(stage)}<article><header><strong>${stage+1} · ${name}</strong><i>${modes[m]} · ${skyLabel(stage)}</i></header><p>${target()}</p>
    <div><span>${d} متر</span><span>رکورد: ${save.best[stage]?save.best[stage]+' ثانیه':'—'}</span><span dir=ltr>${editions[save.car][0]}</span></div></article>
    <div class=row>${btn('شروع مسابقه','start()','main')}${btn('نقشهٔ مراحل','eventsMenu()')}</div>
    <div class=row>${btn('گاراژ و نمایشگاه','garage()')}${btn('تنظیمات کنترل','settings()')}</div>
    <footer><span>${save.auto?'گاز خودکار':'گاز را نگه دار'} · ${save.tilt?'فرمان حرکتی':save.arrows?'دکمه‌های جهت':'فرمان لمسی'}</span><span>دریفت: ترمز در پیچ</span></footer>`,
  );
}
function pick(d) {
  if (stage + d < 0 || stage + d >= stages.length || stage + d > save.open)
    return;
  stage += d;
  menu();
}
function cost(k) {
  return prices[k][save[k]];
}
function partGate(k){return [1,3,5,7][save[k]]??0}
function upgrade(k) {
  if (save.open>=partGate(k) && save[k] < 4 && save.cash >= cost(k)) {
    save.cash -= cost(k);
    save[k]++;
    store();
    garage();
  }
}
function paint(i) {
  if(!Number.isInteger(i)||i<0||i>=paints.length||save.open<paintGate(i))return;
  if(!save.owned.includes(i)){
    if(save.cash<colorsCost[i])return;
    save.cash-=colorsCost[i];save.owned.push(i);
  }
  player.paint.color.set(paints[i]);
  if(i>=12){save.mix[i]=paints[i];draft=null;}
  save.color = i;
  store();
  garage();
}
let axis=0,center=0,lastMotion=-Infinity,nativeAt=-Infinity;
function sampleTilt(g,native=false){
  const now=performance.now();
  if(!Number.isFinite(g)||(!native&&now-nativeAt<700))return;
  if(native)nativeAt=now;
  axis=now-lastMotion>700?g:axis*.65+g*.35;lastMotion=now;
}
window.addEventListener('devicemotion',e=>{
  const a=e.accelerationIncludingGravity;
  if(a?.x==null||a.y==null)return;
  const angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
  sampleTilt(-(a.x*Math.cos(angle)-a.y*Math.sin(angle))/9.81);
});
function motionOK(){return performance.now()-lastMotion<700;}
function wheel(){
  if(helmId!==null)return turn;
  if(keys.r||keys.l)return +!!keys.r- +!!keys.l;
  if(!save.tilt||!motionOK())return 0;
  const g=axis-center;
  return Math.sign(g)*clamp((Math.abs(g)-.035)*3.25*save.sensitivity,0,1);
}
async function chooseTilt(){
  try{
    if(window.DeviceMotionEvent?.requestPermission && await DeviceMotionEvent.requestPermission()!=='granted')throw Error();
    save.tilt=true;center=motionOK()?axis:0;store();settings();
  }catch{save.tilt=false;store();settings('اجازهٔ حسگر داده نشد.');}
}
function settings(note=''){
  state='settings';
  panel(`<h2>کنترل رانندگی</h2><div class=row>${btn('گاز دستی','save.auto=false;store();settings()',save.auto?'':'on')}${btn('گاز خودکار','save.auto=true;store();settings()',save.auto?'on':'')}</div><div class=row>${btn('فرمان گرد','save.arrows=false;save.tilt=false;store();settings()',!save.tilt&&!save.arrows?'on':'')}${btn('دکمه‌ها','save.arrows=true;save.tilt=false;store();settings()',!save.tilt&&save.arrows?'on':'')}${btn('کج کردن گوشی','chooseTilt()',save.tilt?'on':'')}</div>${save.tilt?`گوشی را افقی و صاف نگه دار و مرکز را تنظیم کن.<div class=row>${btn('تنظیم مرکز','if(motionOK())center=axis')}${btn('حساسیت: '+save.sensitivity,'save.sensitivity=save.sensitivity===1?1.5:save.sensitivity===1.5?.7:1;store();settings()')}</div><p id=motion></p>`:note}<p>نیترو: همراه گاز، بالای ۶۵ کیلومتر بر ساعت. با دریفت شارژ بگیر.</p>${btn('بازگشت','menu()','main')}`);
}
let slide = 0,pressure=0,contacts=0,near=0,driftTime=0,wall=false;
function reset() {
  escapeUntil=0;
  pressure=contacts=near=driftTime=0;wall=false;
  slide = 0;
  const night=nightStage(stage);
  skyLight.intensity=night?.39:.77;
  skyLight.color.set(night?0x8abaff:0xd6e6ff);
  scene.fog.color.set(night?0x213052:[0xb8aaa1, 0x8597a1, 0x9b8680][stage % 3]);
  sun.color.set(night?0x97adff:[0xffdec5, 0xc5dcf6, 0xffc69d][stage % 3]);
  s = v = steer = hit = heat = 0;
  x = state === "menu" ? 0 : -2;
  t = -2;
  boost = 1;
  nitro = false;
  fitEdition(save.car);
  applyStyle();
  player.paint.color.set(paints[save.color]);
  bots.forEach((a, i) => {
    a.s = i < 3 ? 10 + i * 10 : 100 + (i - 3) * 71;
    a.x = [-6, 2, 6][i] ?? (i % 4) * 4 - 6;
    a.active = i >= 3 || (duel ? i===0 : stages[stage][1] === 0);
    a.passed=false;
    if(i<3)gridDriver(a,i);else a.v=20+i;
  });
}
function start(challenge=false) {
  if(challenge && (stage%3!==2 || save.open<=stage))return;
  duel=challenge===true;
  raceNumber++;
  state = "run";
  reset();
  resume();
}
function resume() {
  state = "run";
  $("ui").style.display = "none";
  $("dash").hidden = false;
  clearKeys();
}
function pause() {
  if (state !== "run") return;
  state = "paused";
  instruments(false);
  panel(
    `<h2>توقف مسابقه</h2><div class=row>${btn("ادامه", "resume()", "main")}${btn("شروع مجدد", "start(duel)")}${btn("خروج", "menu()")}</div>`,
  );
}
function finish(win) {
  if(state!=='run')return;
  state = 'end';
  if(duel)return duelResult(win);
  const first=win&&stage===save.open,record=win&&save.best[stage]&&t<Number(save.best[stage])-.1;
  const rank=1+bots.slice(0,3).filter(a=>a.s>s).length;
  const base=240+stage*65;
  const place=!win&&s>=stages[stage][2]&&stages[stage][1]===0?[0,0,.45,.25,.1][rank]:0;
  const items=win?{'برد':base,'اولین برد':first?300+stage*45:0,'بدون برخورد':contacts?0:120,'رکورد جدید':record?80:0,'سبقت نزدیک':Math.min(near,6)*25,'دریفت':Math.floor(Math.min(driftTime,5)*15)}:{['رتبه '+rank]:Math.floor(base*place)};
  const reward=Object.values(items).reduce((a,b)=>a+b,0);
  save.cash+=reward;
  if (win) {
    save.open = Math.max(save.open, stage + 1);
    save.best[stage] = Math.min(save.best[stage] || Infinity, t).toFixed(2);
  }
  store();
  panel(
    `<h2>${win ? (stage === 8 ? "قهرمان بندر شدی!" : "مرحله تمام شد") : "این بار نشد!"}</h2>${territory(first)}<p>${target()}</p><p>${Object.entries(items).filter(([,n])=>n).map(([label,n])=>`${label}: ${n}`).join(' · ')}</p><p>زمان: ${t.toFixed(2)} ثانیه · برخورد: ${contacts}<br><b>جایزه: ${reward} سکه · موجودی: ${save.cash}</b></p><div class=row>${btn('گاراژ','garage()')}${win && stage < 8 ? btn("مرحله بعد", "pick(1)", "main") : ""}${btn("تلاش دوباره", "start()")}${btn("منو", "menu()")}</div>`,
  );
}
function clearKeys() {
  releaseHelm();
  keys = {};
  document
    .querySelectorAll("[data-k]")
    .forEach((b) => b.classList.remove("on"));
}
for (let b of document.querySelectorAll("[data-k]")) {
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    keys[b.dataset.k] = true;
    b.classList.add("on");
  };
  b.onlostpointercapture =
    b.onpointercancel =
    b.onpointerup =
      () => {
        keys[b.dataset.k] = false;
        b.classList.remove("on");
      };
}
const codes = {
  ArrowUp:'g', KeyW:'g',
  ArrowLeft: "l",
  ArrowRight: "r",
  ArrowDown: "b",
  Space: "n",
  KeyA: "l",
  KeyD: "r",
  KeyS: "b",
};
onkeydown = (e) => {
  if(e.code==='KeyC'&&!e.repeat&&state==='run')interior=!interior;
  if(e.code==='KeyM'&&!e.repeat&&state==='run')soundSwitch();
  if (e.code === "Escape") return pause();
  let k = codes[e.code];
  if (k) {
    e.preventDefault();
    keys[k] = true;
  }
};
onkeyup = (e) => (keys[codes[e.code]] = false);
onblur = pause;
document.onvisibilitychange = () => {
  if (document.hidden) pause();
};
function curve(q) {
  return (13 + stage) * sin(q / 101) + 8 * sin(q / 68 + stage);
}
function tick(dt) {
  let [, mode, d, goal] = stages[stage];
  if(duel){mode=2;goal=[43,45,48][zoneId(stage)]}
  t += dt;
  if (t < 0) return;
  hit = Math.max(0, hit - dt);
  const input=wheel(), throttle=save.auto||keys.g;
  const drifting=keys.b && v>25 && !hit && Math.abs(x)<6.6 && Math.abs(input)>.45;
  if(drifting)driftTime+=dt;
  slide+=((drifting?input:0)-slide)*Math.min(1,dt*6);
  nitro=!!(throttle&&keys.n&&boost>.005&&!keys.b&&v>=65/3.6&&!hit);
  pressure+=((nitro?1:0)-pressure)*(1-Math.exp(-dt*(nitro?4:7)));
  boost=clamp(boost+dt*(nitro?-.34/(1+save.tank*.22):drifting?.19:!keys.n&&v>20?.012:0),0,1);
  const top=topSpeed(save.motor)+pressure*15;
  const drive=thrust(save.gear)*(1-.43*(v/top)**2)+pressure*6;
  const accel=keys.b?(drifting?-12:-30-save.brakes*3.5):!throttle?-1.4-.0013*v*v:v>top?-6:drive;
  v=clamp(v+dt*accel,0,Math.max(top,v));
  steer += (input-steer)*Math.min(1,dt*(8+save.grip));
  let bend = curve(s + 1) + curve(s - 1) - 2 * curve(s);
  x +=
    dt *
    (slide * 2.5 + steer * (5 + v * 0.082) - bend * v * v * (0.35-save.grip*.035)) *
    Math.min(1, v / 7);
  if(Math.abs(x)<6.6)wall=false;
  if (Math.abs(x) > 6.85) {
    if(!wall)contacts++;
    wall=true;
    v = Math.max(0, v - dt * 26);
    x = clamp(x, -6.85, 6.85);
  }
  s += v * dt;
  for (let [i, a] of bots.entries()) {
    if (!a.active) continue;
    if(i<3)driveRival(a,dt);else a.s+=dt*a.v;
    if (i >= 3 && a.s < s - 15) {
      a.s = Math.max(...bots.slice(3).map((o) => o.s)) + 49 + rnd() * 38;
      a.passed=false;
      a.x = 4 * Math.floor(4 * rnd()) - 6;
    }
    const gap=Math.abs(a.x-x);
    if(!a.passed&&s>a.s+4){
      if(!hit&&gap>=2.04&&gap<2.95&&v>a.v+5)near++;
      a.passed=true;
    }
    if (Math.abs(a.s - s) < 4 && Math.abs(a.x - x) < 2.04 && !hit) {
      contacts++;a.passed=true;
      if(i<3){
        if(s>=a.s){a.v*=.66;v*=.91}else{a.v*=.91;v*=.66}
        const side=x>=a.x?1:-1;
        a.x=clamp(x-2.15*side,-6.85,6.85);
        x=clamp(a.x+2.15*side,-6.85,6.85);
      }else v*=.59;
      hit = 1;
      heat += 0.17;
    }
  }
  if (mode === 2) {
    heat = clamp(heat + dt * (goal - v) * 0.0027, 0, 1);
    const checkpoint=escapeGate(s-v*dt);
    if(checkpoint && s-v*dt<checkpoint && s>=checkpoint && v>=goal){
      heat=Math.max(0,heat-.22);escapeUntil=t+1.4;
    }
    if (heat >= 1) return finish(false);
  }
  if (mode === 1 && t > goal) return finish(false);
  if(duel && (s>=d || bots[0].s>=d))return finish(s>bots[0].s);
  if (s >= d) finish(mode !== 0 || bots.slice(0, 3).every((a) => a.s < s));
}
function draw() {
  if(state==='garage')return renderBay();
  let preview = ['menu','garage','settings'].includes(state);
  let slope = (curve(s + 1) - curve(s - 1)) / 2,
    base = curve(s),
    off = (q) => curve(q) - base - slope * (q - s),
    yaw = (q) => -Math.atan((curve(q + 1) - curve(q - 1)) / 2 - slope);
  for (let [i, p] of strips.entries()) {
    let q = i * 12 + 432 * Math.ceil((s - 42 - i * 12) / 432);
    p.position.set(off(q), 0, s - q);
    p.rotation.y = yaw(q);
    p.scale.z = Math.sqrt(1 + Math.tan(p.rotation.y) ** 2);
  }
  batch();
  let [, mode, d, goal] = stages[stage];
  if(duel)mode=2;
  gate.visible = d - s < 230;
  gate.position.set(off(d), 0, s - d);
  gate.rotation.y = yaw(d);
  for (let a of bots) {
    a.visible = a.active && a.s > s - 4 && a.s < s + 260;
    a.position.set(off(a.s) + a.x, 0, s - a.s);
    a.rotation.y = yaw(a.s)-Math.atan2(a.lateral||0,Math.max(19,a.v));
    if(a.detail){
      a.detail.visible=a.visible && a.s-s<50;
      if(a.detail.visible){rotateTires(a.detail,a.s);a.visible=false;a.detail.position.copy(a.position);a.detail.rotation.copy(a.rotation)}
    }
  }
  police.visible = mode === 2 && !preview && heat > 0.06;
  police.position.set(x + (x > 0 ? -1 : 1) * 2.32, 0, 5.6 - heat * 6);
  lamps.forEach((a, i) => (a.visible = sin(t * 16) > 0 === !!i));
  const cabin=state==='run'&&interior,wet=stage%3!==2;
  player.visible=!cabin;
  rotateTires(player,s);
  const bounce=Math.min(1,v/28)*(.006*sin(s*.55)+.003*sin(s*1.45));
  player.position.set(x,bounce,0);
  const cover=Math.min(Math.abs(strips[8].position.z),Math.abs(strips[27].position.z));
  const night=nightStage(stage);
  sun.intensity=(night?.65:2.1)*clamp((cover-3)/5,.11,1);
  scene.background=night||!streetLight.day?nightSky:streetLight.day;
  scene.background.offset.x=(scene.background===nightSky?0:.441)+slope*.09;
  roadMat.uniforms.headlights.value.set(x,steer*.11+slide*.31,night?1:0);
  roadMat.uniforms.rainFilm.value=wet?1:.055;
  player.rotation.y = -steer * 0.11 - slide * 0.31;
  player.rotation.z = -steer * 0.035;
  player.rotation.x=preview?0:(keys.b&&v>1?.013:-pressure*.009)+.002*sin(s*.55)*Math.min(1,v/40);
  player.aero.fire(preview?0:pressure,t);
  $('surge').style.opacity=state==='run'?pressure:0;
  jets.forEach((a,i)=>{a.visible=!preview&&pressure>.08;a.material.opacity=pressure*(.32+.1*sin(47*t+i));});
  rain(t,s,v,x,!preview&&wet&&cover>4);
  cam.fov=(cam.aspect<1?79:49)+pressure*2.6;
  cam.updateProjectionMatrix();
  let portrait = cam.aspect < 1;
  cam.position.set(
    x * 0.9 + (preview ? -3.4 : 0),
    preview ? 1.49 : 2.09,
    (preview ? 5.3 : 6.35) + (portrait ? 2 : 0) + pressure*.29,
  );
  cam.lookAt(
    x + (preview && !portrait ? -Math.min(1.9, cam.aspect * .88) : 0),
    preview ? (portrait ? 2.1 : .89) : 1.04,
    preview ? 0 : -3.6,
  );
  if(cabin){
    cam.fov=(portrait?88:64)+pressure*3;cam.updateProjectionMatrix();
    cam.position.set(x-.32,1.12+bounce,.16);
    cam.lookAt(x-.32+steer*.78+slide*1.65,1.31,-13);
    cam.rotateZ(-steer*.022);
  }
  instruments(state==='run');
  $("flash").style.opacity =
    hit > 0.7
      ? hit - 0.4
      : mode === 2 && heat > 0.45
        ? 0.18 + 0.15 * sin(t * 14)
        : 0;
  if (state === "run") {
    paintMap(d);
    const usingTilt=save.tilt&&motionOK();
    $('helm').hidden=usingTilt||save.arrows;
    $('helm').style.transform=`rotate(${(helmId===null?steer:turn)*110}deg)`;
    $('arrows').hidden=usingTilt||!save.arrows;$('tiltGauge').hidden=!usingTilt;
    $('needle').style.left=(50+47*wheel())+'%';
    $('pedal').hidden=save.auto;
    document.querySelector('[data-k=n]').classList.toggle('low',v<65/3.6||boost<.005);
    $("km").textContent = Math.round(v * 3.6);
    $("bar").style.width = 100 * boost + "%";
    $("msg").textContent =
      t < 0
        ? Math.ceil(-t)
        : hit > 0.6
          ? "برخورد!"
          : t < 0.65
            ? "حرکت!"
            : !save.auto&&!keys.g&&v<1?'گاز را نگه دار':Math.abs(slide) > 0.5
              ? "دریفت + نیترو"
              : "";
    let info = [
      `رتبه ${1 + bots.slice(0, 3).filter((a) => a.s > s).length} از ۴ · ${crews[zoneId(stage)].name} ${Math.abs(Math.round(bots[0].s-s))} متر ${bots[0].s>s?'جلوتر':'عقب‌تر'}`,
      `${(goal - t).toFixed(1)} ثانیه`,
      `تعقیب ${Math.round(heat * 100)}٪`,
    ][mode];
    if(mode===2){
      if(duel)info=`${duelGap()} · ${info}`;
      const gateAt=escapeGate(),limit=duel?[43,45,48][zoneId(stage)]:goal;
      if(t>1 && hit<.6){
        if(t<escapeUntil)$('msg').textContent='گریز موفق';
        else if(gateAt && gateAt-s<260)$('msg').textContent=`گریز در ${Math.ceil(gateAt-s)} متر · حداقل ${Math.ceil(limit*3.6)} km/h`;
        else if(heat>.78)$('msg').textContent='خطر دستگیری!';
      }
    }
    $("status").innerHTML =
      `${info} · ${Math.max(0, Math.ceil(d - s))} متر<br><progress max="${d}" value="${s}"></progress>` +
      (mode === 2
        ? `<br><progress style="accent-color:#ff365b" max="1" value="${heat}"></progress>`
        : "");
  }
  player.brake(state==='run' && !!keys.b);
  streetLight(s,x,night);
  spray(player,preview||!wet||cabin?0:v,s);
  roadMat.capture();
  film(preview?0:v,t);
}
const rain=rainRig();
const streetLight=lightStudio();
installControls();
menu();
let last = 0,
  prev = "";
function frame(now) {
  let dt = Math.min(0.15, (now - last) / 1000);
  last = now;
  if (state === "run") {
    while (dt > 0 && state === "run") {
      let h = Math.min(0.016, dt);
      tick(h);
      dt -= h;
    }
  }
  if(state==='settings'&&$('motion'))$('motion').textContent=motionOK()?'فرمان: '+Math.round(wheel()*100)+'٪':'حسگر در دسترس نیست؛ دکمه‌ها فعال می‌مانند.';
  let tag = state + stage + save.color;
  if (state === "run" || tag !== prev || (state==='garage' && bayDirty)) draw();
  prev = tag;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
