import {getStereo} from './jukebox.js?v=53'
// Music box and chimney key hunt; front-door 3D lock/key interaction is handled by doorCraft.js.
export function advent({canvas,requestFlip,inserted,reduce}){
 const ui=document.createElement('div');
 ui.innerHTML=`<button id="carol" aria-pressed="false">♫ 音乐</button>
 <section id="hunt" hidden><div id="guide"><div role="status"></div><button id="act"></button></div>
 <button id="treasure" hidden aria-label="雪花钥匙"><img alt="" draggable="false" src="models/key-fallback.png"></button></section>`;
 document.body.append(ui);
 const get=id=>ui.querySelector('#'+id),song=get('carol'),panel=get('hunt'),act=get('act'),key=get('treasure');
 let audio,on=false,phase='snow',startX,startY,base,orientation;
 function ensureAudio(){
  const A=window.AudioContext||window.webkitAudioContext;
  if(!audio&&A)audio=new A();
  audio?.resume().catch(()=>{});
  return audio;
 }
 function bell(n,v=.043,d=1.5){
  if(!audio||(!on&&musicChosen)||!n)return;
  for(const [ratio,amp] of [[1,1],[2,.18],[3,.04]]){
   const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
   o.frequency.value=440*2**((n-69)/12)*ratio;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*amp,t+.018);g.gain.exponentialRampToValueAtTime(.00001,t+d);
   o.connect(g).connect(audio.destination);o.start();o.stop(t+d+.02);
  }
 }
 const stereo=getStereo()
 stereo.subscribe(()=>{
  on=stereo.on
  song.textContent=on?'♫ 关音乐':'♫ 开音乐'
  song.setAttribute('aria-pressed',String(on))
  song.title=stereo.title
 })
 function play(enabled){
  if(enabled)ensureAudio();
  if(enabled)stereo.chooseMusic(true)
  else stereo.chooseMusic(false)
 }
 let musicChosen=false;
 function first(){
  ensureAudio();
  document.removeEventListener('pointerdown',first,true);document.removeEventListener('keydown',first,true)
 }
 document.addEventListener('pointerdown',first,true);document.addEventListener('keydown',first,true);
 song.onclick=()=>{musicChosen=true;play(!on)};
 window.addEventListener('message',e=>{if(e.source===document.querySelector('#room').contentWindow&&e.origin===location.origin&&e.data==='quiet-carol')play(false)});
 function guide(text,label,fn){
  panel.hidden=false;
  get('guide').firstElementChild.textContent=text;
  get('guide').hidden=!text&&!label;
  act.hidden=!label;act.textContent=label||'';act.onclick=fn||null
 }
 function place(el,x,y){el.style.left=x+'px';el.style.top=y+'px'}
 function rest(){key.style.transformOrigin='92% 50%';place(key,innerWidth*.29,innerHeight*.68);key.style.transform='translate(-50%,-50%) rotate(-16deg)'}
 function reveal(x,y,width){
  if(phase!=='flipping')return
  phase='found_anim';guide('叮！烟囱里掉出了一把钥匙','',null)
  key.hidden=false;key.style.transformOrigin='50% 50%'
  const size=key.offsetWidth||180, landing=[Math.max(size*.55,innerWidth*.31),innerHeight*.71]
  const start=Math.max(.08,Math.min(.75,width/size))
  const pose=(px,py,angle,k)=>({left:px+'px',top:py+'px',transform:'translate(-50%,-50%) rotate('+angle+'deg) scale('+k+')'})
  Object.assign(key.style,pose(...landing,-16,1))
  const anim=key.animate([
   pose(x,y,90,start),
   {...pose(x,y+Math.min(38,innerHeight*.055),84,start*1.12),offset:.21},
   {...pose((x+landing[0])*.5,Math.max(y+24,landing[1]-15),33,.71),offset:.53},
   {...pose(...landing,-21,1),offset:.84},
   pose(landing[0],landing[1]-8,-13,1.015),pose(...landing,-16,1)
  ],{duration:reduce?100:1160,easing:'ease-in-out'})
  bell(91);setTimeout(()=>bell(84),reduce?90:920)
  anim.onfinish=()=>{phase='found';guide('找到钥匙了，带它去门口','拿起钥匙',take)}
 }
 function flip(){if(phase!=='seek')return;phase='flipping';guide('留意屋顶的烟囱…','',null);requestFlip()}
 function take(){
  if(phase!=='found')return;
  phase='approach';
  key.hidden=true; // Front door uses true 3D key on the windowsill (doorCraft.js)
  guide('带着钥匙走近木门…','',null);
  bell(79);
  inserted();
 }
 function doorReady(){
  phase='door';
  key.hidden=true;
  panel.hidden=false;
 }
 key.onclick=()=>{if(phase==='found')take()};
 canvas.addEventListener('pointerdown',e=>{if(phase==='seek'){startX=e.clientX;startY=e.clientY;canvas.setPointerCapture(e.pointerId)}});
 canvas.addEventListener('pointermove',e=>{if(phase==='seek'&&startY!=null&&Math.hypot(e.clientX-startX,e.clientY-startY)>Math.min(105,innerWidth*.23))flip()});
 for(const name of ['pointerup','pointercancel'])canvas.addEventListener(name,()=>startY=null);
 function motion(e){
  const a=e.accelerationIncludingGravity;if(!a||phase!=='seek'||Math.hypot(a.x,a.y)<4)return;
  base??=[a.x,a.y];if((a.x*base[0]+a.y*base[1])<-.72*Math.hypot(...base)*Math.hypot(a.x,a.y))flip()
 }
 addEventListener('devicemotion',motion);
 addEventListener('deviceorientation',e=>{if(phase==='seek'&&Math.abs(e.beta)>145)flip()});
 function rotation(){const a=screen.orientation?.angle??window.orientation;if(phase==='seek'&&Math.abs(a-orientation)%360===180)flip()}
 screen.orientation?.addEventListener('change',rotation);addEventListener('orientationchange',rotation);
 addEventListener('resize',()=>{if(phase==='found')rest()});
 return {
  fallingModel:()=>Promise.resolve(null),
  getAudio:ensureAudio,
  setGuide:guide,
  chimeOpen(){[72,76,79].forEach((n,i)=>setTimeout(()=>bell(n),110*i))},
  hidePanel(){panel.hidden=true},
  begin(){
   phase='seek';orientation=screen.orientation?.angle??window.orientation??0;panel.hidden=false;bell(84);
   guide('钥匙藏在烟囱里 · 倒转手机或划动水晶球','翻转水晶球',flip);
   try{window.DeviceMotionEvent?.requestPermission?.().catch(()=>{})}catch{}
  },
  reveal,
  doorReady,
  update(){},
  finish(){panel.hidden=true;song.classList.add('indoors')}
 }
}
