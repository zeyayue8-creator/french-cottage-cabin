import * as T from './vendor/three.module.js';

// Unified envelope & card dimensions (horizontal aspect ~1.40 : 1)
// Shared across both the open chest interior (Fig 1) and closeup unwrap studio (Fig 2-4)
export const ENV_W = 4.6;
export const ENV_H = 3.28;
export const ENV_THICK = 0.044;
export const CARD_W = 3.66;
export const CARD_H = 2.66;
export const FLAP_APEX_Y = -0.14; // V-flap apex sits slightly below vertical center (Fig 5)

const { PI, sin, cos, atan2, hypot, min, max } = Math;

// Deterministic PRNG for organic paper fibers & wax silhouette
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let texCache = null;

function createTextureBundle() {
  if (texCache) return texCache;

  // 1. Cream textured cotton paper map + bumpMap (1024x1024)
  const paperColorCanvas = document.createElement('canvas');
  paperColorCanvas.width = paperColorCanvas.height = 1024;
  const pc = paperColorCanvas.getContext('2d');
  const paperBumpCanvas = document.createElement('canvas');
  paperBumpCanvas.width = paperBumpCanvas.height = 1024;
  const pb = paperBumpCanvas.getContext('2d');

  // Soft warm cream base with subtle organic handmade pulp mottling
  const baseGrad = pc.createLinearGradient(0, 0, 1024, 1024);
  baseGrad.addColorStop(0, '#f6efe5');
  baseGrad.addColorStop(0.5, '#f2e8dc');
  baseGrad.addColorStop(1, '#ece0d2');
  pc.fillStyle = baseGrad;
  pc.fillRect(0, 0, 1024, 1024);

  pb.fillStyle = '#808080';
  pb.fillRect(0, 0, 1024, 1024);

  const rand = mulberry32(20261227);
  // Subtle watercolor-like paper clouds
  for (let i = 0; i < 240; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const r = 28 + rand() * 96;
    const dark = rand() > 0.48;
    const g = pc.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, dark ? 'rgba(205,187,168,0.11)' : 'rgba(255,252,248,0.14)');
    g.addColorStop(1, 'rgba(242,232,220,0)');
    pc.fillStyle = g;
    pc.beginPath();
    pc.arc(x, y, r, 0, PI * 2);
    pc.fill();

    const bg = pb.createRadialGradient(x, y, 0, x, y, r);
    bg.addColorStop(0, dark ? 'rgba(92,92,92,0.22)' : 'rgba(168,168,168,0.22)');
    bg.addColorStop(1, 'rgba(128,128,128,0)');
    pb.fillStyle = bg;
    pb.beginPath();
    pb.arc(x, y, r, 0, PI * 2);
    pb.fill();
  }
  // Fine cotton rag fibers
  pc.lineWidth = 0.85;
  pb.lineWidth = 1.0;
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const len = 5 + rand() * 14;
    const ang = rand() * PI * 2;
    const bright = rand() > 0.5;
    pc.strokeStyle = bright ? 'rgba(255,253,249,0.22)' : 'rgba(176,154,132,0.11)';
    pc.beginPath();
    pc.moveTo(x, y);
    pc.quadraticCurveTo(x + cos(ang + 0.4) * len * 0.5, y + sin(ang + 0.4) * len * 0.5, x + cos(ang) * len, y + sin(ang) * len);
    pc.stroke();

    pb.strokeStyle = bright ? 'rgba(178,178,178,0.24)' : 'rgba(84,84,84,0.24)';
    pb.beginPath();
    pb.moveTo(x, y);
    pb.lineTo(x + cos(ang) * len, y + sin(ang) * len);
    pb.stroke();
  }

  const creamPaperMap = new T.CanvasTexture(paperColorCanvas);
  creamPaperMap.colorSpace = T.SRGBColorSpace;
  creamPaperMap.wrapS = creamPaperMap.wrapT = T.RepeatWrapping;
  creamPaperMap.anisotropy = 8;

  const creamPaperBump = new T.CanvasTexture(paperBumpCanvas);
  creamPaperBump.wrapS = creamPaperBump.wrapT = T.RepeatWrapping;
  creamPaperBump.anisotropy = 8;

  // 2. Envelope back face seam shading texture (subtle V-folds + clean edges, 1024x730)
  const backFaceCanvas = document.createElement('canvas');
  backFaceCanvas.width = 1024;
  backFaceCanvas.height = 730;
  const bf = backFaceCanvas.getContext('2d');
  bf.drawImage(paperColorCanvas, 0, 0, 1024, 730);
  // Subtle lower-envelope diagonal fold seams meeting near center
  const cx = 512;
  const cy = 730 * (0.5 - FLAP_APEX_Y / ENV_H); // apex y in canvas coords
  bf.save();
  // Soft shadow along lower side flaps
  const drawSeam = (x0, y0, x1, y1) => {
    bf.strokeStyle = 'rgba(164,142,120,0.26)';
    bf.lineWidth = 3.2;
    bf.beginPath();
    bf.moveTo(x0, y0);
    bf.lineTo(x1, y1);
    bf.stroke();
    bf.strokeStyle = 'rgba(255,252,247,0.72)';
    bf.lineWidth = 2.0;
    bf.beginPath();
    bf.moveTo(x0, y0 + 2);
    bf.lineTo(x1, y1 + 2);
    bf.stroke();
  };
  // Bottom diagonal folds (rounded near lower corners like Fig 5)
  drawSeam(18, 706, cx - 80, cy - 10);
  drawSeam(1006, 706, cx + 80, cy - 10);
  // Subtle outer bevel shading around perimeter
  bf.strokeStyle = 'rgba(154,132,110,0.28)';
  bf.lineWidth = 8;
  bf.strokeRect(4, 4, 1016, 722);
  bf.strokeStyle = 'rgba(255,253,248,0.65)';
  bf.lineWidth = 3;
  bf.strokeRect(7, 7, 1010, 716);
  bf.restore();

  const backFaceMap = new T.CanvasTexture(backFaceCanvas);
  backFaceMap.colorSpace = T.SRGBColorSpace;
  backFaceMap.anisotropy = 8;

  // 3. Delicate French Scalloped White Eyelet Lace Trim (1024x256, transparent)
  // Top (y=0) attaches along the V-flap paper edge; bottom hangs outward in scalloped lace arches
  const laceCanvas = document.createElement('canvas');
  laceCanvas.width = 1024;
  laceCanvas.height = 256;
  const lc = laceCanvas.getContext('2d');
  lc.clearRect(0, 0, 1024, 256);

  const scallops = 11;
  const sw = 1024 / scallops;

  // Helper to clip inside scalloped lace silhouette
  function traceScallopSilhouette(ctx, yOffset = 0) {
    ctx.beginPath();
    ctx.moveTo(0, 8 + yOffset);
    ctx.lineTo(1024, 8 + yOffset);
    ctx.lineTo(1024, 134 + yOffset);
    for (let i = scallops - 1; i >= 0; i--) {
      const x1 = (i + 1) * sw;
      const xMid = (i + 0.5) * sw;
      const x0 = i * sw;
      ctx.quadraticCurveTo(x1 - sw * 0.08, 224 + yOffset, xMid, 232 + yOffset);
      ctx.quadraticCurveTo(x0 + sw * 0.08, 224 + yOffset, x0, 134 + yOffset);
    }
    ctx.closePath();
  }

  // Soft warm taupe shadow slightly offset underneath lace for tactile depth
  lc.save();
  traceScallopSilhouette(lc, 7);
  lc.fillStyle = 'rgba(148,125,104,0.14)';
  lc.fill();
  lc.restore();

  // Translucent sheer white organza/tulle base inside scallop silhouette
  lc.save();
  traceScallopSilhouette(lc, 0);
  lc.clip();

  const tulleGrad = lc.createLinearGradient(0, 0, 0, 238);
  tulleGrad.addColorStop(0, 'rgba(255,253,249,0.78)');
  tulleGrad.addColorStop(0.22, 'rgba(255,252,247,0.34)');
  tulleGrad.addColorStop(1, 'rgba(255,252,248,0.18)');
  lc.fillStyle = tulleGrad;
  lc.fillRect(0, 0, 1024, 256);

  // Fine diamond netting mesh (French Chantilly / Valenciennes tulle)
  lc.strokeStyle = 'rgba(255,252,247,0.68)';
  lc.lineWidth = 1.45;
  const meshStep = 13;
  for (let x = -260; x < 1284; x += meshStep) {
    lc.beginPath();
    lc.moveTo(x, 0);
    lc.lineTo(x + 256, 256);
    lc.stroke();
    lc.beginPath();
    lc.moveTo(x + 256, 0);
    lc.lineTo(x, 256);
    lc.stroke();
  }
  lc.restore();

  // Stitched top header tape along the paper edge
  lc.fillStyle = 'rgba(255,253,249,0.88)';
  lc.fillRect(0, 4, 1024, 24);
  lc.strokeStyle = 'rgba(232,222,210,0.85)';
  lc.lineWidth = 2;
  lc.beginPath();
  lc.moveTo(0, 28);
  lc.lineTo(1024, 28);
  lc.stroke();
  // Tiny horizontal stitch eyelets along header
  for (let x = 10; x < 1024; x += 18) {
    lc.fillStyle = 'rgba(195,178,162,0.38)';
    lc.beginPath();
    lc.arc(x, 16, 2.3, 0, PI * 2);
    lc.fill();
  }

  // Embroidered floral scallops, double picot arches & eyelet petals
  for (let i = 0; i < scallops; i++) {
    const x0 = i * sw;
    const xMid = x0 + sw * 0.5;
    const x1 = x0 + sw;

    // Inner floral vine arch
    lc.strokeStyle = 'rgba(255,253,250,0.92)';
    lc.lineWidth = 4.2;
    lc.beginPath();
    lc.moveTo(x0 + 8, 96);
    lc.quadraticCurveTo(xMid, 184, x1 - 8, 96);
    lc.stroke();

    // Central embroidered blossom motif inside each scallop
    lc.fillStyle = 'rgba(255,253,250,0.92)';
    for (let p = 0; p < 5; p++) {
      const a = -PI * 0.9 + (p / 4) * PI * 0.8;
      lc.beginPath();
      lc.ellipse(xMid + cos(a) * 16, 152 + sin(a) * 14, 7.5, 4.2, a, 0, PI * 2);
      lc.fill();
    }
    // Delicate center eyelet ring
    lc.strokeStyle = 'rgba(255,253,250,0.95)';
    lc.lineWidth = 3.2;
    lc.beginPath();
    lc.arc(xMid, 154, 7.5, 0, PI * 2);
    lc.stroke();

    // Small stitched dots bridging the upper band
    for (const dx of [-22, 0, 22]) {
      lc.fillStyle = 'rgba(255,253,250,0.88)';
      lc.beginPath();
      lc.arc(xMid + dx, 62 + (dx === 0 ? 10 : 0), 4.2, 0, PI * 2);
      lc.fill();
    }

    // Double-stitched outer scalloped edge + tiny picot pearls along the hem
    lc.strokeStyle = 'rgba(255,253,250,0.96)';
    lc.lineWidth = 6.2;
    lc.beginPath();
    lc.moveTo(x0, 134);
    lc.quadraticCurveTo(x0 + sw * 0.08, 224, xMid, 232);
    lc.quadraticCurveTo(x1 - sw * 0.08, 224, x1, 134);
    lc.stroke();

    lc.strokeStyle = 'rgba(222,208,194,0.55)';
    lc.lineWidth = 1.6;
    lc.beginPath();
    lc.moveTo(x0 + 5, 132);
    lc.quadraticCurveTo(x0 + sw * 0.12, 212, xMid, 220);
    lc.quadraticCurveTo(x1 - sw * 0.12, 212, x1 - 5, 132);
    lc.stroke();

    // Picot beading loops along outer hem
    const beads = 9;
    lc.fillStyle = 'rgba(255,254,251,0.96)';
    for (let b = 1; b < beads; b++) {
      const t = b / beads;
      let bx, by;
      if (t <= 0.5) {
        const u = t * 2;
        bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * (x0 + sw * 0.08) + u * u * xMid;
        by = (1 - u) * (1 - u) * 134 + 2 * (1 - u) * u * 224 + u * u * 232;
      } else {
        const u = (t - 0.5) * 2;
        bx = (1 - u) * (1 - u) * xMid + 2 * (1 - u) * u * (x1 - sw * 0.08) + u * u * x1;
        by = (1 - u) * (1 - u) * 232 + 2 * (1 - u) * u * 224 + u * u * 134;
      }
      lc.beginPath();
      lc.arc(bx, by + 4.5, 3.6, 0, PI * 2);
      lc.fill();
    }
  }

  const laceMap = new T.CanvasTexture(laceCanvas);
  laceMap.colorSpace = T.SRGBColorSpace;
  laceMap.anisotropy = 8;

  // 4. Wax Seal Inner Lily Relief Texture & Bump (512x512)
  // Complements the 3D sculpted lily relief so close-ups and chest views both show rich botanical shading
  const waxFaceCanvas = document.createElement('canvas');
  waxFaceCanvas.width = waxFaceCanvas.height = 512;
  const wf = waxFaceCanvas.getContext('2d');
  const waxBumpCanvas = document.createElement('canvas');
  waxBumpCanvas.width = waxBumpCanvas.height = 512;
  const wb = waxBumpCanvas.getContext('2d');

  // Subtle pearlescent rose-pink inner well gradient
  const wellG = wf.createRadialGradient(220, 210, 18, 256, 256, 256);
  wellG.addColorStop(0, '#e9b2c1');
  wellG.addColorStop(0.72, '#d895a8');
  wellG.addColorStop(0.92, '#c57d92');
  wellG.addColorStop(1, '#e8b4c3');
  wf.fillStyle = wellG;
  wf.fillRect(0, 0, 512, 512);

  wb.fillStyle = '#585858';
  wb.fillRect(0, 0, 512, 512);
  // Subtle circular inner impression rim
  wf.strokeStyle = 'rgba(255,232,238,0.52)';
  wf.lineWidth = 10;
  wf.beginPath();
  wf.arc(256, 256, 232, 0, PI * 2);
  wf.stroke();
  wb.strokeStyle = '#c8c8c8';
  wb.lineWidth = 14;
  wb.beginPath();
  wb.arc(256, 256, 232, 0, PI * 2);
  wb.stroke();

  // Paint delicate botanical lily shadow & bump relief on the stamp well
  function paintLilyRelief(ctx, isBump) {
    ctx.save();
    ctx.translate(256, 258);
    // Curved stem + 2 small leaves
    ctx.strokeStyle = isBump ? '#dcdcdc' : 'rgba(164,92,114,0.48)';
    ctx.lineWidth = isBump ? 14 : 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.quadraticCurveTo(-8, 86, -16, 148);
    ctx.stroke();

    // Small leaves off stem
    const leaves = [
      { cx: 30, cy: 112, rot: -0.55, rx: 46, ry: 12 },
      { cx: -36, cy: 96, rot: 0.65, rx: 38, ry: 10 },
    ];
    for (const lf of leaves) {
      ctx.save();
      ctx.translate(lf.cx, lf.cy);
      ctx.rotate(lf.rot);
      ctx.fillStyle = isBump ? '#d4d4d4' : 'rgba(168,94,116,0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.rx, lf.ry, 0, 0, PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6 gracefully recurved lily petals radiating from flower heart (0, -24)
    const petals = [
      { ang: -PI / 2 + 0.14, len: 138, w: 38, curve: 18 },
      { ang: -PI / 2 - 0.56, len: 124, w: 34, curve: -18 },
      { ang: -PI / 2 + 0.96, len: 128, w: 35, curve: 22 },
      { ang: -PI / 2 - 1.32, len: 122, w: 34, curve: -24 },
      { ang: -PI / 2 + 1.85, len: 112, w: 32, curve: 18 },
      { ang: -PI / 2 - 2.22, len: 108, w: 31, curve: -16 },
    ];
    for (const pt of petals) {
      ctx.save();
      ctx.translate(0, -18);
      ctx.rotate(pt.ang);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(pt.len * 0.32, -pt.w, pt.len * 0.78, -pt.w * 0.55 + pt.curve * 0.35, pt.len, pt.curve);
      ctx.bezierCurveTo(pt.len * 0.72, pt.w * 0.55 + pt.curve * 0.35, pt.len * 0.30, pt.w * 0.9, 0, 0);
      ctx.closePath();
      if (isBump) {
        const g = ctx.createLinearGradient(0, -pt.w, pt.len, pt.w);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.55, '#dcdcdc');
        g.addColorStop(1, '#a0a0a0');
        ctx.fillStyle = g;
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(136,68,90,0.44)';
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  paintLilyRelief(wf, false);
  paintLilyRelief(wb, true);

  const waxFaceMap = new T.CanvasTexture(waxFaceCanvas);
  waxFaceMap.colorSpace = T.SRGBColorSpace;
  waxFaceMap.anisotropy = 8;
  const waxFaceBump = new T.CanvasTexture(waxBumpCanvas);
  waxFaceBump.anisotropy = 8;

  // 5. Debossed lowercase italic "miya" texture (1024x256, transparent)
  const miyaCanvas = document.createElement('canvas');
  miyaCanvas.width = 1024;
  miyaCanvas.height = 256;
  const mc = miyaCanvas.getContext('2d');
  mc.clearRect(0, 0, 1024, 256);
  mc.font = 'italic 400 132px Georgia, "Times New Roman", "Liberation Serif", serif';
  mc.textAlign = 'center';
  mc.textBaseline = 'middle';
  // Blind-debossed letterpress effect: delicate warm inner top-left shadow + crisp bottom-right ivory highlight
  mc.fillStyle = 'rgba(148,128,110,0.44)';
  mc.fillText('miya', 510, 125);
  mc.fillStyle = 'rgba(255,253,249,0.84)';
  mc.fillText('miya', 515, 131);
  mc.fillStyle = 'rgba(232,221,208,0.68)';
  mc.fillText('miya', 512, 128);

  const miyaMap = new T.CanvasTexture(miyaCanvas);
  miyaMap.colorSpace = T.SRGBColorSpace;
  miyaMap.anisotropy = 8;

  // 6. Translucent Frosted Pale-Pink Vellum Texture (1024x1024, Fig 4)
  const vellumCanvas = document.createElement('canvas');
  vellumCanvas.width = vellumCanvas.height = 1024;
  const vc = vellumCanvas.getContext('2d');
  const vg = vc.createLinearGradient(0, 0, 1024, 1024);
  vg.addColorStop(0, '#f8e2e8');
  vg.addColorStop(0.5, '#f2d4dc');
  vg.addColorStop(1, '#ecc8d2');
  vc.fillStyle = vg;
  vc.fillRect(0, 0, 1024, 1024);
  // Dreamy translucent frosted vellum mottling clouds (matching Fig 4)
  const randV = mulberry32(404991);
  for (let i = 0; i < 320; i++) {
    const x = randV() * 1024;
    const y = randV() * 1024;
    const rx = 24 + randV() * 88;
    const ry = 18 + randV() * 72;
    const light = randV() > 0.45;
    vc.save();
    vc.translate(x, y);
    vc.rotate(randV() * PI);
    const cg = vc.createRadialGradient(0, 0, 0, 0, 0, rx);
    cg.addColorStop(0, light ? 'rgba(255,247,250,0.22)' : 'rgba(218,176,188,0.16)');
    cg.addColorStop(1, 'rgba(244,214,222,0)');
    vc.fillStyle = cg;
    vc.scale(1, ry / rx);
    vc.beginPath();
    vc.arc(0, 0, rx, 0, PI * 2);
    vc.fill();
    vc.restore();
  }
  const frostedVellumMap = new T.CanvasTexture(vellumCanvas);
  frostedVellumMap.colorSpace = T.SRGBColorSpace;
  frostedVellumMap.anisotropy = 8;

  // 7. Tiny Black-Line Oval Emblem for Front of Frosted Pink Envelope (512x320, Fig 4)
  const emblemCanvas = document.createElement('canvas');
  emblemCanvas.width = 512;
  emblemCanvas.height = 320;
  const ec = emblemCanvas.getContext('2d');
  ec.clearRect(0, 0, 512, 320);
  ec.save();
  ec.translate(256, 160);
  ec.strokeStyle = '#252120';
  ec.fillStyle = '#252120';
  ec.lineCap = 'round';
  ec.lineJoin = 'round';
  // Organic hand-drawn fine black oval ring
  ec.lineWidth = 10;
  ec.beginPath();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * PI * 2;
    const ox = cos(a) * (174 + 4 * sin(a * 3));
    const oy = sin(a) * (114 + 3 * cos(a * 2));
    if (i === 0) ec.moveTo(ox, oy);
    else ec.lineTo(ox, oy);
  }
  ec.closePath();
  ec.stroke();

  // Upper-left delicate "H"
  ec.font = '500 84px Georgia, "Times New Roman", serif';
  ec.textAlign = 'center';
  ec.textBaseline = 'middle';
  ec.fillText('H', -42, -26);

  // Upper-right delicate tiny botanical maple/flower leaf icon
  ec.save();
  ec.translate(46, -24);
  ec.beginPath();
  ec.moveTo(0, 26);
  ec.lineTo(0, 44);
  ec.lineWidth = 7;
  ec.stroke();
  ec.beginPath();
  const lobes = [
    [-34, 6], [-18, 2], [-30, -20], [-10, -14], [0, -38],
    [10, -14], [30, -20], [18, 2], [34, 6], [12, 18], [0, 26], [-12, 18],
  ];
  ec.moveTo(lobes[0][0], lobes[0][1]);
  for (let i = 1; i < lobes.length; i++) ec.lineTo(lobes[i][0], lobes[i][1]);
  ec.closePath();
  ec.fill();
  ec.restore();

  // Lower-left dainty crescent moon
  ec.save();
  ec.translate(-88, 34);
  ec.lineWidth = 7.5;
  ec.beginPath();
  ec.arc(0, 0, 28, 0.35 * PI, 1.48 * PI, false);
  ec.quadraticCurveTo(-8, 12, cos(0.35 * PI) * 28, sin(0.35 * PI) * 28);
  ec.stroke();
  ec.restore();

  // Lower-center/right dainty lowercase "w p"
  ec.font = 'italic 500 66px Georgia, "Times New Roman", serif';
  ec.fillText('w p', 22, 42);
  ec.restore();

  const emblemMap = new T.CanvasTexture(emblemCanvas);
  emblemMap.colorSpace = T.SRGBColorSpace;
  emblemMap.anisotropy = 8;

  // 8. Ultra-Crisp 2048x1488 Cream Vintage Black-Lace Card Texture (Fig 4)
  // Shows complete 4-sided black vintage vine/lace border, cursive "Hotel" / "Weekend Post",
  // and serif uppercase "YEARLY" / "SUBSCRIPTION"
  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = 2048;
  cardCanvas.height = 1488;
  const cc = cardCanvas.getContext('2d');

  // Warm creamy ivory cardstock with delicate paper fiber texture
  const cg = cc.createLinearGradient(0, 0, 2048, 1488);
  cg.addColorStop(0, '#f7f1e3');
  cg.addColorStop(0.5, '#f3ebda');
  cg.addColorStop(1, '#ede3cf');
  cc.fillStyle = cg;
  cc.fillRect(0, 0, 2048, 1488);

  const randC = mulberry32(88421);
  for (let i = 0; i < 4200; i++) {
    const x = randC() * 2048;
    const y = randC() * 1488;
    cc.fillStyle = randC() > 0.5 ? 'rgba(255,253,248,0.34)' : 'rgba(176,158,132,0.12)';
    cc.fillRect(x, y, 2 + randC() * 5, 1.4);
  }

  // Intricate continuous black vintage floral vine / lace border around ALL 4 edges
  const pad = 76;
  const xL = pad, xR = 2048 - pad, yT = pad, yB = 1488 - pad;
  cc.save();
  cc.strokeStyle = '#262220';
  cc.fillStyle = '#262220';
  cc.lineCap = 'round';
  cc.lineJoin = 'round';

  // Helper: draws one repeating scalloped botanical vine & teardrop-leaf lace edge
  function drawLaceEdge(x0, y0, x1, y1, nx, ny, count) {
    const dx = (x1 - x0) / count;
    const dy = (y1 - y0) / count;
    const segLen = hypot(dx, dy);
    const ux = dx / segLen;
    const uy = dy / segLen;

    for (let i = 0; i < count; i++) {
      const sx = x0 + dx * i;
      const sy = y0 + dy * i;
      const mx = sx + dx * 0.5;
      const my = sy + dy * 0.5;
      const ex = sx + dx;
      const ey = sy + dy;

      // Delicate curling vine arch curving outward (toward card edge)
      cc.lineWidth = 3.2;
      cc.beginPath();
      cc.moveTo(sx, sy);
      cc.bezierCurveTo(
        sx + dx * 0.22 + nx * 24, sy + dy * 0.22 + ny * 24,
        sx + dx * 0.78 + nx * 24, sy + dy * 0.78 + ny * 24,
        ex, ey
      );
      cc.stroke();

      // Secondary inner hairline filigree loop
      cc.lineWidth = 1.9;
      cc.beginPath();
      cc.moveTo(sx + dx * 0.08, sy + dy * 0.08);
      cc.quadraticCurveTo(mx + nx * 13, my + ny * 13, ex - dx * 0.08, ey - dy * 0.08);
      cc.stroke();

      // Alternating miniature pointed heart-leaf / botanical bud motif pointing inward & outward
      const isMajor = i % 2 === 0;
      const leafDir = isMajor ? -1 : 1; // alternate inner berry-leaf & outer bud
      const bx = mx + nx * (isMajor ? -4 : 18);
      const by = my + ny * (isMajor ? -4 : 18);

      cc.beginPath();
      if (isMajor) {
        // Pointed heart/acorn botanical leaf tucking gently inward
        cc.moveTo(bx - ux * 10, by - uy * 10);
        cc.quadraticCurveTo(bx - ux * 14 - nx * 15, by - uy * 14 - ny * 15, bx - nx * 25, by - ny * 25);
        cc.quadraticCurveTo(bx + ux * 14 - nx * 15, by + uy * 14 - ny * 15, bx + ux * 10, by + uy * 10);
        cc.quadraticCurveTo(bx, by + nx * 5, bx - ux * 10, by - uy * 10);
        cc.fill();
      } else {
        // Delicate outer floral spearhead / three-dot bud
        cc.moveTo(bx - ux * 7, by - uy * 7);
        cc.quadraticCurveTo(bx + nx * 22, by + ny * 22, bx + ux * 7, by + uy * 7);
        cc.closePath();
        cc.fill();
      }

      // Tiny vine junction curl dot at segment start
      cc.beginPath();
      cc.arc(sx - nx * 3, sy - ny * 3, 4.0, 0, PI * 2);
      cc.fill();

      // Flanking micro-dots along the arch
      cc.beginPath();
      cc.arc(sx + dx * 0.25 + nx * 6, sy + dy * 0.25 + ny * 6, 2.3, 0, PI * 2);
      cc.arc(sx + dx * 0.75 + nx * 6, sy + dy * 0.75 + ny * 6, 2.3, 0, PI * 2);
      cc.fill();
      void leafDir;
    }
  }

  // Top edge (normal pointing up: 0, -1)
  drawLaceEdge(xL + 22, yT, xR - 22, yT, 0, -1, 24);
  // Bottom edge (normal pointing down: 0, +1)
  drawLaceEdge(xR - 22, yB, xL + 22, yB, 0, 1, 24);
  // Left edge (normal pointing left: -1, 0)
  drawLaceEdge(xL, yB - 22, xL, yT + 22, -1, 0, 16);
  // Right edge (normal pointing right: +1, 0)
  drawLaceEdge(xR, yT + 22, xR, yB - 22, 1, 0, 16);

  // Delicate curled corner flourishes at all 4 corners
  for (const [cx0, cy0, sx, sy] of [
    [xL, yT, 1, 1],
    [xR, yT, -1, 1],
    [xL, yB, 1, -1],
    [xR, yB, -1, -1],
  ]) {
    cc.save();
    cc.translate(cx0, cy0);
    cc.scale(sx, sy);
    cc.lineWidth = 3.2;
    cc.beginPath();
    cc.moveTo(22, 0);
    cc.quadraticCurveTo(-8, -8, 0, 22);
    cc.stroke();
    // Tiny corner rosette leaf pointing diagonally outward
    cc.beginPath();
    cc.moveTo(4, 4);
    cc.quadraticCurveTo(-18, -4, -22, -22);
    cc.quadraticCurveTo(-4, -18, 4, 4);
    cc.fill();
    cc.restore();
  }
  cc.restore();

  // Typography on Upper Visible Half of Card (exact Fig 4 layout & spelling!)
  cc.save();
  cc.fillStyle = '#25211f';
  cc.textAlign = 'center';
  cc.textBaseline = 'middle';

  // Two-line tilted cursive calligraphic title: "Hotel" / "Weekend Post"
  cc.save();
  cc.translate(1024, 344);
  cc.rotate(-0.125); // gentle romantic upward slant like Fig 4
  const scriptStack = '"Snell Roundhand", "Apple Chancery", "Brush Script MT", "Segoe Script", "URW Chancery L", Georgia, "Liberation Serif", serif';
  cc.font = `italic 500 116px ${scriptStack}`;
  cc.fillText('Hotel', -8, -74);
  cc.font = `italic 500 132px ${scriptStack}`;
  cc.fillText('Weekend Post', 10, 62);
  cc.restore();

  // Lower centered classic uppercase serif with refined letter spacing:
  // YEARLY
  // SUBSCRIPTION
  const drawSpacedCaps = (text, cx0, cy0, fontSize, tracking) => {
    cc.font = `400 ${fontSize}px Georgia, "Times New Roman", "Liberation Serif", serif`;
    const chars = [...text];
    const widths = chars.map((ch) => cc.measureText(ch).width);
    const totalW = widths.reduce((s, w) => s + w, 0) + tracking * (chars.length - 1);
    let x = cx0 - totalW / 2;
    for (let i = 0; i < chars.length; i++) {
      cc.fillText(chars[i], x + widths[i] / 2, cy0);
      x += widths[i] + tracking;
    }
  };
  drawSpacedCaps('YEARLY', 1024, 598, 52, 10);
  drawSpacedCaps('SUBSCRIPTION', 1024, 676, 52, 10);
  cc.restore();

  const cardFrontMap = new T.CanvasTexture(cardCanvas);
  cardFrontMap.colorSpace = T.SRGBColorSpace;
  cardFrontMap.anisotropy = 8;

  // Subtle cream card back texture
  const cardBackCanvas = document.createElement('canvas');
  cardBackCanvas.width = 1024;
  cardBackCanvas.height = 744;
  const cb = cardBackCanvas.getContext('2d');
  cb.fillStyle = '#f5ede0';
  cb.fillRect(0, 0, 1024, 744);
  cb.strokeStyle = 'rgba(170,148,126,0.45)';
  cb.lineWidth = 4;
  cb.strokeRect(42, 42, 940, 660);
  const cardBackMap = new T.CanvasTexture(cardBackCanvas);
  cardBackMap.colorSpace = T.SRGBColorSpace;

  texCache = {
    creamPaperMap,
    creamPaperBump,
    backFaceMap,
    laceMap,
    waxFaceMap,
    waxFaceBump,
    miyaMap,
    frostedVellumMap,
    emblemMap,
    cardFrontMap,
    cardBackMap,
  };
  return texCache;
}

// Build 3D sculpted dusty-pink lily wax seal (Fig 5)
function buildLilyWaxSeal(tex, matsToFade) {
  const waxSealGroup = new T.Group();
  waxSealGroup.name = 'pinkLilyWaxSeal';

  const waxMat = new T.MeshPhysicalMaterial({
    color: 0xd992a4,
    roughness: 0.34,
    metalness: 0.03,
    clearcoat: 0.56,
    clearcoatRoughness: 0.24,
    sheen: 0.32,
    sheenColor: new T.Color(0xffdae4),
    transparent: true,
    opacity: 1,
  });
  const waxWellMat = new T.MeshPhysicalMaterial({
    color: 0xffffff,
    map: tex.waxFaceMap,
    bumpMap: tex.waxFaceBump,
    bumpScale: 0.022,
    roughness: 0.36,
    metalness: 0.03,
    clearcoat: 0.52,
    clearcoatRoughness: 0.26,
    transparent: true,
    opacity: 1,
  });
  const reliefMat = new T.MeshPhysicalMaterial({
    color: 0xe6a6b7,
    roughness: 0.30,
    metalness: 0.04,
    clearcoat: 0.68,
    clearcoatRoughness: 0.18,
    sheen: 0.42,
    sheenColor: new T.Color(0xffe6ee),
    transparent: true,
    opacity: 1,
  });
  matsToFade.push(waxMat, waxWellMat, reliefMat);

  // 1. Organic irregular melted-wax outer body (radius ~0.465 => diameter ~0.93 ≈ 20.2% of ENV_W)
  const outerShape = new T.Shape();
  const N = 84;
  const rAt = (a) => 0.452 + 0.022 * sin(3 * a + 0.5) + 0.015 * cos(5 * a - 0.9) + 0.011 * sin(2 * a + 1.8);
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * PI * 2;
    const r = rAt(a);
    const x = cos(a) * r;
    const y = sin(a) * r;
    if (i === 0) outerShape.moveTo(x, y);
    else outerShape.lineTo(x, y);
  }
  const baseGeo = new T.ExtrudeGeometry(outerShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.026,
    bevelSegments: 5,
    curveSegments: 24,
  });
  const baseMesh = new T.Mesh(baseGeo, waxMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  waxSealGroup.add(baseMesh);

  // 2. Plump raised organic wax border lip ring
  const rimPts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * PI * 2;
    const r = rAt(a) * 0.855;
    rimPts.push(new T.Vector3(cos(a) * r, sin(a) * r, 0.058));
  }
  const rimCurve = new T.CatmullRomCurve3(rimPts, true);
  const rimMesh = new T.Mesh(new T.TubeGeometry(rimCurve, 72, 0.044, 12, true), waxMat);
  rimMesh.scale.set(1, 1, 0.58);
  rimMesh.position.z = 0.024;
  waxSealGroup.add(rimMesh);

  // 3. Recessed circular stamp well with botanical shading/bump texture
  const wellMesh = new T.Mesh(new T.CircleGeometry(0.355, 48), waxWellMat);
  wellMesh.position.z = 0.056;
  waxSealGroup.add(wellMesh);

  // 4. Sculpted 3D Lily Relief (6 gracefully arched pointed petals + stamens + curved stem + 2 leaves)
  const lilyGroup = new T.Group();
  lilyGroup.position.set(0, -0.015, 0.056);
  waxSealGroup.add(lilyGroup);

  function makePetalMesh(len, width, curveBend, rotZ, zLift = 0) {
    const sh = new T.Shape();
    sh.moveTo(0, 0);
    sh.bezierCurveTo(len * 0.30, width * 0.92, len * 0.74, width * 0.56 + curveBend * 0.35, len, curveBend);
    sh.bezierCurveTo(len * 0.72, -width * 0.48 + curveBend * 0.35, len * 0.30, -width * 0.85, 0, 0);
    const geo = new T.ExtrudeGeometry(sh, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.010,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 16,
    });
    const m = new T.Mesh(geo, reliefMat);
    m.rotation.z = rotZ;
    m.position.set(0, 0.032, zLift);
    return m;
  }

  // Six petals arranged in natural blooming lily silhouette matching Fig 5
  const petalSpecs = [
    [0.245, 0.068, 0.028, PI / 2 - 0.14, 0.004],  // tall top petal
    [0.220, 0.060, -0.026, PI / 2 + 0.62, 0.002], // upper-left spreading
    [0.225, 0.062, 0.032, PI / 2 - 0.94, 0.003],  // upper-right spreading
    [0.215, 0.058, -0.034, PI / 2 + 1.38, 0.005], // mid-left recurved
    [0.205, 0.056, 0.026, -PI / 2 + 0.68, 0.006], // lower-right
    [0.200, 0.055, -0.022, -PI / 2 - 0.52, 0.005],// lower-left
  ];
  for (const [len, w, bend, rz, zl] of petalSpecs) {
    lilyGroup.add(makePetalMesh(len, w, bend, rz, zl));
  }

  // Slender curved flower stamens & tiny anthers at bloom center
  for (const [tx, ty] of [[-0.038, 0.118], [0.008, 0.132], [0.048, 0.106]]) {
    const stCurve = new T.QuadraticBezierCurve3(
      new T.Vector3(0, 0.032, 0.018),
      new T.Vector3(tx * 0.45, 0.032 + ty * 0.55, 0.028),
      new T.Vector3(tx, 0.032 + ty, 0.022)
    );
    lilyGroup.add(new T.Mesh(new T.TubeGeometry(stCurve, 10, 0.0052, 6, false), reliefMat));
    const anther = new T.Mesh(new T.SphereGeometry(0.010, 8, 6), reliefMat);
    anther.scale.set(1.3, 0.7, 0.7);
    anther.position.set(tx, 0.032 + ty, 0.024);
    lilyGroup.add(anther);
  }

  // Graceful curved botanical stem + 2 small pointed leaves below the blossom
  const stemCurve = new T.QuadraticBezierCurve3(
    new T.Vector3(0, 0.015, 0.014),
    new T.Vector3(-0.016, -0.10, 0.016),
    new T.Vector3(-0.036, -0.225, 0.012)
  );
  lilyGroup.add(new T.Mesh(new T.TubeGeometry(stemCurve, 12, 0.011, 8, false), reliefMat));

  const leafRight = makePetalMesh(0.145, 0.028, 0.024, -0.62, 0.002);
  leafRight.position.set(-0.022, -0.17, 0.002);
  lilyGroup.add(leafRight);

  const leafLeft = makePetalMesh(0.115, 0.024, -0.020, PI + 0.52, 0.002);
  leafLeft.position.set(-0.018, -0.135, 0.002);
  lilyGroup.add(leafLeft);

  // Subtle soft drop shadow disc directly beneath the wax seal on the cream paper
  const shadowC = document.createElement('canvas');
  shadowC.width = shadowC.height = 128;
  const sc = shadowC.getContext('2d');
  const sg = sc.createRadialGradient(64, 64, 18, 64, 64, 62);
  sg.addColorStop(0, 'rgba(116,84,76,0.34)');
  sg.addColorStop(0.7, 'rgba(116,84,76,0.16)');
  sg.addColorStop(1, 'rgba(116,84,76,0)');
  sc.fillStyle = sg;
  sc.fillRect(0, 0, 128, 128);
  const sealShadowMat = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadowC),
    transparent: true,
    depthWrite: false,
    opacity: 1,
  });
  matsToFade.push(sealShadowMat);
  const sealShadow = new T.Mesh(new T.PlaneGeometry(1.14, 1.14), sealShadowMat);
  sealShadow.position.set(0.02, -0.03, -0.004);
  waxSealGroup.add(sealShadow);

  // Wax break shards (hidden until seal-break transition, then gently crumble & fade out)
  const waxShards = [];
  const shardAngles = [0.25, 1.18, 2.22, 3.35, 4.42, 5.48];
  for (let i = 0; i < shardAngles.length; i++) {
    const ang = shardAngles[i];
    const sMat = waxMat.clone();
    sMat.transparent = true;
    sMat.opacity = 0;
    const shard = new T.Mesh(new T.DodecahedronGeometry(0.068 + (i % 3) * 0.022, 0), sMat);
    shard.scale.set(1.25, 0.9, 0.45);
    shard.visible = false;
    shard.userData = {
      vx: cos(ang) * (0.95 + (i % 2) * 0.35),
      vy: sin(ang) * (0.75 + (i % 3) * 0.25) + 0.15,
      vz: 0.42 + (i % 3) * 0.18,
      rx: (i % 2 ? 1 : -1) * 3.8,
      ry: (i % 3 ? -1 : 1) * 4.4,
    };
    waxShards.push(shard);
  }

  return { waxSealGroup, waxShards, waxMat, reliefMat };
}

/**
 * Build Reference-5 Closed Envelope:
 * Cream cotton textured paper + V-flap + delicate scalloped white eyelet lace trim
 * + 3D sculpted dusty-pink lily wax seal + subtle debossed lowercase "miya".
 */
export function buildClosedEnvelope({ forBox = false } = {}) {
  const tex = createTextureBundle();
  const group = new T.Group();
  group.name = 'closedEnvelopeGroup';

  const matsToFade = [];

  const bodyMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.backFaceMap,
    bumpMap: tex.creamPaperBump,
    bumpScale: 0.011,
    roughness: 0.82,
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });
  const sideMat = new T.MeshStandardMaterial({
    color: 0xeee4d6,
    roughness: 0.85,
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });
  const flapMat = new T.MeshStandardMaterial({
    color: 0xfbf7f0,
    map: tex.creamPaperMap,
    bumpMap: tex.creamPaperBump,
    bumpScale: 0.010,
    roughness: 0.80,
    metalness: 0.0,
    side: T.DoubleSide,
    transparent: true,
    opacity: 1,
  });
  const laceMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.laceMap,
    transparent: true,
    opacity: 0.96,
    roughness: 0.78,
    metalness: 0.0,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const miyaMat = new T.MeshBasicMaterial({
    map: tex.miyaMap,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  matsToFade.push(bodyMat, sideMat, flapMat, laceMat, miyaMat);

  // 1. Envelope rectangular body
  const bodyGeo = new T.BoxGeometry(ENV_W, ENV_H, ENV_THICK);
  const bodyMesh = new T.Mesh(bodyGeo, [sideMat, sideMat, sideMat, sideMat, bodyMat, sideMat]);
  bodyMesh.name = 'closedEnvelopeBody';
  bodyMesh.castShadow = !forBox;
  bodyMesh.receiveShadow = true;
  bodyMesh.userData.action = 'openEnvelope';
  group.add(bodyMesh);

  // 2. V-shaped top flap hinged cleanly at top edge (y = +ENV_H / 2)
  const flapPivot = new T.Group();
  flapPivot.name = 'closedEnvelopeFlapPivot';
  flapPivot.position.set(0, ENV_H / 2, ENV_THICK / 2 + 0.003);
  group.add(flapPivot);

  const halfW = ENV_W / 2;
  const apexLocalY = FLAP_APEX_Y - ENV_H / 2; // negative Y downward from top hinge

  const flapShape = new T.Shape();
  flapShape.moveTo(-halfW, 0);
  flapShape.lineTo(halfW, 0);
  flapShape.lineTo(0.11, apexLocalY + 0.04);
  flapShape.quadraticCurveTo(0, apexLocalY - 0.03, -0.11, apexLocalY + 0.04);
  flapShape.closePath();

  const flapGeo = new T.ShapeGeometry(flapShape, 12);
  // Normalize UVs onto [0,1] for smooth cream paper texture
  const fPos = flapGeo.attributes.position;
  const fUv = new Float32Array(fPos.count * 2);
  for (let i = 0; i < fPos.count; i++) {
    fUv[i * 2] = (fPos.getX(i) + halfW) / ENV_W;
    fUv[i * 2 + 1] = 1 + fPos.getY(i) / ENV_H;
  }
  flapGeo.setAttribute('uv', new T.BufferAttribute(fUv, 2));

  const flapMesh = new T.Mesh(flapGeo, flapMat);
  flapMesh.name = 'closedEnvelopeFlap';
  flapMesh.position.z = 0.002;
  flapMesh.receiveShadow = true;
  flapMesh.userData.action = 'openEnvelope';
  flapPivot.add(flapMesh);

  // Subtle drop shadow directly under the V-flap onto the lower body
  const flapShadowMat = new T.MeshBasicMaterial({
    color: 0x8e725c,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  matsToFade.push(flapShadowMat);
  const flapShadow = new T.Mesh(flapGeo, flapShadowMat);
  flapShadow.position.set(0, -0.022, -0.001);
  flapPivot.add(flapShadow);

  // 3. Delicate Scalloped White Eyelet Lace Strips along BOTH diagonal edges of V-flap
  // Parented to flapPivot so they move seamlessly with the flap!
  const laceWidth = 0.27; // visible hanging scallop depth
  const buildLaceEdgeStrip = (sideSign) => {
    // Inset slightly from top outer corner so the hanging scalloped border stays flush inside the envelope edge
    const sx = sideSign * (halfW - 0.145);
    const sy = -0.10;
    const ex = sideSign * 0.22;
    const ey = apexLocalY + 0.13;
    const dx = ex - sx;
    const dy = ey - sy;
    const len = hypot(dx, dy);
    const ang = atan2(dy, dx);

    const stripGeo = new T.PlaneGeometry(len, laceWidth);
    // PlaneGeometry is centered at (0,0) with top at +h/2 (v=1) and bottom at -h/2 (v=0).
    // In our laceCanvas, y=0 (v=1) is the stitched header attached to the flap edge,
    // and y=256 (v=0) is the scalloped hanging hem!
    const strip = new T.Mesh(stripGeo, laceMat);
    strip.name = sideSign < 0 ? 'laceLeft' : 'laceRight';
    strip.userData.action = 'openEnvelope';

    // Outward normal perpendicular to diagonal edge pointing downward-away from the V-flap interior
    // Left edge (sx < 0 -> ex ≈ 0): dx > 0, dy < 0. Outward downward normal is (-sin(ang), cos(ang)) -> wait:
    // Let's compute explicitly so it is guaranteed 100% outward-downward!
    const ux = dx / len;
    const uy = dy / len;
    // Candidate normals: (-uy, ux) and (uy, -ux). Pick the one with negative Y (pointing downward below flap edge).
    let nx = -uy;
    let ny = ux;
    if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }

    // Center the plane so its stitched top edge (v=1, local +y = +laceWidth/2) hugs the V-flap edge
    // Slight inset (0.04) overlaps nicely onto the flap edge just like Fig 5
    const offset = laceWidth * 0.5 - 0.045;
    const mx = (sx + ex) * 0.5 + nx * offset;
    const my = (sy + ey) * 0.5 + ny * offset;
    strip.position.set(mx, my, 0.0055);
    // Align local -Y axis with outward normal (nx, ny):
    // When local -Y = (sin(theta), -cos(theta)) = (nx, ny) => theta = atan2(nx, -ny)
    strip.rotation.z = atan2(nx, -ny);
    strip.renderOrder = 2;
    flapPivot.add(strip);
  };
  buildLaceEdgeStrip(-1);
  buildLaceEdgeStrip(1);

  // 4. 3D Sculpted Dusty-Pink Lily Wax Seal at V-flap apex
  const { waxSealGroup, waxShards, waxMat, reliefMat } = buildLilyWaxSeal(tex, matsToFade);
  waxSealGroup.position.set(0, FLAP_APEX_Y, ENV_THICK / 2 + 0.012);
  waxSealGroup.traverse((o) => {
    if (o.isMesh) o.userData.action = 'openEnvelope';
  });
  group.add(waxSealGroup);

  const shardsRoot = new T.Group();
  shardsRoot.position.copy(waxSealGroup.position);
  for (const s of waxShards) shardsRoot.add(s);
  group.add(shardsRoot);

  // 5. Subtle Debossed Lowercase Italic "miya" centered below wax seal (Fig 5)
  const miyaMesh = new T.Mesh(new T.PlaneGeometry(1.52, 0.38), miyaMat);
  miyaMesh.name = 'debossedMiya';
  miyaMesh.position.set(0, -1.04, ENV_THICK / 2 + 0.004);
  miyaMesh.userData.action = 'openEnvelope';
  miyaMesh.renderOrder = 1;
  group.add(miyaMesh);

  const hitMeshes = [bodyMesh, flapMesh, waxSealGroup];

  function setOpacity(alpha) {
    const a = max(0, min(1, alpha));
    for (const m of matsToFade) {
      if (m === flapShadowMat) m.opacity = 0.14 * a;
      else if (m === laceMat) m.opacity = 0.96 * a;
      else if (m === miyaMat) m.opacity = 0.95 * a;
      else m.opacity = a;
    }
    group.visible = a > 0.005;
  }

  function setWaxHover(hovered) {
    const em = hovered ? 0.24 : 0.0;
    waxMat.emissive.setHex(hovered ? 0x6b283b : 0x000000);
    waxMat.emissiveIntensity = em;
    reliefMat.emissive.setHex(hovered ? 0x7a3448 : 0x000000);
    reliefMat.emissiveIntensity = em;
  }

  function resetPose() {
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    group.scale.setScalar(1);
    flapPivot.rotation.set(0, 0, 0);
    waxSealGroup.visible = true;
    waxSealGroup.position.set(0, FLAP_APEX_Y, ENV_THICK / 2 + 0.012);
    waxSealGroup.rotation.set(0, 0, 0);
    waxSealGroup.scale.setScalar(1);
    setWaxHover(false);
    for (const s of waxShards) {
      s.visible = false;
      s.position.set(0, 0, 0);
      s.rotation.set(0, 0, 0);
      s.material.opacity = 0;
    }
    setOpacity(1);
  }

  return {
    group,
    flapPivot,
    waxSealGroup,
    waxShards,
    hitMeshes,
    setOpacity,
    setWaxHover,
    resetPose,
  };
}

/**
 * Build Reference-4 Opened Frosted Pale-Pink Vellum Envelope + Cream Black-Lace Card:
 * - Separate back panel, translucent diagonal inner side flaps, cream vintage-lace card
 *   ("Hotel" / "Weekend Post" / "YEARLY" / "SUBSCRIPTION"), translucent frosted pale-pink
 *   front pocket letting the card's lower half & bottom lace border softly peek through,
 *   and tiny crisp black oval emblem at bottom center.
 */
export function buildOpenEnvelope({ forBox = false } = {}) {
  const tex = createTextureBundle();
  const group = new T.Group();
  group.name = 'openEnvelopeGroup';

  const envMats = [];
  const cardMats = [];

  const halfW = ENV_W / 2;
  const halfH = ENV_H / 2;

  // Back vellum sheet (slightly fuller opacity so envelope silhouette is crisp pale pink even on dark velvet)
  const backVellumMat = new T.MeshPhysicalMaterial({
    color: 0xf2d5dd,
    map: tex.frostedVellumMap,
    roughness: 0.58,
    metalness: 0.0,
    clearcoat: 0.16,
    clearcoatRoughness: 0.5,
    emissive: new T.Color(0x5a313d),
    emissiveIntensity: forBox ? 0.17 : 0.11,
    transparent: true,
    opacity: 0.92,
    side: T.DoubleSide,
  });

  // Side gusset inner flaps (visible behind card edges & overlapping front pocket, like Fig 4)
  const gussetMat = new T.MeshPhysicalMaterial({
    color: 0xeac8d2,
    map: tex.frostedVellumMap,
    roughness: 0.58,
    metalness: 0.0,
    emissive: new T.Color(0x552c38),
    emissiveIntensity: forBox ? 0.15 : 0.10,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: T.DoubleSide,
  });

  // Translucent frosted pale-pink front pocket (lets cream card & bottom black lace softly shine through!)
  const frontVellumMat = new T.MeshPhysicalMaterial({
    color: 0xf5dbe2,
    map: tex.frostedVellumMap,
    roughness: 0.54,
    metalness: 0.0,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
    emissive: new T.Color(0x613441),
    emissiveIntensity: forBox ? 0.18 : 0.12,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: T.DoubleSide,
  });

  const rimLineMat = new T.MeshBasicMaterial({
    color: 0xfff3f6,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });

  const foldLineMat = new T.MeshBasicMaterial({
    color: 0xf9e7ec,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  });

  const emblemMat = new T.MeshBasicMaterial({
    map: tex.emblemMap,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });

  envMats.push(
    { mat: backVellumMat, base: 0.92 },
    { mat: gussetMat, base: 0.62 },
    { mat: frontVellumMat, base: 0.72 },
    { mat: rimLineMat, base: 0.36 },
    { mat: foldLineMat, base: 0.13 },
    { mat: emblemMat, base: 0.92 }
  );

  // Layer 1: Back panel of open envelope
  const backMesh = new T.Mesh(new T.PlaneGeometry(ENV_W, ENV_H), backVellumMat);
  backMesh.name = 'openEnvelopeBack';
  backMesh.position.set(0, 0, -0.044);
  backMesh.renderOrder = 1;
  group.add(backMesh);

  // Layer 2: Left & Right diagonal-topped inner side fold flaps (matching Fig 4's translucent pink side folds)
  for (const s of [-1, 1]) {
    const sh = new T.Shape();
    sh.moveTo(s * halfW, -halfH);
    sh.lineTo(s * halfW, halfH);
    sh.lineTo(s * (halfW - 0.86), halfH - 0.54);
    sh.quadraticCurveTo(s * (halfW - 0.96), halfH - 0.62, s * (halfW - 0.96), halfH - 0.76);
    sh.lineTo(s * (halfW - 0.96), -halfH);
    sh.closePath();
    const gGeo = new T.ShapeGeometry(sh, 10);
    const gPos = gGeo.attributes.position;
    const gUv = new Float32Array(gPos.count * 2);
    for (let i = 0; i < gPos.count; i++) {
      gUv[i * 2] = (gPos.getX(i) + halfW) / ENV_W;
      gUv[i * 2 + 1] = (gPos.getY(i) + halfH) / ENV_H;
    }
    gGeo.setAttribute('uv', new T.BufferAttribute(gUv, 2));
    const gMesh = new T.Mesh(gGeo, gussetMat);
    gMesh.position.set(0, 0, -0.018);
    gMesh.renderOrder = 2;
    group.add(gMesh);
  }

  // Layer 3: Cream Black-Lace Card nestled inside the envelope (renderOrder = 3, between back & frosted front!)
  const cardGroup = new T.Group();
  cardGroup.name = 'hotelCardGroup';
  // Default half-inserted showcase pose matching Fig 4:
  // Top half clearly above pocket lip (y=+0.56), bottom black lace border around y=-0.90 peeking through frosted front!
  cardGroup.position.set(0, 0.72, 0.0);
  cardGroup.rotation.z = 0.022; // tiny organic playful tilt just like Fig 4
  group.add(cardGroup);

  const cardFrontMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.cardFrontMap,
    bumpMap: tex.creamPaperBump,
    bumpScale: 0.006,
    roughness: 0.80,
    metalness: 0.0,
    emissive: new T.Color(0x3a3228),
    emissiveIntensity: 0.08,
    transparent: true,
    opacity: 1,
  });
  const cardBackMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.cardBackMap,
    roughness: 0.82,
    metalness: 0.0,
    transparent: true,
    opacity: 1,
  });
  const cardEdgeMat = new T.MeshStandardMaterial({
    color: 0xefe6d4,
    roughness: 0.85,
    transparent: true,
    opacity: 1,
  });
  cardMats.push(cardFrontMat, cardBackMat, cardEdgeMat);

  const cardMesh = new T.Mesh(
    new T.BoxGeometry(CARD_W, CARD_H, 0.022),
    [cardEdgeMat, cardEdgeMat, cardEdgeMat, cardEdgeMat, cardFrontMat, cardBackMat]
  );
  cardMesh.name = 'hotelCardMesh';
  cardMesh.userData.action = 'inspectCard';
  cardMesh.renderOrder = 3;
  cardGroup.add(cardMesh);

  // Layer 4: Frosted Pale-Pink Rounded-Top Trapezoid Front Pocket (renderOrder = 5, z = +0.036)
  // Covers the lower half of the card while letting the card & bottom black lace softly peek through!
  const pocketTopY = 0.56;
  const topHalfW = halfW * 0.865;
  const cr = 0.16;
  const pShape = new T.Shape();
  pShape.moveTo(-halfW, -halfH);
  pShape.lineTo(halfW, -halfH);
  pShape.lineTo(topHalfW + 0.05, pocketTopY - cr);
  pShape.quadraticCurveTo(topHalfW + 0.02, pocketTopY, topHalfW - cr, pocketTopY);
  pShape.lineTo(-(topHalfW - cr), pocketTopY);
  pShape.quadraticCurveTo(-(topHalfW + 0.02), pocketTopY, -(topHalfW + 0.05), pocketTopY - cr);
  pShape.closePath();

  const pGeo = new T.ShapeGeometry(pShape, 16);
  const pPos = pGeo.attributes.position;
  const pUv = new Float32Array(pPos.count * 2);
  for (let i = 0; i < pPos.count; i++) {
    pUv[i * 2] = (pPos.getX(i) + halfW) / ENV_W;
    pUv[i * 2 + 1] = (pPos.getY(i) + halfH) / ENV_H;
  }
  pGeo.setAttribute('uv', new T.BufferAttribute(pUv, 2));

  const frontPocketMesh = new T.Mesh(pGeo, frontVellumMat);
  frontPocketMesh.name = 'frostedPinkFrontPocket';
  frontPocketMesh.position.set(0, 0, 0.036);
  frontPocketMesh.renderOrder = 5;
  group.add(frontPocketMesh);

  // Crisp delicate white-blush specular highlight along the top pocket lip (Fig 4)
  const lipLine = new T.Mesh(new T.PlaneGeometry((topHalfW - cr) * 2.02, 0.020), rimLineMat);
  lipLine.position.set(0, pocketTopY - 0.011, 0.041);
  lipLine.renderOrder = 6;
  group.add(lipLine);

  // Whisper-soft vertical vellum crease hints where left/right side flaps tuck behind front pocket
  for (const s of [-1, 1]) {
    const foldLine = new T.Mesh(new T.PlaneGeometry(0.012, ENV_H * 0.66), foldLineMat);
    foldLine.position.set(s * (halfW - 0.96), -0.54, 0.040);
    foldLine.renderOrder = 6;
    group.add(foldLine);
  }

  // Layer 5: Tiny Crisp Black-Line Oval Emblem centered near bottom of front pocket (width ~9% of ENV_W)
  const emblemMesh = new T.Mesh(new T.PlaneGeometry(0.42, 0.262), emblemMat);
  emblemMesh.name = 'envelopeBottomEmblem';
  emblemMesh.position.set(0, -1.24, 0.044);
  emblemMesh.renderOrder = 7;
  group.add(emblemMesh);

  function setEnvelopeOpacity(alpha) {
    const a = max(0, min(1, alpha));
    for (const item of envMats) item.mat.opacity = item.base * a;
    backMesh.visible = a > 0.005;
    frontPocketMesh.visible = a > 0.005;
    lipLine.visible = a > 0.005;
    emblemMesh.visible = a > 0.005;
    for (const ch of group.children) {
      if (ch !== cardGroup) ch.visible = a > 0.005;
    }
  }

  function setCardOpacity(alpha) {
    const a = max(0, min(1, alpha));
    for (const m of cardMats) m.opacity = a;
    cardGroup.visible = a > 0.005;
  }

  function setCardHover(hovered) {
    cardFrontMat.emissiveIntensity = hovered ? 0.17 : 0.08;
  }

  function resetPose() {
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    group.scale.setScalar(1);
    cardGroup.position.set(0, 0.72, 0.0);
    cardGroup.rotation.set(0, 0, 0.022);
    cardGroup.scale.setScalar(1);
    setCardHover(false);
    setEnvelopeOpacity(1);
    setCardOpacity(1);
    group.visible = true;
  }

  return {
    group,
    cardGroup,
    cardMesh,
    frontPocketMesh,
    emblemMesh,
    hitCardMeshes: [cardMesh],
    setEnvelopeOpacity,
    setCardOpacity,
    setCardHover,
    resetPose,
  };
}

// Lightweight Web Audio sound effects (wax crack + soft paper slide)
let sharedAudioCtx = null;
export function playEnvelopeSound(kind) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    const ctx = sharedAudioCtx;
    const now = ctx.currentTime;

    if (kind === 'wax') {
      // Crisp tiny wax snap + soft warm bell overtone
      const bufSize = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.014));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 2.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      noise.connect(bp).connect(gain).connect(ctx.destination);
      noise.start(now);

      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.14);
      og.gain.setValueAtTime(0.045, now);
      og.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
      osc.connect(og).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (kind === 'paper') {
      // Soft filtered paper glide rustle
      const dur = 0.42;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const u = i / bufSize;
        const env = sin(u * PI) * (0.65 + 0.35 * sin(u * 26));
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.linearRampToValueAtTime(2400, now + dur);
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(now);
    }
  } catch {
    // Silent fallback when audio is restricted
  }
}
