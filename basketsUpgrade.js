// ============================================================================
// 法式乡村小屋 · 升级版双篮子 3D 模块（仅用于地面/桌布双篮，不影响壁炉上方密码锁吊篮）
// 导出：createLilyBasket()（后方粉白百合绣球蕾丝花篮）& createPicnicBasket()（前方野餐美食篮）
// ============================================================================

import * as T from './vendor/three.module.js';

const PI = Math.PI;
const cos = Math.cos;
const sin = Math.sin;

// 兼容旧浏览器：没有原生 roundRect 时补一个简易实现（纹理绘制会用到）
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const rr = Math.max(0, Math.min(typeof r === 'number' ? r : 0, Math.abs(w) / 2, Math.abs(h) / 2));
    this.moveTo(x + rr, y);
    this.arcTo(x + w, y, x + w, y + h, rr);
    this.arcTo(x + w, y + h, x, y + h, rr);
    this.arcTo(x, y + h, x, y, rr);
    this.arcTo(x, y, x + w, y, rr);
    this.closePath();
    return this;
  };
}

function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ============================================================================
// 1. 高清无缝藤编/柳编纹理（1024×512 色彩贴图 + 灰度凹凸贴图）
// ============================================================================
let sharedWickerCache = null;

function getFineWickerTextures() {
  if (sharedWickerCache) return sharedWickerCache;
  const rng = makeRand(20261228);
  const w = 1024;
  const h = 512;

  const colC = document.createElement('canvas');
  colC.width = w;
  colC.height = h;
  const g = colC.getContext('2d');

  const bumpC = document.createElement('canvas');
  bumpC.width = w;
  bumpC.height = h;
  const b = bumpC.getContext('2d');

  // Warm medium-brown crevice background between willow strands (no dark muddy shadows)
  g.fillStyle = '#5c3416';
  g.fillRect(0, 0, w, h);
  b.fillStyle = '#1c1c1c';
  b.fillRect(0, 0, w, h);

  const rows = 24;
  const cols = 36;
  const rowH = h / rows;
  const colW = w / cols;

  // Draw vertical warp stakes slightly recessed behind horizontal weft reeds
  for (let c = 0; c < cols; c++) {
    const x0 = c * colW;
    const tone = (rng() - 0.5) * 18;
    const grad = g.createLinearGradient(x0, 0, x0 + colW * 0.42, 0);
    grad.addColorStop(0, `rgb(${144 + tone},${90 + tone * 0.6},${44 + tone * 0.3})`);
    grad.addColorStop(0.5, `rgb(${198 + tone},${140 + tone * 0.7},${80 + tone * 0.4})`);
    grad.addColorStop(1, `rgb(${128 + tone},${78 + tone * 0.5},${36 + tone * 0.3})`);
    g.fillStyle = grad;
    g.fillRect(x0 + colW * 0.04, 0, colW * 0.34, h);

    const bGrad = b.createLinearGradient(x0, 0, x0 + colW * 0.42, 0);
    bGrad.addColorStop(0, '#444');
    bGrad.addColorStop(0.5, '#a8a8a8');
    bGrad.addColorStop(1, '#3a3a3a');
    b.fillStyle = bGrad;
    b.fillRect(x0 + colW * 0.04, 0, colW * 0.34, h);
  }

  // Draw fine interwoven horizontal warm honey-chestnut willow reeds (over-under weave)
  for (let r = 0; r < rows; r++) {
    const y0 = r * rowH;
    const yPad = rowH * 0.08;
    const reedH = rowH - yPad * 2;
    const rowShift = (r % 2) * (colW * 0.5);

    for (let c = -1; c <= cols; c++) {
      const segX = c * colW + rowShift;
      const segW = colW * 0.94;
      const tone = (rng() - 0.5) * 24;

      // Cylindrical warm honey lighting across reed height
      const vGrad = g.createLinearGradient(0, y0 + yPad, 0, y0 + yPad + reedH);
      vGrad.addColorStop(0, `rgb(${Math.round(148 + tone)},${Math.round(94 + tone * 0.6)},${Math.round(48 + tone * 0.3)})`);
      vGrad.addColorStop(0.32, `rgb(${Math.round(234 + tone * 0.7)},${Math.round(178 + tone * 0.7)},${Math.round(112 + tone * 0.4)})`);
      vGrad.addColorStop(0.58, `rgb(${Math.round(212 + tone * 0.8)},${Math.round(152 + tone * 0.65)},${Math.round(90 + tone * 0.4)})`);
      vGrad.addColorStop(1, `rgb(${Math.round(118 + tone)},${Math.round(70 + tone * 0.5)},${Math.round(32 + tone * 0.3)})`);

      g.fillStyle = vGrad;
      g.beginPath();
      g.roundRect(segX, y0 + yPad, segW, reedH, reedH * 0.36);
      g.fill();

      // Horizontal shading where each reed dips under the adjacent vertical stake
      const hShade = g.createLinearGradient(segX, 0, segX + segW, 0);
      hShade.addColorStop(0, 'rgba(58,28,10,0.46)');
      hShade.addColorStop(0.18, 'rgba(255,238,204,0.14)');
      hShade.addColorStop(0.5, 'rgba(255,244,218,0.22)');
      hShade.addColorStop(0.82, 'rgba(255,238,204,0.12)');
      hShade.addColorStop(1, 'rgba(58,28,10,0.48)');
      g.fillStyle = hShade;
      g.beginPath();
      g.roundRect(segX, y0 + yPad, segW, reedH, reedH * 0.36);
      g.fill();

      // Fine wood-fiber striations along each willow strand
      g.strokeStyle = 'rgba(92,48,18,0.18)';
      g.lineWidth = 0.8;
      for (let f = 0; f < 2; f++) {
        const fy = y0 + yPad + reedH * (0.28 + f * 0.42);
        g.beginPath();
        g.moveTo(segX + 2, fy);
        g.lineTo(segX + segW - 2, fy + (rng() - 0.5) * 1.4);
        g.stroke();
      }

      // Matching bump height (bright crown in middle, dark tuck at ends)
      const bv = b.createLinearGradient(0, y0 + yPad, 0, y0 + yPad + reedH);
      bv.addColorStop(0, '#555');
      bv.addColorStop(0.45, '#f0f0f0');
      bv.addColorStop(1, '#444');
      b.fillStyle = bv;
      b.beginPath();
      b.roundRect(segX, y0 + yPad, segW, reedH, reedH * 0.36);
      b.fill();

      const bh = b.createLinearGradient(segX, 0, segX + segW, 0);
      bh.addColorStop(0, 'rgba(0,0,0,0.68)');
      bh.addColorStop(0.24, 'rgba(0,0,0,0)');
      bh.addColorStop(0.76, 'rgba(0,0,0,0)');
      bh.addColorStop(1, 'rgba(0,0,0,0.68)');
      b.fillStyle = bh;
      b.beginPath();
      b.roundRect(segX, y0 + yPad, segW, reedH, reedH * 0.36);
      b.fill();
    }
  }

  const map = new T.CanvasTexture(colC);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;

  const bumpMap = new T.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
  bumpMap.anisotropy = 8;

  sharedWickerCache = { map, bumpMap };
  return sharedWickerCache;
}

function makeWickerMaterial(repX = 3.5, repY = 1.6, tint = '#fff2e0', bumpScale = 0.018) {
  const base = getFineWickerTextures();
  const map = base.map.clone();
  map.needsUpdate = true;
  map.repeat.set(repX, repY);
  const bumpMap = base.bumpMap.clone();
  bumpMap.needsUpdate = true;
  bumpMap.repeat.set(repX, repY);
  return new T.MeshStandardMaterial({
    color: tint,
    map,
    bumpMap,
    bumpScale,
    roughness: 0.72,
    metalness: 0.02,
    side: T.DoubleSide,
  });
}

// Soft radial contact shadow decal so baskets sit solidly grounded on the rug/floor
function createContactShadow(rx, rz, opacity = 0.42) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const rg = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  rg.addColorStop(0, `rgba(38,24,12,${opacity})`);
  rg.addColorStop(0.58, `rgba(48,32,18,${opacity * 0.52})`);
  rg.addColorStop(1, 'rgba(48,32,18,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const mat = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const m = new T.Mesh(new T.PlaneGeometry(rx * 2, rz * 2), mat);
  m.rotation.x = -PI / 2;
  m.position.y = 0.004;
  m.userData.isContactShadow = true;
  return m;
}

// ============================================================================
// 2. 专用贴图：百合花瓣、红条纹亚麻餐巾、法棍、红/白葡萄酒标、橙皮、胡萝卜
// ============================================================================
function createLilyPetalTexture() {
  const rng = makeRand(40512);
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);

  // Soft pointed lance-oval Oriental lily petal silhouette mask (fuller & wider per Ref 3)
  g.save();
  g.beginPath();
  g.moveTo(w * 0.5, h * 0.99);
  g.bezierCurveTo(w * 0.12, h * 0.84, w * 0.02, h * 0.46, w * 0.13, h * 0.22);
  g.bezierCurveTo(w * 0.25, h * 0.08, w * 0.42, h * 0.02, w * 0.5, h * 0.01);
  g.bezierCurveTo(w * 0.58, h * 0.02, w * 0.75, h * 0.08, w * 0.87, h * 0.22);
  g.bezierCurveTo(w * 0.98, h * 0.46, w * 0.88, h * 0.84, w * 0.5, h * 0.99);
  g.closePath();
  g.clip();

  // Luminous snow-ivory petal with soft rose-pink center blush & delicate lime-cream throat (Ref 3)
  const vGrad = g.createLinearGradient(0, h, 0, 0);
  vGrad.addColorStop(0.0, '#e6efb8');   // fresh lime-cream throat
  vGrad.addColorStop(0.16, '#fffdf8');  // bright creamy-white lower throat
  vGrad.addColorStop(0.46, '#fbdbe7');  // soft blush rose midrib zone
  vGrad.addColorStop(0.76, '#f6c3d7');  // luminous carmine-blush upper center
  vGrad.addColorStop(1.0, '#fffbfc');   // crisp white-blush tip
  g.fillStyle = vGrad;
  g.fillRect(0, 0, w, h);

  // Crisp bright white outer edges fading softly into the blush center
  const hGrad = g.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0.0, 'rgba(255,254,252,0.96)');
  hGrad.addColorStop(0.24, 'rgba(255,253,250,0.52)');
  hGrad.addColorStop(0.5, 'rgba(240,144,180,0.38)');
  hGrad.addColorStop(0.76, 'rgba(255,253,250,0.52)');
  hGrad.addColorStop(1.0, 'rgba(255,254,252,0.96)');
  g.fillStyle = hGrad;
  g.fillRect(0, 0, w, h);

  // Central luminous midrib crease
  const midGrad = g.createLinearGradient(w * 0.44, 0, w * 0.56, 0);
  midGrad.addColorStop(0, 'rgba(255,255,255,0)');
  midGrad.addColorStop(0.5, 'rgba(255,248,251,0.65)');
  midGrad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = midGrad;
  g.fillRect(w * 0.44, 0, w * 0.12, h);

  // Fine longitudinal veins
  g.strokeStyle = 'rgba(218,140,168,0.20)';
  g.lineWidth = 1.4;
  for (let v = -6; v <= 6; v++) {
    g.beginPath();
    g.moveTo(w * 0.5 + v * 5, h * 0.96);
    g.quadraticCurveTo(w * 0.5 + v * 28, h * 0.52, w * 0.5 + v * 12, h * 0.06);
    g.stroke();
  }

  // Authentic Oriental lily deep carmine/burgundy speckles scattered in lower-middle throat (Ref 3)
  for (let i = 0; i < 46; i++) {
    const t = 0.20 + rng() * 0.48; // lower-to-mid throat
    const spread = (1 - Math.abs(t - 0.42) * 1.75) * 0.24;
    const px = w * (0.5 + (rng() - 0.5) * 2 * Math.max(0.05, spread));
    const py = h * (1 - t);
    const rx = 2.6 + rng() * 4.2;
    const ry = 4.2 + rng() * 7.0;
    g.fillStyle = rng() < 0.68 ? 'rgba(155,28,74,0.88)' : 'rgba(190,62,106,0.72)';
    g.beginPath();
    g.ellipse(px, py, rx, ry, (rng() - 0.5) * 0.4, 0, PI * 2);
    g.fill();
  }
  g.restore();

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createLinenNapkinTextures() {
  const rng = makeRand(81234);
  const s = 1024;
  const colC = document.createElement('canvas');
  colC.width = colC.height = s;
  const g = colC.getContext('2d');

  const bumpC = document.createElement('canvas');
  bumpC.width = bumpC.height = s;
  const b = bumpC.getContext('2d');

  // Warm natural unbleached cream cotton-linen base
  g.fillStyle = '#f5efe4';
  g.fillRect(0, 0, s, s);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, s, s);

  // Fine cross-woven linen slub texture
  for (let i = 0; i < s; i += 3) {
    const a1 = 0.03 + rng() * 0.04;
    g.fillStyle = i % 6 === 0 ? `rgba(176,158,134,${a1})` : `rgba(255,252,246,${a1 * 1.4})`;
    g.fillRect(0, i, s, 1.5);
    g.fillRect(i, 0, 1.5, s);

    b.fillStyle = i % 6 === 0 ? 'rgba(105,105,105,0.45)' : 'rgba(155,155,155,0.45)';
    b.fillRect(0, i, s, 1.5);
    b.fillRect(i, 0, 1.5, s);
  }

  // Subtle organic woven linen creases
  for (let i = 0; i < 40; i++) {
    const x = rng() * s;
    const y = rng() * s;
    const r = 60 + rng() * 140;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(196,182,162,0.08)');
    rg.addColorStop(1, 'rgba(196,182,162,0)');
    g.fillStyle = rg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Two crisp parallel dark burgundy / wine-red woven hem stripes near the lower draped edge (Ref 2!)
  const drawStripe = (yCenter, thickness, alpha) => {
    g.fillStyle = `rgba(142,36,52,${alpha})`;
    g.fillRect(0, yCenter - thickness / 2, s, thickness);
    // Tiny woven thread breakups so it looks woven into the linen, not painted plastic
    g.fillStyle = 'rgba(245,239,228,0.22)';
    for (let x = 0; x < s; x += 5) {
      g.fillRect(x, yCenter - thickness / 2, 1.5, thickness);
    }
  };
  drawStripe(s * 0.855, 11, 0.88);
  drawStripe(s * 0.882, 11, 0.88);
  drawStripe(s * 0.838, 3, 0.55);
  drawStripe(s * 0.899, 3, 0.55);

  // Delicate stitched hem shadow near bottom edge
  g.fillStyle = 'rgba(164,146,124,0.28)';
  g.fillRect(0, s * 0.945, s, 3);

  const map = new T.CanvasTexture(colC);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new T.CanvasTexture(bumpC);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

function createCrustyBaguetteTextures() {
  const rng = makeRand(334455);
  const w = 1024;
  const h = 512;
  const colC = document.createElement('canvas');
  colC.width = w;
  colC.height = h;
  const g = colC.getContext('2d');

  const bumpC = document.createElement('canvas');
  bumpC.width = w;
  bumpC.height = h;
  const b = bumpC.getContext('2d');

  // Rich artisanal baked golden-brown crust gradient (warm & luminous like Ref 2!)
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#9c5c26');
  grad.addColorStop(0.28, '#c88642');
  grad.addColorStop(0.55, '#dca058');
  grad.addColorStop(0.82, '#be7a38');
  grad.addColorStop(1, '#8c4e1f');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);

  b.fillStyle = '#808080';
  b.fillRect(0, 0, w, h);

  // Crusty Maillard blisters & dark toasted speckles
  for (let i = 0; i < 1400; i++) {
    const x = rng() * w;
    const y = rng() * h;
    const r = 1.5 + rng() * 9;
    const dark = rng() < 0.45;
    g.fillStyle = dark ? `rgba(88,44,14,${0.08 + rng() * 0.16})` : `rgba(240,198,140,${0.10 + rng() * 0.16})`;
    g.beginPath();
    g.arc(x, y, r, 0, PI * 2);
    g.fill();

    b.fillStyle = dark ? 'rgba(40,40,40,0.28)' : 'rgba(210,210,210,0.26)';
    b.beginPath();
    b.arc(x, y, r * 0.85, 0, PI * 2);
    b.fill();
  }

  // Artisan white flour dusting veil along the top ridge
  for (let i = 0; i < 280; i++) {
    const x = rng() * w;
    const y = h * (0.22 + rng() * 0.56);
    const r = 10 + rng() * 32;
    const fg = g.createRadialGradient(x, y, 0, x, y, r);
    fg.addColorStop(0, `rgba(255,248,236,${0.16 + rng() * 0.20})`);
    fg.addColorStop(1, 'rgba(255,248,236,0)');
    g.fillStyle = fg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // 6 crisp diagonal baker's scoring slashes (bright golden-cream open crumb + dark crispy ear!)
  for (let s = 0; s < 6; s++) {
    const cx = w * (0.14 + s * 0.145);
    const cy = h * 0.5;
    g.save();
    g.translate(cx, cy);
    g.rotate(-0.42);
    // Dark toasted crust ear lip
    g.fillStyle = 'rgba(84,38,10,0.78)';
    g.beginPath();
    g.ellipse(5, -6, 56, 18, 0, 0, PI * 2);
    g.fill();
    // Bright golden-cream inner scored slit
    const slitG = g.createLinearGradient(0, -16, 0, 16);
    slitG.addColorStop(0, '#d89b52');
    slitG.addColorStop(0.45, '#fbf0d4');
    slitG.addColorStop(0.75, '#f2d9a8');
    slitG.addColorStop(1, '#ac6a2c');
    g.fillStyle = slitG;
    g.beginPath();
    g.ellipse(0, 0, 52, 14.5, 0, 0, PI * 2);
    g.fill();
    g.restore();

    b.save();
    b.translate(cx, cy);
    b.rotate(-0.42);
    b.fillStyle = '#e8e8e8';
    b.beginPath();
    b.ellipse(5, -6, 56, 18, 0, 0, PI * 2);
    b.fill();
    b.fillStyle = '#282828';
    b.beginPath();
    b.ellipse(0, 0, 50, 13, 0, 0, PI * 2);
    b.fill();
    b.restore();
  }

  const map = new T.CanvasTexture(colC);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new T.CanvasTexture(bumpC);
  bumpMap.anisotropy = 8;
  return { map, bumpMap };
}

function createBotanicalWineLabelTex() {
  const w = 512;
  const h = 320;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');

  // Cream cotton paper wine label
  g.fillStyle = '#fbf5e8';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(136,114,82,0.62)';
  g.lineWidth = 4;
  g.strokeRect(12, 12, w - 24, h - 24);

  // Subtle refined serif winery title (small and crisp, like Ref 2!)
  g.fillStyle = '#382e24';
  g.textAlign = 'center';
  g.font = 'italic 20px Georgia, serif';
  g.fillText('DOMAINE DE PROVENCE', w / 2, 62);

  // Delicate olive branch & small orchard fruit illustration
  g.save();
  g.translate(w / 2, 164);
  g.strokeStyle = '#485932';
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(-70, 20);
  g.quadraticCurveTo(-8, -16, 68, -26);
  g.stroke();

  g.fillStyle = '#5c723c';
  for (const [lx, ly, rot] of [[-44, 2, -0.5], [-14, -18, -0.3], [18, -26, 0.3], [46, -15, 0.6], [-22, 16, 0.5], [16, -2, -0.6]]) {
    g.save();
    g.translate(lx, ly);
    g.rotate(rot);
    g.beginPath();
    g.ellipse(0, 0, 19, 7.5, 0, 0, PI * 2);
    g.fill();
    g.restore();
  }
  // Golden orchard fruit detail (echoing Ref 2's Van Nahmen botanical label)
  const fg = g.createRadialGradient(-28, 22, 2, -24, 26, 22);
  fg.addColorStop(0, '#f8dd7a');
  fg.addColorStop(1, '#c8962e');
  g.fillStyle = fg;
  g.beginPath();
  g.arc(-24, 26, 20, 0, PI * 2);
  g.fill();
  g.restore();

  g.fillStyle = '#524436';
  g.font = '16px Georgia, serif';
  g.fillText('Blanc de Verger · 2026', w / 2, 270);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createOrangePeelBumpTex() {
  const rng = makeRand(77221);
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  g.fillStyle = '#909090';
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 1800; i++) {
    const x = rng() * s;
    const y = rng() * s;
    g.fillStyle = rng() < 0.7 ? 'rgba(42,42,42,0.55)' : 'rgba(210,210,210,0.35)';
    g.beginPath();
    g.arc(x, y, 1.1 + rng() * 1.4, 0, PI * 2);
    g.fill();
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createCarrotTextures() {
  const rng = makeRand(66331);
  const w = 256;
  const h = 512;
  const colC = document.createElement('canvas');
  colC.width = w;
  colC.height = h;
  const g = colC.getContext('2d');

  const bumpC = document.createElement('canvas');
  bumpC.width = w;
  bumpC.height = h;
  const b = bumpC.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#cf5214');
  grad.addColorStop(0.25, '#e86b1e');
  grad.addColorStop(0.72, '#df6118');
  grad.addColorStop(1, '#c54e12');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);

  b.fillStyle = '#808080';
  b.fillRect(0, 0, w, h);

  // Horizontal natural carrot root rings & soil creases
  for (let i = 0; i < 110; i++) {
    const y = rng() * h;
    const x = rng() * w;
    const len = 18 + rng() * 58;
    g.strokeStyle = rng() < 0.7 ? 'rgba(132,46,10,0.34)' : 'rgba(255,156,82,0.22)';
    g.lineWidth = 1.2 + rng() * 1.8;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len, y + (rng() - 0.5) * 2.5);
    g.stroke();

    b.strokeStyle = 'rgba(42,42,42,0.5)';
    b.lineWidth = 1.4;
    b.beginPath();
    b.moveTo(x, y);
    b.lineTo(x + len, y);
    b.stroke();
  }

  const map = new T.CanvasTexture(colC);
  map.colorSpace = T.SRGBColorSpace;
  const bumpMap = new T.CanvasTexture(bumpC);
  return { map, bumpMap };
}

// ============================================================================
// 3. 通用辅助：椭圆藤编篮身 + 绞编口沿 + 绑扎细圈
// ============================================================================
function buildWovenOvalBowl({
  scaleX,
  scaleZ,
  height,
  bottomR,
  topR,
  wallMat,
  rimMat,
  braidStrands = true,
}) {
  const grp = new T.Group();

  // Thick-walled elliptical bowl (outer profile + rounded rim lip + inner cavity wall)
  const pts = [
    new T.Vector2(0.005, 0.004),
    new T.Vector2(bottomR * 0.94, 0.004),
    new T.Vector2(bottomR, 0.014),
    new T.Vector2(bottomR + (topR - bottomR) * 0.42, height * 0.36),
    new T.Vector2(bottomR + (topR - bottomR) * 0.80, height * 0.72),
    new T.Vector2(topR, height * 0.96),
    new T.Vector2(topR - 0.008, height),
    new T.Vector2(topR - 0.020, height * 0.94),
    new T.Vector2(bottomR + (topR - bottomR) * 0.66, height * 0.58),
    new T.Vector2(bottomR * 0.88, 0.024),
    new T.Vector2(0.005, 0.022),
  ];
  const bowlGeo = new T.LatheGeometry(pts, 48);
  const bowl = new T.Mesh(bowlGeo, wallMat);
  bowl.scale.set(scaleX, 1, scaleZ);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  grp.add(bowl);

  // Thick braided rope rim around the top opening
  const rim = new T.Mesh(new T.TorusGeometry(topR - 0.006, 0.015, 12, 48), rimMat);
  rim.rotation.x = PI / 2;
  rim.scale.set(scaleX, scaleZ, 1);
  rim.position.y = height - 0.004;
  rim.castShadow = true;
  grp.add(rim);

  // Subtle braided diagonal wraps around the top rim for tactile hand-woven finish
  if (braidStrands) {
    const wrapGeo = new T.TorusGeometry(0.0165, 0.0038, 6, 12);
    const wrapCount = 34;
    const wraps = new T.InstancedMesh(wrapGeo, rimMat, wrapCount);
    const dum = new T.Object3D();
    for (let i = 0; i < wrapCount; i++) {
      const a = (i / wrapCount) * PI * 2;
      const rx = (topR - 0.006) * scaleX;
      const rz = (topR - 0.006) * scaleZ;
      dum.position.set(cos(a) * rx, height - 0.004, sin(a) * rz);
      dum.rotation.set(0, -a + 0.35, 0.42);
      dum.updateMatrix();
      wraps.setMatrixAt(i, dum.matrix);
    }
    wraps.instanceMatrix.needsUpdate = true;
    grp.add(wraps);
  }

  // Sturdy bottom woven foot ring seated cleanly at y = 0.007
  const foot = new T.Mesh(new T.TorusGeometry(bottomR * 0.96, 0.009, 8, 36), rimMat);
  foot.rotation.x = PI / 2;
  foot.scale.set(scaleX, scaleZ, 1);
  foot.position.y = 0.008;
  grp.add(foot);

  return grp;
}

function addHandleWrappings(parent, x, y, z, mat) {
  for (let k = 0; k < 3; k++) {
    const ring = new T.Mesh(new T.TorusGeometry(0.0155, 0.0034, 6, 14), mat);
    ring.position.set(x, y - 0.006 + k * 0.0085, z);
    ring.rotation.x = PI / 2;
    parent.add(ring);
  }
}

// ============================================================================
// 4. 后方花篮：createLilyBasket() — 图三“粉白百合 + 奶油白绣球 + 轻盈蕾丝花”
// ============================================================================
export function createLilyBasket(parentGroup = null) {
  const root = parentGroup || new T.Group();
  root.name = 'frenchLilyBasketGroup';
  const rand = makeRand(30199);

  // Soft contact shadow directly under the oval willow flower basket
  root.add(createContactShadow(0.37, 0.27, 0.38));

  // 1) Shallow oval honey-chestnut willow flower basket (smaller & shallower than picnic basket!)
  const wickerMat = makeWickerMaterial(3.4, 1.4, '#fff1de', 0.017);
  const rimMat = makeWickerMaterial(5.2, 1.2, '#f5dec0', 0.020);
  const bowl = buildWovenOvalBowl({
    scaleX: 1.24,
    scaleZ: 0.88,
    height: 0.155,
    bottomR: 0.145,
    topR: 0.255,
    wallMat: wickerMat,
    rimMat,
    braidStrands: true,
  });
  root.add(bowl);

  // 2) Slender 3-strand twisted-rope arching handle seated cleanly on braided rim (Ref 3, ~25° skew)
  const handleGrp = new T.Group();
  handleGrp.rotation.y = 0.34; // ~20° skew relative to basket axis so hero lily stays unobstructed
  root.add(handleGrp);

  const hSpan = 0.300; // Matches exact elliptical rim radius at rotation.y = 0.34
  const hArchH = 0.285;
  for (let s = 0; s < 3; s++) {
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const ang = t * PI;
      const hx = -cos(ang) * hSpan;
      const hy = 0.152 + sin(ang) * hArchH;
      const twist = t * PI * 11 + (s * PI * 2) / 3;
      const offR = 0.0052;
      pts.push(new T.Vector3(hx + cos(twist) * offR * 0.7, hy + sin(twist) * offR * 0.5, sin(twist) * offR));
    }
    const strand = new T.Mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(pts), 36, 0.0064, 7, false),
      rimMat
    );
    strand.castShadow = true;
    handleGrp.add(strand);
  }
  addHandleWrappings(handleGrp, -hSpan, 0.154, 0, rimMat);
  addHandleWrappings(handleGrp, hSpan, 0.154, 0, rimMat);

  // 3) Soft dark moss bed buried deep inside (completely hidden under hydrangeas & foliage)
  const mossBed = new T.Mesh(
    new T.SphereGeometry(1, 18, 12),
    new T.MeshStandardMaterial({ color: '#2b3e22', roughness: 0.96 })
  );
  mossBed.scale.set(0.24, 0.042, 0.165);
  mossBed.position.set(0, 0.108, 0);
  root.add(mossBed);

  // 4) Lush Creamy-White Hydrangea Base Clusters (InstancedMesh of real 4-petal mini florets!)
  // Build a delicate 4-petal hydrangea floret geometry
  const floretGeo = new T.PlaneGeometry(0.038, 0.038, 2, 2);
  const fPos = floretGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i);
    const y = fPos.getY(i);
    // Slight cup curl so each 4-petal floret catches soft light
    fPos.setZ(i, -(x * x + y * y) * 14);
  }
  floretGeo.computeVertexNormals();
  // Create 4-petal scalloped alpha map for hydrangea florets
  const hydC = document.createElement('canvas');
  hydC.width = hydC.height = 128;
  const hg = hydC.getContext('2d');
  hg.clearRect(0, 0, 128, 128);
  for (let p = 0; p < 4; p++) {
    hg.save();
    hg.translate(64, 64);
    hg.rotate((p * PI) / 2 + PI / 4);
    const pg = hg.createRadialGradient(0, -26, 2, 0, -28, 28);
    pg.addColorStop(0, '#fffef9');
    pg.addColorStop(0.75, '#f7f4e8');
    pg.addColorStop(1, '#e4e8d2');
    hg.fillStyle = pg;
    hg.beginPath();
    hg.ellipse(0, -28, 23, 27, 0, 0, PI * 2);
    hg.fill();
    hg.restore();
  }
  hg.fillStyle = '#d3dca8';
  hg.beginPath();
  hg.arc(64, 64, 6, 0, PI * 2);
  hg.fill();
  const hydTex = new T.CanvasTexture(hydC);
  hydTex.colorSpace = T.SRGBColorSpace;

  const hydMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: hydTex,
    alphaTest: 0.35,
    roughness: 0.72,
    emissive: '#3e3a30',
    emissiveIntensity: 0.22,
    side: T.DoubleSide,
  });

  const hydClusters = [
    [-0.145, 0.178, -0.015, 0.095],
    [0.015, 0.194, -0.045, 0.102],
    [0.145, 0.176, 0.015, 0.092],
    [-0.045, 0.180, 0.068, 0.090],
  ];
  const FLORETS_PER_CLUSTER = 48;
  const hydInst = new T.InstancedMesh(floretGeo, hydMat, hydClusters.length * FLORETS_PER_CLUSTER);
  const dum = new T.Object3D();
  const col = new T.Color();
  const hydTints = [0xffffff, 0xfcf9ef, 0xf4f6e8, 0xfffbf4];
  let hIdx = 0;
  for (const [cx, cy, cz, rad] of hydClusters) {
    for (let j = 0; j < FLORETS_PER_CLUSTER; j++) {
      const phi = Math.acos(1 - 0.85 * ((j + 0.5) / FLORETS_PER_CLUSTER));
      const theta = j * 2.39996 + rand() * 0.4;
      const r = rad * (0.72 + rand() * 0.36);
      const nx = sin(phi) * cos(theta);
      const ny = cos(phi) * 0.72;
      const nz = sin(phi) * sin(theta);
      dum.position.set(cx + nx * r, cy + ny * r, cz + nz * r);
      dum.lookAt(cx + nx * (r + 0.2), cy + ny * (r + 0.2), cz + nz * (r + 0.2));
      dum.rotateZ(rand() * PI * 2);
      const sc = 0.88 + rand() * 0.44;
      dum.scale.setScalar(sc);
      dum.updateMatrix();
      hydInst.setMatrixAt(hIdx, dum.matrix);
      col.setHex(hydTints[j % hydTints.length]);
      hydInst.setColorAt(hIdx, col);
      hIdx++;
    }
  }
  hydInst.instanceMatrix.needsUpdate = true;
  if (hydInst.instanceColor) hydInst.instanceColor.needsUpdate = true;
  root.add(hydInst);

  // 5) Main Blooms: 6 Lush Pink-White Speckled Oriental Lilies + 4 Slender Closed Buds!
  const lilyTex = createLilyPetalTexture();
  const lilyMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: lilyTex,
    alphaTest: 0.35,
    roughness: 0.38,
    metalness: 0.01,
    emissive: '#4d353e',
    emissiveIntensity: 0.26,
    side: T.DoubleSide,
  });

  // Sculpted 3D gracefully recurved & gently ruffled lily petal mesh (wider & fuller per Ref 3!)
  const petalGeo = new T.PlaneGeometry(0.104, 0.178, 7, 14);
  const pPos = petalGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const u = pPos.getX(i) / 0.052; // -1 .. +1
    const v = Math.min(1, Math.max(0, pPos.getY(i) / 0.178 + 0.5)); // 0 (throat) .. 1 (recurved tip)，夹紧避免浮点负数导致 pow 产生 NaN
    // Shift origin to petal base (y = 0 -> 0.168)
    const y = v * 0.168;
    // Outward open trumpet flare + backward curl at the tip!
    const recurve = -Math.pow(v, 1.92) * 0.078;
    const midCup = (1 - u * u) * 0.014 * sin(v * PI);
    const edgeRuffle = sin(v * PI * 4.5) * 0.0046 * Math.abs(u) * sin(v * PI);
    pPos.setXYZ(i, pPos.getX(i), y, recurve + midCup + edgeRuffle);
  }
  petalGeo.computeVertexNormals();

  const filamentMat = new T.MeshStandardMaterial({ color: '#d4e8ae', roughness: 0.52 });
  const antherMat = new T.MeshStandardMaterial({
    color: '#c24316',
    emissive: '#3d1204',
    emissiveIntensity: 0.22,
    roughness: 0.58,
  }); // Key rust-brown/burnt-orange lily anthers!
  const stigmaMat = new T.MeshStandardMaterial({ color: '#9ab86a', roughness: 0.58 });

  const buildOrientalLily = (x, y, z, rx, ry, rz, scale = 1.0) => {
    const fl = new T.Group();
    fl.position.set(x, y, z);
    fl.rotation.set(rx, ry, rz);
    fl.scale.setScalar(scale);

    // 6 staggered petals (3 inner wider, 3 outer slightly more flared)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * PI * 2 + (k % 2 ? 0.04 : -0.04);
      const pet = new T.Mesh(petalGeo, lilyMat);
      pet.rotation.order = 'YXZ';
      pet.rotation.y = a;
      pet.rotation.x = k % 2 === 0 ? 0.65 : 0.84;
      pet.scale.set(k % 2 === 0 ? 1.08 : 0.96, 1.0, 1.0);
      pet.castShadow = true;
      fl.add(pet);
    }

    // 6 graceful curving filaments + oblong rust-brown/burnt-orange pollen anthers (Signature lily trait!)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * PI * 2 + 0.26;
      const rMid = 0.020;
      const rTip = 0.050;
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(0, 0.008, 0),
        new T.Vector3(cos(a) * rMid, 0.062, sin(a) * rMid),
        new T.Vector3(cos(a) * rTip, 0.098, sin(a) * rTip),
      ]);
      fl.add(new T.Mesh(new T.TubeGeometry(curve, 10, 0.0020, 5, false), filamentMat));

      const anth = new T.Mesh(new T.CapsuleGeometry(0.0046, 0.013, 4, 8), antherMat);
      anth.position.set(cos(a) * rTip, 0.101, sin(a) * rTip);
      anth.rotation.set(0.35, -a, 1.15);
      fl.add(anth);
    }

    // Central curved green pistil
    const pistilCurve = new T.CatmullRomCurve3([
      new T.Vector3(0, 0.008, 0),
      new T.Vector3(0.005, 0.058, 0.004),
      new T.Vector3(0.014, 0.112, 0.008),
    ]);
    fl.add(new T.Mesh(new T.TubeGeometry(pistilCurve, 10, 0.0025, 6, false), filamentMat));
    const stigma = new T.Mesh(new T.SphereGeometry(0.0065, 10, 8), stigmaMat);
    stigma.position.set(0.014, 0.114, 0.008);
    fl.add(stigma);

    root.add(fl);
    return fl;
  };

  // Reference 3 overflowing composition:
  // 1) Hero large front-right Oriental lily spilling gracefully over the front rim toward the camera!
  buildOrientalLily(0.125, 0.205, 0.148, 1.04, 0.36, -0.22, 1.32);
  // 2) Companion center-up bloom peeking softly beside the handle
  buildOrientalLily(0.03, 0.258, 0.005, 0.46, -0.22, -0.14, 1.02);
  // 3) Left-front bloom tilting naturally outward over left rim
  buildOrientalLily(-0.158, 0.215, 0.088, 0.88, -0.78, 0.32, 1.08);
  // 4) Far-left overflowing bloom draping over left boat edge
  buildOrientalLily(-0.265, 0.188, 0.018, 1.16, -1.32, 0.24, 1.00);
  // 5) Right-side bloom spilling outward-right
  buildOrientalLily(0.275, 0.198, -0.012, 1.06, 1.18, -0.22, 1.06);
  // 6) Rear-center bloom adding 360° lushness
  buildOrientalLily(-0.04, 0.248, -0.118, -0.68, 0.18, 0.14, 0.98);

  // 4 Slender Closed Pink-Green Lily Buds curving gracefully among the blooms
  const budPts = [
    new T.Vector2(0.002, 0.0),
    new T.Vector2(0.009, 0.018),
    new T.Vector2(0.016, 0.048),
    new T.Vector2(0.013, 0.078),
    new T.Vector2(0.005, 0.102),
    new T.Vector2(0.001, 0.112),
  ];
  const budGeo = new T.LatheGeometry(budPts, 10);
  const budMat = new T.MeshStandardMaterial({ color: '#f7dce3', emissive: '#38242b', emissiveIntensity: 0.18, roughness: 0.46 });
  const budBaseMat = new T.MeshStandardMaterial({ color: '#9ab377', roughness: 0.56 });
  for (const [bx, by, bz, rx, ry, rz] of [
    [-0.21, 0.21, -0.08, 0.65, -1.1, 0.42],
    [0.22, 0.22, -0.10, -0.58, 0.92, -0.36],
    [0.18, 0.20, 0.14, 1.15, 0.62, -0.35],
    [-0.08, 0.25, -0.14, -0.72, -0.25, 0.22],
  ]) {
    const bg = new T.Group();
    bg.position.set(bx, by, bz);
    bg.rotation.set(rx, ry, rz);
    bg.add(new T.Mesh(budGeo, budMat));
    const calyx = new T.Mesh(new T.ConeGeometry(0.010, 0.026, 8), budBaseMat);
    calyx.rotation.x = PI;
    calyx.position.y = 0.008;
    bg.add(calyx);
    root.add(bg);
  }

  // 6) Glossy Deep-Green Lanceolate Lily Leaves arching naturally around the rim & stems
  const leafGeo = new T.PlaneGeometry(0.036, 0.155, 4, 10);
  const lfPos = leafGeo.attributes.position;
  for (let i = 0; i < lfPos.count; i++) {
    const u = lfPos.getX(i) / 0.018; // -1..+1
    const v = Math.min(1, Math.max(0, lfPos.getY(i) / 0.155 + 0.5)); // 0..1（夹紧防 NaN）
    const widthTaper = sin(Math.pow(v, 0.72) * PI);
    const x = u * 0.020 * widthTaper;
    const y = v * 0.155;
    const arch = -Math.pow(v, 1.8) * 0.055 + (1 - u * u) * 0.005 * widthTaper;
    lfPos.setXYZ(i, x, y, arch);
  }
  leafGeo.computeVertexNormals();
  const lilyLeafMat = new T.MeshStandardMaterial({
    color: '#34642f',
    roughness: 0.42,
    metalness: 0.03,
    side: T.DoubleSide,
  });
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * PI * 2 + 0.18;
    const lf = new T.Mesh(leafGeo, lilyLeafMat);
    lf.position.set(cos(a) * 0.19, 0.165 + (k % 3) * 0.014, sin(a) * 0.13);
    lf.rotation.order = 'YXZ';
    lf.rotation.y = -a + PI / 2;
    lf.rotation.x = 0.95 + (k % 3) * 0.16;
    lf.scale.setScalar(0.88 + (k % 4) * 0.10);
    root.add(lf);
  }

  // 7) Delicate Airy White Laceflower (Queen Anne's Lace) Umbels — soft sage curved stems & frothy white florets!
  // Strictly NO stiff black spiky rods! Stems stay graceful, curved, and softly proportioned around the handle sides.
  const sageStemMat = new T.MeshStandardMaterial({ color: '#648e48', roughness: 0.68 });
  const laceFloretGeo = new T.SphereGeometry(0.0058, 6, 5);
  const laceMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    emissive: '#45433b',
    emissiveIntensity: 0.25,
    roughness: 0.74,
  });

  const umbelTips = [
    [-0.27, 0.34, -0.05],
    [-0.19, 0.39, -0.09],
    [-0.08, 0.41, -0.11],
    [0.14, 0.42, -0.08],
    [0.25, 0.36, -0.04],
    [0.32, 0.27, 0.07],
    [-0.31, 0.28, 0.06],
    [0.06, 0.34, -0.14],
    [-0.14, 0.31, 0.11],
  ];

  const floretMatrices = [];
  const floretColors = [];
  const lacePalette = [0xffffff, 0xfcf9f0, 0xf9e8ee, 0xf2f7e8];

  for (let s = 0; s < umbelTips.length; s++) {
    const [tx, ty, tz] = umbelTips[s];
    // Graceful thin curved sage-green stem (avoids piercing handle center!)
    const stemCurve = new T.CatmullRomCurve3([
      new T.Vector3(tx * 0.32, 0.15, tz * 0.32),
      new T.Vector3(tx * 0.70, 0.15 + (ty - 0.15) * 0.62, tz * 0.68),
      new T.Vector3(tx, ty, tz),
    ]);
    root.add(new T.Mesh(new T.TubeGeometry(stemCurve, 10, 0.0017, 5, false), sageStemMat));

    // Flat-topped lacy umbel: 5 delicate fine sub-rays + ~24 airy pinhead white/blush florets
    const subCount = 6;
    for (let r = 0; r < subCount; r++) {
      const a = (r / subCount) * PI * 2 + s * 0.7;
      const sr = 0.026 + (r % 2) * 0.012;
      const sx = tx + cos(a) * sr;
      const sy = ty + 0.014 + (r % 2) * 0.006;
      const sz = tz + sin(a) * sr;
      const rayCurve = new T.CatmullRomCurve3([
        new T.Vector3(tx, ty - 0.012, tz),
        new T.Vector3((tx + sx) * 0.5, ty + 0.004, (tz + sz) * 0.5),
        new T.Vector3(sx, sy, sz),
      ]);
      root.add(new T.Mesh(new T.TubeGeometry(rayCurve, 5, 0.0011, 4, false), sageStemMat));

      // Tiny cluster of 4 micro-florets at each sub-umbel tip
      for (let f = 0; f < 4; f++) {
        const fa = (f / 4) * PI * 2 + rand() * 0.8;
        const fr = 0.005 + rand() * 0.009;
        dum.position.set(sx + cos(fa) * fr, sy + (rand() - 0.4) * 0.006, sz + sin(fa) * fr);
        dum.rotation.set(0, 0, 0);
        dum.scale.setScalar(0.72 + rand() * 0.52);
        dum.updateMatrix();
        floretMatrices.push(dum.matrix.clone());
        floretColors.push(lacePalette[(s + f) % lacePalette.length]);
      }
    }
  }

  const laceInst = new T.InstancedMesh(laceFloretGeo, laceMat, floretMatrices.length);
  for (let i = 0; i < floretMatrices.length; i++) {
    laceInst.setMatrixAt(i, floretMatrices[i]);
    col.setHex(floretColors[i]);
    laceInst.setColorAt(i, col);
  }
  laceInst.instanceMatrix.needsUpdate = true;
  if (laceInst.instanceColor) laceInst.instanceColor.needsUpdate = true;
  root.add(laceInst);

  return root;
}

// ============================================================================
// 5. 前方野餐篮：createPicnicBasket() — 图二“亚麻红纹餐巾 + 划口法棍 + 双酒瓶 + 蔬果甜点”
// ============================================================================
export function createPicnicBasket(parentGroup = null) {
  const root = parentGroup || new T.Group();
  root.name = 'frenchPicnicBasketGroup';
  const rand = makeRand(70288);

  // Soft grounded contact shadow underneath the larger oval picnic basket
  root.add(createContactShadow(0.49, 0.38, 0.42));

  // 1) Larger, wider honey-brown woven oval willow picnic basket (~1.32x length of flower basket)
  const willowMat = makeWickerMaterial(4.6, 1.8, '#fff2df', 0.019);
  const rimMat = makeWickerMaterial(6.2, 1.2, '#f5dec0', 0.022);
  const bowl = buildWovenOvalBowl({
    scaleX: 1.26,
    scaleZ: 0.96,
    height: 0.245,
    bottomR: 0.215,
    topR: 0.325,
    wallMat: willowMat,
    rimMat,
    braidStrands: true,
  });
  root.add(bowl);

  // 2) Twin Parallel Slim Flat Willow-Strip Arching Handle (Ref 2! Seated cleanly on braided rim, ~25° skew to camera)
  const handleGrp = new T.Group();
  handleGrp.rotation.y = 0.24; // Combined with basket rot (+0.16) gives ~23°–27° graceful diagonal arch in both views
  handleGrp.rotation.x = -0.04; // Subtle backward arch tilt keeps front pastries & baguette completely clear
  root.add(handleGrp);

  const pSpan = 0.400; // Matches exact elliptical rim radius at rotation.y = 0.24
  const pArchH = 0.335;
  for (const zOff of [-0.009, 0.009]) {
    const hPts = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24;
      const ang = t * PI;
      hPts.push(new T.Vector3(-cos(ang) * pSpan, 0.242 + sin(ang) * pArchH, zOff));
    }
    const stripGeo = new T.TubeGeometry(new T.CatmullRomCurve3(hPts), 36, 0.0068, 8, false);
    // Flatten strip slightly vertically for authentic split-willow ribbon handle look
    const strip = new T.Mesh(stripGeo, rimMat);
    strip.scale.set(1, 0.98, 1.25);
    strip.castShadow = true;
    handleGrp.add(strip);
  }
  addHandleWrappings(handleGrp, -pSpan, 0.244, 0, rimMat);
  addHandleWrappings(handleGrp, pSpan, 0.244, 0, rimMat);

  // 3) Draped Natural Creamy-White Linen Napkin with Twin Dark Burgundy Stripes (Ref 2 signature drape!)
  const napTex = createLinenNapkinTextures();
  const napMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: napTex.map,
    bumpMap: napTex.bumpMap,
    bumpScale: 0.006,
    roughness: 0.92,
    side: T.DoubleSide,
  });

  // Soft textured linen interior bed cradling all food items (no flat white tray look!)
  const linerTex = napTex.bumpMap.clone();
  linerTex.needsUpdate = true;
  linerTex.repeat.set(2, 2);
  const liner = new T.Mesh(
    new T.SphereGeometry(1, 24, 14),
    new T.MeshStandardMaterial({ color: '#efe7d8', bumpMap: linerTex, bumpScale: 0.005, roughness: 0.94 })
  );
  liner.scale.set(0.355, 0.062, 0.265);
  liner.position.set(0, 0.148, 0);
  root.add(liner);

  // Flowing sculpted linen cloth draping smoothly OVER the FRONT-RIGHT basket rim (+X/+Z, matching Ref 2, zero rim clipping!)
  const napGeo = new T.PlaneGeometry(0.46, 0.50, 26, 26);
  const nPos = napGeo.attributes.position;
  for (let i = 0; i < nPos.count; i++) {
    const u = nPos.getX(i) / 0.23; // -1 (left) .. +1 (right)
    const v = Math.min(1, Math.max(0, (0.25 - nPos.getY(i)) / 0.50)); // 0 (inside basket) .. 1 (hem draped onto floor)
    // Natural gathered fold ripples + soft splay toward lower hem
    const fold = sin(u * PI * 2.4 + v * 2.1) * 0.015 * Math.pow(v, 0.85) + cos(u * PI * 4.2) * 0.005 * v;
    const x = u * (0.18 + 0.095 * v) + sin(v * PI) * 0.014;
    let y;
    let z;
    if (v < 0.28) {
      const k = v / 0.28;
      // Rises gently from inside food bed up to y = 0.284 so cloth clears the 0.267 braided rim cleanly!
      y = 0.198 + sin(k * PI * 0.5) * 0.086 + fold * 0.25;
      z = 0.15 + k * 0.175;
    } else {
      const k = (v - 0.28) / 0.72;
      // Cascades softly down outside front basket wall and settles gracefully onto the floor (y >= 0.012)
      y = 0.284 * Math.pow(Math.max(0, 1 - k), 1.24) + 0.012 + Math.abs(fold) * 0.30;
      z = 0.325 + k * 0.185 + fold;
    }
    nPos.setXYZ(i, x, y, z);
  }
  napGeo.computeVertexNormals();
  const napMesh = new T.Mesh(napGeo, napMat);
  napMesh.position.set(0.055, 0, -0.005);
  napMesh.rotation.y = 0.32; // Draped over the front-right edge just like Ref 2!
  napMesh.castShadow = true;
  napMesh.receiveShadow = true;
  root.add(napMesh);

  // 4) Crusty Artisanal Scored French Baguette (leaning back-left, scores facing camera, clears handle cleanly!)
  const bagTex = createCrustyBaguetteTextures();
  const bagMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: bagTex.map,
    bumpMap: bagTex.bumpMap,
    bumpScale: 0.022,
    roughness: 0.84,
  });
  // Sculpted tapered artisan loaf profile (rounded pointed ends, organic slightly uneven profile)
  const bagPts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const y = (t - 0.5) * 0.46;
    const r = 0.056 * Math.pow(sin(t * PI), 0.52) * (1 + 0.04 * sin(t * PI * 7));
    bagPts.push(new T.Vector2(Math.max(0.002, r), y));
  }
  const bagGeo = new T.LatheGeometry(bagPts, 28);
  // Rotate UVs so diagonal scoring runs cleanly along the loaf length, then rotate geometry PI so scores face +Z (camera)!
  const bagUV = bagGeo.attributes.uv;
  for (let i = 0; i < bagUV.count; i++) {
    const u = bagUV.getX(i);
    const v = bagUV.getY(i);
    bagUV.setXY(i, v, u);
  }
  bagGeo.rotateY(PI);
  const baguette = new T.Mesh(bagGeo, bagMat);
  baguette.scale.set(1.06, 1.0, 0.86);
  baguette.position.set(-0.058, 0.298, -0.072);
  baguette.rotation.set(-0.62, 0.14, -0.06);
  baguette.castShadow = true;
  baguette.receiveShadow = true;
  root.add(baguette);

  // 5) Two Wine Bottles Leaning in Back-Right (Pale Yellow-Green White Wine + Deep Burgundy Red Wine)
  const bottleProfile = [
    new T.Vector2(0.002, -0.145),
    new T.Vector2(0.046, -0.145),
    new T.Vector2(0.048, -0.135),
    new T.Vector2(0.048, 0.025),
    new T.Vector2(0.044, 0.062),
    new T.Vector2(0.026, 0.098),
    new T.Vector2(0.0175, 0.128),
    new T.Vector2(0.0175, 0.195),
    new T.Vector2(0.0195, 0.205),
    new T.Vector2(0.014, 0.205),
  ];
  const bottleGeo = new T.LatheGeometry(bottleProfile, 28);

  // 5a) White Wine Bottle (pale yellow-green translucent glass + butter-cream foil cap + botanical label)
  const whiteWineGlass = new T.MeshPhysicalMaterial({
    color: '#d8e08e',
    roughness: 0.13,
    metalness: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.86,
  });
  const foilMat = new T.MeshStandardMaterial({ color: '#f3ebd0', roughness: 0.42, metalness: 0.06 });
  const labelMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: createBotanicalWineLabelTex(),
    roughness: 0.72,
  });

  const whiteBottle = new T.Group();
  whiteBottle.position.set(0.205, 0.295, -0.078);
  whiteBottle.rotation.set(-0.56, 0.12, -0.44);
  whiteBottle.add(new T.Mesh(bottleGeo, whiteWineGlass));
  const whiteCap = new T.Mesh(new T.CylinderGeometry(0.0188, 0.0192, 0.064, 20), foilMat);
  whiteCap.position.y = 0.175;
  whiteBottle.add(whiteCap);
  const labelMesh = new T.Mesh(
    new T.CylinderGeometry(0.0492, 0.0492, 0.118, 28, 1, true, -PI * 0.55, PI * 1.1),
    labelMat
  );
  labelMesh.position.y = -0.040;
  whiteBottle.add(labelMesh);
  root.add(whiteBottle);

  // 5b) Dark Red Wine Bottle tucked behind white wine (deep burgundy-black glossy glass)
  const redWineGlass = new T.MeshPhysicalMaterial({
    color: '#2d0a12',
    roughness: 0.11,
    metalness: 0.08,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
  });
  const darkFoilMat = new T.MeshStandardMaterial({ color: '#efe8da', roughness: 0.45 });
  const redBottle = new T.Group();
  redBottle.position.set(0.085, 0.285, -0.138);
  redBottle.rotation.set(-0.58, 0.12, -0.24);
  redBottle.scale.setScalar(0.92);
  redBottle.add(new T.Mesh(bottleGeo, redWineGlass));
  const redCap = new T.Mesh(new T.CylinderGeometry(0.0185, 0.019, 0.052, 18), darkFoilMat);
  redCap.position.y = 0.178;
  redBottle.add(redCap);
  root.add(redBottle);

  // 6) 3 Fresh Harvest Carrots with Multi-Branched Feathery Green Fronds (left-front to mid-left)
  const carTex = createCarrotTextures();
  const carrotMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: carTex.map,
    bumpMap: carTex.bumpMap,
    bumpScale: 0.008,
    roughness: 0.56,
  });
  const carrotStemMat = new T.MeshStandardMaterial({ color: '#4d8a32', roughness: 0.62 });
  const carrotLeafMat = new T.MeshStandardMaterial({ color: '#5b9c38', roughness: 0.58, side: T.DoubleSide });

  const carrotPts = [
    new T.Vector2(0.002, -0.105),
    new T.Vector2(0.008, -0.075),
    new T.Vector2(0.015, -0.020),
    new T.Vector2(0.022, 0.045),
    new T.Vector2(0.024, 0.082),
    new T.Vector2(0.018, 0.096),
    new T.Vector2(0.002, 0.098),
  ];
  const carrotGeo = new T.LatheGeometry(carrotPts, 16);
  const leafletGeo = new T.PlaneGeometry(0.011, 0.022);

  const carrotPlacements = [
    [-0.165, 0.255, 0.005, -0.82, 0.22, 0.24, 1.05],
    [-0.215, 0.238, 0.042, -0.88, 0.15, 0.34, 0.98],
    [-0.132, 0.232, 0.055, -0.94, 0.28, 0.16, 0.92],
  ];
  for (const [cx, cy, cz, rx, ry, rz, sc] of carrotPlacements) {
    const cg = new T.Group();
    cg.position.set(cx, cy, cz);
    cg.rotation.set(rx, ry, rz);
    cg.scale.setScalar(sc);
    const body = new T.Mesh(carrotGeo, carrotMat);
    body.castShadow = true;
    cg.add(body);

    // Feathery multi-branched leafy carrot fronds (5 slender curving stalks + paired fern-like leaflets!)
    const leafletMats = [];
    const dum = new T.Object3D();
    for (let f = 0; f < 5; f++) {
      const a = (f / 5) * PI * 2 + rand() * 0.4;
      const spread = 0.036 + rand() * 0.022;
      const hTop = 0.185 + rand() * 0.038;
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(cos(a) * 0.004, 0.094, sin(a) * 0.004),
        new T.Vector3(cos(a) * spread * 0.52, 0.145, sin(a) * spread * 0.52),
        new T.Vector3(cos(a) * spread, hTop, sin(a) * spread),
      ]);
      cg.add(new T.Mesh(new T.TubeGeometry(curve, 8, 0.0022, 5, false), carrotStemMat));

      // Paired feathery pinnae leaflets along upper half of each stalk
      for (let p = 0; p < 4; p++) {
        const pt = curve.getPoint(0.45 + p * 0.17);
        for (const side of [-1, 1]) {
          dum.position.set(pt.x + side * cos(a + PI / 2) * 0.007, pt.y, pt.z + side * sin(a + PI / 2) * 0.007);
          dum.rotation.set(0.4 + rand() * 0.5, a + side * 0.7, side * 0.55);
          dum.scale.setScalar(0.85 + rand() * 0.35);
          dum.updateMatrix();
          leafletMats.push(dum.matrix.clone());
        }
      }
    }
    const frondInst = new T.InstancedMesh(leafletGeo, carrotLeafMat, leafletMats.length);
    for (let k = 0; k < leafletMats.length; k++) frondInst.setMatrixAt(k, leafletMats[k]);
    frondInst.instanceMatrix.needsUpdate = true;
    cg.add(frondInst);
    root.add(cg);
  }

  // 7) Whole Dimpled Orange with Green Stem & Leaf + 5 Glossy Yellow Cherry Tomatoes with Star Calyxes
  const orangeBump = createOrangePeelBumpTex();
  const orangeMat = new T.MeshStandardMaterial({
    color: '#ef7b14',
    bumpMap: orangeBump,
    bumpScale: 0.006,
    roughness: 0.36,
    metalness: 0.02,
  });
  const orangeGrp = new T.Group();
  orangeGrp.position.set(-0.245, 0.228, 0.115);
  const orangeSphere = new T.Mesh(new T.SphereGeometry(0.064, 24, 18), orangeMat);
  orangeSphere.scale.set(1.03, 0.96, 1.03);
  orangeSphere.castShadow = true;
  orangeGrp.add(orangeSphere);

  // Tiny green citrus calyx & glossy leaf tucked beside orange
  const calyxMat = new T.MeshStandardMaterial({ color: '#2f5c22', roughness: 0.58 });
  const orangeCalyx = new T.Mesh(new T.CylinderGeometry(0.009, 0.004, 0.006, 5), calyxMat);
  orangeCalyx.position.y = 0.061;
  orangeGrp.add(orangeCalyx);

  const citrusLeafGeo = new T.PlaneGeometry(0.030, 0.065, 3, 5);
  const clp = citrusLeafGeo.attributes.position;
  for (let i = 0; i < clp.count; i++) {
    const v = Math.min(1, Math.max(0, clp.getY(i) / 0.065 + 0.5));
    clp.setX(i, clp.getX(i) * sin(v * PI));
    clp.setZ(i, -Math.pow(v, 1.6) * 0.015);
  }
  citrusLeafGeo.computeVertexNormals();
  const citrusLeaf = new T.Mesh(
    citrusLeafGeo,
    new T.MeshStandardMaterial({ color: '#396f2a', roughness: 0.42, side: T.DoubleSide })
  );
  citrusLeaf.position.set(0.028, 0.052, 0.022);
  citrusLeaf.rotation.set(0.95, 0.55, -0.45);
  orangeGrp.add(citrusLeaf);
  root.add(orangeGrp);

  // 5 Glossy Yellow Cherry Tomatoes with tiny 5-point dark-green star calyxes tucked between carrots & baguette
  const tomatoMat = new T.MeshPhysicalMaterial({
    color: '#ebb61e',
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.65,
  });
  const tomGeo = new T.SphereGeometry(0.022, 16, 12);
  const starGeo = new T.ConeGeometry(0.009, 0.005, 5);
  for (const [tx, ty, tz, tilt] of [
    [-0.115, 0.252, -0.025, 0.25],
    [-0.105, 0.244, 0.048, -0.35],
    [-0.138, 0.260, -0.085, 0.42],
    [-0.072, 0.232, 0.095, -0.18],
    [-0.118, 0.228, 0.135, 0.30],
  ]) {
    const tg = new T.Group();
    tg.position.set(tx, ty, tz);
    tg.rotation.set(tilt, rand() * PI, tilt * 0.6);
    const tb = new T.Mesh(tomGeo, tomatoMat);
    tb.scale.set(1.04, 0.90, 1.04);
    tg.add(tb);
    const ts = new T.Mesh(starGeo, calyxMat);
    ts.position.y = 0.020;
    tg.add(ts);
    root.add(tg);
  }

  // 8) Artisanal Raspberry-Crumb Chocolate Cake Slice in Small Ceramic Dish (right-front, Ref 2!)
  const cakeGrp = new T.Group();
  cakeGrp.position.set(0.185, 0.242, 0.068);
  cakeGrp.rotation.set(0.22, -0.44, -0.14);

  // Small cream-stoneware dish cradling the cake slice
  const dishMat = new T.MeshStandardMaterial({ color: '#d7cab9', roughness: 0.52 });
  const dish = new T.Mesh(new T.CylinderGeometry(0.082, 0.066, 0.022, 22), dishMat);
  dish.position.y = -0.036;
  cakeGrp.add(dish);

  // Rich dark-chocolate loaf slice with subtle white sugar glaze drips
  const chocCakeMat = new T.MeshStandardMaterial({ color: '#4d2b19', roughness: 0.86 });
  const glazeMat = new T.MeshStandardMaterial({ color: '#f4ece0', roughness: 0.38 });
  const sliceShape = new T.Shape();
  sliceShape.moveTo(-0.048, -0.036);
  sliceShape.lineTo(0.048, -0.036);
  sliceShape.lineTo(0.045, 0.028);
  sliceShape.quadraticCurveTo(0, 0.046, -0.045, 0.028);
  sliceShape.closePath();
  const sliceGeo = new T.ExtrudeGeometry(sliceShape, {
    depth: 0.125,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  sliceGeo.translate(0, 0, -0.0625);
  const sliceMesh = new T.Mesh(sliceGeo, chocCakeMat);
  sliceMesh.castShadow = true;
  cakeGrp.add(sliceMesh);

  // Soft white glaze drizzle along upper crown
  const glazeMesh = new T.Mesh(new T.BoxGeometry(0.090, 0.012, 0.126), glazeMat);
  glazeMesh.position.y = 0.034;
  cakeGrp.add(glazeMesh);

  // ~78 irregular crushed freeze-dried raspberry crumbles crowning the cake (InstancedMesh, zero giant billiard balls!)
  const crumbGeo = new T.DodecahedronGeometry(0.0072, 0);
  const crumbMat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.56 });
  const CRUMB_COUNT = 78;
  const crumbs = new T.InstancedMesh(crumbGeo, crumbMat, CRUMB_COUNT);
  const dum = new T.Object3D();
  const col = new T.Color();
  const berryCols = [0xd12c56, 0xe45a80, 0xb01e44, 0xf092ad, 0xc4254c];
  for (let i = 0; i < CRUMB_COUNT; i++) {
    const cx = (rand() - 0.5) * 0.086;
    const cz = (rand() - 0.5) * 0.122;
    const archY = 0.041 + (1 - (cx / 0.05) ** 2) * 0.008 + rand() * 0.009;
    dum.position.set(cx, archY, cz);
    dum.rotation.set(rand() * PI, rand() * PI, rand() * PI);
    dum.scale.set(0.65 + rand() * 0.75, 0.55 + rand() * 0.65, 0.65 + rand() * 0.75);
    dum.updateMatrix();
    crumbs.setMatrixAt(i, dum.matrix);
    col.setHex(berryCols[i % berryCols.length]);
    crumbs.setColorAt(i, col);
  }
  crumbs.instanceMatrix.needsUpdate = true;
  if (crumbs.instanceColor) crumbs.instanceColor.needsUpdate = true;
  cakeGrp.add(crumbs);
  root.add(cakeGrp);

  // 9) Toasted-Coconut & Sliced-Almond Pastry Strip in Parchment Boat (front-center, Ref 2!)
  const pastryGrp = new T.Group();
  pastryGrp.position.set(0.025, 0.236, 0.155);
  pastryGrp.rotation.set(0.24, 0.28, 0.04);

  // Folded cream baking parchment paper boat
  const parchMat = new T.MeshStandardMaterial({ color: '#efe5d1', roughness: 0.90, side: T.DoubleSide });
  const boatBase = new T.Mesh(new T.BoxGeometry(0.158, 0.004, 0.082), parchMat);
  boatBase.position.y = -0.022;
  pastryGrp.add(boatBase);
  for (const s of [-1, 1]) {
    const wall = new T.Mesh(new T.PlaneGeometry(0.160, 0.036), parchMat);
    wall.position.set(0, -0.006, s * 0.043);
    wall.rotation.x = s * -0.22;
    pastryGrp.add(wall);
  }

  // Golden-baked rectangular puff pastry bar + creamy custard icing top
  const crustMat = new T.MeshStandardMaterial({ color: '#d7ab66', roughness: 0.74 });
  const creamTopMat = new T.MeshStandardMaterial({ color: '#f3e5bf', roughness: 0.44 });
  const pastryBar = new T.Mesh(new T.BoxGeometry(0.140, 0.038, 0.068), crustMat);
  pastryBar.castShadow = true;
  pastryGrp.add(pastryBar);
  const pastryIcing = new T.Mesh(new T.BoxGeometry(0.136, 0.010, 0.064), creamTopMat);
  pastryIcing.position.y = 0.021;
  pastryGrp.add(pastryIcing);

  // ~64 irregular toasted coconut shreds & golden roasted almond flakes (InstancedMesh)
  const flakeGeo = new T.BoxGeometry(0.016, 0.0024, 0.0055);
  const flakeMat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62 });
  const FLAKE_COUNT = 64;
  const flakes = new T.InstancedMesh(flakeGeo, flakeMat, FLAKE_COUNT);
  const flakeCols = [0xfcf4dc, 0xf2dca0, 0xdca556, 0xb87432, 0xf8ecc8];
  for (let i = 0; i < FLAKE_COUNT; i++) {
    dum.position.set((rand() - 0.5) * 0.125, 0.027 + rand() * 0.007, (rand() - 0.5) * 0.056);
    dum.rotation.set((rand() - 0.5) * 0.6, rand() * PI, (rand() - 0.5) * 0.5);
    const isAlmond = i % 3 === 0;
    dum.scale.set(isAlmond ? 0.9 + rand() * 0.4 : 0.7 + rand() * 0.7, 1, isAlmond ? 1.5 : 0.65);
    dum.updateMatrix();
    flakes.setMatrixAt(i, dum.matrix);
    col.setHex(flakeCols[i % flakeCols.length]);
    flakes.setColorAt(i, col);
  }
  flakes.instanceMatrix.needsUpdate = true;
  if (flakes.instanceColor) flakes.instanceColor.needsUpdate = true;
  pastryGrp.add(flakes);

  // One tiny glossy dark cherry/plum tucked cleanly at the left end of the parchment tray (Ref 2 detail!)
  const plum = new T.Mesh(
    new T.SphereGeometry(0.017, 14, 12),
    new T.MeshPhysicalMaterial({ color: '#421a28', roughness: 0.18, clearcoat: 0.75 })
  );
  plum.position.set(-0.072, -0.002, 0.012);
  pastryGrp.add(plum);
  root.add(pastryGrp);

  return root;
}
