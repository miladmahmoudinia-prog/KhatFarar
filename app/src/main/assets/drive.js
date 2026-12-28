// Roadside silhouettes use a separate seed so scenery never changes traffic.
function boulevard(strips){
 let n=923;const rand=()=> (n=n*16807%2147483647)/2147483647;
 const sprites=[];
 for(let j=0;j<3;j++){
  const map=texture(512,640,g=>{
   function branch(x,y,a,len,d){
    const u=x+len*Math.sin(a),w=y-len*Math.cos(a);
    g.strokeStyle='#302c26';g.lineWidth=.115*len;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,w);g.stroke();
    if(d){for(let i=-1;i<=1;i++)branch(u,w,a+i*.58+rand()*.42-.21,len*(.59+.18*rand()),d-1);return}
    for(let i=0;i<150;i++){
     const phi=rand()*6.28,r=rand()*37,X=u+Math.cos(phi)*r,Y=w+Math.sin(phi)*r;
     const value=10+rand()*13+(420-Y)*.028+(w-Y)*.32;
     g.fillStyle=`hsl(${68+j*14+rand()*14},${22+rand()*22}%,${value}%)`;
     g.fillRect(X,Y,3+rand()*8,2+rand()*6);
    }
   }
   branch(256,640,0,177,5);
  });
  const points=[];
  for(let i=j;i<36;i+=3)if(i!==8&&i!==27)for(const side of [-1,1]){
   const h=6+rand()*6;
   points.push([strips[i],new T.Matrix4().makeScale(h*(.55+rand()*.32),h,1).setPosition(side*(11+rand()*3),h*.5-1,rand()*6-3)]);
  }
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide}),points.length);
  mesh.frustumCulled=false;scene.add(mesh);sprites.push({mesh,points});
 }
 return ()=>{for(const {mesh,points} of sprites){points.forEach(([strip,m],i)=>mesh.setMatrixAt(i,matrix.multiplyMatrices(strip.matrix,m)));mesh.instanceMatrix.needsUpdate=true}};
}
// Partition wheel triangles at the axles, sharing position and normal buffers.
function axleMeshes(body,geo,material){
 for(const front of [true,false]){
  const center=front?-1.492:1.314,indices=[];
  for(let i=0;i<geo.index.count;i+=3){
   if((geo.attributes.position.getZ(geo.index.getX(i))<0)===front)indices.push(...geo.index.array.subarray(i,i+3));
  }
  const piece=new T.BufferGeometry();piece.attributes={...geo.attributes};piece.setIndex(indices);
  const axle=new T.Group(),mesh=new T.Mesh(piece,material);
  axle.name='axle';axle.position.set(0,.384,center);mesh.position.copy(axle.position).negate();axle.add(mesh);body.add(axle);
 }
}
function rotateTires(car,distance){for(const part of car.children)if(part.name==='axle')part.rotation.x=-distance/(.384*car.scale.x)}
let interior=false,engine=null;
function soundSwitch(){
 if(!engine){
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  const ctx=new Audio(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  gain.gain.value=0;filter.type='lowpass';filter.connect(gain).connect(ctx.destination);
  const voices=['sawtooth','triangle','square'].map(type=>{const o=ctx.createOscillator();o.type=type;o.connect(filter);o.start();return o});
  engine={ctx,voices,gain,filter,on:false};
 }
 engine.on=!engine.on;if(engine.on)engine.ctx.resume();$('sound').textContent=engine.on?'🔊':'🔇';
}
function instruments(active){
 const gear=[14,24,36,50,66,100].findIndex(limit=>v<limit)+1;
 const rpm=Math.min(7900,880+v*[435,264,176,126,96,78][gear-1]);
 if(engine){
  const {ctx,gain,voices,filter,on}=engine,now=ctx.currentTime,gas=(keys.g||save.auto)&&!keys.b;
  gain.gain.setTargetAtTime(on&&active?(gas?.042:.018):0,now,.04);
  filter.frequency.setTargetAtTime(170+rpm*(gas?.18:.06),now,.05);
  voices.forEach((o,i)=>o.frequency.setTargetAtTime(rpm/60*[1,2.01,3][i],now,.065));
 }
 const panel=$('cockpit');panel.hidden=!(active&&interior);if(panel.hidden)return;
 const g=panel.getContext('2d'),w=panel.width,h=panel.height;
 g.clearRect(0,0,w,h);g.save();g.translate(w/2,h);
 const grad=g.createLinearGradient(0,-210,0,0);['#69717c','#282e37','#0b0e14','#171c24'].forEach((c,i)=>grad.addColorStop(i/3,c));
 g.fillStyle=grad;g.beginPath();g.moveTo(-800,0);g.lineTo(-800,-190);g.quadraticCurveTo(0,-130,800,-190);g.lineTo(800,0);g.fill();
 for(const k of [-1,1]){g.save();g.scale(k,1);g.fillStyle='#161a20';g.beginPath();g.moveTo(800,-120);g.lineTo(800,-800);g.lineTo(597,-800);g.lineTo(760,-165);g.fill();g.fillStyle='#82919d';g.fillRect(220,-108,580,3);g.restore()}
 function arc(r,start,end,width,color){g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(0,0,r,start,end);g.stroke()}
 g.fillStyle='#090e14';g.beginPath();g.ellipse(0,-56,242,134,0,0,Math.PI*2);g.fill();
 g.textAlign='center';g.fillStyle='#fafafa';g.font='italic bold 69px Arial';g.fillText(Math.round(v*3.6),0,-66);g.fillStyle='#78f5ed';g.font='bold 23px Arial';g.fillText('KM/H   ·   D'+gear,0,-29);
 arc(158,3.65,5.78,9,'#35404b');arc(158,3.65,3.65+rpm/8000*2.13,9,rpm>6800?'#ff5332':'#6ef5eb');
 g.translate(0,96);g.rotate(steer*.72);arc(303,0,7,54,'#08090b');arc(319,0,7,10,'#252a31');arc(329,0,7,3,'#555962');arc(302,4.68,4.745,50,'#b92c21');g.restore();
}
