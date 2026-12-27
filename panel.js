import * as T from './vendor/three.module.js'
// Remove only the 4th-slot Christmas stocking triangles from Inlay/Ash while keeping icons 1-3 & borders intact.
function stripFourthStocking(geo){
 const pos=geo.attributes.position
 const inStocking=i=>{const x=pos.getX(i),z=pos.getZ(i);return x>1.12&&x<1.50&&z>-0.98&&z<-0.62}
 if(geo.index){
  const idx=geo.index,kept=[]
  for(let i=0;i<idx.count;i+=3){
   const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2)
   if(inStocking(a)||inStocking(b)||inStocking(c))continue
   kept.push(a,b,c)
  }
  geo.setIndex(new T.BufferAttribute(new idx.array.constructor(kept),1))
 }else{
  const kept=[]
  for(let i=0;i<pos.count;i+=3){
   if(inStocking(i)||inStocking(i+1)||inStocking(i+2))continue
   kept.push(i,i+1,i+2)
  }
  geo.setIndex(kept)
 }
 geo.computeBoundingSphere()
}
// Build a crisp horizontal wrapped-candy 3D line icon matching the exact bronze material, stroke weight & alignment of icons 1-3.
function buildCandyIcon(mat){
 const g=new T.Group()
 g.name='CandyIcon'
 g.position.set(1.32,1.855,-0.802)
 const rMain=0.009,rArc=0.0072,rx=0.088,rz=0.084
 const capGeoMain=new T.SphereGeometry(rMain,10,8)
 const capGeoArc=new T.SphereGeometry(rArc,10,8)
 const addCap=(x,z,geo)=>{const m=new T.Mesh(geo,mat);m.position.set(x,0,z);g.add(m)}
 const addTube=(curve,segs,rad,closed=false)=>{
  g.add(new T.Mesh(new T.TubeGeometry(curve,segs,rad,10,closed),mat))
 }
 const addSeg=(x0,z0,x1,z1,rad)=>{
  const curve=new T.LineCurve3(new T.Vector3(x0,0,z0),new T.Vector3(x1,0,z1))
  addTube(curve,4,rad,false)
 }
 // 1. Plump round-oval candy center
 const corePts=[]
 for(let i=0;i<32;i++){
  const a=(i/32)*Math.PI*2
  corePts.push(new T.Vector3(Math.cos(a)*rx,0,Math.sin(a)*rz))
 }
 addTube(new T.CatmullRomCurve3(corePts,true,'centripetal',0.2),48,rMain,true)
 // 2. Two gentle curved sheen/pattern arcs inside the candy center (rounded caps)
 for(const [a0,a1] of [[-154,-98],[24,76]]){
  const pts=[]
  for(let i=0;i<=8;i++){
   const deg=a0+(a1-a0)*(i/8),rad=deg*Math.PI/180
   pts.push(new T.Vector3(Math.cos(rad)*rx*0.56,0,Math.sin(rad)*rz*0.56))
  }
  addTube(new T.CatmullRomCurve3(pts),14,rArc,false)
  addCap(pts[0].x,pts[0].z,capGeoArc)
  addCap(pts[pts.length-1].x,pts[pts.length-1].z,capGeoArc)
 }
 // 3. Symmetrical left & right triangular/fan twisted wrapper tails
 for(const s of [-1,1]){
  const px=s*0.085,pz=0.021,tx=s*0.160,tz=0.082
  addSeg(px,-pz,tx,-tz,rMain)
  addSeg(px,pz,tx,tz,rMain)
  const fanCurve=new T.QuadraticBezierCurve3(
   new T.Vector3(tx,0,-tz),
   new T.Vector3(s*0.172,0,0),
   new T.Vector3(tx,0,tz)
  )
  addTube(fanCurve,14,rMain,false)
  addCap(tx,-tz,capGeoMain)
  addCap(tx,tz,capGeoMain)
 }
 return g
}
export function keyboard(lid,plate,wood,grain,white){
 const colors=white?[0xe0ddd6,0x99958d,0xfaf8f3,0xaaa69d,0x514d46,0x777269]:
 [0x975f40,0x48230f,0xffe4ac,0xd1a059,0x401e0c,0xb58a52]
 const paints=colors.map((color,i)=>new T.MeshStandardMaterial({color,
  roughness:white?.76:i===3?.35:.51,metalness:!white&&i>=3?.38:0,
  ...(!white&&!i?{map:wood,normalMap:grain,normalScale:new T.Vector2(.25,.25)}:{})}))
 const button=plate.getObjectByName('Increase0')
 plate.traverse(o=>{
  if(!o.isMesh)return
  const name=o.material.name
  let parent=o
  while(parent.parent!==plate)parent=parent.parent
  const index=parent===button?(name==='Graphite'?4:3):parent.name==='Panel'?(name==='Ivory'?0:3):parent.name==='Ivory'?2:parent.name==='Depth'?1:name==='Porcelain'?3:5
  if(parent.name==='Inlay'&&name==='Ash')stripFourthStocking(o.geometry)
  if(!index){
   const p=o.geometry.attributes.position,uv=new Float32Array(2*p.count)
   for(let i=0;i<p.count;i++){uv[2*i]=.5+p.getX(i)*.22;uv[2*i+1]=.5-p.getZ(i)*.28}
   o.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
  }
  o.material=paints[index]
 })
 plate.add(buildCandyIcon(paints[5]))
 button.removeFromParent();lid.add(plate)
 return Array.from({length:4},(_,i)=>{
  const keys=[1,-1].map(s=>{
   const key=button.clone();key.name=(s>0?'Up':'Down')+i
   key.rotation.y=s>0?0:Math.PI
   key.position.set((i-1.5)*.88+s*1.32,0,.197-s*.494+s*.297)
   plate.add(key);return key
  })
  const c=document.createElement('canvas');c.width=c.height=256
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const n=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
  n.rotation.x=-Math.PI/2;n.position.set((i-1.5)*.88,1.844,.197);plate.add(n)
  function set(v){
   ctx.clearRect(0,0,256,256);ctx.fillStyle=white?'#49453f':'#482719';ctx.font='218px Georgia,serif';ctx.textAlign='center'
   const h=ctx.measureText(v);ctx.fillText(v,128,128+(h.actualBoundingBoxAscent-h.actualBoundingBoxDescent)/2);map.needsUpdate=true
  }
  set(0);return {keys,set}
 })
}
