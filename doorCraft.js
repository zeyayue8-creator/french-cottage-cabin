// ============================================================================
// 屋外正门特写模块：原木凹槽门扇 + 复古黄铜鱼形把手与真实锁孔 + 松枝粉丝带花环 + 3D 钥匙入锁/自转/向内开门
// ============================================================================

import * as T from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/round.js';
import { circularStroke } from './turn.js';

// ---------- 顶部可调方向常量 ----------
export const DOOR_HINGE_SIDE = 'left'; // 合页位置：'left'（左侧合页、右侧把手）或 'right'
export const KEY_TURN_SIGN = -1;       // 钥匙原地旋转方向：-1 = 从门外正视顺时针转 90°（右手坐标系绕门外法线 +Z）
export let DOOR_OPEN_SIGN = 1;         // 开门方向符号（自动根据 doorNormal 与 inwardDir 点积校准为向屋内打开）

const DOOR_W = 0.239;
const DOOR_H = 0.459;
const DOOR_D = 0.018;
const DOOR_CENTER_Y = 0.333;
const DOOR_CENTER_Z = 0.565;

// 时序常量（毫秒）
const INSERT_DURATION_MS = 800;     // 飞向锁孔 + 直线插入锁孔总时长 0.8s
const TURN_DURATION_MS = 1000;      // 钥匙原地顺时针转 90° 时长 1.0s
const UNLATCH_DURATION_MS = 350;    // 咔哒锁舌缩回 + 下压鱼形把手 0.35s
const OPEN_DURATION_MS = 1800;      // 门扇沿左侧合页向屋内平滑打开 1.8s
const DOOR_OPEN_ANGLE_RAD = (88 * Math.PI) / 180; // 开门角度 88°（85°–92°）

const easeInOutSine = (t) => -(Math.cos(Math.PI * Math.max(0, Math.min(1, t))) - 1) / 2;
const easeInOutCubic = (t) => {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

// Deterministic pseudo-random helper for repeatable organic details
function makeRng(seed = 20261228) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ============================================================================
// 1. 材质纹理生成（做旧斑驳黄铜 + 灰粉缎带光泽）
// ============================================================================
function createAgedBrassTextures() {
  const rng = makeRng(918273);
  const size = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = colCanvas.height = size;
  const c = colCanvas.getContext('2d');

  // Warm burnished antique brass base gradient
  const grad = c.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#d8b05c');
  grad.addColorStop(0.45, '#bf903c');
  grad.addColorStop(1, '#9d6f27');
  c.fillStyle = grad;
  c.fillRect(0, 0, size, size);

  // Fine brushed brass grain
  for (let i = 0; i < 650; i++) {
    const y = rng() * size;
    c.strokeStyle = i % 2 ? 'rgba(255,235,178,0.12)' : 'rgba(78,46,16,0.12)';
    c.lineWidth = 0.6 + rng() * 1.4;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(size, y + (rng() - 0.5) * 8);
    c.stroke();
  }

  // Mottled dark brown oxidation / patina spots (Reference 2 vintage patina)
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = bumpCanvas.height = size;
  const b = bumpCanvas.getContext('2d');
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    // Slightly heavier patina near top/bottom plate edges
    const y = rng() < 0.4 ? (rng() < 0.5 ? rng() * 120 : size - rng() * 150) : rng() * size;
    const r = 3 + Math.pow(rng(), 2.2) * 34;
    const rg = c.createRadialGradient(x, y, 0, x, y, r);
    const dark = rng() < 0.68;
    rg.addColorStop(0, dark ? `rgba(48,25,8,${0.34 + rng() * 0.48})` : `rgba(108,66,22,${0.26 + rng() * 0.36})`);
    rg.addColorStop(0.6, dark ? 'rgba(72,40,14,0.20)' : 'rgba(130,86,32,0.14)');
    rg.addColorStop(1, 'rgba(48,25,8,0)');
    c.fillStyle = rg;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();

    // Matching subtle pitting in bump map
    const bg = b.createRadialGradient(x, y, 0, x, y, r * 0.85);
    bg.addColorStop(0, 'rgba(35,35,35,0.45)');
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    b.fillStyle = bg;
    b.beginPath();
    b.arc(x, y, r * 0.85, 0, Math.PI * 2);
    b.fill();
  }

  // Edge burnish highlight
  c.strokeStyle = 'rgba(255,232,168,0.32)';
  c.lineWidth = 10;
  c.strokeRect(5, 5, size - 10, size - 10);

  const map = new T.CanvasTexture(colCanvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;

  const bumpMap = new T.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;

  return { map, bumpMap };
}

function createSatinRibbonTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Dusty blush / champagne-pink satin sheen (Reference 3)
  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, '#c2928f');
  g.addColorStop(0.18, '#dfbab5');
  g.addColorStop(0.45, '#f0d3ce');
  g.addColorStop(0.75, '#d9ada7');
  g.addColorStop(1, '#bd8c89');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woven silk cross-grain lines
  ctx.strokeStyle = 'rgba(255,244,240,0.14)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 256; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  // Woven selvedge borders along left/right edges
  ctx.fillStyle = 'rgba(166,116,112,0.28)';
  ctx.fillRect(0, 0, 6, 256);
  ctx.fillRect(250, 0, 6, 256);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}

// ============================================================================
// 2. 雕塑级复古黄铜鱼形门把手（图二：左尾右头、饱满鱼身、分叉尾鳍、鱼鳃、圆眼）
// ============================================================================
function buildFishLeverGeometry() {
  // Lofted 3D fish body along X:
  // Tail peduncle starts at x = -0.044, plump mid-body around x = -0.002, pointed snout at x = +0.023
  const segX = 28;
  const segRing = 18;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segX; i++) {
    const u = i / segX; // 0 = tail base (left), 1 = snout tip (right)
    const x = -0.044 + u * 0.067;

    // Height profile (plump fish silhouette: narrow peduncle -> full belly -> pointed snout)
    let ry;
    if (u < 0.22) {
      ry = 0.0022 + 0.0030 * Math.pow(u / 0.22, 1.3);
    } else if (u < 0.72) {
      const k = (u - 0.22) / 0.5;
      ry = 0.0052 + 0.0044 * Math.sin(k * Math.PI * 0.82);
    } else {
      const k = (u - 0.72) / 0.28;
      ry = 0.0085 * Math.pow(Math.max(0.02, 1 - k), 0.72);
    }

    // Width/depth profile along Z (plump tactile metal handle, tapers at tail & snout)
    let rz = ry * (0.68 + 0.14 * Math.sin(u * Math.PI));
    if (u > 0.94) rz *= Math.max(0.14, (1 - u) / 0.06);
    // Gentle organic S-curve lift in centerline
    const cy = Math.sin(u * Math.PI * 1.1) * 0.0011;
    // Slight forward bow away from door face so fingers clear the backplate
    const cz = 0.0032 * Math.sin(u * Math.PI);

    for (let j = 0; j <= segRing; j++) {
      const v = j / segRing;
      const theta = v * Math.PI * 2;
      // Slightly fuller dorsal back, subtly flatter inner face
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const y = cy + ry * sinT;
      const z = cz + rz * cosT;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = segRing + 1;
  for (let i = 0; i < segX; i++) {
    for (let j = 0; j < segRing; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + j + 1;
      const d = i * stride + j + 1;
      indices.push(a, b, d, b, c, d);
    }
  }

  const bodyGeo = new T.BufferGeometry();
  bodyGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  bodyGeo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  bodyGeo.setIndex(indices);
  bodyGeo.computeVertexNormals();
  return bodyGeo;
}

function buildFishHandleAssembly(agedBrassMat, brightBrassMat, darkRecessMat, disposables) {
  const handleAssembly = new T.Group();
  handleAssembly.name = 'brassFishHandleAssembly';

  // 1) Long vertical rounded-corner antique brass backplate (escutcheon)
  const pw = 0.027;
  const ph = 0.094;
  const pr = 0.0042;
  const plateShape = new T.Shape();
  plateShape.moveTo(-pw / 2 + pr, -ph / 2);
  plateShape.lineTo(pw / 2 - pr, -ph / 2);
  plateShape.quadraticCurveTo(pw / 2, -ph / 2, pw / 2, -ph / 2 + pr);
  plateShape.lineTo(pw / 2, ph / 2 - pr);
  plateShape.quadraticCurveTo(pw / 2, ph / 2, pw / 2 - pr, ph / 2);
  plateShape.lineTo(-pw / 2 + pr, ph / 2);
  plateShape.quadraticCurveTo(-pw / 2, ph / 2, -pw / 2, ph / 2 - pr);
  plateShape.lineTo(-pw / 2, -ph / 2 + pr);
  plateShape.quadraticCurveTo(-pw / 2, -ph / 2, -pw / 2 + pr, -ph / 2);

  const plateGeo = new T.ExtrudeGeometry(plateShape, {
    depth: 0.0036,
    bevelEnabled: true,
    bevelThickness: 0.0014,
    bevelSize: 0.0012,
    bevelSegments: 3,
    curveSegments: 12,
  });
  // Normalize UVs onto [0,1] for rich patina mapping
  const uv = plateGeo.attributes.uv;
  const pos = plateGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + pw / 2) / pw, (pos.getY(i) + ph / 2) / ph);
  }
  disposables.push(plateGeo);
  const plateMesh = new T.Mesh(plateGeo, agedBrassMat);
  plateMesh.name = 'brassBackplate';
  plateMesh.position.z = 0.0005;
  handleAssembly.add(plateMesh);

  // Subtle decorative recessed border groove on backplate
  const rimGeo = new T.PlaneGeometry(pw - 0.0045, ph - 0.0045);
  disposables.push(rimGeo);

  // 2) Circular spindle rose / boss (above midpoint of plate, matching Ref 2)
  const spindleY = 0.007;
  const bossGeo = new T.CylinderGeometry(0.0088, 0.0102, 0.0072, 24);
  bossGeo.rotateX(Math.PI / 2);
  disposables.push(bossGeo);
  const bossMesh = new T.Mesh(bossGeo, agedBrassMat);
  bossMesh.position.set(0, spindleY, 0.0068);
  handleAssembly.add(bossMesh);

  const neckGeo = new T.CylinderGeometry(0.0052, 0.0062, 0.0085, 20);
  neckGeo.rotateX(Math.PI / 2);
  disposables.push(neckGeo);
  const neckMesh = new T.Mesh(neckGeo, brightBrassMat);
  neckMesh.position.set(0, spindleY, 0.0115);
  handleAssembly.add(neckMesh);

  // 3) Pivoting brass fish lever (left forked tail -> right pointed head)
  const fishHandlePivot = new T.Group();
  fishHandlePivot.name = 'fishHandlePivot';
  fishHandlePivot.position.set(0, spindleY, 0.0155);
  handleAssembly.add(fishHandlePivot);

  const fishBodyGeo = buildFishLeverGeometry();
  disposables.push(fishBodyGeo);
  const fishBody = new T.Mesh(fishBodyGeo, brightBrassMat);
  fishBody.name = 'brassFishBody';
  fishHandlePivot.add(fishBody);

  // Forked V-shaped tail fin on the LEFT (-X) matching Ref 2
  const tailShape = new T.Shape();
  tailShape.moveTo(0, 0.0024);
  tailShape.quadraticCurveTo(-0.009, 0.0068, -0.0175, 0.0096);
  tailShape.quadraticCurveTo(-0.014, 0.0038, -0.0092, 0);
  tailShape.quadraticCurveTo(-0.014, -0.0038, -0.0175, -0.0096);
  tailShape.quadraticCurveTo(-0.009, -0.0068, 0, -0.0024);
  tailShape.closePath();
  const tailGeo = new T.ExtrudeGeometry(tailShape, {
    depth: 0.0026,
    bevelEnabled: true,
    bevelThickness: 0.0009,
    bevelSize: 0.0007,
    bevelSegments: 2,
    curveSegments: 10,
  });
  tailGeo.translate(0, 0, -0.0013);
  disposables.push(tailGeo);
  const tailMesh = new T.Mesh(tailGeo, brightBrassMat);
  tailMesh.position.set(-0.041, 0, 0.0004);
  fishHandlePivot.add(tailMesh);

  // Subtle dorsal fin ridge on upper back of fish
  const finShape = new T.Shape();
  finShape.moveTo(-0.016, 0);
  finShape.quadraticCurveTo(-0.004, 0.0052, 0.006, 0.0018);
  finShape.lineTo(-0.016, 0);
  const finGeo = new T.ExtrudeGeometry(finShape, {
    depth: 0.0022,
    bevelEnabled: true,
    bevelThickness: 0.0006,
    bevelSize: 0.0005,
    bevelSegments: 2,
  });
  finGeo.translate(0, 0, -0.0011);
  disposables.push(finGeo);
  const dorsalFin = new T.Mesh(finGeo, agedBrassMat);
  dorsalFin.position.set(-0.006, 0.0076, 0.0025);
  fishHandlePivot.add(dorsalFin);

  // Sculpted gill arc curve on front face of fish head
  const gillCurve = new T.CatmullRomCurve3([
    new T.Vector3(0.0045, 0.0058, 0.0056),
    new T.Vector3(0.0028, 0.0002, 0.0074),
    new T.Vector3(0.0048, -0.0052, 0.0056),
  ]);
  const gillGeo = new T.TubeGeometry(gillCurve, 12, 0.00065, 6, false);
  disposables.push(gillGeo);
  const gillMesh = new T.Mesh(gillGeo, agedBrassMat);
  fishHandlePivot.add(gillMesh);

  // Small round fish eye (outer brass ring + dark pupil on right head)
  const eyeRingGeo = new T.TorusGeometry(0.0016, 0.00045, 8, 16);
  const eyeDotGeo = new T.SphereGeometry(0.00095, 10, 8);
  disposables.push(eyeRingGeo, eyeDotGeo);
  const eyeRing = new T.Mesh(eyeRingGeo, brightBrassMat);
  eyeRing.position.set(0.0128, 0.0021, 0.0056);
  eyeRing.rotation.y = 0.34;
  fishHandlePivot.add(eyeRing);
  const eyeDot = new T.Mesh(eyeDotGeo, darkRecessMat);
  eyeDot.position.set(0.0131, 0.0021, 0.0057);
  fishHandlePivot.add(eyeDot);

  // 4) Classic vintage keyhole directly below spindle in lower half of backplate
  const khY = -0.019;
  const khR = 0.0041;
  const khSlotTopW = 0.0026;
  const khSlotBotW = 0.0042;
  const khSlotLen = 0.0112;

  const khShape = new T.Shape();
  const joinAngle = Math.asin(Math.min(0.95, (khSlotTopW * 0.5) / khR));
  // Draw upper circle arc from bottom-right around top to bottom-left, then flared vertical slot
  khShape.absarc(0, 0, khR, -Math.PI / 2 + joinAngle, Math.PI * 1.5 - joinAngle, false);
  khShape.lineTo(-khSlotBotW * 0.5, -khR - khSlotLen);
  khShape.lineTo(khSlotBotW * 0.5, -khR - khSlotLen);
  khShape.closePath();

  const khDarkGeo = new T.ShapeGeometry(khShape, 18);
  disposables.push(khDarkGeo);
  const khDark = new T.Mesh(khDarkGeo, darkRecessMat);
  khDark.name = 'keyholeRecess';
  khDark.position.set(0, khY, 0.0057);
  handleAssembly.add(khDark);

  // Thin beveled brass surround rim framing the keyhole
  const khRimShape = new T.Shape();
  const rimPad = 0.0014;
  const rOut = khR + rimPad;
  const jOut = Math.asin(Math.min(0.95, ((khSlotTopW + rimPad * 1.8) * 0.5) / rOut));
  khRimShape.absarc(0, 0, rOut, -Math.PI / 2 + jOut, Math.PI * 1.5 - jOut, false);
  khRimShape.lineTo(-(khSlotBotW * 0.5 + rimPad), -khR - khSlotLen - rimPad);
  khRimShape.lineTo(khSlotBotW * 0.5 + rimPad, -khR - khSlotLen - rimPad);
  khRimShape.closePath();
  khRimShape.holes.push(khShape);

  const khRimGeo = new T.ExtrudeGeometry(khRimShape, {
    depth: 0.0013,
    bevelEnabled: true,
    bevelThickness: 0.00045,
    bevelSize: 0.0004,
    bevelSegments: 2,
    curveSegments: 16,
  });
  disposables.push(khRimGeo);
  const khRim = new T.Mesh(khRimGeo, brightBrassMat);
  khRim.position.set(0, khY, 0.0049);
  handleAssembly.add(khRim);

  // Small brass latch bolt on right side edge of door leaf (retracts on unlock)
  const boltGeo = new RoundedBoxGeometry(0.006, 0.016, 0.005, 1, 0.0012);
  disposables.push(boltGeo);
  const latchBolt = new T.Mesh(boltGeo, brightBrassMat);
  latchBolt.name = 'doorLatchBolt';
  latchBolt.position.set(0.030, spindleY, -0.004);
  handleAssembly.add(latchBolt);

  // Unique World-Space Anchor right at the keyhole center!
  const keyholeAnchor = new T.Object3D();
  keyholeAnchor.name = 'keyholeAnchor';
  keyholeAnchor.position.set(0, khY, 0.0058);
  handleAssembly.add(keyholeAnchor);

  // Soft golden halo ring around keyhole (illuminates when dragging key close)
  const haloGeo = new T.RingGeometry(0.011, 0.0165, 32);
  const haloMat = new T.MeshBasicMaterial({
    color: 0xffdf8c,
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false,
  });
  disposables.push(haloGeo, haloMat);
  const keyholeHalo = new T.Mesh(haloGeo, haloMat);
  keyholeHalo.position.set(0, khY, 0.0085);
  handleAssembly.add(keyholeHalo);

  // Generous invisible hit collider covering plate + fish handle + keyhole
  const hitGeo = new T.BoxGeometry(0.11, 0.12, 0.045);
  const hitMat = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    colorWrite: false,
  });
  disposables.push(hitGeo, hitMat);
  const lockHitbox = new T.Mesh(hitGeo, hitMat);
  lockHitbox.name = 'lockHitbox';
  lockHitbox.position.set(-0.018, -0.004, 0.012);
  handleAssembly.add(lockHitbox);

  return {
    handleAssembly,
    fishHandlePivot,
    keyholeAnchor,
    keyholeHalo,
    latchBolt,
    lockHitbox,
  };
}

// ============================================================================
// 3. 图三风格深绿松枝粉丝带花环（InstancedMesh 浓密松针 + 粉白浆果 + 顶部蝴蝶结挂带 + 中央金铃铛 + 双侧大蝴蝶结飘带）
// ============================================================================
function createSatinBow(satinMat, disposables, {
  loopLen = 0.022,
  loopH = 0.013,
  doubleLayer = false,
  tailLeftLen = 0.042,
  tailRightLen = 0.040,
  tailSpread = 0.18,
  ribbonW = 0.0095,
  tailAngleBias = 0,
} = {}) {
  const bow = new T.Group();

  const makeLoop = (side, scale = 1, rotZ = 0, zOff = 0) => {
    const s = new T.Shape();
    const L = loopLen * scale;
    const H = loopH * scale;
    s.moveTo(0, 0.0012);
    s.bezierCurveTo(side * L * 0.45, H * 0.92, side * L * 1.05, H * 0.72, side * L, 0);
    s.bezierCurveTo(side * L * 1.05, -H * 0.72, side * L * 0.45, -H * 0.92, 0, -0.0012);
    s.closePath();

    // Inner crease cutout feel via puffed extrusion
    const geo = new T.ExtrudeGeometry(s, {
      depth: 0.0036 * scale,
      bevelEnabled: true,
      bevelThickness: 0.0014 * scale,
      bevelSize: 0.0009 * scale,
      bevelSegments: 2,
      curveSegments: 14,
    });
    geo.translate(0, 0, -0.0018 * scale);
    disposables.push(geo);
    const m = new T.Mesh(geo, satinMat);
    m.rotation.z = rotZ;
    m.rotation.y = side * -0.18;
    m.position.z = zOff;
    return m;
  };

  bow.add(makeLoop(-1, 1, 0.12, 0.001));
  bow.add(makeLoop(1, 1, -0.12, 0.001));
  if (doubleLayer) {
    bow.add(makeLoop(-1, 0.84, -0.22, 0.0038));
    bow.add(makeLoop(1, 0.84, 0.22, 0.0038));
  }

  // Central gathered ribbon knot
  const knotGeo = new RoundedBoxGeometry(0.0075, 0.0075, 0.0075, 2, 0.0024);
  disposables.push(knotGeo);
  const knot = new T.Mesh(knotGeo, satinMat);
  knot.position.z = 0.0038;
  bow.add(knot);

  // Two hanging swallowtail-notched ribbons
  const makeTail = (len, angleZ, curveX, zOff) => {
    if (len <= 0.001) return null;
    const hw = ribbonW * 0.5;
    const shape = new T.Shape();
    shape.moveTo(-hw * 0.72, 0);
    shape.quadraticCurveTo(-hw + curveX * 0.5, -len * 0.5, -hw * 1.12 + curveX, -len);
    // Classic swallowtail V-notch
    shape.lineTo(curveX, -len + hw * 1.15);
    shape.lineTo(hw * 1.12 + curveX, -len);
    shape.quadraticCurveTo(hw + curveX * 0.5, -len * 0.5, hw * 0.72, 0);
    shape.closePath();

    const geo = new T.ExtrudeGeometry(shape, {
      depth: 0.0012,
      bevelEnabled: false,
      curveSegments: 12,
    });
    disposables.push(geo);
    const m = new T.Mesh(geo, satinMat);
    m.rotation.z = angleZ;
    m.position.set(0, -0.0015, zOff);
    return m;
  };

  const tL = makeTail(tailLeftLen, -tailSpread + tailAngleBias, -0.0035, -0.0005);
  const tR = makeTail(tailRightLen, tailSpread + tailAngleBias, 0.0035, 0.0004);
  if (tL) bow.add(tL);
  if (tR) bow.add(tR);

  return bow;
}

function buildFrenchPineWreath(disposables) {
  const rng = makeRng(20261227);
  // Pivot anchored at top ribbon hanging pin (so wreath gently sways with door inertia!)
  const wreathPivot = new T.Group();
  wreathPivot.name = 'frenchPineWreathPivot';

  // Ring center hangs below top pin by 0.102
  const ringCenterY = -0.102;
  const ringRadius = 0.048; // Outer foliage diameter ~0.126 (~52.5% of DOOR_W=0.239)

  // Satin blush-pink material (Reference 3)
  const satinTex = createSatinRibbonTexture();
  const satinMat = new T.MeshPhysicalMaterial({
    color: 0xe6bcb7,
    map: satinTex,
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: 0.22,
    clearcoatRoughness: 0.45,
    side: T.DoubleSide,
  });
  disposables.push(satinTex, satinMat);

  // 1) Top vertical blush-pink hanging strap + pin + neat top bow (Ref 3)
  const strapGeo = new RoundedBoxGeometry(0.0115, 0.068, 0.0018, 1, 0.0006);
  disposables.push(strapGeo);
  const strap = new T.Mesh(strapGeo, satinMat);
  strap.position.set(0, -0.032, 0.0032);
  wreathPivot.add(strap);

  // Small brass hanging tack at top
  const pinMat = new T.MeshStandardMaterial({ color: 0xd9b86c, metalness: 0.8, roughness: 0.3 });
  const pinGeo = new T.SphereGeometry(0.0024, 12, 8);
  disposables.push(pinMat, pinGeo);
  const pin = new T.Mesh(pinGeo, pinMat);
  pin.position.set(0, 0, 0.0055);
  wreathPivot.add(pin);

  // Top bow at pin (wide horizontal loops like Ref 3)
  const topBow = createSatinBow(satinMat, disposables, {
    loopLen: 0.019,
    loopH: 0.0068,
    doubleLayer: false,
    tailLeftLen: 0,
    tailRightLen: 0,
  });
  topBow.position.set(0, -0.001, 0.0046);
  wreathPivot.add(topBow);

  // 2) Wreath foliage ring group
  const ringGrp = new T.Group();
  ringGrp.position.set(0, ringCenterY, 0.006);
  wreathPivot.add(ringGrp);

  // Dark inner structural backing ring (invisible gap filler behind pine needles)
  const coreGeo = new T.TorusGeometry(ringRadius, 0.0085, 10, 36);
  const coreMat = new T.MeshStandardMaterial({ color: 0x0e2317, roughness: 0.92, metalness: 0 });
  disposables.push(coreGeo, coreMat);
  ringGrp.add(new T.Mesh(coreGeo, coreMat));

  // Dense multi-layered pine needle sprigs via InstancedMesh (fluffy organic irregular outline!)
  // Build a multi-needle pine sprig cluster geometry (3 crossed tapered pine needle fronds)
  const needleGeo = new T.ConeGeometry(0.0036, 0.024, 5, 1);
  needleGeo.scale(1.0, 1.0, 0.38);
  needleGeo.translate(0, 0.010, 0);
  const pineMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.80,
    metalness: 0.02,
  });
  disposables.push(needleGeo, pineMat);

  const SPRIG_COUNT = 300;
  const needles = new T.InstancedMesh(needleGeo, pineMat, SPRIG_COUNT);
  needles.name = 'wreathPineNeedles';
  const dummy = new T.Object3D();
  const colorObj = new T.Color();
  const greens = [0x112d1e, 0x183d28, 0x1f4b32, 0x0c2115, 0x26563b];

  for (let i = 0; i < SPRIG_COUNT; i++) {
    const theta = (i / SPRIG_COUNT) * Math.PI * 2 + (rng() - 0.5) * 0.14;
    const radialJitter = (rng() - 0.45) * 0.015;
    const r = ringRadius + radialJitter;
    const x = Math.cos(theta) * r;
    const y = Math.sin(theta) * r;
    const z = (rng() - 0.35) * 0.012;

    // Fan pine twigs tangentially + outward so outer perimeter looks feathery & organic
    const tangentAngle = theta + Math.PI * 0.5;
    const splay = (rng() - 0.5) * 1.35 + (radialJitter > 0 ? -0.35 : 0.35);
    dummy.position.set(x, y, z);
    dummy.rotation.set(
      (rng() - 0.45) * 0.85,
      (rng() - 0.5) * 0.65,
      tangentAngle + splay
    );
    const s = 0.78 + rng() * 0.68;
    dummy.scale.set(s * (0.85 + rng() * 0.35), s, s);
    dummy.updateMatrix();
    needles.setMatrixAt(i, dummy.matrix);

    colorObj.setHex(greens[Math.floor(rng() * greens.length)]);
    colorObj.offsetHSL((rng() - 0.5) * 0.015, (rng() - 0.5) * 0.05, (rng() - 0.5) * 0.04);
    needles.setColorAt(i, colorObj);
  }
  needles.instanceMatrix.needsUpdate = true;
  if (needles.instanceColor) needles.instanceColor.needsUpdate = true;
  ringGrp.add(needles);

  // 3) 10 subtle dusty-pink & cream white berries dotted among needles (Ref 3)
  const berryGeo = new T.SphereGeometry(0.0033, 12, 10);
  const pinkBerryMat = new T.MeshStandardMaterial({ color: 0xe3b4b7, roughness: 0.46, metalness: 0.04 });
  const creamBerryMat = new T.MeshStandardMaterial({ color: 0xf7f1e6, roughness: 0.42, metalness: 0.04 });
  disposables.push(berryGeo, pinkBerryMat, creamBerryMat);

  const berrySpots = [
    [0.52, 0.004, true],
    [0.92, -0.004, false],
    [1.92, 0.005, false],
    [2.38, -0.003, true],
    [2.85, 0.006, true],
    [3.35, -0.002, false],
    [3.92, 0.004, true],
    [4.48, -0.005, false],
    [5.18, 0.005, true],
    [5.86, 0.002, false],
  ];
  for (const [ang, dr, isPink] of berrySpots) {
    const r = ringRadius + dr;
    const bMesh = new T.Mesh(berryGeo, isPink ? pinkBerryMat : creamBerryMat);
    bMesh.position.set(Math.cos(ang) * r, Math.sin(ang) * r, 0.0105 + rng() * 0.002);
    ringGrp.add(bMesh);
  }

  // 4) Central hanging matte-gold bell suspended by thin cream twine in the wreath's hollow center (Ref 3)
  const twineMat = new T.MeshStandardMaterial({ color: 0xeadfce, roughness: 0.82 });
  const twineCurveL = new T.CatmullRomCurve3([
    new T.Vector3(-0.0045, ringRadius + 0.004, 0.002),
    new T.Vector3(0, 0.014, 0.004),
  ]);
  const twineCurveR = new T.CatmullRomCurve3([
    new T.Vector3(0.0045, ringRadius + 0.004, 0.002),
    new T.Vector3(0, 0.014, 0.004),
  ]);
  const twineGeoL = new T.TubeGeometry(twineCurveL, 6, 0.00055, 5, false);
  const twineGeoR = new T.TubeGeometry(twineCurveR, 6, 0.00055, 5, false);
  disposables.push(twineMat, twineGeoL, twineGeoR);
  ringGrp.add(new T.Mesh(twineGeoL, twineMat), new T.Mesh(twineGeoR, twineMat));

  const bellMat = new T.MeshStandardMaterial({
    color: 0xd8b454,
    metalness: 0.86,
    roughness: 0.28,
    side: T.DoubleSide,
  });
  const bellProfile = [
    new T.Vector2(0.0012, 0.0165),
    new T.Vector2(0.0042, 0.0155),
    new T.Vector2(0.0054, 0.0110),
    new T.Vector2(0.0068, 0.0052),
    new T.Vector2(0.0098, 0.0012),
    new T.Vector2(0.0106, 0.0),
  ];
  const bellGeo = new T.LatheGeometry(bellProfile, 24);
  const clapperGeo = new T.SphereGeometry(0.0021, 10, 8);
  const bellLoopGeo = new T.TorusGeometry(0.0018, 0.00045, 6, 12);
  disposables.push(bellMat, bellGeo, clapperGeo, bellLoopGeo);

  const bellGrp = new T.Group();
  bellGrp.position.set(0, -0.003, 0.004);
  bellGrp.add(new T.Mesh(bellGeo, bellMat));
  const clapper = new T.Mesh(clapperGeo, bellMat);
  clapper.position.set(0, -0.0012, 0);
  bellGrp.add(clapper);
  const bellLoop = new T.Mesh(bellLoopGeo, bellMat);
  bellLoop.position.set(0, 0.0172, 0);
  bellGrp.add(bellLoop);
  ringGrp.add(bellGrp);

  // 5) Right-lower double blush satin bow (~4 o'clock, short-medium tails staying well above fish handle!)
  const rightBow = createSatinBow(satinMat, disposables, {
    loopLen: 0.023,
    loopH: 0.0105,
    doubleLayer: true,
    tailLeftLen: 0.026,
    tailRightLen: 0.024,
    tailSpread: 0.34,
    ribbonW: 0.009,
    tailAngleBias: 0.14,
  });
  const rAng = -0.40; // ~4 o'clock
  rightBow.position.set(Math.cos(rAng) * (ringRadius + 0.003), Math.sin(rAng) * (ringRadius + 0.003), 0.013);
  rightBow.rotation.z = -0.14;
  ringGrp.add(rightBow);

  // 6) Left-lower blush satin bow (~7:30 o'clock, two graceful hanging tails on the left side!)
  const leftBow = createSatinBow(satinMat, disposables, {
    loopLen: 0.020,
    loopH: 0.0095,
    doubleLayer: false,
    tailLeftLen: 0.056,
    tailRightLen: 0.052,
    tailSpread: 0.10,
    ribbonW: 0.0088,
    tailAngleBias: 0.04,
  });
  const lAng = -2.28; // ~7:30 o'clock
  leftBow.position.set(Math.cos(lAng) * (ringRadius + 0.003), Math.sin(lAng) * (ringRadius + 0.003), 0.013);
  leftBow.rotation.z = 0.16;
  ringGrp.add(leftBow);

  return wreathPivot;
}

// ============================================================================
// 4. 复古金色四叶/六瓣雕花钥匙 3D 模型（保留图一花柄美学，严格分离 keyRoot 与 keySpinGroup）
// ============================================================================
// 局部坐标约定（keySpinGroup 内）：
// - 原点 (0, 0, 0) = 钥匙领口/锁孔贴合基准点（插入后严格位于 keyholeAnchor + doorNormal * clearance）
// - 钥匙杆沿局部 -Z 方向伸入锁孔（z = 0 -> -0.048），钥匙齿沿 -Y（对应锁孔竖槽）
// - 雕花花柄位于局部 +Z 端（z = +0.004），正面朝向 +Z（门外正视清晰可见，且呈竖椭圆六瓣花形，顺时针转 90° 一目了然）
export function buildOrnateKey3D(disposables) {
  const keyRoot = new T.Group();
  keyRoot.name = 'keyRoot';

  const keySpinGroup = new T.Group();
  keySpinGroup.name = 'keySpinGroup';
  keyRoot.add(keySpinGroup);

  const goldMat = new T.MeshPhysicalMaterial({
    color: 0xf0c16c,
    emissive: 0x5c360c,
    emissiveIntensity: 0.28,
    metalness: 0.86,
    roughness: 0.24,
    clearcoat: 0.35,
    clearcoatRoughness: 0.22,
    transparent: true,
    opacity: 1,
  });
  const rubyMat = new T.MeshPhysicalMaterial({
    color: 0xc22820,
    emissive: 0x4a0b08,
    emissiveIntensity: 0.35,
    metalness: 0.12,
    roughness: 0.14,
    clearcoat: 0.9,
    transparent: true,
    opacity: 1,
  });
  disposables.push(goldMat, rubyMat);

  // 1) Cylindrical key shaft running straight into -Z (from z = +0.002 to z = -0.048)
  const shaftGeo = new T.CylinderGeometry(0.0023, 0.0021, 0.050, 16);
  shaftGeo.rotateX(Math.PI / 2);
  shaftGeo.translate(0, 0, -0.023);
  disposables.push(shaftGeo);
  keySpinGroup.add(new T.Mesh(shaftGeo, goldMat));

  // Rounded tip cap
  const tipGeo = new T.SphereGeometry(0.0022, 12, 8);
  disposables.push(tipGeo);
  const tip = new T.Mesh(tipGeo, goldMat);
  tip.position.z = -0.048;
  keySpinGroup.add(tip);

  // Ornamental turned collar rings right at z = 0..+0.005
  for (const [zPos, rad, thick] of [[0.001, 0.0046, 0.0012], [-0.0025, 0.0036, 0.0009], [0.0042, 0.0042, 0.0011]]) {
    const cg = new T.TorusGeometry(rad, thick, 8, 20);
    disposables.push(cg);
    const cm = new T.Mesh(cg, goldMat);
    cm.position.z = zPos;
    keySpinGroup.add(cm);
  }

  // Warded key teeth (bit) hanging downward along -Y near tip (fits keyhole vertical slot!)
  const bitShape = new T.Shape();
  bitShape.moveTo(0, 0);
  bitShape.lineTo(0.0125, 0);
  bitShape.lineTo(0.0125, -0.0092);
  bitShape.lineTo(0.0092, -0.0092);
  bitShape.lineTo(0.0092, -0.0058);
  bitShape.lineTo(0.0064, -0.0058);
  bitShape.lineTo(0.0064, -0.0092);
  bitShape.lineTo(0.0034, -0.0092);
  bitShape.lineTo(0.0034, -0.0048);
  bitShape.lineTo(0, -0.0048);
  bitShape.closePath();
  const bitGeo = new T.ExtrudeGeometry(bitShape, { depth: 0.0018, bevelEnabled: false });
  bitGeo.rotateY(Math.PI / 2);
  bitGeo.translate(-0.0009, -0.0012, -0.032);
  disposables.push(bitGeo);
  keySpinGroup.add(new T.Mesh(bitGeo, goldMat));

  // 2) Ornate 6-petal openwork filigree bow facing +Z (tall vertical oval so 90° clockwise turn is super clear!)
  const bowGroup = new T.Group();
  bowGroup.position.z = 0.0075;
  keySpinGroup.add(bowGroup);

  // Scalloped 6-lobe outer filigree frame (slightly elongated vertically: rx=0.0175, ry=0.0235)
  const lobes = 6;
  const outerPts = [];
  const steps = 96;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const scallop = 1 + 0.145 * Math.cos(lobes * (a - Math.PI / 2));
    const px = Math.cos(a) * 0.0168 * scallop;
    const py = Math.sin(a) * 0.0226 * scallop;
    outerPts.push(new T.Vector3(px, py, 0));
  }
  const outerCurve = new T.CatmullRomCurve3(outerPts, true);
  const outerRimGeo = new T.TubeGeometry(outerCurve, 96, 0.0019, 8, true);
  disposables.push(outerRimGeo);
  bowGroup.add(new T.Mesh(outerRimGeo, goldMat));

  // Secondary inner filigree ring + 6 decorative openwork petal loops + radial spokes
  const innerPts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const scallop = 1 + 0.12 * Math.cos(lobes * (a - Math.PI / 2));
    innerPts.push(new T.Vector3(Math.cos(a) * 0.0132 * scallop, Math.sin(a) * 0.0178 * scallop, 0));
  }
  const innerCurve = new T.CatmullRomCurve3(innerPts, true);
  const innerRimGeo = new T.TubeGeometry(innerCurve, 64, 0.00095, 6, true);
  disposables.push(innerRimGeo);
  bowGroup.add(new T.Mesh(innerRimGeo, goldMat));

  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 + Math.PI / 2;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const lenX = 0.0155;
    const lenY = 0.0205;
    // Spoke from center bezel out to each lobe tip
    const spokeCurve = new T.CatmullRomCurve3([
      new T.Vector3(cosA * 0.0042, sinA * 0.0042, 0),
      new T.Vector3(cosA * lenX, sinA * lenY, 0.0008),
    ]);
    const spokeGeo = new T.TubeGeometry(spokeCurve, 6, 0.00085, 6, false);
    disposables.push(spokeGeo);
    bowGroup.add(new T.Mesh(spokeGeo, goldMat));

    // Delicate symmetrical filigree scroll loop straddling each spoke
    for (const sgn of [-1, 1]) {
      const aSide = a + sgn * 0.24;
      const scrollCurve = new T.CatmullRomCurve3([
        new T.Vector3(cosA * 0.0052, sinA * 0.0052, 0.0003),
        new T.Vector3(Math.cos(aSide) * 0.0108, Math.sin(aSide) * 0.0145, 0.0012),
        new T.Vector3(cosA * 0.0132, sinA * 0.0175, 0.0004),
      ]);
      const scrollGeo = new T.TubeGeometry(scrollCurve, 8, 0.00072, 6, false);
      disposables.push(scrollGeo);
      bowGroup.add(new T.Mesh(scrollGeo, goldMat));
    }
  }

  // Center gold bezel + glowing red garnet/ruby cabochon (Reference 1 key centerpiece!)
  const bezelGeo = new T.TorusGeometry(0.0045, 0.0012, 8, 20);
  const gemGeo = new T.SphereGeometry(0.0042, 16, 12);
  gemGeo.scale(1, 1, 0.55);
  disposables.push(bezelGeo, gemGeo);
  const bezel = new T.Mesh(bezelGeo, goldMat);
  bezel.position.z = 0.0006;
  bowGroup.add(bezel);
  const gem = new T.Mesh(gemGeo, rubyMat);
  gem.position.z = 0.0012;
  bowGroup.add(gem);

  // Subtle decorative pearl bead at top (12 o'clock) of bow so 90° clockwise rotation is even clearer
  const crownGeo = new T.SphereGeometry(0.0022, 10, 8);
  disposables.push(crownGeo);
  const crown = new T.Mesh(crownGeo, goldMat);
  crown.position.set(0, 0.0268, 0.0005);
  bowGroup.add(crown);

  return {
    keyRoot,
    keySpinGroup,
    materials: [goldMat, rubyMat],
    setOpacity(op) {
      const clamped = Math.max(0, Math.min(1, op));
      goldMat.opacity = clamped;
      rubyMat.opacity = clamped;
      keyRoot.visible = clamped > 0.01;
    },
  };
}

// ============================================================================
// 5. Web Audio 合成清脆金属入锁与“咔哒”开锁音效
// ============================================================================
function playLockSound(getAudio, kind) {
  try {
    const ctx = getAudio?.();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;

    if (kind === 'insert') {
      // Soft metallic slide + seat tap
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1480, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.075);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.09);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (kind === 'click') {
      // Crisp mechanical deadbolt "ka-da!" double click + warm chime
      const makeClick = (offset, freq, amp) => {
        const len = Math.floor(ctx.sampleRate * 0.045);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.18));
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = freq;
        bp.Q.value = 3.2;
        const g = ctx.createGain();
        g.gain.setValueAtTime(amp, now + offset);
        g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.045);
        src.connect(bp).connect(g).connect(ctx.destination);
        src.start(now + offset);
      };
      makeClick(0, 1950, 0.22);
      makeClick(0.068, 2650, 0.26);
    } else if (kind === 'creak') {
      // Gentle warm wooden door swing whoosh
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(195, now);
      osc.frequency.linearRampToValueAtTime(155, now + 0.42);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.018, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.45);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    }
  } catch {
    // Ignore when audio is locked
  }
}

// ============================================================================
// 6. 主入口：装配正门门叶、鱼形把手、松枝花环、3D 钥匙拖拽/入锁/原地转/压把手/向内开门系统
// ============================================================================
export function createExteriorDoorSystem({
  house,
  camera,
  canvas,
  timber,
  normalMap,
  plank,
  portal,
  reduce = false,
  getAudio,
  onGuide,
  onDoorOpened,
  onUnlockStart,
}) {
  const disposables = [];
  const isLeftHinge = DOOR_HINGE_SIDE !== 'right';
  const hingeSignX = isLeftHinge ? -1 : 1;

  // 1) Door hinge pivot on the left edge vertical axis + doorLeafGroup offset by half door width
  const doorHingePivot = new T.Group();
  doorHingePivot.name = 'doorHingePivot';
  doorHingePivot.position.set(hingeSignX * (DOOR_W / 2), DOOR_CENTER_Y, DOOR_CENTER_Z);
  house.add(doorHingePivot);

  const doorLeafGroup = new T.Group();
  doorLeafGroup.name = 'doorLeafGroup';
  doorLeafGroup.position.set(-hingeSignX * (DOOR_W / 2), 0, 0);
  doorHingePivot.add(doorLeafGroup);

  // 2) Warm natural wood door slab (keeping Reference 1's cozy honey-wood color & grain!)
  const doorWoodMat = new T.MeshStandardMaterial({
    color: 0xc97b42,
    map: timber,
    normalMap,
    normalScale: new T.Vector2(0.42, 0.42),
    roughness: 0.62,
    metalness: 0.02,
  });
  const doorMoldingMat = new T.MeshStandardMaterial({
    color: 0xe29d62,
    map: timber,
    normalMap,
    normalScale: new T.Vector2(0.32, 0.32),
    roughness: 0.56,
    metalness: 0.02,
  });
  const doorRecessMat = new T.MeshStandardMaterial({
    color: 0xb16732,
    map: timber,
    normalMap,
    normalScale: new T.Vector2(0.40, 0.40),
    roughness: 0.66,
    metalness: 0.02,
  });
  disposables.push(doorWoodMat, doorMoldingMat, doorRecessMat);

  // Main door leaf slab
  plank(doorLeafGroup, doorWoodMat, 0, 0, 0, DOOR_W, DOOR_H, DOOR_D, 0, 0.004);

  // Clean slim rectangular recessed panel molding on upper-middle face (Reference 3 molding geometry in warm wood)
  const panelW = 0.128;
  const panelH = 0.312;
  const panelCY = 0.032;
  const frontZ = DOOR_D / 2;

  // Recessed inner wood face slightly shaded for crisp panel depth
  plank(doorLeafGroup, doorRecessMat, 0, panelCY, frontZ + 0.0005, panelW - 0.008, panelH - 0.008, 0.0018, 0, 0.0006);

  // Outer + inner slim lighter-wood molding strips around the rectangle
  const mThick = 0.0048;
  const mDepth = 0.0046;
  plank(doorLeafGroup, doorMoldingMat, 0, panelCY + panelH / 2, frontZ + 0.0015, panelW + mThick, mThick, mDepth, 0, 0.0014);
  plank(doorLeafGroup, doorMoldingMat, 0, panelCY - panelH / 2, frontZ + 0.0015, panelW + mThick, mThick, mDepth, 0, 0.0014);
  plank(doorLeafGroup, doorMoldingMat, -panelW / 2, panelCY, frontZ + 0.0015, mThick, panelH, mDepth, 0, 0.0014);
  plank(doorLeafGroup, doorMoldingMat, panelW / 2, panelCY, frontZ + 0.0015, mThick, panelH, mDepth, 0, 0.0014);

  // Delicate inner stepped bead inside the rectangle (extra French door refinement)
  const inW = panelW - 0.015;
  const inH = panelH - 0.015;
  const bThick = 0.0024;
  plank(doorLeafGroup, doorMoldingMat, 0, panelCY + inH / 2, frontZ + 0.0018, inW + bThick, bThick, 0.0026, 0, 0.0008);
  plank(doorLeafGroup, doorMoldingMat, 0, panelCY - inH / 2, frontZ + 0.0018, inW + bThick, bThick, 0.0026, 0, 0.0008);
  plank(doorLeafGroup, doorMoldingMat, -inW / 2, panelCY, frontZ + 0.0018, bThick, inH, 0.0026, 0, 0.0008);
  plank(doorLeafGroup, doorMoldingMat, inW / 2, panelCY, frontZ + 0.0018, bThick, inH, 0.0026, 0, 0.0008);

  // 3) Antique mottled brass textures & materials
  const brassTex = createAgedBrassTextures();
  const agedBrassMat = new T.MeshStandardMaterial({
    color: 0xdab264,
    map: brassTex.map,
    bumpMap: brassTex.bumpMap,
    bumpScale: 0.0014,
    metalness: 0.72,
    roughness: 0.42,
  });
  const brightBrassMat = new T.MeshStandardMaterial({
    color: 0xe6be6e,
    map: brassTex.map,
    bumpMap: brassTex.bumpMap,
    bumpScale: 0.0008,
    metalness: 0.78,
    roughness: 0.34,
  });
  const darkRecessMat = new T.MeshBasicMaterial({ color: 0x090504 });
  disposables.push(brassTex.map, brassTex.bumpMap, agedBrassMat, brightBrassMat, darkRecessMat);

  // Two subtle antique brass hinge knuckles along the hinge edge of doorLeafGroup
  const hingeGeo = new T.CylinderGeometry(0.0032, 0.0032, 0.024, 12);
  disposables.push(hingeGeo);
  for (const hy of [-0.115, 0.115]) {
    const hMesh = new T.Mesh(hingeGeo, agedBrassMat);
    hMesh.position.set(hingeSignX * (DOOR_W / 2 - 0.002), hy, frontZ + 0.002);
    doorLeafGroup.add(hMesh);
  }

  // 4) Brass fish handle + keyhole mounted on right stile (opposite hinge)
  const {
    handleAssembly,
    fishHandlePivot,
    keyholeAnchor,
    keyholeHalo,
    latchBolt,
    lockHitbox,
  } = buildFishHandleAssembly(agedBrassMat, brightBrassMat, darkRecessMat, disposables);
  handleAssembly.position.set(-hingeSignX * 0.089, -0.024, frontZ);
  doorLeafGroup.add(handleAssembly);

  // 5) French pine + blush-pink ribbon & gold bell wreath mounted on upper center of doorLeafGroup
  const wreathPivot = buildFrenchPineWreath(disposables);
  wreathPivot.position.set(0, 0.180, frontZ + 0.002);
  doorLeafGroup.add(wreathPivot);

  // 6) 3D Ornate Key sitting initially on the left windowsill (house space), then attaching to doorLeafGroup when inserted!
  const keyObj = buildOrnateKey3D(disposables);
  const { keyRoot, keySpinGroup } = keyObj;
  house.add(keyRoot);
  keyRoot.visible = false; // Shown when arriving at front door close-up

  // Resting pose on left windowsill (matches Ref 1 position on snowy left sill, angled nicely so bow + shaft + teeth gleam!)
  const KEY_REST_POS = new T.Vector3(-0.375, 0.218, 0.722);
  const KEY_REST_QUAT = new T.Quaternion().setFromEuler(new T.Euler(-0.08, -0.96, 0.16, 'YXZ'));
  const KEY_REST_SCALE = 1.52;

  // Key insertion clearance from brass backplate: 0.045 * DOOR_W ≈ 0.0108 (in requested 0.03–0.06 * DOOR_W range)
  const KEY_SEAT_CLEARANCE = 0.046 * DOOR_W;
  const KEY_PREINSERT_DIST = 0.078;

  // ---------- Self-check DOOR_OPEN_SIGN (guarantee inward opening away from outdoor camera!) ----------
  function calibrateDoorOpenSign() {
    house.updateMatrixWorld(true);
    const doorNormalWorld = new T.Vector3(0, 0, 1).transformDirection(house.matrixWorld).normalize();
    const inwardDirWorld = doorNormalWorld.clone().negate();

    const pivotWorld = new T.Vector3();
    doorHingePivot.getWorldPosition(pivotWorld);
    const handleWorld0 = new T.Vector3();
    keyholeAnchor.getWorldPosition(handleWorld0);
    const armWorld = handleWorld0.clone().sub(pivotWorld);
    const upAxisWorld = new T.Vector3(0, 1, 0).transformDirection(house.matrixWorld).normalize();

    const testTheta = 0.45;
    const dispPlus = armWorld.clone().applyAxisAngle(upAxisWorld, +testTheta).sub(armWorld);
    const dispMinus = armWorld.clone().applyAxisAngle(upAxisWorld, -testTheta).sub(armWorld);
    const dotPlus = dispPlus.dot(inwardDirWorld);
    const dotMinus = dispMinus.dot(inwardDirWorld);
    DOOR_OPEN_SIGN = dotPlus >= dotMinus ? 1 : -1;
    return DOOR_OPEN_SIGN;
  }

  // ---------- Interaction State Machine ----------
  // doorState: 'inactive' | 'idle' | 'dragging' | 'inserting' | 'turning' | 'unlatching' | 'opening' | 'open'
  let doorState = 'inactive';
  let runId = 0;
  let turnProgress = 0;
  let openProgress = 0;
  let wreathSwayAngle = 0;
  let wreathSwayVel = 0;
  let prevDoorRotY = 0;
  let rafHandle = 0;
  let disposed = false;

  // Temporary drag / gesture helpers
  let dragPointerId = null;
  let dragNear = false;
  let dragPlane = new T.Plane();
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const tmpV = new T.Vector3();
  const tmpV2 = new T.Vector3();
  const tmpQ = new T.Quaternion();
  let manualCircleStroke = null;
  let turnPhaseStart = 0;
  let turnAutoDuration = TURN_DURATION_MS;
  let dirtyFrames = 6; // Render a few frames after state/pointer changes, then allow idle pause on lowFPS

  function markDirty(frames = 4) {
    dirtyFrames = Math.max(dirtyFrames, frames);
  }

  function placeKeyAtRest() {
    if (keyRoot.parent !== house) house.add(keyRoot);
    keyRoot.position.copy(KEY_REST_POS);
    keyRoot.quaternion.copy(KEY_REST_QUAT);
    keyRoot.scale.setScalar(KEY_REST_SCALE);
    keySpinGroup.rotation.set(0, 0, 0);
    keyObj.setOpacity(1);
    markDirty(4);
  }

  // Shared key-turn progress function t in [0, 1] used by BOTH auto-turn & circular gesture!
  function setKeyTurnProgress(t) {
    turnProgress = Math.max(0, Math.min(1, t));
    // Pure in-place spin around key shaft local Z axis; KEY_TURN_SIGN = -1 => clockwise from outside!
    keySpinGroup.rotation.set(0, 0, KEY_TURN_SIGN * (Math.PI / 2) * turnProgress);
    markDirty(3);
  }

  function projectWorldToScreen(worldPos) {
    const rect = canvas.getBoundingClientRect();
    const p = worldPos.clone().project(camera);
    return {
      x: rect.left + (p.x + 1) * rect.width * 0.5,
      y: rect.top + (1 - p.y) * rect.height * 0.5,
    };
  }

  function getKeyholeScreenPos() {
    doorLeafGroup.updateMatrixWorld(true);
    keyholeAnchor.getWorldPosition(tmpV);
    return projectWorldToScreen(tmpV);
  }

  function getKeyScreenPos() {
    keyRoot.updateMatrixWorld(true);
    keyRoot.getWorldPosition(tmpV2);
    return projectWorldToScreen(tmpV2);
  }

  function setPointerNdc(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    ndc.set(
      ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
    );
  }

  function isPointerOverLock(clientX, clientY) {
    setPointerNdc(clientX, clientY);
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.intersectObject(handleAssembly, true).length > 0) return true;
    const kh = getKeyholeScreenPos();
    return Math.hypot(clientX - kh.x, clientY - kh.y) < 62;
  }

  function isPointerOverKey(clientX, clientY) {
    if (!keyRoot.visible) return false;
    setPointerNdc(clientX, clientY);
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.intersectObject(keyRoot, true).length > 0) return true;
    const kp = getKeyScreenPos();
    return Math.hypot(clientX - kp.x, clientY - kp.y) < 78;
  }

  // Computes the exact house-space pose of keyRoot when aligned with keyholeAnchor at given normal offset
  function getKeyTargetInHouse(normalOffset) {
    doorLeafGroup.updateMatrixWorld(true);
    // Position in doorLeafGroup -> house space
    const anchorWorld = new T.Vector3();
    keyholeAnchor.getWorldPosition(anchorWorld);
    const doorNormalWorld = new T.Vector3(0, 0, 1).transformDirection(doorLeafGroup.matrixWorld).normalize();
    const posWorld = anchorWorld.addScaledVector(doorNormalWorld, normalOffset);
    const posHouse = house.worldToLocal(posWorld.clone());

    // Orientation aligned with doorLeafGroup (local -Z enters keyhole along -doorNormal, bow faces +doorNormal)
    const leafWorldQ = new T.Quaternion();
    doorLeafGroup.getWorldQuaternion(leafWorldQ);
    const houseWorldQ = new T.Quaternion();
    house.getWorldQuaternion(houseWorldQ);
    const quatHouse = houseWorldQ.clone().invert().multiply(leafWorldQ);
    return { posHouse, quatHouse };
  }

  // Attach key cleanly as child of doorLeafGroup locked right onto keyholeAnchor!
  function seatKeyOnKeyhole() {
    doorLeafGroup.updateMatrixWorld(true);
    const anchorInLeaf = doorLeafGroup.worldToLocal(keyholeAnchor.getWorldPosition(new T.Vector3()));
    if (keyRoot.parent !== doorLeafGroup) doorLeafGroup.add(keyRoot);
    keyRoot.position.set(anchorInLeaf.x, anchorInLeaf.y, anchorInLeaf.z + KEY_SEAT_CLEARANCE);
    keyRoot.quaternion.identity();
    keyRoot.scale.setScalar(1);
    markDirty(4);
  }

  // Smooth tween helper bound to runId
  function tween(durationMs, myRunId, onStep, onDone) {
    const dur = reduce ? Math.min(120, durationMs) : durationMs;
    const t0 = performance.now();
    function tick(now) {
      if (disposed || runId !== myRunId) return;
      const u = Math.min(1, (now - t0) / dur);
      markDirty(3);
      onStep(u);
      if (u < 1) {
        rafHandle = requestAnimationFrame(tick);
      } else {
        onDone?.();
      }
    }
    rafHandle = requestAnimationFrame(tick);
  }

  // ============================================================================
  // 严格四步开锁开门流程：
  // 1) 飞向锁孔并直线插入 (0.8s) -> 2) 原地顺时针转 90° (1.0s) -> 3) 咔哒缩锁舌+下压鱼形把手 (0.35s) -> 4) 左侧合页向屋内平滑开门 (1.8s)
  // ============================================================================
  function startUnlockSequence() {
    if (doorState !== 'idle' && doorState !== 'dragging') return;
    const myRunId = ++runId;
    doorState = 'inserting';
    dragPointerId = null;
    dragNear = false;
    keyholeHalo.material.opacity = 0;
    canvas.style.cursor = 'default';
    markDirty(10);
    onUnlockStart?.();
    onGuide?.('钥匙正在插入锁孔…', '', null);

    // Ensure key is in house space during approach & slide
    if (keyRoot.parent !== house) {
      house.attach(keyRoot);
    }
    const startPos = keyRoot.position.clone();
    const startQuat = keyRoot.quaternion.clone();
    const startScale = keyRoot.scale.x;

    const pre = getKeyTargetInHouse(KEY_PREINSERT_DIST);
    const seat = getKeyTargetInHouse(KEY_SEAT_CLEARANCE);
    let insertClickPlayed = false;

    // Step 1 & 2: 0.8s total (0..0.55 fly to front of keyhole & align normal; 0.55..1.0 slide straight into keyhole)
    tween(INSERT_DURATION_MS, myRunId, (u) => {
      if (u <= 0.55) {
        const k = easeInOutCubic(u / 0.55);
        keyRoot.position.lerpVectors(startPos, pre.posHouse, k);
        keyRoot.quaternion.copy(startQuat).slerp(pre.quatHouse, k);
        keyRoot.scale.setScalar(startScale + (1 - startScale) * k);
      } else {
        const k = easeInOutCubic((u - 0.55) / 0.45);
        keyRoot.position.lerpVectors(pre.posHouse, seat.posHouse, k);
        keyRoot.quaternion.copy(seat.quatHouse);
        keyRoot.scale.setScalar(1);
        if (!insertClickPlayed && k > 0.82) {
          insertClickPlayed = true;
          playLockSound(getAudio, 'insert');
        }
      }
    }, () => {
      if (disposed || runId !== myRunId) return;
      seatKeyOnKeyhole();
      beginKeyTurn(myRunId);
    });
  }

  function beginKeyTurn(myRunId) {
    doorState = 'turning';
    setKeyTurnProgress(0);
    onGuide?.('钥匙顺时针旋转开锁…', '', null);

    // Driven by shared setKeyTurnProgress(t) (and also compatible with circularStroke acceleration!)
    turnPhaseStart = performance.now();
    turnAutoDuration = reduce ? 120 : TURN_DURATION_MS;

    function stepTurn(now) {
      if (disposed || runId !== myRunId || doorState !== 'turning') return;
      const autoT = Math.min(1, (now - turnPhaseStart) / turnAutoDuration);
      const nextT = Math.max(turnProgress, easeInOutSine(autoT));
      setKeyTurnProgress(nextT);
      if (turnProgress < 0.999) {
        rafHandle = requestAnimationFrame(stepTurn);
      } else {
        setKeyTurnProgress(1);
        beginUnlatchAndPress(myRunId);
      }
    }
    rafHandle = requestAnimationFrame(stepTurn);
  }

  function beginUnlatchAndPress(myRunId) {
    doorState = 'unlatching';
    manualCircleStroke = null;
    playLockSound(getAudio, 'click');
    onGuide?.('咔哒！门锁已打开', '', null);

    // Lever arm extends to the LEFT (-X) when left-hinged; rotating around +Z by +0.47 rad pushes the tail lever DOWN!
    const pressSign = isLeftHinge ? 1 : -1;
    const targetPressAngle = pressSign * ((27 * Math.PI) / 180);
    const boltStartX = latchBolt.position.x;

    tween(UNLATCH_DURATION_MS, myRunId, (u) => {
      const k = easeOutCubic(u);
      fishHandlePivot.rotation.z = targetPressAngle * k;
      latchBolt.position.x = boltStartX - (isLeftHinge ? 0.0055 : -0.0055) * k;
    }, () => {
      if (disposed || runId !== myRunId) return;
      beginDoorOpen(myRunId, targetPressAngle);
    });
  }

  function beginDoorOpen(myRunId, pressedHandleAngle) {
    doorState = 'opening';
    openProgress = 0;
    calibrateDoorOpenSign();
    if (portal) portal.visible = true;
    playLockSound(getAudio, 'creak');
    onGuide?.('门开了，欢迎回家', '', null);

    tween(OPEN_DURATION_MS, myRunId, (u) => {
      openProgress = u;
      const eased = easeInOutSine(u);
      // Smooth inward rotation around left hinge vertical axis!
      doorHingePivot.rotation.y = DOOR_OPEN_SIGN * DOOR_OPEN_ANGLE_RAD * eased;

      // Gently release fish handle back to horizontal during first 28% of door opening
      if (u < 0.30) {
        fishHandlePivot.rotation.z = pressedHandleAngle * (1 - easeOutCubic(u / 0.30));
      } else {
        fishHandlePivot.rotation.z = 0;
      }

      // Key stays attached inside keyhole while door opens; softly fades out after 45°!
      const curDeg = (Math.abs(doorHingePivot.rotation.y) * 180) / Math.PI;
      if (curDeg >= 45) {
        const fade = Math.max(0, 1 - (curDeg - 45) / 28);
        keyObj.setOpacity(fade);
      }
    }, () => {
      if (disposed || runId !== myRunId) return;
      doorState = 'open';
      openProgress = 1;
      doorHingePivot.rotation.y = DOOR_OPEN_SIGN * DOOR_OPEN_ANGLE_RAD;
      fishHandlePivot.rotation.z = 0;
      keyObj.setOpacity(0);
      markDirty(6);
      onDoorOpened?.();
    });
  }

  // ---------- Pointer / Touch Drag & Click Handlers (Active Only in Door Close-Up) ----------
  function onPointerDown(e) {
    if (disposed) return;
    if (doorState === 'turning') {
      // Compatible with circular draw gesture sharing setKeyTurnProgress(t)
      manualCircleStroke = { id: e.pointerId, move: circularStroke(e.clientX, e.clientY) };
      return;
    }
    if (doorState !== 'idle') return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

    // 1) Dragging the 3D key from the left windowsill
    if (isPointerOverKey(e.clientX, e.clientY)) {
      doorState = 'dragging';
      dragPointerId = e.pointerId;
      dragNear = false;
      canvas.setPointerCapture?.(e.pointerId);
      canvas.style.cursor = 'grabbing';
      markDirty(4);

      // Build drag plane parallel to the door face right in front of the keyhole for exact 1:1 alignment!
      house.updateMatrixWorld(true);
      const normalW = new T.Vector3(0, 0, 1).transformDirection(house.matrixWorld).normalize();
      const anchorW = new T.Vector3();
      keyholeAnchor.getWorldPosition(anchorW);
      anchorW.addScaledVector(normalW, KEY_PREINSERT_DIST);
      dragPlane.setFromNormalAndCoplanarPoint(normalW, anchorW);
      e.preventDefault();
      return;
    }

    // 2) Tapping the fish handle / backplate / keyhole ("轻点门锁") runs full automatic sequence!
    if (isPointerOverLock(e.clientX, e.clientY)) {
      e.preventDefault();
      startUnlockSequence();
    }
  }

  function onPointerMove(e) {
    if (disposed) return;

    if (doorState === 'turning' && manualCircleStroke && manualCircleStroke.id === e.pointerId) {
      const delta = manualCircleStroke.move(e.clientX, e.clientY);
      if (delta) {
        setKeyTurnProgress(turnProgress + Math.abs(delta) / (Math.PI * 1.4));
      }
      return;
    }

    if (doorState === 'idle') {
      const overKey = isPointerOverKey(e.clientX, e.clientY);
      const overLock = !overKey && isPointerOverLock(e.clientX, e.clientY);
      const nextCur = overKey ? 'grab' : overLock ? 'pointer' : 'default';
      if (canvas.style.cursor !== nextCur) {
        canvas.style.cursor = nextCur;
        keyholeHalo.material.opacity = overLock ? 0.45 : 0.16;
        markDirty(2);
      }
      return;
    }

    if (doorState !== 'dragging' || e.pointerId !== dragPointerId) return;
    setPointerNdc(e.clientX, e.clientY);
    raycaster.setFromCamera(ndc, camera);
    const hitW = new T.Vector3();
    if (raycaster.ray.intersectPlane(dragPlane, hitW)) {
      const localH = house.worldToLocal(hitW.clone());
      // Exact 1:1 cursor tracking (zero lag behind mouse/finger!) within visible porch bounds
      localH.x = T.MathUtils.clamp(localH.x, -0.52, 0.36);
      localH.y = T.MathUtils.clamp(localH.y, 0.14, 0.56);
      keyRoot.position.copy(localH);
      markDirty(3);

      const khScreen = getKeyholeScreenPos();
      const kScreen = getKeyScreenPos();
      const distPx = Math.min(
        Math.hypot(e.clientX - khScreen.x, e.clientY - khScreen.y),
        Math.hypot(kScreen.x - khScreen.x, kScreen.y - khScreen.y)
      );
      dragNear = distPx < 84;
      if (dragNear) {
        const pre = getKeyTargetInHouse(KEY_PREINSERT_DIST);
        keyRoot.quaternion.slerp(pre.quatHouse, 0.45);
        keyRoot.scale.setScalar(1.08);
        keyholeHalo.material.opacity = 0.88;
        onGuide?.('松手插入锁孔', '', null);
      } else {
        keyRoot.quaternion.slerp(KEY_REST_QUAT, 0.28);
        keyRoot.scale.setScalar(1.32);
        keyholeHalo.material.opacity = 0.28;
        onGuide?.('把钥匙拖进锁孔，或轻点门锁', '', null);
      }
    }
  }

  function onPointerUp(e) {
    if (disposed) return;
    if (manualCircleStroke && manualCircleStroke.id === e.pointerId) {
      manualCircleStroke = null;
    }
    if (doorState !== 'dragging' || e.pointerId !== dragPointerId) return;
    dragPointerId = null;
    canvas.releasePointerCapture?.(e.pointerId);
    canvas.style.cursor = 'default';
    markDirty(4);

    if (dragNear) {
      startUnlockSequence();
    } else {
      // Smoothly return key back to left windowsill
      const myRunId = ++runId;
      doorState = 'idle';
      keyholeHalo.material.opacity = 0.16;
      onGuide?.('把钥匙拖进锁孔，或轻点门锁', '', null);
      const fromP = keyRoot.position.clone();
      const fromQ = keyRoot.quaternion.clone();
      const fromS = keyRoot.scale.x;
      tween(280, myRunId, (u) => {
        const k = easeOutCubic(u);
        keyRoot.position.lerpVectors(fromP, KEY_REST_POS, k);
        keyRoot.quaternion.copy(fromQ).slerp(KEY_REST_QUAT, k);
        keyRoot.scale.setScalar(fromS + (KEY_REST_SCALE - fromS) * k);
      }, () => {
        if (doorState === 'idle') placeKeyAtRest();
      });
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  // ---------- Per-frame gentle secondary physics (wreath inertia + subtle keyhole shimmer) ----------
  function update(dt, nowSec) {
    if (disposed) return;
    const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));

    // Gentle damped pendulum inertia on the wreath driven strictly by door leaf angular velocity
    const curDoorY = doorHingePivot.rotation.y;
    const doorAngVel = (curDoorY - prevDoorRotY) / safeDt;
    prevDoorRotY = curDoorY;

    const springK = 26;
    const damping = 6.2;
    const accel = -springK * wreathSwayAngle - damping * wreathSwayVel - doorAngVel * 0.14;
    wreathSwayVel += accel * safeDt;
    wreathSwayAngle = T.MathUtils.clamp(wreathSwayAngle + wreathSwayVel * safeDt, -0.14, 0.14);
    wreathPivot.rotation.z = wreathSwayAngle;
    wreathPivot.rotation.x = Math.min(0.08, Math.abs(doorAngVel) * 0.035);
    if (Math.abs(wreathSwayAngle) > 0.002 || Math.abs(wreathSwayVel) > 0.004) {
      markDirty(1);
    }

    // Subtle inviting pulse on keyhole halo while idle or near
    if (doorState === 'idle') {
      const pulse = 0.14 + 0.10 * Math.sin(nowSec * 3.1);
      if (keyholeHalo.material.opacity < 0.35) {
        keyholeHalo.material.opacity = pulse;
      }
      keyholeHalo.scale.setScalar(1 + 0.06 * Math.sin(nowSec * 3.1));
    } else if (doorState === 'dragging' && dragNear) {
      keyholeHalo.scale.setScalar(1.08 + 0.10 * Math.sin(nowSec * 7.5));
    }

    if (doorState !== 'inactive') {
      const kh = getKeyholeScreenPos();
      const kp = getKeyScreenPos();
      canvas.dataset.doorState = doorState;
      canvas.dataset.doorOpenSign = String(DOOR_OPEN_SIGN);
      canvas.dataset.keyTurnSign = String(KEY_TURN_SIGN);
      canvas.dataset.lockXy = `${Math.round(kh.x)},${Math.round(kh.y)}`;
      canvas.dataset.keyXy = `${Math.round(kp.x)},${Math.round(kp.y)}`;
      canvas.dataset.keySpinDeg = ((keySpinGroup.rotation.z * 180) / Math.PI).toFixed(1);
      canvas.dataset.handleDeg = ((fishHandlePivot.rotation.z * 180) / Math.PI).toFixed(1);
      canvas.dataset.doorDeg = ((doorHingePivot.rotation.y * 180) / Math.PI).toFixed(1);
    }

    if (dirtyFrames > 0) dirtyFrames--;
  }

  // Activate exterior door interactive mode when camera reaches front door close-up
  function activate() {
    if (disposed || doorState !== 'inactive') return;
    calibrateDoorOpenSign();
    doorState = 'idle';
    placeKeyAtRest();
    keyRoot.visible = true;
    canvas.style.pointerEvents = 'auto';
    onGuide?.('把钥匙拖进锁孔，或轻点门锁', '', null);
  }

  // Reset door & key back to pristine closed state
  function reset() {
    runId++;
    cancelAnimationFrame(rafHandle);
    doorState = 'idle';
    turnProgress = 0;
    openProgress = 0;
    dragPointerId = null;
    dragNear = false;
    doorHingePivot.rotation.y = 0;
    fishHandlePivot.rotation.z = 0;
    latchBolt.position.x = 0.030;
    keyholeHalo.material.opacity = 0.16;
    if (portal) portal.visible = false;
    placeKeyAtRest();
    onGuide?.('把钥匙拖进锁孔，或轻点门锁', '', null);
  }

  function dispose() {
    disposed = true;
    runId++;
    cancelAnimationFrame(rafHandle);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    for (const item of disposables) {
      try { item.dispose?.(); } catch {}
    }
    disposables.length = 0;
  }

  return {
    doorHingePivot,
    doorLeafGroup,
    handleAssembly,
    fishHandlePivot,
    keyholeAnchor,
    wreathPivot,
    keyRoot,
    keySpinGroup,
    activate,
    reset,
    dispose,
    update,
    startUnlockSequence,
    setKeyTurnProgress,
    calibrateDoorOpenSign,
    getKeyholeScreenPos,
    getKeyScreenPos,
    getState: () => doorState,
    getOpenProgress: () => openProgress,
    isActive: () => doorState !== 'inactive',
    isAnimating: () => ['dragging', 'inserting', 'turning', 'unlatching', 'opening'].includes(doorState),
    needsRender: () => dirtyFrames > 0 || ['dragging', 'inserting', 'turning', 'unlatching', 'opening'].includes(doorState),
    markDirty,
    createChimneyKeyModel() {
      const mini = buildOrnateKey3D(disposables);
      mini.keyRoot.rotation.set(0, Math.PI / 2, 0);
      return mini.keyRoot;
    },
  };
}
