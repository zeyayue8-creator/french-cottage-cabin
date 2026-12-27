import {kindle} from './kindle.js?v=52'
import {getStereo} from './jukebox.js?v=52'
import {install as installPlayer} from './phonograph.js?v=52'
import {later,bytes,binary,retry} from './stream.js?v=27'
import {stockingCandy} from './candy.js?v=39'
import {chest,digits,LOCK_CODE} from './chest.js?v=48'
import {rig,roam} from './stroll.js?v=37'
import {drape} from './drape.js'
let complete=false
function progress(value,label){
 const bar=document.getElementById('cabinMeter')
 bar.value=value
 document.getElementById('cabinText').textContent=label+' · '+value+'%'
 if(parent!==window)parent.postMessage({type:'cabin-progress',value,label},location.origin)
}
progress(12,'点亮壁炉')

import {winter} from './winter.js?v=68'
import {surprises} from './surprises.js?v=9';
import {dress} from './dress.js?v=47';
import {treats} from './treats.js?v=43';
import {buildClosedEnvelope,buildOpenEnvelope,playEnvelopeSound,FLAP_APEX_Y} from './envelope.js?v=3';
import {RoundedBoxGeometry} from './vendor/round.js';import {makeOliveTree} from './fir/olive.js?v=2';
import {makeRosePillowTex,buildFrenchCountryDecor,styleFrenchSofa,styleFrenchBookshelf,styleFrenchCoffeeTable} from './french.js?v=23';
import {buildSugarRitual} from './sugar.js?v=3';
import {buildCinemaSystem} from './cinema.js?v=4';
import {buildBasketPuzzle} from './baskets.js?v=1';
import {buildFlowerBookSystem} from './flowersBook.js?v=2';
import {buildBoboMessageBoard} from './boboBoard.js?v=3';
import {GLTFLoader} from './vendor/GLTFLoader.js?v=12';
const models={},reader=new GLTFLoader(),tasks=[];
// Project French rose embroidery across the pillow face, independent of atlas seams.
function velvetPillow(m,embroidered){
 const geo=m.geometry=m.geometry.clone(),pos=geo.attributes.position
 const uv=geo.attributes.uv,pt=new T.Vector3(),bounds=new T.Box3()
 const sample=i=>pt.fromBufferAttribute(pos,i).applyQuaternion(m.quaternion)
 for(let i=0;i<pos.count;i++)bounds.expandByPoint(sample(i))
 for(let i=0;i<pos.count;i++){
  const p=sample(i);uv.setXY(i,(p.x-bounds.min.x)/(bounds.max.x-bounds.min.x),(p.y-bounds.min.y)/(bounds.max.y-bounds.min.y))
 }
 const map=makeRosePillowTex(embroidered)
 m.material=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.014,roughness:.92,metalness:0})
}
function prop(parent,name,x,y,z,w,h,d,angle=0,tint=null,choose=null){
 let pivot=group(parent,x,y,z);pivot.rotation.y=angle;
 let path=name.includes('.')?name:name+'/'+name+'.gltf';
 const simple=['BooksA.glb','BooksB.glb','nutcracker.glb','reindeer.glb'].includes(name)
 const url='./models/'+path
 const req=models[path]??=later(()=>simple?retry(()=>reader.loadAsync(url)):binary(reader,url),3)
 tasks.push(req.then(({scene})=>{
 let obj=(choose?scene.getObjectByName(choose):scene).clone(true);
 if(name==='29.glb')obj.traverse(m=>{
 if(!m.isMesh)return;
 const a=m.geometry.attributes.normal;
 if(a.count>15000){
  for(let i=0;i<a.count;i++)a.setXYZ(i,.08*a.getX(i),1,.08*a.getZ(i));
  a.needsUpdate=true;m.material.side=T.FrontSide;
  m.material.color.multiply(new T.Color('#e4d2bf'));m.material.emissive.copy(m.material.color).multiplyScalar(.04)
 }
});
 if(name==='sofa_03')styleFrenchSofa(obj);
 if(name==='wooden_bookshelf_worn')styleFrenchBookshelf(obj);
 if(name==='gothic_coffee_table')styleFrenchCoffeeTable(obj);
 if(name==='fancy_picture_frame_01')obj.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set('#e5c896');m.material.roughness=.42;m.material.metalness=.48}});
 if(name==='throw_pillows_01'){
  obj.rotation.set(Math.PI/2,0,0)
  obj.traverse(m=>{if(m.isMesh)velvetPillow(m,choose.endsWith('01'))})
 }
 if(tint)obj.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.multiply(new T.Color(tint))}});
 let bounds=new T.Box3().setFromObject(obj),size=bounds.getSize(new T.Vector3),center=bounds.getCenter(new T.Vector3);
 let k=w?w/size.x:h/size.y;obj.position.sub(center);obj.position.y+=size.y/2;
 let shell=group(pivot);shell.add(obj);shell.scale.set(w?w/size.x:k,h?h/size.y:k,d?d/size.z:k);return obj}));
 return pivot
}

import {christmas,present} from './model.js?v=advent8';
import * as T from './vendor/three.module.js';
const $=q=>document.querySelector(q), canvas=$('#world'), V=(x,y,z)=>new T.Vector3(x,y,z);
const mobile=()=>innerWidth<700;
let renderer;

const software=(()=>{try{const c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');if(!g)return false;const e=g.getExtension('WEBGL_debug_renderer_info'),r=(e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'')+' '+(g.getParameter(g.RENDERER)||'');g.getExtension('WEBGL_lose_context')?.loseContext();return /swiftshader|llvmpipe|software/i.test(r)}catch{return false}})();
const lite=mobile()||software;
try { renderer=new T.WebGLRenderer({canvas,antialias:!software,powerPreference:'high-performance',preserveDrawingBuffer:true,alpha:false}); } catch(e){document.body.classList.add('ready');$('#msg').hidden=false;$('#msg').innerHTML='<p>当前设备暂不支持 WebGL。请使用支持 3D 的浏览器打开。</p>';throw e;}
const gl=renderer.getContext();
renderer.setPixelRatio(software?Math.min(.88,1120/innerWidth):mobile()?Math.min(devicePixelRatio||1,1.6):Math.min(devicePixelRatio||1,2));
renderer.shadowMap.enabled=false;renderer.shadowMap.type=software?T.BasicShadowMap:T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;
const maxAniso=software?1:Math.min(8,renderer.capabilities.getMaxAnisotropy());
let seed=923;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}; const range=(a,b)=>a+(b-a)*rand();
const mat=(color,roughness=.8,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const white=mat('#eef5ff',.82),snow=mat('#c8dfec',.89),gold=mat('#c29855',.28,.82),cream=mat('#efe5d5',.84),red=mat('#8d2d35',.6),green=mat('#1b4b40'),darkwood=mat('#40271f'),wood=mat('#78503a'),roof=mat('#49302e'),glasswarm=mat('#ffd08c',.32,0,{emissive:'#ff9f39',emissiveIntensity:1.6}),black=mat('#111417');
const sphere=new T.SphereGeometry(1,24,16),cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,48),cone=new T.ConeGeometry(1,1,16);
function mesh(parent,geo,m,x,y,z,sx=1,sy=sx,sz=sx,shadow=true){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=shadow;o.receiveShadow=shadow;parent.add(o);return o}
const box=(p,m,x,y,z,sx,sy,sz)=>mesh(p,cube,m,x,y,z,sx,sy,sz);
const ball=(p,m,x,y,z,s)=>mesh(p,sphere,m,x,y,z,s,s,s,false);
const cylinder=(p,m,x,y,z,r,h)=>mesh(p,cyl,m,x,y,z,r,h,r);
const room=new T.Scene(),scene=room,heat=$('#heat'),dlg=$('dialog'),pic=$('#pic'),words=$('#words'),buttons=$('#actions');room.userData.software=software;
const camera=new T.PerspectiveCamera(41,1,.06,80);const BRIGHT=new URLSearchParams(location.search).has('bright');const VIEW=new URLSearchParams(location.search).get('view');
function lights(s,ambient,ambientStrength,lightStrength){s.add(new T.HemisphereLight(ambient,'#40261a',ambientStrength));const d=new T.DirectionalLight('#b8d4ff',lightStrength);d.position.set(-5,9,7);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.camera.left=-8;d.shadow.camera.right=8;d.shadow.camera.top=8;d.shadow.camera.bottom=-8;d.shadow.bias=-.001;s.add(d);const fill=new T.DirectionalLight('#f5b56d',.85);fill.position.set(4,4,-4);s.add(fill);}
function point(s,color,intensity,x,y,z,dist=8){const l=new T.PointLight(color,intensity,dist,2);l.position.set(x,y,z);s.add(l);return l}
function glowTexture(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,222,160,1)');r.addColorStop(.18,'rgba(255,183,78,.65)');r.addColorStop(1,'rgba(255,151,40,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)}const glowTex=glowTexture();
function glow(p,x,y,z,s,color='#ffcf8a'){const o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(x,y,z);o.scale.set(s,s,1);p.add(o);return o}
function textureWood(){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#9e714c';g.fillRect(0,0,512,128);for(let i=0;i<390;i++){const y=range(0,128);g.strokeStyle=i%2?'rgba(56,32,16,.14)':'rgba(242,202,148,.14)';g.lineWidth=range(.5,2.6);g.beginPath();g.moveTo(0,y);g.bezierCurveTo(160,y+range(-7,7),320,y+range(-9,9),512,y+range(-4,4));g.stroke()}let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=maxAniso;return tex}const grain=textureWood();const plank=mat('#a77550',.95,0,{map:grain}),plankDark=mat('#825a40',.9,0,{map:grain});


let ac,master,noise,enabled=false,music=false,play,air;
const stereo=getStereo()
let muted=false;function sound(){if(muted)return;if(!ac){ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let s=noise.getChannelData(0);for(let i=0;i<s.length;i++)s[i]=Math.random()*2-1;air=hiss(0,290,.08)}ac.resume();enabled=true;$('#audio').textContent='关声音'}
function hiss(duration,freq,level){let o=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();o.buffer=noise;o.loop=true;f.frequency.value=freq;g.gain.value=level;o.connect(f).connect(g).connect(master);o.start();if(duration){g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+duration);o.stop(ac.currentTime+duration)}return g}
function tone(f,d=.9,v=.055,t=0){if(!enabled)return;const o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+t;o.frequency.value=f;g.gain.value=0;g.gain.linearRampToValueAtTime(v,a+.012);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g).connect(master);o.start(a);o.stop(a+d)}
$('#audio').onclick=()=>{if(enabled){stereo.pause();muted=true;games.stopMeow();ac.suspend();enabled=false;$('#audio').textContent='开声音'}else {muted=false;sound()}};
function chime(){sound();[784,988,1568].forEach((f,i)=>tone(f,1.3,.046,i*.14))}
function musicBox(){muted=false;sound();if(music){clearInterval(play);music=false;return}music=true;let i=0,notes=[64,64,64,0,64,64,64,0,64,67,60,62,64,0,0,0,65,65,65,65,65,64,64,64,64,62,62,64,62,0,67,0];play=setInterval(()=>{if(!enabled)return;let n=notes[i++];if(n)tone(880*2**((n-69)/12),.8,.049);if(i===notes.length){clearInterval(play);music=false}},260)}
let dots=[];function burst(x,y,str='✦'){for(let i=0;i<17;i++)dots.push({x,y,dx:Math.random()*120-60,dy:-Math.random()*120-40,a:1,str})}
function pet(x,y,s){sound();burst(x,y,'♥');for(let i=0;i<54;i++)tone(55+Math.sin(i*.2)*4,.084,.073,i*.039)}
const letters=[
 "双双，这是我们一起去瑶寨路上发现的新风景，虽然不算很高，但是是在那么多山中最特别的一个呢，好美啊！但我更喜欢看你拍照的样子哈哈，你更好看哈哈😆好好玩噢！就是有点冷🥶其他都不是大问题，你还说我不多吃东西才不扛冻，哪有，乱说",
 "第一次和波波一起！哈哈，怕高不敢跳下去，不愧是我双哥，好厉害，不带怕的，我搁那站了三分钟都不舍得下去哈哈，好怕，是因为你在下面说接着我，我才敢跳哈哈😆好玩！刺激，有你在我就不怕了😎对双双的好感+1000000！安全感满分！有你我啥都不怕！",
 "我们俩老不走正常路，探险let's go！哈哈，刚开始挺兴致勃勃的，后面就有点怕了，因为恐怖片看多了哈哈，不知道前面是去哪，知道之后就不怕了，放心走！不过有点后悔穿白色裤子哈哈，弄脏要挨双双打🌚下山晚了也有点恐怖😱双双你还吓我！看你要挨打！",
 "Bobo, let me tell you, this little game was fine-tuned bit by bit. It's so hard, but I succeeded. Although it took a long time and made you wait so long, I want to show you the most successful one, to give you the best.\n\nAm I your little sweetheart? These little surprises are prepared just for you. Do you like them!? 🥺 This is our little home, isn't it so cozy?\n\nSo Bobo, don't miss the women outside. Go back to a cozy home, go back to a comfortable and warm home. I'm at home, I'll cook whatever you want to eat, watch movies with you, watch movies we both enjoy, discuss topics, read together, and at night I can tell you stories to lull you to sleep. Other women may be beautiful, but the little ones at home are adorable. Which one would you choose?\n\nWhen you're tired from work, you can go home. After a busy day outside, I can help you relax and recharge at home. Home will always be your harbor. I will always be by your side, supporting and accompanying you, caring for and caring for you, because I love you"
];
$('#close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg&&e.clientX<dlg.getBoundingClientRect().left)dlg.close()};
const {sin,cos,PI}=Math;
function group(p,x=0,y=0,z=0){const o=new T.Group;p.add(o);o.position.set(x,y,z);return o}
const round=(p,m,x,y,z,w,h,d,r=.04)=>mesh(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z);
const oval=(p,m,x,y,z,a,b,d)=>mesh(p,sphere,m,x,y,z,a,b,d);
const tube=(p,m,xyz,r)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(xyz.map(v=>V(...v))),24,r,10),m,0,0,0);
const hot=[];function pick(o,name,fn){o.userData.tap=fn;hot.push({o,name});return o}
function tex(fn,w=512,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=maxAniso;return map}
const linen=tex(b=>{b.fillStyle='#f8e6cd';b.fillRect(0,0,512,512);for(let i=0;i<50000;i++){b.fillStyle=i%2?'#39190830':'#ffffff48';b.fillRect(rand()*512,rand()*512,1,4)}});
function cloth(color){return mat(color,.94,0,{map:linen,bumpMap:linen,bumpScale:.009})}
const shade=tex(b=>{let g=b.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#1c110ad6');g.addColorStop(.52,'#24160d68');g.addColorStop(1,'#24160d00');b.fillStyle=g;b.fillRect(0,0,512,512)});
function shadow(p,x,y,z,w,d){let o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),x,y,z);o.rotation.x=-PI/2;return o}
room.background=new T.Color(0x142846);const ambientRoom=new T.HemisphereLight(0xfff6e8,0xb89675,.78);room.add(ambientRoom);
// Realistic sunlit French cottage IBL environment via PMREMGenerator on hardware GPUs (direct equirectangular on software WebGL).
const env=tex((b,w,h)=>{
 const bg=b.createLinearGradient(0,0,0,h);
 bg.addColorStop(0,'#f8eedf');bg.addColorStop(.45,'#dfd0bc');bg.addColorStop(.55,'#9e7d5c');bg.addColorStop(1,'#6d523a');
 b.fillStyle=bg;b.fillRect(0,0,w,h);
 const winG=b.createRadialGradient(w*.68,h*.42,10,w*.68,h*.42,170);
 winG.addColorStop(0,'#ffffff');winG.addColorStop(.45,'#fff7e2');winG.addColorStop(1,'rgba(255,244,218,0)');
 b.fillStyle=winG;b.fillRect(0,0,w,h);
 const lampG=b.createRadialGradient(w*.28,h*.28,8,w*.28,h*.28,120);
 lampG.addColorStop(0,'#ffe3b0');lampG.addColorStop(1,'rgba(255,212,140,0)');
 b.fillStyle=lampG;b.fillRect(0,0,w,h);
 const fireG=b.createRadialGradient(w*.50,h*.64,6,w*.50,h*.64,95);
 fireG.addColorStop(0,'#ffb86c');fireG.addColorStop(1,'rgba(255,155,70,0)');
 b.fillStyle=fireG;b.fillRect(0,0,w,h);
},512,256);
env.mapping=T.EquirectangularReflectionMapping;
if(!software){
 const pmrem=new T.PMREMGenerator(renderer);
 room.environment=pmrem.fromEquirectangular(env).texture;
 pmrem.dispose();
 room.environmentIntensity=.62;
}else{
 room.environment=null;
}
const fill=point(room,'#ffe5be',11,0,3.8,1.8,12);const spruce=point(room,'#ffe0b2',8,-3.6,2.7,-1.3,7);const windowLight=point(room,'#fff0d4',11,3.4,3,-3.85,7);

const loader=new T.TextureLoader,cache={}
function trackedImage(url){
 const texture=new T.Texture()
 tasks.push(retry(async i=>{
   const loaded=await loader.loadAsync(url+(i?'?retry='+i:''))
   texture.image=loaded.image;texture.needsUpdate=true
 }).catch(e=>{throw Error(url,{cause:e})}))
 return texture
}
function surface(name,color='#ffffff',u=1,v=1,strength=.65){
function get(type){const key=name+type+u+','+v;if(cache[key])return cache[key];let t=trackedImage('./textures/'+name+'_'+type+'.jpg');if(type==='diff')t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);t.anisotropy=maxAniso;return cache[key]=t}
return mat(color,.72,0,{map:get('diff'),normalMap:get('nor_gl'),normalScale:new T.Vector2(strength,strength)})}
const panel=surface('wooden_panels','#567669',2,1),timber=surface('american_walnut_veneer','#f2d4ae'),oak=surface('american_walnut_veneer','#c69c76'),velvet=surface('poly_wool_herringbone','#ce303c'),fir=mat('#153728');
// ── 高质感法式乡村风装修：1024px 威尼斯灰泥墙 · 温润白漆石膏线脚 · 丝光浅橡木地板 ──
const plasterTex=tex((b,w,h)=>{
 const bg=b.createLinearGradient(0,0,0,h);
 bg.addColorStop(0,'#e5d6be');bg.addColorStop(.14,'#f1e5d1');bg.addColorStop(.82,'#eee0ca');bg.addColorStop(1,'#dac7ac');
 b.fillStyle=bg;b.fillRect(0,0,w,h);
 for(let i=0;i<2200;i++){
  b.fillStyle=i%2?'rgba(255,252,245,.055)':'rgba(176,146,112,.055)';
  b.beginPath();b.ellipse(rand()*w,rand()*h,range(24,130),range(12,68),rand()*PI,0,PI*2);b.fill()
 }
 for(let i=0;i<9000;i++){
  b.fillStyle=i%2?'rgba(255,255,255,.06)':'rgba(128,104,78,.05)';
  b.fillRect(rand()*w,rand()*h,range(1,3),range(1,3));
 }
},1024,1024);
const plaster=mat('#f6ecda',.92,0,{map:plasterTex,bumpMap:plasterTex,bumpScale:.018});
plaster.emissiveMap=plasterTex;plaster.emissive.set('#dfcaa8');plaster.emissiveIntensity=.18;
const trimTex=tex((b,w,h)=>{
 b.fillStyle='#f6f0e4';b.fillRect(0,0,w,h);
 for(let i=0;i<600;i++){b.strokeStyle=i%2?'rgba(178,160,136,.12)':'rgba(255,255,255,.16)';b.lineWidth=range(.6,2);b.beginPath();const y=rand()*h;b.moveTo(0,y);b.bezierCurveTo(w*.35,y+range(-3,3),w*.7,y+range(-3,3),w,y+range(-2,2));b.stroke()}
},512,512);
const trim=mat('#faf5ea',.48,0,{map:trimTex,bumpMap:trimTex,bumpScale:.008});
const beam=surface('american_walnut_veneer','#e5c9a0',2,1,.55);beam.roughness=.68;
const stripeTex=tex((b,w,h)=>{b.fillStyle='#eceae4';b.fillRect(0,0,w,h);for(let x=0;x<w;x+=40){b.fillStyle='#92a4b0';b.fillRect(x,0,17,h);b.fillStyle='rgba(146,164,176,.45)';b.fillRect(x+20,0,2,h)}for(let i=0;i<24000;i++){b.fillStyle=i%2?'rgba(255,255,255,.16)':'rgba(92,98,106,.09)';b.fillRect(rand()*w,rand()*h,1,3)}},512,512);
stripeTex.wrapS=stripeTex.wrapT=T.RepeatWrapping;stripeTex.repeat.set(2,1);
const curtain=mat('#ffffff',.9,0,{map:stripeTex,bumpMap:stripeTex,bumpScale:.012});
surface('wool_boucle','#df1932',1.1,1.1,.9)
panel.color.set('#edc5a0');panel.emissiveMap=panel.map;panel.emissive.set('#c8a189');panel.emissiveIntensity=.47
const rug=prop(room,'29.glb',-.3,.009,-.8,5.4,.058,4.05);

const floorMat=surface('wooden_floor_02','#e5c89e',4,3,.78);floorMat.roughness=.52;floorMat.envMapIntensity=.75;
const floorboards=mesh(room,new T.PlaneGeometry(11,10),floorMat,0,0,0);floorboards.rotation.x=-PI/2;
const parts=[],original=trackedImage('./hearth.webp');original.colorSpace=T.SRGBColorSpace
function sample(x,y,w,h){let m=original.clone();parts.push(m);m.offset.set(x/1672,1-(y+h)/941);m.repeat.set(w/1672,h/941);return m}


for(const s of [-1,1]){box(room,plaster,s*5.47,2.4,0,.2,5,10);box(room,trim,s*5.34,.52,0,.12,1.04,10);for(let i=-4;i<6;i++)box(room,trim,s*5.26,.52,i,.08,1.08,.07);box(room,trim,s*5.3,1.1,0,.14,.11,10)}
box(room,plaster,0,2.4,5.04,11,5,.18);box(room,trim,0,4.96,0,11,.18,10);box(room,plaster,0,4.92,0,11,.14,10);
for(let i=-4;i<=4;i+=2)box(room,beam,0,4.73,i,11,.28,.24)
for(const [x,y,w,h] of [[-1.65,2.45,7.7,4.9],[5,2.45,1.1,4.9],[3.33,.62,2.26,1.24],[3.33,4.48,2.26,.94]])box(room,plaster,x,y,-4.87,w,h,.18);
for(let x of [-5.14,-1.99,1.94,4.72])box(room,trim,x,2.38,-4.7,.18,4.78,.22);
for(let y of [.19,1.06,4.45])box(room,trim,0,y,-4.7,11,.15,.2);
const win=group(room,3.33,2.63,-4.73);
for(let x of [-1.14,-.38,.38,1.14])box(win,trim,x,0,0,.048,2.9,.08);
for(let y of [-1.4,-.49,.49,1.4])box(win,trim,0,y,0,2.37,y===-.49?.125:.048,.086);
box(win,trim,0,-1.42,.09,2.63,.13,.46);
for(let s of [-1,1])for(let i=0;i<6;i++)oval(win,curtain,s*(1.05+i*.061),0,.19+.05*sin(i*2),.079,1.66,.083);
// Maintain scene seeds for existing furnishings.
for(let i=0;i<1200+19*3;i++)rand()
const flakes=new Float32Array(1500);for(let i=0;i<flakes.length;i+=3)flakes.set([range(0,8),range(0,6),range(-10,-5)],i);const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(flakes,3));const weather=new T.Points(fg,new T.PointsMaterial({color:0xf6faff,size:.033}));room.add(weather);
let snowSpeed=1;pick(weather,'调整雪量',()=>{snowSpeed=(snowSpeed+1)%3;weather.visible=!!snowSpeed});
const bells=group(win,0,1.24,.32);prop(bells,'18.glb',0,-.51,0,.619,.52,.285);
let ring=-10;pick(bells,'黄铜铃',()=>{ring=performance.now()/1000;chime()});
for(let j=0;j<5;j++){
let shelf=group(room,-4+j*2,0,4.51);shelf.rotation.y=PI;prop(shelf,'wooden_bookshelf_worn',0,0,0,1.99,3.7,.75);
for(let i=0;i<5;i++)for(let k=0;k<3;k++)prop(shelf,(i+j+k)%2?'BooksA.glb':'BooksB.glb',-.59+k*.59,.19+i*.666,.156,.565,.46,.36,0,['#dfd1be','#cbb8a4','#b8c3b0'][k])}
prop(room,'wooden_bookshelf_worn',-3.6,0,-4.29,2.58,4.39,.76);
for(let i=0;i<6;i++)for(let k=0;k<3;k++)prop(room,'BooksA.glb',-4.33+k*.73,.17+i*.69,-4.1,.715,.51,.42,0,['#e0d3c0','#cdb9a4','#bcc6b5'][k]);
prop(room,'Lantern_01',-1.82,0,-2.73,0,.68,0,.36);glow(room,-1.82,.27,-2.59,.74);



const sofaFill=point(room,'#ffe0b8',4.7,2.74,2.65,-.45,4);const floorFill=point(room,'#ffd29d',18,1,3,3.2,6);
const hearth=group(room,0,0,-4.06)
const masonry={
 Base:'#dcd0bf',Mortar:'#b4a490',Brick:'#b89d82',Jamb:'#ede3d3',Pier:'#e5d9c6',
 Crown:'#f2eadc',Trim:'#f4ede0',Iron:'#2f2724',Logs:'#5c3d2b',Char:'#2e201c'
}
tasks.push(later(()=>binary(reader,'./models/stove33.glb'),3).then(({scene})=>{
 scene.scale.set(.49,.499,.438)
 scene.position.z=.024
 scene.updateMatrixWorld(true)
 scene.traverse(o=>{
  if(!o.isMesh)return
  const id=o.name.slice(6),geo=o.geometry,a=geo.attributes.position,uv=[],colors=[]
  const color=new T.Color(masonry[id]),v=V(0,0,0)
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
   uv.push((v.x+.62*v.z)*.67,v.y*.72+.32*v.z)
   const soot=id==='Brick'?1-.26*T.MathUtils.clamp((v.y-.45)/1.35,0,1):1
   const k=(id==='Brick'?.84+.11*sin(43*Math.floor(v.y*7.82-.15)+Math.floor((v.x+v.z)*3.67))+.05*cos(v.x*3):.94+.06*cos(Math.floor(v.y*4.4)*28+Math.sign(v.x)))*soot
   colors.push(color.r*k,color.g*k,color.b*k)
  }
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const m=id==='Trim'?trim.clone():id==='Logs'?surface('bark_brown_02','#c99c78'):id==='Iron'?mat('#ffffff',.48,.72):mat('#ffffff',.82,0,{map:plasterTex,bumpMap:plasterTex,bumpScale:.014})
  m.vertexColors=true;o.material=m;o.castShadow=o.receiveShadow=true
 })
 hearth.add(scene)
}))
shadow(room,0,1.99,-4.765,5.75,6.1).rotation.x=0;
for(let x of [-4,-2,0,2,4])shadow(room,x,.011,-4.59,6,2.6);
shadow(room,0,.032,-3.6,4,2.2);let coals=new T.MeshBasicMaterial({color:0xff5425});for(let i=0;i<42;i++)oval(hearth,coals,range(-.72,.72),.255,range(.39,.67),range(.016,.062),.018,.03);
const fx={time:{value:0},amount:{value:.6}};
const flameMat=new T.ShaderMaterial({uniforms:fx,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec2 st;uniform float time,amount;
void main(){float y=st.y/(.45+.65*amount),x=st.x*2.-1.;float a=0.;
for(int i=0;i<9;i++){float k=float(i);float t=time*(3.+.3*k)+k*7.;float h=.78-.046*abs(k-4.)+.12*sin(t)+.08*cos(t*1.4);float d=abs(x-(k-4.)*.178-y*(.08*sin(t-y*9.)+.067*sin(t*1.6-y*11.)));a+=max(0.,1.-d/(.01+.19*max(0.,h-y)))*smoothstep(0.,.27,h-y);}
vec3 col=mix(vec3(1.,.19,.015),vec3(1.,.91,.36),clamp(a*.73-y*.3,0.,1.));gl_FragColor=vec4(col,clamp(a,0.,1.)*smoothstep(0.,.16,y)*smoothstep(.0,.12,amount));}`});
for(let i=0;i<3;i++){let plane=mesh(hearth,new T.PlaneGeometry(1.54,1.11),flameMat,0,.91,.24+i*.156);plane.rotation.y=(i-1)*.36}
let fireLight=point(room,'#ffa856',8,0,.92,-3.21,5.7),ember=glow(hearth,0,.6,.6,2.0,'#ff9b4a');pick(hearth,'拨旺炉火',()=>heat.value=(+heat.value+30)%120);
round(hearth,trim,0,2.41,.53,.98,.08,.43);prop(hearth,'mantel_clock_01',0,2.45,.559,.88,.46,.33);
const wick=glow(hearth,-1.16,3.02,.48,.42);wick.visible=false;


const art=group(room,0,3.47,-4.51);shadow(art,0,0,-.24,4.2,2.69).rotation.x=0;
prop(art,'fancy_picture_frame_01',0,-.79,0,2.79,1.58,.12);


const mantelFill=point(room,'#ffd296',4,0,2.95,-3.57,3.4);



const tree=makeOliveTree(room,[-3.21,.02,-2.98],.96,mobile());tree.tree.rotation.y=PI;tree.tree.scale.set(1.0,1.04,1.0);
if(tree.accent)tree.accent.intensity=3;
shadow(room,-3.1,.036,-2.9,3.2,3.0);
pick(tree.tree,'橄榄树',()=>{tree.chime(0,performance.now()/1000);chime()});
function wakeScene(){if(paused){paused=false;toggle();requestAnimationFrame(frame)}}
const gifts=surprises(room,{chime,note:n=>{sound();tone(440*2**((n-69)/12))},resume:wakeScene});
let sofa=group(room,3.35,0,-1.68);sofa.rotation.y=-.65;
shadow(sofa,0,.03,0,4.55,2.4);
prop(sofa,'sofa_03',0,0,0,3.64,1.73,1.56,0,null);
prop(sofa,'throw_pillows_01',-1.04,.837,.114,.75,.7,.34,.11,null,'throw_pillows_01_pillow01');
prop(sofa,'throw_pillows_01',1.148,.84,.132,.73,.69,.34,-.17,null,'throw_pillows_01_pillow02');



let throwSim
let path=new T.CatmullRomCurve3([[1.57,-.82],[1.795,-.58],[1.55,-.294],[1.434,-.077],[1.15,.017],[.947,.121],[.914,.38],[.892,.665],[.748,.824],[.23,.858]].map(([y,z])=>V(0,y,z)));
tasks.push(later(()=>binary(reader,'./models/28.glb'),7).then(({scene})=>{
 throwSim=drape(sofa,scene,path,canvas,camera,wakeScene,()=>games.busy||document.body.classList.contains('dressing')||!!document.querySelector('dialog[open]'))
 const frames=Array.from({length:501},(_,j)=>[path.getPointAt(j/500),path.getTangentAt(j/500)]);
 scene.traverse(o=>{
 if(!o.isMesh)return;
 const pile=o.name==='Cashmere'
 const a=o.geometry.attributes.position,coord=new Float32Array(2*a.count),yarn=new Float32Array(3*a.count)
 const wine=new T.Color(pile?'#dfb0b2':'#c88f93')
 o.material=o.material.clone()
 o.material.color.set('#ffffff');o.material.vertexColors=true
 o.material.roughness=.95;o.material.metalness=0
 o.material.sheenColor?.set('#ecd0d1')
 o.material.emissive.set('#382324');o.material.emissiveIntensity=.18
 for(let i=0;i<a.count;i++){
 const x=a.getX(i),y=a.getY(i),z=a.getZ(i),h=y-1.07,k=z+.28;
 const t=k<0?.79+k:h<0?.79+.28*PI/2-h:.79+.28*Math.atan2(k,h);
 const offset=(k<0?h:k*(h<0?1:0)+(h>=0?Math.hypot(h,k):0))-.28;
 const u=T.MathUtils.clamp(t/2.25,0,1),[q,n]=frames[Math.round(u*500)],w=.032+offset*.46;
 const dye=wine,grain=.93+.046*cos(x*47)+.035*sin(t*187+x*1.3)
 yarn[3*i]=dye.r*grain;yarn[3*i+1]=dye.g*grain;yarn[3*i+2]=dye.b*grain
 coord[2*i]=x;coord[2*i+1]=u
 a.setXYZ(i,.58+x*.39+.041*sin(4*u),q.y+w*n.z,q.z-w*n.y)
 }
 a.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere()
 o.geometry.setAttribute('color',new T.BufferAttribute(yarn,3))
 throwSim.bind(o,coord)
 });sofa.add(scene)
}));



const gait=Promise.all([bytes('./models/gait.bin',false),bytes('./models/loaf.bin',false)]);tasks.push(gait);const pets=[];
function cat(parent,x,y,z,light,rot){
 const body=group(parent,x,y,z);body.rotation.y=rot;
 const kitten=group(body),size=light?.372:.393;
 kitten.scale.setScalar(size);
 const id=light?'02_Pearl':'01_Honey';
 kitten.name=id;
 let data={body,kitten,t:-20,light,size};pets.push(data);
 const loader=new T.FileLoader();loader.setResponseType('arraybuffer');
 tasks.push(later(()=>bytes('./models/'+id+'.bin'),1).then(buf=>{
  let vertexCount=0,indexCount=0
  for(let cursor=0;cursor<buf.byteLength;){
   const [n,l]=new Uint32Array(buf,cursor,2);vertexCount+=n;indexCount+=l;cursor+=8+n*12+l*4
  }
  const v=new Float32Array(vertexCount*3),colors=new Float32Array(vertexCount*3),indices=new Uint32Array(indexCount)
  let base=0,indexOffset=0
  const channel=[1.015,.892,.784],linear=Float32Array.from({length:256},(_,i)=>(i/255)**2)

  for(let off=0;off<buf.byteLength;){
   const [count,L]=new Uint32Array(buf,off,2);off+=8;
   const pos=new Int16Array(buf,off,count*3);off+=count*6;
   const n=new Int8Array(buf,off,count*3);off+=count*3;
   const col=new Uint8Array(buf,off,count*3);off+=count*3;
   const f=new Uint32Array(buf,off,L);off+=L*4;
   for(let k=0;k<count*3;k+=3){
    const X=pos[k]/9200,Y=pos[k+2]/9200,Z=-pos[k+1]/9200;
    const at=3*base+k;v[at]=X;v[at+1]=Y;v[at+2]=Z;
    const nx=n[k]/126,ny=n[k+2]/126,nz=-n[k+1]/126;
    const sun=Math.max(0,-nx*.58+ny*.67+nz*.46),rim=Math.max(0,nx*.69+ny*.45-nz*.55);
    const l=(.34+.60*sun+.39*rim+.075*ny)*(.6+.4*Math.min(1,Math.max(0,Y*4)));
    const eye=count===6050;
    for(let h=0;h<3;h++){
      let c=linear[col[k+h]];
      colors[at+h]=eye?c*1.03:c*l*channel[h]
    }
   }
   for(let i=0;i<L;i++)indices[indexOffset++]=base+f[i];base+=count;
  }
  const geo=new T.BufferGeometry();geo.setIndex(new T.BufferAttribute(indices,1));
  geo.setAttribute('position',new T.BufferAttribute(v,3));geo.setAttribute('color',new T.BufferAttribute(colors,3));
  geo.computeBoundingSphere();
  const ob=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));ob.name=id+(light?' • Cats10R':' • Golden v6');kitten.add(ob);return gait.then(([buf,loaf])=>rig(data,ob,buf,loaf));
 }));
 shadow(body,0,.028,0,1.09,1.18).material.opacity=.47;shadow(body,0,.026,.10,.78,.77).material.opacity=.49;shadow(body,0,.024,.298,.437,.261).material.opacity=.53;
 pick(body,light?'浅色猫':'金色猫',()=>{data.greet?.();data.t=performance.now()/1000;wakeScene();games.meow(light)})
}
cat(room,-1.03,.046,-1.44,true,.24);cat(sofa,-.19,.799,.14,false,-.094);































const table=group(room,1.31,.02,.32);shadow(table,0,.02,0,2.89,2.15);
prop(table,'gothic_coffee_table',0,0,0,2.29,.698,1.49);
const honeyTop=surface('american_walnut_veneer','#cfa070',1.4,1,.48);honeyTop.roughness=.44;honeyTop.envMapIntensity=.78;
const tabletop=round(table,honeyTop,0,.693,0,2.23,.032,1.45,.015);
pick(tabletop,'俯瞰茶几',()=>travel('table'));

let studio=null;
let letterState='inBox'; // 'inBox' | 'closeUpClosed' | 'opening' | 'openCard' | 'cardZoom' | 'readingLetter'
let hasOpenedLetter=false;
const post=$('#post'),mb=$('#mailbox'),mailCanvas=$('#mailview'),mailTip=$('#mailTip'),mailActions=$('#mailActions'),read=$('#read'),skip=$('#skipmail'),bodytext=$('#bodytext');
let mailRun=0,mailLastNow=0,mailAnimT=0,mailAnimMode='idle',mailPaperSfxPlayed=false;
let mailPtrDown=null,mailPtrNdc=new T.Vector2(0,0),mailParallax={x:0,y:0};
const mailRaycaster=new T.Raycaster();
const mailEase=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
const mailEaseOut=x=>{x=Math.max(0,Math.min(x,1));return 1-(1-x)**3};

function setMailTip(text){
 if(!text){mailTip.hidden=true;return}
 mailTip.textContent=text;mailTip.hidden=false;
}
function renderMailActions(){
 if(letterState==='closeUpClosed'){
  mailActions.innerHTML='<button type="button" class="primary" data-mail-act="open">点击火漆印拆信</button>';
  mailActions.hidden=false;
 }else if(letterState==='openCard'){
  mailActions.innerHTML='<button type="button" class="primary" data-mail-act="zoomCard">取出卡片细看</button><button type="button" data-mail-act="readLetter">打开卡片读祝福</button><button type="button" class="ghost" data-mail-act="reseal">重新拆信</button>';
  mailActions.hidden=false;
 }else if(letterState==='cardZoom'){
  mailActions.innerHTML='<button type="button" class="primary" data-mail-act="readLetter">翻到背面看祝福</button><button type="button" data-mail-act="backToEnvelope">放回粉色信封</button><button type="button" class="ghost" data-mail-act="reseal">重新拆信</button>';
  mailActions.hidden=false;
 }else{
  mailActions.hidden=true;mailActions.innerHTML='';
 }
}
function prepareMail(){
 const r=new T.WebGLRenderer({canvas:mailCanvas,alpha:true,antialias:true});
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 r.outputColorSpace=T.SRGBColorSpace;
 const sc=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.1,42);eye.position.set(0,0,10.6);
 const key=new T.DirectionalLight(0xfff7ec,1.72);key.position.set(-3.2,4.6,7.5);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-4,right:4,bottom:-4,top:4,near:.2,far:18});key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00025;key.shadow.normalBias=.003;key.shadow.radius=2;
 const fill=new T.DirectionalLight(0xffe6ee,.86);fill.position.set(4.5,-1.8,5.5);
 const hemi=new T.HemisphereLight(0xfffbf6,0xead5cc,1.34);
 const stage=new T.Group();
 const closedEnv=buildClosedEnvelope({forBox:false});
 const openEnv=buildOpenEnvelope({forBox:false});
 openEnv.group.visible=false;
 stage.add(closedEnv.group,openEnv.group);
 sc.add(key,fill,hemi,stage);
 return {r,sc,eye,stage,closedEnv,openEnv}
}
function sizeMailRenderer(){
 if(!studio)return;
 const rect=mailCanvas.getBoundingClientRect();
 const px=Math.max(480,Math.min(1150,Math.round((rect.width||Math.min(innerWidth,innerHeight*.9))*Math.min(devicePixelRatio,2))));
 studio.r.setSize(px,px,false);
}
function updateMailPointerNdc(e){
 const rect=mailCanvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return false;
 mailPtrNdc.set(((e.clientX-rect.left)/rect.width)*2-1,-((e.clientY-rect.top)/rect.height)*2+1);
 mailParallax.x=mailPtrNdc.x;mailParallax.y=mailPtrNdc.y;
 return true;
}
function raycastMail(){
 if(!studio)return null;
 mailRaycaster.setFromCamera(mailPtrNdc,studio.eye);
 if(letterState==='closeUpClosed'){
  const hits=mailRaycaster.intersectObjects(studio.closedEnv.hitMeshes,true);
  return hits.length?'openEnvelope':null;
 }
 if(letterState==='openCard'||letterState==='cardZoom'){
  const hits=mailRaycaster.intersectObjects(studio.openEnv.hitCardMeshes,true);
  return hits.length?'inspectCard':null;
 }
 return null;
}
function startOpeningEnvelope(){
 if(letterState!=='closeUpClosed'||!studio)return;
 letterState='opening';mailAnimMode='opening';mailAnimT=0;mailPaperSfxPlayed=false;
 mailCanvas.style.cursor='default';setMailTip('');renderMailActions();
 studio.closedEnv.setWaxHover(false);
 studio.openEnv.resetPose();
 studio.openEnv.group.visible=true;
 studio.openEnv.setEnvelopeOpacity(0);
 studio.openEnv.setCardOpacity(0);
 studio.openEnv.cardGroup.position.set(0,-0.08,0);
 studio.openEnv.cardGroup.rotation.set(0,0,0);
 for(const s of studio.closedEnv.waxShards){s.visible=true;s.position.set(0,0,0);s.rotation.set(0,0,0);s.material.opacity=1}
 playEnvelopeSound('wax');
}
function startCardZoom(){
 if(letterState!=='openCard'||!studio)return;
 letterState='cardZoom';mailAnimMode='toCardZoom';mailAnimT=0;
 mailCanvas.style.cursor='default';setMailTip('');renderMailActions();
 studio.openEnv.setCardHover(false);
 playEnvelopeSound('paper');
}
function returnCardToEnvelope(){
 if(letterState!=='cardZoom'||!studio)return;
 letterState='openCard';mailAnimMode='toOpenCard';mailAnimT=0;
 mailCanvas.style.cursor='default';setMailTip('');renderMailActions();
 playEnvelopeSound('paper');
}
function startMailLoop(run){
 mailLastNow=performance.now();
 function tick(now){
  if(mailRun!==run||!post.open||!studio)return;
  const dt=Math.min(.05,Math.max(0,(now-mailLastNow)*.001));
  mailLastNow=now;
  const {r,sc,eye,stage,closedEnv,openEnv}=studio;
  const breathe=Math.sin(now*.0014);

  if(mailAnimMode==='enterClosed'){
   mailAnimT+=dt;
   const u=mailEaseOut(mailAnimT/.58);
   closedEnv.group.visible=true;openEnv.group.visible=false;
   closedEnv.setOpacity(u);
   closedEnv.group.scale.setScalar(.86+.14*u);
   closedEnv.group.position.set(0,-0.32*(1-u),0);
   stage.rotation.set(-0.24*(1-u),0.14*(1-u),0);
   if(mailAnimT>=.58){mailAnimMode='idle';closedEnv.group.position.set(0,0,0);closedEnv.group.scale.setScalar(1);closedEnv.setOpacity(1)}
  }else if(mailAnimMode==='enterOpenCard'){
   mailAnimT+=dt;
   const u=mailEaseOut(mailAnimT/.55);
   closedEnv.group.visible=false;openEnv.group.visible=true;
   openEnv.setEnvelopeOpacity(u);openEnv.setCardOpacity(u);
   openEnv.group.scale.setScalar(.88+.12*u);
   openEnv.group.position.set(0,-0.22*(1-u)-0.18*u,0);
   openEnv.cardGroup.position.set(0,.42+.30*u,0);
   openEnv.cardGroup.rotation.set(0,0,.022*u);
   stage.rotation.set(-0.18*(1-u),0,0);
   if(mailAnimT>=.55){mailAnimMode='idle';openEnv.group.scale.setScalar(1);openEnv.group.position.set(0,-0.18,0);openEnv.cardGroup.position.set(0,.72,0);openEnv.cardGroup.rotation.set(0,0,.022)}
  }else if(mailAnimMode==='opening'){
   mailAnimT+=dt;
   const t=mailAnimT;
   // Phase 1 (0 - 0.58s): Wax breaks into soft fading rose crumbs + V-flap & lace lift open
   const sealPop=mailEase(t/.24);
   const shardU=Math.min(1,t/.56);
   const flapU=mailEase((t-.08)/.54);
   closedEnv.waxSealGroup.position.set(0,FLAP_APEX_Y+0.08*sealPop,.034+.28*sealPop);
   closedEnv.waxSealGroup.scale.setScalar(1-.35*sealPop);
   closedEnv.waxSealGroup.visible=t<.22;
   for(const s of closedEnv.waxShards){
    s.position.set(s.userData.vx*shardU,s.userData.vy*shardU-.42*shardU*shardU,s.userData.vz*shardU);
    s.rotation.set(s.userData.rx*shardU,s.userData.ry*shardU,0);
    s.material.opacity=Math.max(0,1-shardU*1.15);
    s.visible=shardU<.92;
   }
   closedEnv.flapPivot.rotation.x=-0.88*flapU;
   // Phase 2 (0.50 - 1.08s): Smooth center-aligned cross-fade from Fig 5 closed -> Fig 4 frosted pink open
   const fadeU=mailEase((t-.50)/.58);
   closedEnv.setOpacity(1-fadeU);
   closedEnv.group.scale.setScalar(1+.025*fadeU);
   openEnv.group.visible=fadeU>0.005;
   openEnv.setEnvelopeOpacity(fadeU);
   openEnv.setCardOpacity(fadeU);
   openEnv.group.scale.setScalar(.96+.04*fadeU);
   openEnv.group.position.set(0,-0.18*fadeU,0);
   // Phase 3 (1.02 - 1.72s): Cream black-lace card glides up to exact Fig 4 half-inserted showcase pose
   if(t>=1.02&&!mailPaperSfxPlayed){mailPaperSfxPlayed=true;playEnvelopeSound('paper')}
   const slideU=mailEaseOut((t-1.02)/.70);
   openEnv.cardGroup.position.set(0,-0.08+.80*slideU,0);
   openEnv.cardGroup.rotation.set(0,0,.022*slideU);
   stage.rotation.set(0,0,0);
   if(t>=1.72){
    closedEnv.group.visible=false;
    for(const s of closedEnv.waxShards)s.visible=false;
    openEnv.group.scale.setScalar(1);openEnv.group.position.set(0,-0.18,0);
    openEnv.setEnvelopeOpacity(1);openEnv.setCardOpacity(1);
    openEnv.cardGroup.position.set(0,.72,0);openEnv.cardGroup.rotation.set(0,0,.022);
    letterState='openCard';mailAnimMode='idle';
    hasOpenedLetter=true;vaultCtrl?.setLetterOpened?.(true);
    renderMailActions();
    setMailTip('点击奶油色卡片可取出细看，或直接读信');
   }
  }else if(mailAnimMode==='toCardZoom'){
   mailAnimT+=dt;
   const u=mailEaseOut(mailAnimT/.66);
   openEnv.setEnvelopeOpacity(1-.88*u);
   openEnv.group.position.set(0,-0.18-0.92*u,0);
   openEnv.cardGroup.position.set(0,.72+.44*u,1.62*u);
   openEnv.cardGroup.rotation.set(0,0,.022*(1-u));
   openEnv.cardGroup.scale.setScalar(1+.12*u);
   if(mailAnimT>=.66){
    mailAnimMode='idle';
    openEnv.setEnvelopeOpacity(0);
    openEnv.group.position.set(0,-1.10,0);
    openEnv.cardGroup.position.set(0,1.16,1.62);
    openEnv.cardGroup.rotation.set(0,0,0);
    openEnv.cardGroup.scale.setScalar(1.12);
    setMailTip('点击卡片可翻到背面阅读祝福正文');
   }
  }else if(mailAnimMode==='toOpenCard'){
   mailAnimT+=dt;
   const u=mailEaseOut(mailAnimT/.58);
   openEnv.setEnvelopeOpacity(u);
   openEnv.group.position.set(0,-1.10+.92*u,0);
   openEnv.cardGroup.position.set(0,1.16-.44*u,1.62*(1-u));
   openEnv.cardGroup.rotation.set(0,0,.022*u);
   openEnv.cardGroup.scale.setScalar(1.12-.12*u);
   if(mailAnimT>=.58){
    mailAnimMode='idle';
    openEnv.setEnvelopeOpacity(1);
    openEnv.group.position.set(0,-0.18,0);
    openEnv.cardGroup.position.set(0,.72,0);
    openEnv.cardGroup.rotation.set(0,0,.022);
    openEnv.cardGroup.scale.setScalar(1);
   }
  }else{
   // Subtle alive breathing & gentle cursor tilt in idle closeup states
   const tx=-mailParallax.y*.04+breathe*.012;
   const ty=mailParallax.x*.055;
   stage.rotation.x+=(tx-stage.rotation.x)*Math.min(1,dt*6);
   stage.rotation.y+=(ty-stage.rotation.y)*Math.min(1,dt*6);
  }
  try{r.render(sc,eye)}catch(e){console.error(e);showPage();return}
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
}
function resetMail(){
 mailRun++;mailAnimMode='idle';mailPtrDown=null;
 mailCanvas.style.cursor='default';
 setMailTip('');mailActions.hidden=true;
 if(!post.open)letterState='inBox';
}
function showPage(){
 resetMail();letterState='readingLetter';
 hasOpenedLetter=true;vaultCtrl?.setLetterOpened?.(true);
 mb.hidden=skip.hidden=true;read.hidden=false;bodytext.textContent=letters[3];read.scrollTop=0;
 $('#write').textContent='改写文字';$('#temporary').hidden=true;$('#again').disabled=false;
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)read.animate([{opacity:.6,transform:'translate(-50%,-50%) scale(.88)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:470,easing:'ease-out'})
}
function openMail(opts={}){
 const forceClosed=!!opts.forceClosed;
 const forceOpenCard=!!opts.forceOpenCard;
 if(forceClosed){hasOpenedLetter=false;vaultCtrl?.setLetterOpened?.(false)}
 resetMail();const run=mailRun;keys.clear();fingers.clear();
 if(!post.open)post.showModal();
 read.hidden=true;mb.hidden=skip.hidden=false;mb.style.opacity=1;mb.style.transform='';
 if(matchMedia('(prefers-reduced-motion:reduce)').matches&&!forceClosed&&!forceOpenCard)return showPage();
 studio??=prepareMail();
 sizeMailRenderer();
 studio.stage.rotation.set(0,0,0);
 studio.closedEnv.resetPose();
 studio.openEnv.resetPose();
 if(forceOpenCard||(hasOpenedLetter&&!forceClosed)){
  letterState='openCard';mailAnimMode='enterOpenCard';mailAnimT=0;
  studio.closedEnv.group.visible=false;studio.openEnv.group.visible=true;
  renderMailActions();setMailTip('点击奶油色卡片可取出细看');
 }else{
  letterState='closeUpClosed';mailAnimMode='enterClosed';mailAnimT=0;
  studio.closedEnv.group.visible=true;studio.openEnv.group.visible=false;
  renderMailActions();setMailTip('点击粉色百合火漆印拆开信封');
 }
 startMailLoop(run);
}

mailCanvas.addEventListener('pointermove',e=>{
 e.stopPropagation();
 if(!updateMailPointerNdc(e)||!studio)return;
 const hit=raycastMail();
 if(letterState==='closeUpClosed'){
  const h=hit==='openEnvelope';
  mailCanvas.style.cursor=h?'pointer':'default';
  studio.closedEnv.setWaxHover(h);
  setMailTip(h?'点击拆开信封':'点击粉色百合火漆印拆开信封');
 }else if(letterState==='openCard'){
  const h=hit==='inspectCard';
  mailCanvas.style.cursor=h?'pointer':'default';
  studio.openEnv.setCardHover(h);
  setMailTip(h?'点击取出卡片细看':'点击奶油色卡片可取出细看');
 }else if(letterState==='cardZoom'){
  const h=hit==='inspectCard';
  mailCanvas.style.cursor=h?'pointer':'default';
  setMailTip(h?'点击翻到背面看祝福':'点击卡片可翻到背面阅读祝福正文');
 }else{
  mailCanvas.style.cursor='default';
 }
});
mailCanvas.addEventListener('pointerdown',e=>{
 e.stopPropagation();
 updateMailPointerNdc(e);
 mailPtrDown={x:e.clientX,y:e.clientY};
});
mailCanvas.addEventListener('pointerup',e=>{
 e.stopPropagation();
 if(!mailPtrDown)return;
 const dist=Math.hypot(e.clientX-mailPtrDown.x,e.clientY-mailPtrDown.y);
 mailPtrDown=null;
 if(dist>=5)return; // Drag guard: ignore moves >= 5px
 updateMailPointerNdc(e);
 const hit=raycastMail();
 if(letterState==='closeUpClosed'&&hit==='openEnvelope')startOpeningEnvelope();
 else if(letterState==='openCard'&&hit==='inspectCard')startCardZoom();
 else if(letterState==='cardZoom'&&hit==='inspectCard')showPage();
});
mailCanvas.addEventListener('pointerleave',()=>{
 mailPtrDown=null;mailCanvas.style.cursor='default';
 studio?.closedEnv?.setWaxHover(false);
 studio?.openEnv?.setCardHover(false);
});
mailActions.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-mail-act]');
 if(!btn)return;
 const act=btn.dataset.mailAct;
 if(act==='open')startOpeningEnvelope();
 else if(act==='zoomCard')startCardZoom();
 else if(act==='backToEnvelope')returnCardToEnvelope();
 else if(act==='readLetter')showPage();
 else if(act==='reseal')openMail({forceClosed:true});
});
$('#viewCardBtn').onclick=()=>openMail({forceOpenCard:true});
$('#again').onclick=()=>openMail({forceClosed:true});
skip.onclick=showPage;$('#exitmail').onclick=()=>post.close();post.onclose=resetMail;
$('#write').onclick=()=>{
 const a=bodytext.querySelector('textarea');
 if(a){letters[3]=a.value;showPage();return}
 const input=document.createElement('textarea');input.rows=5;input.value=letters[3];input.setAttribute('aria-label','信笺正文');bodytext.replaceChildren(input);$('#write').textContent='完成';$('#temporary').hidden=false;$('#again').disabled=true;input.focus()
};
const games=winter({room,camera,table,win,canvas,group,mat,mesh,box,round,ball,oval,cylinder,tube,glow,shadow,point,pick,travel,wakeScene,chime,audio(){sound();return enabled?[ac,master]:null},light:windowLight,tex,snowfall:weather.userData.tap,tasks,receivers:[floorboards,rug,sofa,table]})
const biscuits=[];let plate=group(table,.727,.716,.284);
prop(plate,'carved_wooden_plate',0,0,0,.663,.069,.663);
for(const [name,x,z,h,angle] of [
 ['ginger',-.104,-.102,.214,.15],['snowflake',.108,-.099,.203,-.12],
 ['mitten',-.103,.108,.194,-.15],['pine',.103,.11,.212,.11]]){
 const obj=prop(plate,name+'.glb',x,.042,z,({ginger:.176,snowflake:.198,mitten:.15,pine:.143})[name],.032,h,angle);
 const shade=shadow(plate,x,.041,z,.205,.226);shade.material.opacity=.47;biscuits.push({obj,shade,name,uniform:{value:0}})
}
const takeCookie=treats({items:biscuits,travel,sound,refresh:wakeScene,crunch:()=>{sound();if(enabled){hiss(.11,3700,.25);setTimeout(()=>hiss(.085,1550,.16),68);setTimeout(()=>hiss(.06,2800,.08),129)}}});
pick(plate,'点心',takeCookie)
for(let [x,z,r] of [[.727,.284,.76],[.695,-.215,.46],[-.744,-.112,.65]])shadow(table,x,.714,z,r,r);

for(const p of pets)roam(p,room,games.props,()=>following?null:camera.position,()=>following&&following!==p?null:camera.position,win.position,()=>{
 if(following===p)travel('home')
})
const frenchRose=mat('#d69699',.78),frenchCream=mat('#f4ece0',.86);
const ponies=[];let carousel=group(table,-.744,.7,-.112);cylinder(carousel,gold,0,.066,0,.295,.13);cylinder(carousel,frenchCream,0,.138,0,.275,.035);mesh(carousel,new T.ConeGeometry(.332,.22,24),frenchRose,0,.685,0);cylinder(carousel,gold,0,.573,0,.337,.04);ball(carousel,gold,0,.812,0,.045);
for(let i=0;i<5;i++){let h=group(carousel,.199*cos(i*1.257),.35,.199*sin(i*1.257));h.rotation.y=-i*1.257+PI/2;cylinder(h,gold,0,0,0,.009,.436);ponies.push(prop(h,'horse_statue_01',0,-.142,0,.184,.252,.09))}
for(let i=0;i<24;i++){let a=i*PI/12;ball(carousel,glasswarm,.33*cos(a),.565,.33*sin(a),.013);if(i%3===0)tube(carousel,gold,[[0,.8,0],[.16*cos(a),.698,.16*sin(a)],[.333*cos(a),.58,.333*sin(a)]],.009)}

carousel.scale.setScalar(.76);pick(carousel,'八音盒',musicBox);
const frenchDecor=buildFrenchCountryDecor({room,hearth,art,table,sofa,group,mat,mesh,box,round,ball,oval,cylinder,tube,glow,point,shadow,pick,travel,chime,renderer,tasks});
const vaultCtrl=chest({reader,table,tasks,pick,shadow,chime,openMail,onFindClue:()=>{travel('baskets');basketPuzzle.setBackToVaultVisible(true)}})
const sugarRitual=buildSugarRitual({table,camera,canvas,cocoaMugGroup:games.cocoaMugGroup,cocoaLiquidMesh:games.cocoaLiquidMesh,cocoaInnerRadius:games.cocoaInnerRadius,getCocoaLiquidY:games.getCocoaLiquidY,isCocoaHeld:games.isCocoaHeld,travel,wakeScene,audio(){sound();return enabled?[ac,master]:null},shadow,software});
window.__sugarRitual=sugarRitual;
pick(sugarRitual.sugarJarGroup,'薄荷绿糖罐',()=>{travel('sugar');sugarRitual.setControlsVisible(true)});
pick(sugarRitual.glassDishGroup,'水晶碟与银糖夹',()=>{travel('sugar');sugarRitual.setControlsVisible(true)});
const cinemaSystem=buildCinemaSystem({room,camera,canvas,leftCabinetTop:frenchDecor.leftCabinetTop,travel,wakeScene,audio(){sound();return enabled?[ac,master]:null},shadow,software});
window.__cinemaSystem=cinemaSystem;
$('#projectorBtn').onclick=()=>cinemaSystem.togglePanel();
const basketPuzzle=buildBasketPuzzle({room,camera,canvas,hangingBaskets:frenchDecor.hangingBaskets,lockCode:LOCK_CODE,travel,wakeScene,audio(){sound();return enabled?[ac,master]:null},vaultCtrl});
window.__basketPuzzle=basketPuzzle;
let boboBoard=null;
const flowerBook=buildFlowerBookSystem({
 bookGroup:frenchDecor.botanicalBook,
 camera,
 canvas,
 getCameraState(){return{goal:goal.clone(),yaw,pitch,panoramic,overhead,following}},
 setCameraPose(pos,lookAt,restored){
  if(restored){
   goal.copy(restored.goal);yaw=restored.yaw;pitch=restored.pitch;panoramic=restored.panoramic;overhead=restored.overhead;following=restored.following;
  }else{
   panoramic=false;overhead=false;following=null;goal.copy(pos);
   if(lookAt){const d=lookAt.clone().sub(pos);yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))}
  }
  if(paused){camera.position.copy(goal);camera.rotation.set(pitch,yaw,0);requestAnimationFrame(frame)}
 },
 wakeScene,
 isBlocked:()=>opening.active||post.open||dlg.open||document.getElementById('vault')?.open||basketPuzzle.isOverlayOpen()||sugarRitual.isHoldingTongs()||boboBoard?.isOpen()||games.busy||document.body.classList.contains('dressing')
});
window.__flowerBook=flowerBook;
boboBoard=buildBoboMessageBoard({
 table,
 camera,
 canvas,
 renderer,
 shadow,
 getCameraState(){return{goal:goal.clone(),yaw,pitch,panoramic,overhead,following}},
 setCameraPose(pos,lookAt,restored){
  if(restored){
   goal.copy(restored.goal);yaw=restored.yaw;pitch=restored.pitch;panoramic=restored.panoramic;overhead=restored.overhead;following=restored.following;
  }else{
   panoramic=false;overhead=false;following=null;goal.copy(pos);
   if(lookAt){const d=lookAt.clone().sub(pos);yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))}
  }
  if(paused){camera.position.copy(goal);camera.rotation.set(pitch,yaw,0);requestAnimationFrame(frame)}
 },
 wakeScene,
 isBlocked:()=>opening.active||post.open||dlg.open||document.getElementById('vault')?.open||basketPuzzle.isOverlayOpen()||sugarRitual.isHoldingTongs()||flowerBook.isOpen()||games.busy||document.body.classList.contains('dressing')
});
window.__boboBoard=boboBoard;
const player=installPlayer({T,reader,tasks,room,mat,timber,group,pick,shadow,travel,wakeScene,stereo,later,binary})
const ornaments=dress({T,room,canvas,camera,group,mesh,mat,box,ball,cylinder,shadow,chime,travel,wakeScene,games,dlg,pic,words,buttons,letters,original,parts});
// Local bounce from the fire, olive tree and French lamps.
floorFill.position.set(-.08,1.39,-1.98)
floorFill.color.set('#ffd29d');floorFill.distance=4.8
sofaFill.position.set(2.01,1.75,-1.42);sofaFill.distance=3.65
sofaFill.color.set('#ffe2bc')
spruce.position.set(-3.12,1.95,-1.91);spruce.distance=4.42
spruce.color.set('#ffe3b5')
mantelFill.position.set(-.95,3.15,-3.65);mantelFill.distance=3.4
fireLight.position.set(.03,.86,-3.36)
fill.position.set(1.48,3.8,.81)
const warmFlares=[]
for(const o of [...room.children,...hearth.children]){
 if(o.isSprite && o.material.map===glowTex && o!==ember && o!==wick)
  warmFlares.push(o)
}
const bounceGlow=glow(hearth,0,.77,.82,2.6,'#ffc082')
const candleGlow=glow(hearth,-1.16,3.02,.48,1.15,'#ffd8a0')
 let glassLight=glasswarm,plasterMat=plaster
 const paw=V(0,0,0),tint35=new T.Color()
 const petCoats=[]
 const profiles=[
  // ambient, ceiling, sofa, boards, olive, mantel, window, flame, ceiling tint, ground tint
  [1.02,11.2,2.6,4.2,5.6,2.1,1.15,.55,'#fff2dd','#c4ab8f'],
  [.84,9.4,2.6,4.8,5.8,2.4,.95,.85,'#ffd9a8','#ad8c6e'],
  [.48,4.6,2.2,4.4,7.2,2.4,.28,1.38,'#ffb870','#6d4b34'],
  [.34,3.1,1.5,2.6,4.8,1.6,.52,.98,'#ffcea0','#4e372f']
 ]
 let mood=Math.max(0,'ABCD'.indexOf(new URLSearchParams(location.search).get('light')||'A'))
 const moodBtn=$('#mood')
 function showMood(){
  moodBtn.textContent=['奶油日光','落日蜜糖','微醺烛光','静谧星夜'][mood]+' · '+'ABCD'[mood]
  document.documentElement.dataset.theme=mood>=2?'french-night':'french-day'
 }
 showMood()
 moodBtn.onclick=()=>{mood=(mood+1)%4;showMood();if(paused)requestAnimationFrame(frame)}
 function illuminate(warmth,amount,dt){
  const [sky,main,couch,wood,pine,mantel,moon,fire,tone,ground]=profiles[mood]
  const rising=opening.light,lit=.2+.38*rising+.42*warmth
  const emberLevel=Math.min(1.32,amount*1.52),waver=fireLight.intensity/7.8
  const dusk=mood===3
  const dayFactor=mood===0?1:mood===1?.62:mood===2?.12:0
  const lightFromFire=.68*emberLevel+.32*waver
  games.cupLight(Math.min(1,.38*sky*lit+.30*main/14*lit+.32*fire*lightFromFire))
  const cove=.08+.92*rising
  ambientRoom.intensity*=sky*lit
  ambientRoom.groundColor.set(ground)
  room.environmentIntensity=(.26+.38*dayFactor)*lit
  plasterMat.emissiveIntensity=(.04+.14*dayFactor)*lit
 windowLight.intensity*=moon*(.44+.56*rising)
 const k=1-Math.exp(-dt*5)
 fill.color.lerp(tint35.set(tone),paused?1:k)
 fill.intensity*=main/14*lit
 sofaFill.intensity=couch*(.42*rising+.58*lightFromFire)
 floorFill.intensity=wood*(.30*dayFactor+.70*lightFromFire)
 spruce.intensity=.18+pine*rising
 mantelFill.intensity=.32*rising+mantel*warmth
 fireLight.intensity*=fire
 frenchDecor.setLighting(dayFactor,warmth)
 wick.material.opacity=warmth*.52
 candleGlow.material.opacity=.12*warmth
 bounceGlow.material.opacity=.13*lightFromFire
 ember.material.opacity=.30*lightFromFire
 glassLight.emissiveIntensity=1.08*cove
 for(const o of warmFlares)o.material.opacity=cove*(dusk?.42:.56)
 if(!petCoats.length)for(const p of pets){
  const surfaces=new Set()
  p.kitten.traverse(o=>{if(o.material?.isMeshBasicMaterial&&o.material.vertexColors)surfaces.add(o.material)})
  petCoats.push({p,surfaces})
 }
 for(const {p,surfaces} of petCoats){
  p.body.getWorldPosition(paw)
  const glow=lightFromFire/(1+.54*((paw.z+3.17)**2+paw.x**2))
  const firGlow=rising/(1+.64*((paw.z+2.1)**2+(paw.x+3.1)**2))
  const cool=moon/(1+.45*((paw.z+3.51)**2+(paw.x-3.31)**2))
  const a=(dusk?.56:.82+.12*dayFactor)*lit
  for(const m of surfaces)m.color.setRGB(a+glow*.42+firGlow*.26+cool*.18,a*.93+glow*.24+firGlow*.21+cool*.26,a*.87+glow*.12+firGlow*.14+cool*.34)
 }
}
const scratches=[]
function startCarol(){
 sound()
 if(!muted)stereo.star()
 for(let i=0;i<3;i++)if(ac)fetch('./audio/strike'+(i+1)+'.wav').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>scratches[i]=b).catch(()=>{})
}
const opening=kindle({player,startCarol,binary,room,camera,tree,reader,tasks,later,retry,renderer,heat,shadow,chime,
 scratch(i){
  sound();if(!enabled)return
  if(!scratches[i]){
   const clip=new Audio('./audio/strike'+(i+1)+'.wav');clip.volume=.4;clip.play().catch(()=>{});return
  }
  const src=ac.createBufferSource(),gain=ac.createGain()
  src.buffer=scratches[i];gain.gain.value=.37;src.connect(gain).connect(master);src.start()
 },
 preview:new URLSearchParams(location.search).has('view')||location.hash==='#pause'})
const targets={phono:[[-2.34,1.13,1.92],[-2.92,.68,.19]],vista:[[3.33,2.85,-2.23],[3.33,2.63,-4.73]],layout:[[-.28,3.3,3.85],[-.28,.17,.43]],cookies:[[1.932,1.605,.975],[1.93,.787,.583]],stockings:[[0,2.34,-1.02],[0,2.24,-3.55]],baskets:[[-.12,2.74,1.56],[-.12,3.68,-1.78]],cinema:[[-1.92,2.10,1.02],[-5.26,2.56,.82]],remote:[[-4.12,1.52,.18],[-4.84,1.13,-.18]],projector:[[.18,1.58,3.32],[-1.35,1.18,2.22]],plushies:[[1.92,1.96,-.32],[2.62,1.56,-2.22]],floorprops:[[-.38,1.52,2.35],[-1.85,.34,.45]],chair:[[2.12,1.46,.46],[3.68,.72,1.32]],sugar:[[1.44,1.50,.86],[1.44,.84,-.14]],home:[[.12,1.93,4.15],[-.29,1.48,-3.55]],fire:[[.48,1.48,-.25],[0,1.24,-3.78]],tree:[[-2.97,1.96,3.08],[-3.16,1.47,-2.66]],cat:[[-.58,1.01,.23],[-1.04,.635,-1.41]],sofa:[[1.69,1.82,-.068],[2.94,1.44,-1.65]],table:[[1.31,2.8,1.15],[1.31,.78,.32]]};
let goal=V(0,0,0),yaw=0,pitch=0,visit=0;
camera.rotation.order='YXZ';
let overhead=false,panoramic=false,following=null
function follow(){
 const pos=following.body.position
 goal.set(pos.x+(following.light?.36:-.32),pos.y+(pos.x>-.25&&pos.x<2.6?1.56:1.12),Math.min(3.98,pos.z+Math.max(1.68,1.04/camera.aspect)))
 yaw=Math.atan2(goal.x-pos.x,goal.z-pos.z);pitch=Math.atan2(pos.y+.57-goal.y,Math.hypot(goal.x-pos.x,goal.z-pos.z))
}
function travel(name,snap=false){player.show(name==='phono');panoramic=name==='home';following=name==='cat'?pets[0]:name==='sofa'?pets[1]:null;if(!snap&&paused){snap=true;requestAnimationFrame(frame)}let [p,l]=targets[name];
 overhead=name==='table'
 sugarRitual.setControlsVisible(name==='sugar'||name==='table')
 basketPuzzle.setBackToVaultVisible(name==='baskets')
 if(overhead){
   // Fit the near corners and keep the carousel canopy clear of the toolbar.
   const distance=.30+Math.max(1.18,1.31/camera.aspect)/Math.tan(camera.fov*Math.PI/360)
   const angle=1.19
   p=[l[0],l[1]+distance*Math.sin(angle),l[2]+distance*Math.cos(angle)]
 }
 if(name==='phono'&&camera.aspect<.8)p=[-2.34,1.17,.29+1.27/camera.aspect];if(name==='layout'&&camera.aspect<.83)p=[-.49,4.42,4.43];if(name==='vista'&&camera.aspect<.8)p=[3.33,2.92,-4.73+1.3/camera.aspect];if(name==='tree'&&camera.aspect<.8)p=[-2.94,1.94,Math.max(2.94,Math.min(4.22,1.98/camera.aspect))];if(name==='stockings'&&camera.aspect<1.15)p=[0,1.96,-3.25+2.35/camera.aspect];if(name==='cookies'&&camera.aspect<.68)p=[1.93,.787+.60/camera.aspect,.583+.26/camera.aspect];goal.set(...p);let delta=V(...l).sub(goal);yaw=Math.atan2(-delta.x,-delta.z);pitch=Math.atan2(delta.y,Math.hypot(delta.x,delta.z));if(snap){camera.position.copy(goal);camera.rotation.set(pitch,yaw,0)}}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?75:Math.max(56,Math.min(74,85/camera.aspect));camera.updateProjectionMatrix()}
resize();window.onresize=()=>{resize();if(overhead)travel("table",true);if(paused)requestAnimationFrame(frame)};const startView=new URLSearchParams(location.search).get('view');travel(Object.hasOwn(targets,startView)?startView:'home',true);
function panorama(){
 if(opening.active){opening.closeMusic();return}
 keys.clear();fingers.clear()
 for(const dialog of [...document.querySelectorAll('dialog[open]')].reverse())dialog.close()
 if(games.busy)games.leave()
 if(document.body.classList.contains('dressing'))$('#dressDone').click()
 sugarRitual.onExitToPanorama()
 basketPuzzle.closeCandyOverlay(false)
 basketPuzzle.setBackToVaultVisible(false)
 flowerBook.closeBookReader(false)
 boboBoard.close(false)
 $('#markers').hidden=true;$('#hint').textContent='找彩蛋'
 travel('home')
}
$('#home').onclick=panorama
document.addEventListener('click',e=>{if(e.target.closest('[data-panorama]'))panorama()})
document.querySelectorAll('[data-x]').forEach(e=>e.onclick=()=>{let n=e.dataset.x;if(n==='cookies')return takeCookie();travel(n);if(n==='cat'||n==='sofa')hot.find(i=>i.name.includes(n==='cat'?'浅色猫':'金色猫')).o.userData.tap()});
const ray=new T.Raycaster,targets3d=hot.filter(i=>i.o!==tree.tree&&i.o!==weather).map(i=>i.o);
function tap(e){if(basketPuzzle.handleTap(e))return;if(cinemaSystem.handleTap(e))return;if(boboBoard.handleTap(e))return;if(flowerBook.handleTap(e))return;if(sugarRitual.handleTap(e))return;ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera);const bead=gifts.hit(ray);if(bead)return bead.userData.tap();const hit=ray.intersectObjects(targets3d,true).find(h=>{for(let p=h.object;p;p=p.parent)if(!p.visible)return false;return !h.object.isSprite&&!h.object.material?.map?.isRenderTargetTexture});if(hit){let o=hit.object;while(o&&!o.userData.tap)o=o.parent;o?.userData.tap(hit.object)}else if(ray.ray.intersectsSphere(new T.Sphere(V(-3.21,1.8,-2.98),1.23)))tree.tree.userData.tap()}
const markers=$('#markers');$('#hint').onclick=e=>{markers.hidden=!markers.hidden;e.target.textContent=markers.hidden?'找彩蛋':'隐藏提示'};
const shown=new Set();for(let i of hot){if(shown.has(i.name)||i.o===tree.tree)continue;shown.add(i.name);let b=document.createElement('button');b.textContent=i.name;b.onclick=i.o.userData.tap;markers.append(b);i.el=b;i.pos=new T.Box3().setFromObject(i.o).getCenter(V(0,0,0))}
let fingers=new Map(),dist,motion=0,keys=new Set();
function gap(){let [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function move(x,z){overhead=false;panoramic=false;following=null;let v=V(x,0,z).applyAxisAngle(V(0,1,0),yaw);let q=goal.clone().add(v);q.x=T.MathUtils.clamp(q.x,-4.88,4.88);q.z=T.MathUtils.clamp(q.z,-3.05,4.06);if(q.x>-.03&&q.x<2.64&&q.z>-.16&&q.z<1.59&&q.y<1.26)return;if(q.x>1.83&&q.z<-.42||q.x<-1.65&&q.z<-1.32)return;goal.copy(q)}
canvas.onpointerdown=e=>{if(basketPuzzle.isOverlayOpen()||flowerBook.isOpen()||boboBoard.isOpen())return;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);if(fingers.size===2){dist=gap();motion=100}else motion=0};
canvas.onpointermove=e=>{let old=fingers.get(e.pointerId);if(!old)return;fingers.set(e.pointerId,e);if(sugarRitual.isHoldingTongs()||basketPuzzle.isOverlayOpen()||flowerBook.isOpen()||boboBoard.isOpen())return;if(fingers.size===2){let d=gap();move(0,(dist-d)*.012);dist=d;return}let x=e.x-old.x,y=e.y-old.y;motion+=Math.abs(x)+Math.abs(y);if(motion>5){overhead=false;panoramic=false;following=null};yaw+=x*.004;pitch=T.MathUtils.clamp(pitch+y*.004,-1.24,1.18)};
canvas.onpointerup=e=>{fingers.delete(e.pointerId);if(flowerBook.isOpen()||boboBoard.isOpen())return;if(motion<6||sugarRitual.isHoldingTongs())tap(e)};canvas.onpointercancel=e=>fingers.delete(e.pointerId);
canvas.onwheel=e=>{if(flowerBook.isOpen()||boboBoard.isOpen())return;e.preventDefault();move(0,T.MathUtils.clamp(e.deltaY*.004,-.5,.5))};
canvas.addEventListener('pointermove',()=>{if(paused&&fingers.size)requestAnimationFrame(frame)});canvas.addEventListener('wheel',()=>{if(paused)requestAnimationFrame(frame)});heat.oninput=()=>{if(paused)requestAnimationFrame(frame)};window.onkeydown=e=>{if(flowerBook.isOpen()||boboBoard.isOpen())return;if(e.key==='Escape'&&!opening.active&&!post.open&&!dlg.open&&!games.busy&&(sugarRitual.isLidOpen()||sugarRitual.isHoldingTongs()||!$('#sugarbar').hidden)){panorama();return}if(!opening.active&&!post.open&&!dlg.open)keys.add(e.key.toLowerCase())};window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=()=>keys.clear();
const shared=new Map;function simplify(){
room.traverse(o=>{let m=o.material;if(!o.isMesh||!m)return;
if(software)for(const k of ['map','bumpMap','normalMap','emissiveMap'])if(m[k]?.isTexture)m[k].anisotropy=1;
if(!m.isMeshStandardMaterial||m.userData.keepMetal||m.userData.cupFinish||m===frenchDecor.shadeMat||m===frenchDecor.pleatMat||o.name==='fur')return;
if(!shared.has(m)){
const smooth=1-(m.roughness??.7);
const spec=m.metalness>.4?m.color.clone().multiplyScalar(.62):new T.Color().setScalar(.04+.44*smooth*smooth);
const l=new T.MeshPhongMaterial({map:m.map,bumpMap:m.bumpMap,bumpScale:m.bumpScale,normalMap:m.normalMap,normalScale:m.normalScale,color:m.color,vertexColors:m.vertexColors,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,emissiveMap:m.emissiveMap,specular:spec,shininess:Math.max(5,8+108*smooth*smooth)});
if(!m.map&&m.metalness>.4)l.emissive.add(m.color.clone().multiplyScalar(.18));
shared.set(m,l)}
o.material=shared.get(m)})
}
const arriving=window.parent!==window&&new URLSearchParams(location.search).get('arrival')==='1';
if(arriving){
 document.body.classList.add('threshold');
 document.querySelector('header a').onclick=e=>{e.preventDefault();parent.postMessage('globe-return',location.origin)};
 window.addEventListener('message',e=>{
  if(e.source!==parent||e.origin!==location.origin||e.data!=='walk-in')return;
  paused=false;toggle();document.body.classList.remove('threshold');requestAnimationFrame(frame);
 })
}
let paused=arriving||location.hash==='#pause',t0=0;const pauseButton=$('#pause');function toggle(){pauseButton.textContent=paused?'继续':'暂停'}toggle();pauseButton.onclick=()=>{paused=!paused;toggle();if(!paused)requestAnimationFrame(frame)};function frame(ms,prime=false){if(!complete&&!prime)return;if(document.hidden&&!paused&&!prime){requestAnimationFrame(frame);return}if(document.querySelector("dialog[open]")||flowerBook.isReaderVisible()||(software&&boboBoard.isModalVisible())){if(!paused)requestAnimationFrame(frame);return}let t=ms*.001,dt=Math.min(.09,t-t0);t0=t;if(!dlg.open&&keys.size)move((+keys.has('d')-keys.has('a'))*dt*2,(+keys.has('s')-keys.has('w'))*dt*2);
if(!opening.active&&!paused&&!prime)for(const p of pets){p.attention=Math.exp(-2*Math.max(0,t-p.t));p.step(dt,games.props)}
if(!prime&&!paused)throwSim?.tick(dt)
if(following)follow()
let k=paused?1:1-Math.exp(-dt*8);camera.position.lerp(goal,k);camera.rotation.y+=Math.atan2(sin(yaw-camera.rotation.y),cos(yaw-camera.rotation.y))*k;const nearCat=panoramic?Math.max(0,...pets.map(p=>Math.min(1,Math.max(0,(p.body.position.z-.7)/1.37))*Math.max(0,1-Math.abs(p.body.position.x)*.19))):0
camera.rotation.x+=(pitch-.232*nearCat-camera.rotation.x)*k;
if(opening.active){
 const narrow=T.MathUtils.clamp((.85-camera.aspect)/.37,0,1)
 camera.rotation.y=.014+.21*narrow;camera.rotation.x=-.039
}
const warmth=opening.update(dt,t)
let amount=+heat.value/100*warmth;fx.amount.value=amount;fx.time.value=t;fireLight.intensity=amount*(12+sin(8*t)+cos(13*t));ember.material.opacity=amount*.67;coals.color.setRGB(2*amount,.24*amount,.02);
if(enabled){air.gain.value=amount*.13;if(rand()<dt*amount*3)hiss(.12,1650,.11)}
for(const p of pets){let dt=t-p.t,a=Math.exp(-2*Math.max(0,dt));p.kitten.rotation.z=a*.048*Math.sin(dt*8)}
player.step(dt);ornaments.step(t);games.step(dt,t);sugarRitual.tick(dt,t);cinemaSystem.tick(dt,t);basketPuzzle.tick(dt,t);illuminate(warmth,amount,dt);if(BRIGHT){document.documentElement.dataset.bright='1';if(VIEW==='vista'){camera.position.set(3.33,2.85,-2.23);camera.lookAt(3.33,2.4,-4.73)}else{camera.position.set(.12,1.93,4.15);camera.lookAt(-.29,1.48,-3.55)}ambientRoom.intensity=1.15;fill.intensity=9;windowLight.intensity=10;floorFill.intensity=6;sofaFill.intensity=3.4;spruce.intensity=4.5;mantelFill.intensity=3.4;fireLight.intensity=10;ember.material.opacity=.7;wick.material.opacity=.6;candleGlow.material.opacity=.5;bounceGlow.material.opacity=.4}floorFill.color.set('#ffb877');gifts.step(dt);tree.update(t,dt,false,()=>{},opening.light);if(music&&enabled){carousel.rotation.y+=dt*1.7;ponies.forEach((horse,i)=>horse.position.y=-.142+.028*sin(t*3.4+i*1.257))}bells.rotation.z=.55*sin((t-ring)*16)*Math.exp(-3*(t-ring));
for(let i=1;i<flakes.length;i+=3){flakes[i]-=dt*snowSpeed*(.21+.06*(i%9));if(flakes[i]<0)flakes[i]=6}fg.attributes.position.needsUpdate=true;
let start=performance.now();opening.backdrop();opening.overlay(t);let elapsed=performance.now()-start;if(!paused&&!prime)setTimeout(()=>{if(!paused)requestAnimationFrame(frame)},software?((sugarRitual.isBusyAnimating()||cinemaSystem.isAnimating()||basketPuzzle.isAnimating())?45:1500):lite?18:3);if(!markers.hidden){for(let i of hot){if(!i.el)continue;if(pets.some(p=>p.body===i.o))i.pos.copy(i.o.position).y+=.76;let a=i.pos.clone().project(camera);i.el.hidden=a.z>1||a.z<0||Math.abs(a.x)>.91||Math.abs(a.y)>.78;i.el.style.left=(50+a.x*50)+'%';i.el.style.top=(50-a.y*50)+'%'}}}
async function enterRoom(){
 const unique=Object.values(models)
 const resources=[...unique,ornaments.ready,...tasks.slice(-5)]
 let done=0
 progress(18,'布置小屋')
 const tracked=resources.map(p=>p.then(()=>{progress(18+Math.floor(56*++done/resources.length),'布置小屋')}))
 await Promise.all([...tasks,...tracked])
 for(const p of parts){p.image=original.image;p.needsUpdate=true}
 if(ponies.length!==5||ponies.some(p=>!p.children.length)||pets.length!==2||pets.some(p=>!p.kitten.children.length)||!table.children.length||$('#vaultBtn').disabled)throw Error('Incomplete scene')
 if(gl.isContextLost())throw Error('WebGL context lost')
 for(const i of hot)if(i.el)i.pos=new T.Box3().setFromObject(i.o).getCenter(V(0,0,0))
 progress(82,'整理装饰')
 if(lite)simplify()
 if(lite&&shared.has(glasswarm))glassLight=shared.get(glasswarm)
 if(lite&&shared.has(plaster))plasterMat=shared.get(plaster)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 games.project()
 room.traverse(o=>{if(o.material?.map?.isTexture&&!o.material.map.image&&!o.material.map.isRenderTargetTexture)throw Error('Missing image '+o.name)})
 progress(90,'挂上星星')
 await new Promise(ok=>setTimeout(ok,20))
 frame(performance.now(),true)
 progress(96,'检查首帧')
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 if(!fence)throw Error('No frame fence')
 gl.flush()
 try{
  while(!gl.isContextLost()){
   const state=gl.clientWaitSync(fence,0,0)
   if(state===gl.WAIT_FAILED)throw Error('GPU failed')
   if(state!==gl.TIMEOUT_EXPIRED)break
   await new Promise(ok=>setTimeout(ok,30))
  }
 }finally{gl.deleteSync(fence)}
 if(gl.isContextLost()||!renderer.info.render.calls)throw Error('First frame failed')
 complete=true
 document.body.classList.add('ready');$('#loading').setAttribute('aria-hidden','true')
 progress(100,'小屋已就绪')
 if(arriving)parent.postMessage('hearth-ready',location.origin)
 else if(!paused)requestAnimationFrame(frame)
}
enterRoom().catch(err=>{console.error(err);window.cabinFailure()})
