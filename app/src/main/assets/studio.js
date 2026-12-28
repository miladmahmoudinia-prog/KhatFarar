// Neon Shift | wet track and coupe rendering
function studioCar(){
 const body=new T.Group();scene.add(body);
 const metal=(color,metalness,roughness,envMapIntensity=2)=>new T.MeshStandardMaterial({color,metalness,roughness,envMapIntensity});
 body.paint=new T.MeshPhysicalMaterial({color:0xb51c0e,metalness:.56,roughness:.26,clearcoat:1,clearcoatRoughness:.125,envMapIntensity:1.35});
 const materials={0:metal(0x101216,.45,.52),1:metal(0x252c39,.89,.1,3.1),9:flat(0x0a0f16),10:metal(0x292e35,.8,.26),11:body.paint,13:flat(0xff1925),14:flat(0xe7fbff),16:metal(0xd63604,.3,.33),19:metal(0x121317,.02,.85,.22),20:metal(0x43434a,.75,.35),21:metal(0x787f84,.95,.18,3)};
 const buf=Uint8Array.from(atob(model),c=>c.charCodeAt(0)).buffer;let o=0;
 for(const [id,n,count] of parts){let geo=new T.BufferGeometry(),pos=Float32Array.from(new Int16Array(buf,o,n*3),x=>x*.0001);o+=n*6;geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,o,3*n),3,true));o+=3*n;o+=o%2;geo.setIndex(new T.BufferAttribute(new Uint16Array(buf,o,count),1));o+=count*2;geo.computeBoundingSphere();if([19,20,21].includes(id))axleMeshes(body,geo,materials[id]);else body.add(new T.Mesh(geo,materials[id]))}
 for(let k of [-1,1]){pavement(body,0xff1510,k*.63,2.36,.95,3.5,.22);pavement(body,0xc8ebff,k*.79,-4.3,2.7,7,.18)}
 const trim=metal(0x141722,.7,.32),led=flat(0xff152b);
 body.wing=new T.Group();body.add(body.wing);
 body.rim=materials[21];
 body.wingMat=trim.clone();
 const trimBase=trim;
 for(let side of [-1,1]){
  box(body.wing,trimBase,side*.69,.97,1.63,.062,.33,.14).rotation.x=.25;
  box(body.wing,body.wingMat,side*1.08,1.12,1.72,.028,.15,.34);
  for(let i=0;i<14;i++){
   const u=(i+.5)/14,x=side*u*.978,z=1.967-.102*u*u-.146*u**6,y=.697+.032*u*u;
   const angle=side*Math.atan(.21*u+.84*u**5);
   box(body,trim,x,y,z,.074*Math.sqrt(1+Math.tan(angle)**2),.143,.082).rotation.y=angle;
   for(const dy of [.03,-.024])box(body,led,x,y+dy,z+.044,.077/Math.cos(angle),.021,.016).rotation.y=angle;
  }
  const tail=glow(body,0xff0812,side*.57,.706,2.018,1.24,.25);
  const streak=glow(body,0xff2030,side*.57,.706,2.033,2.1,.065);
  streak.material.opacity=.44;
  tail.material.opacity=.55;tail.name='tail';
  box(body,trim,side*.74,.303,1.886,.218,.105,.121);
  box(body,flat(0x040508),side*.74,.303,1.949,.18,.072,.01);
 }
 const weave=texture(64,64,g=>{
  g.fillStyle='#363b42';g.fillRect(0,0,64,64);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   g.fillStyle=(i+j)%2?'#151a20':'#272f38';g.fillRect(i*8,j*8,7,7);
  }
 });
 weave.wrapS=weave.wrapT=T.RepeatWrapping;weave.repeat.set(28,4);weave.anisotropy=4;
 const carbon=metal(0xffffff,.36,.26);carbon.map=weave;
 body.blade=box(body.wing,carbon,0,1.132,1.722,2.16,.049,.26);
 const chrome=metal(0x868d96,.91,.21);
 for(const side of [-1,1]){
  const tip=new T.Mesh(new T.TorusGeometry(.062,.009,6,24),chrome);
  tip.position.set(.74*side,.303,1.961);tip.scale.set(1.56,.68,1);body.add(tip);
  const beam=pavement(body,0xd5ecff,side*1.12,-8.5,4.7,15,.22);
  beam.material.blending=T.AdditiveBlending;
 }
 box(body.wing,led,0,1.126,1.855,.67,.018,.012);
 for(let j=-3;j<=3;j++)box(body,trim,j*.15,.222,1.85,.019,.089,.177);
 const plate=texture(512,128,g=>{g.fillStyle='#11151b';g.fillRect(0,0,512,128);g.fillStyle='#eaefff';g.textAlign='center';g.font='bold italic 80px Arial';g.fillText('N / SHIFT',256,96)});
 box(body,new T.MeshBasicMaterial({map:plate}),0,.317,1.918,.34,.081,.006);
 for(let z of [-1.45,1.3,0])pavement(body,0x010304,0,z,4.25,4,.97);
 const shade=texture(256,512,g=>{
   g.fillStyle='black';g.filter='blur(14px)';g.fillRect(34,66,188,380);
   g.filter='blur(4px)';for(let x of [34,222])for(let y of [120,392])g.fillRect(x-17,y-26,34,52);
 });
 const contact=pavement(body,0x000000,0,0,2.62,5.1,.91);
 contact.material.map=shade;contact.position.y=.033;contact.renderOrder=2;
 contact.name='contact';
 // One instanced draw per material instead of a draw for each LED segment.
 for(const material of [trim,led]){
  const pieces=body.children.filter(part=>part.material===material);
  const group=new T.InstancedMesh(cube,material,pieces.length);
  pieces.forEach((part,index)=>{
   part.updateMatrix();group.setMatrixAt(index,part.matrix);body.remove(part);
  });
  group.name=material===led?'led':'trim';body.add(group);
 }
 const tails=body.children.filter(item=>item.name==='tail');
 const pools=body.children.filter(item=>item.geometry?.type==='PlaneGeometry'&&item.position.z===2.36);
 body.brake=on=>{
  led.color.set(on?0xff5941:0xff152b);
  for(const tail of tails){tail.material.opacity=on?.83:.26;tail.scale.y=on?.39:.18;}
  for(const pool of pools)pool.material.opacity=on?.64:.22;
 };
 return body;
}
function rival(color){
 const copy=player.clone();
 copy.traverse(m=>{if(m.material===player.rim)m.material=player.rim.clone();if(m.material===player.wingMat)m.material=player.wingMat.clone()});
 copy.paint=player.paint.clone();copy.paint.color.set(color);
 for(const child of [...copy.children]){
  if(child.material===player.paint)child.material=copy.paint;
  if(child.name==='led'||child.name==='tail')child.material=child.material.clone();
  if((child.geometry?.type==='PlaneGeometry'&&child.name!=='contact')||(child.isSprite&&child.name!=='tail'))copy.remove(child);
 }
 copy.scale.setScalar(.94);scene.add(copy);return copy;
}
function facade(){return texture(512,1024,g=>{
 const grad=g.createLinearGradient(0,0,0,1024);grad.addColorStop(0,'#465b72');grad.addColorStop(.55,'#29374a');grad.addColorStop(1,'#08121d');g.fillStyle=grad;g.fillRect(0,0,512,1024);
 for(let y=0;y<1024;y+=32){let intensity=rnd();for(let x=0;x<512;x+=32){let lit=rnd()*intensity>.55;g.fillStyle=lit?(rnd()>.5?'#fdd8a0':'#bdd8ea'):`rgba(4,11,19,${rnd()*.45})`;g.fillRect(x,y,30,24);g.fillStyle=lit?'#342e32aa':'#0003';g.fillRect(x,y+6,30,18);g.fillRect(x+14,y,2,24);g.fillStyle='#03091680';g.fillRect(x,y+24,32,6);if(lit)g.fillRect(x+rnd()*15,y+9,9,15)}g.fillStyle='#9ab7d540';g.fillRect(0,y+30,512,1)}
 for(let i=0;i<=512;i+=128){g.fillStyle='#0a1323';g.fillRect(i,0,6,1024);g.fillStyle='#567084';g.fillRect(i+6,0,1,1024)}
 })}
// Keep floor and window dimensions constant even on short buildings.
function towerGlass(color,style){
 const material=new T.MeshStandardMaterial({color,map:windows,emissiveMap:windows,emissive:0xffebd6,emissiveIntensity:.46,metalness:.32,roughness:.33,envMapIntensity:.58});
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   float width=mix(extent.x,extent.z,abs(normal.x));
   vMapUv=uv*vec2(width/${(20+style*4).toFixed(1)},extent.y/104.)+vec2(fract(extent.x*3.),0.);
   vEmissiveMapUv=vMapUv;`);
 };
 material.customProgramCacheKey=()=>`glass${style}`;
 return material;
}
function refreshStudio(){
 if(refreshStudio.pending)return;
 refreshStudio.pending=true;
 requestAnimationFrame(()=>{refreshStudio.pending=false;draw()});
}
function surface(name){
 const tex=new T.TextureLoader().load(surfaces[name],refreshStudio);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
 return tex;
}
function wetTrack(){
 const mirror=new T.WebGLRenderTarget(800,400),eye=new T.PerspectiveCamera();
 const grit=texture(1024,1024,g=>{const im=g.createImageData(1024,1024);for(let i=0;i<im.data.length;i+=4){im.data[i]=255*rnd();im.data[i+1]=255*rnd();im.data[i+2]=255*rnd();im.data[i+3]=255}g.putImageData(im,0,0)});grit.colorSpace=T.NoColorSpace;grit.wrapS=grit.wrapT=T.RepeatWrapping;
 const mat=new T.ShaderMaterial({uniforms:{headlights:{value:new T.Vector3()},rainFilm:{value:1},paving:{value:surface('paving')},normalTex:{value:surface('normal')},haze:{value:scene.fog.color},asphaltNoise:{value:grit},wetMirror:{value:mirror.texture}},vertexShader:`varying vec2 roadPos;varying vec2 tc;varying vec4 clip;varying float depth;
 void main(){tc=uv;vec4 local=instanceMatrix*vec4(position,1.);roadPos=(modelMatrix*local).xz;clip=projectionMatrix*modelViewMatrix*local;depth=clip.w;gl_Position=clip;}`,
 fragmentShader:`uniform vec3 headlights;varying vec2 roadPos;uniform float rainFilm;uniform sampler2D asphaltNoise,wetMirror,paving,normalTex;uniform vec3 haze;varying vec2 tc;varying vec4 clip;varying float depth;
 void main(){vec2 uv=clip.xy/clip.w*.5+.5;uv.y=1.-uv.y;
 vec3 gravel=texture2D(asphaltNoise,tc).rgb-.5;vec3 rough=texture2D(asphaltNoise,tc/16.).rgb-.5;
 vec2 tile=tc*vec2(3.,2.);
 float albedo=texture2D(paving,tile).r;
 vec2 normal=texture2D(normalTex,tile).rg-.5;
 float pool=smoothstep(.31,.64,texture2D(asphaltNoise,tc/128.).g+rough.b*.23);
 float wear=pow(abs(sin(tc.x*25.13274)),5.);
 float edge=abs(tc.x-.5)*2.;
 float wet=rainFilm*clamp(.105+pool*.29+.11*wear+gravel.b*.11+.25*smoothstep(7.,85.,depth),.06,.77);
 uv+=(normal+gravel.xy*.07)*vec2(.04,.22)*(1.-wet*.84);
 vec2 spread=vec2(.0008,.019)*(1.-wet);
 vec3 refl=texture2D(wetMirror,uv).rgb*.4;
 for(int i=1;i<3;i++)refl+=(texture2D(wetMirror,uv+spread*float(i)).rgb+texture2D(wetMirror,uv-spread*float(i)).rgb)*.15;
 vec3 col=vec3(.4,.415,.43)*albedo*albedo*(1.-.45*wet)*(1.+rough.r*.19+normal.y*.48)+refl*wet;
 col*=1.-.52*smoothstep(.83,.99,edge);
 col*=1.-.16*wear;
 float reach=max(0.,-roadPos.y);
 float side=abs(roadPos.x-headlights.x-reach*headlights.y);
 float beam=1.-smoothstep(.15,.8+reach*.17,abs(side-.85));
 float light=beam*smoothstep(1.5,4.,reach)*(1.-smoothstep(6.,35.,reach));
 col*=mix(1.,.38,headlights.z);
 col+=headlights.z*light*vec3(.27,.39,.55)*albedo*(1.+normal.y*.42);
 gl_FragColor=vec4(mix(col,haze,smoothstep(78.,260.,depth)),1.);
 #include <colorspace_fragment>
 }`});
 mat.capture=()=>{const strip=batches.get(mat).mesh;strip.visible=false;eye.copy(cam);eye.position.y*=-1;eye.quaternion.set(-cam.quaternion.x,cam.quaternion.y,-cam.quaternion.z,cam.quaternion.w);renderer.setRenderTarget(mirror);renderer.render(scene,eye);renderer.setRenderTarget(null);strip.visible=true};return mat;
}
function lightStudio(){
 const env=new T.TextureLoader().load(panorama,tex=>{tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;scene.environment=tex;refreshStudio()});
 new T.TextureLoader().load(panorama,tex=>{tex.colorSpace=T.SRGBColorSpace;tex.repeat.set(.247,.26);tex.offset.set(.441,.364);streetLight.day=tex;refreshStudio()});
 const rim=new T.DirectionalLight(0xd6eeff,1.15);rim.position.set(3,2,-4);scene.add(rim);
 const key=new T.PointLight(0xffcfaa,5,10);key.position.set(-3,3,2);scene.add(key);
 const lamp=new T.PointLight(0xffddb2,24,13,2);scene.add(lamp);
 return (distance,lateral,night)=>{
  rim.color.set(night?0x59ceff:0xd6eeff);rim.intensity=night?2.3:1.15;
  key.color.set(night?0xff4279:0xffcfaa);key.intensity=night?10:5;
  key.position.x=lateral-3;
  lamp.color.set(night?0x91ceff:0xffddb2);
  const z=distance-24*Math.round(distance/24);
  lamp.position.set(lateral<0?-6.06:6.06,7.4,z);
  lamp.intensity=(night?55:28)*Math.min(1,Math.abs(lateral)/2)*Math.max(0,1-(z/12)**2);
 };
}

// Transparent spray stays low behind the rear tires and widens with speed.
function sprayRig(){
 const cloud=new T.Group();scene.add(cloud);
 for(let side of [-1,1])for(let i=0;i<8;i++){
  const mist=glow(cloud,0xb8cad5,0,0,0,1,1);
  mist.material.blending=T.NormalBlending;
  mist.userData={side,offset:i/8};
 }
 return (car,speed,distance)=>{
  const power=Math.min(speed/56,1);cloud.visible=power>.13;
  cloud.position.copy(car.position);cloud.rotation.copy(car.rotation);
  for(const mist of cloud.children){
   const {side,offset}=mist.userData,u=(distance*.19+offset)%1;
   mist.position.set(side*(.88+.54*u),.09+.25*u,1.45+u*3.35);
   mist.scale.set(.29+u*1.8,.18+1.15*u,1);
   mist.material.opacity=power*.32*(1-u);
  }
 };
}
// One transparent draw for the rain field, moving relative to the road.
function rainRig(){
 const vertices=new Float32Array(1300*6),geo=new T.BufferGeometry();
 const attr=new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',attr);
 const drops=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc2cdd4,transparent:true,opacity:.081,depthWrite:false}));
 drops.frustumCulled=false;scene.add(drops);
 return (time,distance,speed,lateral,enabled)=>{
  drops.visible=enabled;
  if(!enabled)return;
  for(let i=0;i<vertices.length;i+=6){
   const a=(i*1.61803)%1, b=(i*.414213)%1;
   const z=6-((i*2.319-distance)%32+32)%32;
   const y=10-((i*.754877+time*(8+a*4))%10+10)%10;
   const x=lateral+19*(b-.5)+.08*y;
   vertices[i]=x;vertices[i+1]=y;vertices[i+2]=z;
   vertices[i+3]=x-.007;vertices[i+4]=y-.063-.04*a;vertices[i+5]=z+speed*.005;
  }
  attr.needsUpdate=true;
 };
}
function filmCamera(){
 const frame=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,renderer.capabilities.maxSamples)});
 frame.texture.colorSpace=T.SRGBColorSpace;
 const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1),size=new T.Vector2();
 const uniforms={image:{value:frame.texture},motion:{value:0},clock:{value:0},night:{value:0}};
 const film=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D image;uniform float motion,clock,night;varying vec2 st;
 void main(){
 vec2 d=st-vec2(.5,.59);
 float edge=smoothstep(.18,.53,length(d*vec2(1.25,.75)));
 vec2 stepUV=d*motion*edge*.0021;
 vec3 c=texture2D(image,st).rgb;
 for(int j=1;j<6;j++) c+=texture2D(image,st-stepUV*float(j)).rgb;
 c/=6.;
 float grey=dot(c,vec3(.2126,.7152,.0722));
 c=max(c-.002,vec3(0.));
 c=mix(vec3(grey),c,.76+.24*night)*vec3(1.035,1.025,1.);
 c+=night*(vec3(.004,.009,.023)*(1.-smoothstep(.0,.25,grey))+max(c-.52,vec3(0.))*.24);
 c=c*(1.12*c+.82)/(c*(1.16*c+.55)+.61);
 c*=1.-.28*dot(st-.5,st-.5);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+clock,vec2(.06711,.00584))))-.5;
 gl_FragColor.rgb+=grain*.018;
 }`});
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),film));
 return (speed,time)=>{
  renderer.getDrawingBufferSize(size);frame.setSize(size.x,size.y);
  uniforms.night.value=nightStage(stage)?1:0;
  uniforms.motion.value=Math.min(1.35,speed/55);uniforms.clock.value=time;
  renderer.setRenderTarget(frame);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(screen,lens);
 };
}
