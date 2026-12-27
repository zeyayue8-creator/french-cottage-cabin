import * as T from './vendor/three.module.js';

export const PAINTING_IMAGE_URL = './assets/couple-painting.jpg'; // 壁炉上方挂画图片路径

const { PI, sin, cos } = Math;

function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvasTex(w, h, draw, repeatX = 1, repeatY = 1, isColor = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  if (isColor) t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 8;
  return t;
}

// ── High-Definition Procedural French Country PBR Textures (512–1024px) ──

export function makeStripeFabricTex(baseHex, stripeHex, stripeW = 24, period = 64, repeatX = 2, repeatY = 1) {
  const rand = makeRand(101 + period);
  return makeCanvasTex(512, 512, (g, w, h) => {
    g.fillStyle = baseHex;
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += period) {
      // Main woven ticking stripe with subtle soft edge
      const grad = g.createLinearGradient(x, 0, x + stripeW, 0);
      grad.addColorStop(0, baseHex);
      grad.addColorStop(0.08, stripeHex);
      grad.addColorStop(0.92, stripeHex);
      grad.addColorStop(1, baseHex);
      g.fillStyle = grad;
      g.fillRect(x, 0, stripeW, h);
      // Fine French ticking double-pinstripe beside main band
      g.fillStyle = stripeHex;
      g.globalAlpha = 0.55;
      g.fillRect(x + stripeW + 5, 0, 3, h);
      g.globalAlpha = 0.35;
      g.fillRect(x + stripeW + 11, 0, 2, h);
      g.globalAlpha = 1;
    }
    // Fine linen warp & weft cross-weave texture
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = y % 6 ? 'rgba(255,252,246,0.08)' : 'rgba(92,78,64,0.06)';
      g.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 4) {
      g.fillStyle = x % 8 ? 'rgba(255,255,255,0.05)' : 'rgba(90,76,62,0.05)';
      g.fillRect(x, 0, 1, h);
    }
    for (let i = 0; i < 16000; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.09)' : 'rgba(96,82,66,0.07)';
      g.fillRect(rand() * w, rand() * h, i % 3 ? 1 : 4, 1);
    }
  }, repeatX, repeatY);
}

function drawPainterlyRose(g, cx, cy, r, midHex, hiHex, deepHex) {
  g.save();
  g.translate(cx, cy);
  // Outer scalloped petals
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 + 0.2;
    g.fillStyle = midHex;
    g.beginPath();
    g.ellipse(cos(a) * r * 0.44, sin(a) * r * 0.44, r * 0.56, r * 0.42, a, 0, PI * 2);
    g.fill();
  }
  // Mid luminous petals
  for (let i = 0; i < 5; i++) {
    const a = (i * PI * 2) / 5 + 0.5;
    g.fillStyle = hiHex;
    g.beginPath();
    g.ellipse(cos(a) * r * 0.24, sin(a) * r * 0.24, r * 0.38, r * 0.26, a, 0, PI * 2);
    g.fill();
  }
  // Rosebud spiral heart
  g.strokeStyle = deepHex;
  g.lineWidth = Math.max(1.8, r * 0.11);
  g.lineCap = 'round';
  g.beginPath();
  for (let t = 0; t < 18; t++) {
    const ang = t * 0.42;
    const rad = t * r * 0.025;
    const px = cos(ang) * rad;
    const py = sin(ang) * rad;
    if (t === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.stroke();
  g.restore();
}

export function makeFloralFabricTex(bgHex = '#f2e8d8', roseHex = '#cf8488', leafHex = '#728964', accentHex = '#e2be82', repeatX = 2, repeatY = 2) {
  const rand = makeRand(207);
  return makeCanvasTex(512, 512, (g, w, h) => {
    g.fillStyle = bgHex;
    g.fillRect(0, 0, w, h);
    // Fine cotton/linen weave
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = y % 6 ? 'rgba(255,253,248,0.09)' : 'rgba(128,108,86,0.05)';
      g.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 14000; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(120,98,76,0.06)';
      g.fillRect(rand() * w, rand() * h, 2, 1);
    }
    // Delicate vintage French chintz botanical clusters
    const clusters = [
      [88, 92, 1.0], [336, 76, 0.92], [224, 256, 1.08],
      [442, 290, 0.88], [104, 412, 0.95], [352, 434, 1.0],
    ];
    for (const [cx, cy, sc] of clusters) {
      // Fine vine tendrils
      g.strokeStyle = 'rgba(104,126,90,0.68)';
      g.lineWidth = 2.2 * sc;
      g.beginPath();
      g.moveTo(cx - 34 * sc, cy + 28 * sc);
      g.quadraticCurveTo(cx, cy, cx + 36 * sc, cy - 26 * sc);
      g.stroke();
      // Pointed botanical leaves with center veins
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + rand() * 0.35;
        const lx = cx + cos(a) * 28 * sc;
        const ly = cy + sin(a) * 28 * sc;
        g.save();
        g.translate(lx, ly);
        g.rotate(a);
        g.fillStyle = k % 2 ? leafHex : '#889f78';
        g.beginPath();
        g.ellipse(0, 0, 17 * sc, 6.5 * sc, 0, 0, PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(235,240,224,0.45)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(-12 * sc, 0);
        g.lineTo(12 * sc, 0);
        g.stroke();
        g.restore();
      }
      drawPainterlyRose(g, cx, cy, 19 * sc, roseHex, '#e9b7ba', '#9a4f56');
      drawPainterlyRose(g, cx + 26 * sc, cy - 18 * sc, 11 * sc, accentHex, '#f6dfb0', '#b88848');
      drawPainterlyRose(g, cx - 22 * sc, cy + 16 * sc, 9.5 * sc, '#d99b9f', '#f2c8cb', '#a55c63');
    }
  }, repeatX, repeatY);
}

export function makeWickerTex(repeatX = 4, repeatY = 3, toneShift = 0) {
  const rand = makeRand(309 + Math.round(toneShift * 97));
  return makeCanvasTex(512, 512, (g, w, h) => {
    const baseR = Math.min(255, Math.max(0, 142 + toneShift * 28));
    const baseG = Math.min(255, Math.max(0, 98 + toneShift * 22));
    const baseB = Math.min(255, Math.max(0, 58 + toneShift * 15));
    g.fillStyle = `rgb(${baseR * 0.58 | 0},${baseG * 0.55 | 0},${baseB * 0.52 | 0})`;
    g.fillRect(0, 0, w, h);

    const rowH = 24;
    const colW = 42;
    for (let row = 0; row < h / rowH; row++) {
      const y = row * rowH;
      const offset = (row % 2) * (colW * 0.5);
      for (let x = -colW; x < w + colW; x += colW) {
        const px = x + offset;
        const v = 0.88 + rand() * 0.22;
        const reedGrad = g.createLinearGradient(px, y, px, y + rowH);
        reedGrad.addColorStop(0, `rgb(${Math.min(255, baseR * 0.72 * v) | 0},${Math.min(255, baseG * 0.68 * v) | 0},${Math.min(255, baseB * 0.62 * v) | 0})`);
        reedGrad.addColorStop(0.35, `rgb(${Math.min(255, baseR * 1.24 * v) | 0},${Math.min(255, baseG * 1.20 * v) | 0},${Math.min(255, baseB * 1.12 * v) | 0})`);
        reedGrad.addColorStop(0.72, `rgb(${Math.min(255, baseR * 1.02 * v) | 0},${Math.min(255, baseG * 0.98 * v) | 0},${Math.min(255, baseB * 0.90 * v) | 0})`);
        reedGrad.addColorStop(1, `rgb(${Math.min(255, baseR * 0.52 * v) | 0},${Math.min(255, baseG * 0.48 * v) | 0},${Math.min(255, baseB * 0.44 * v) | 0})`);
        g.fillStyle = reedGrad;
        g.beginPath();
        g.roundRect(px + 2, y + 2, colW - 4, rowH - 4, 6);
        g.fill();
        // Horizontal fiber striations
        g.strokeStyle = 'rgba(255,238,208,0.18)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(px + 5, y + rowH * 0.38);
        g.lineTo(px + colW - 5, y + rowH * 0.38);
        g.stroke();
        // Vertical shadow where reed tucks under neighbor
        const sideShadow = g.createLinearGradient(px + 2, 0, px + colW - 2, 0);
        sideShadow.addColorStop(0, 'rgba(38,22,10,0.42)');
        sideShadow.addColorStop(0.18, 'rgba(38,22,10,0)');
        sideShadow.addColorStop(0.82, 'rgba(38,22,10,0)');
        sideShadow.addColorStop(1, 'rgba(38,22,10,0.42)');
        g.fillStyle = sideShadow;
        g.fillRect(px + 2, y + 2, colW - 4, rowH - 4);
      }
    }
  }, repeatX, repeatY);
}

export function makeRosePillowTex(embroidered = true) {
  const rand = makeRand(embroidered ? 511 : 522);
  return makeCanvasTex(512, 512, (g, w, h) => {
    const bg = g.createRadialGradient(232, 204, 24, 256, 256, 355);
    bg.addColorStop(0, '#f8f0e2');
    bg.addColorStop(0.72, '#ebe0cc');
    bg.addColorStop(1, '#d3bfa5');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Fine linen cross-weave
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = y % 6 ? 'rgba(255,252,246,0.08)' : 'rgba(115,92,68,0.06)';
      g.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 3) {
      g.fillStyle = x % 6 ? 'rgba(255,252,246,0.06)' : 'rgba(115,92,68,0.05)';
      g.fillRect(x, 0, 1, h);
    }

    // Delicately stitched inner piping frame
    g.strokeStyle = 'rgba(168,136,106,0.52)';
    g.lineWidth = 3.5;
    g.setLineDash([8, 6]);
    g.strokeRect(42, 42, w - 84, h - 84);
    g.setLineDash([]);

    if (embroidered) {
      g.save();
      g.translate(256, 256);
      // Embroidered botanical leaves with needlework veins
      const leaves = [
        [-74, 28, -0.48, 44, 15], [76, 18, 0.45, 44, 15],
        [-52, -62, -1.1, 38, 13], [56, -54, 1.0, 38, 13],
        [-16, 76, 1.5, 36, 13], [30, 68, 1.2, 36, 13],
        [-84, -18, -2.7, 30, 11], [86, -12, 2.8, 30, 11],
      ];
      for (const [lx, ly, rot, rx, ry] of leaves) {
        g.save();
        g.translate(lx, ly);
        g.rotate(rot);
        g.fillStyle = '#687f5a';
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, PI * 2);
        g.fill();
        g.fillStyle = '#8aa177';
        g.beginPath();
        g.ellipse(-4, -3, rx * 0.56, ry * 0.44, 0, 0, PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(235,240,224,0.45)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(-rx * 0.72, 0);
        g.lineTo(rx * 0.72, 0);
        g.stroke();
        g.restore();
      }
      drawPainterlyRose(g, 0, -6, 52, '#c87278', '#e6a5aa', '#96454e');
      drawPainterlyRose(g, -54, 24, 28, '#d58a8f', '#f0bfc2', '#a5525b');
      drawPainterlyRose(g, 54, -26, 26, '#dfa970', '#f5d4a6', '#b87c40');
      drawPainterlyRose(g, 14, 52, 18, '#d7969a', '#f2c8cb', '#a55b62');
      g.restore();
    } else {
      const pts = [[140, 145], [355, 138], [256, 260], [148, 365], [362, 358]];
      for (const [cx, cy] of pts) {
        g.fillStyle = '#7e9570';
        for (let k = 0; k < 5; k++) {
          const a = k * 1.25 + 0.3;
          g.beginPath();
          g.ellipse(cx + cos(a) * 28, cy + sin(a) * 28, 22, 9, a, 0, PI * 2);
          g.fill();
        }
        drawPainterlyRose(g, cx, cy, 24, '#d18b90', '#f1c7ca', '#9f5259');
      }
    }

    for (let i = 0; i < 18000; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.09)' : 'rgba(105,82,58,0.07)';
      g.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }, 1, 1);
}

export function makeSageCabinetTex() {
  const rand = makeRand(612);
  return makeCanvasTex(512, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c2d3b1');
    grad.addColorStop(0.5, '#b6c9a4');
    grad.addColorStop(1, '#a5b893');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    // Authentic distressed French chalk-paint brushwork & aged edges
    for (let i = 0; i < 950; i++) {
      g.fillStyle = i % 2 ? 'rgba(248,243,230,0.12)' : 'rgba(116,138,100,0.10)';
      g.fillRect(rand() * w, rand() * h, 12 + rand() * 44, 2 + rand() * 8);
    }
    // Subtle aged wood rubbing along cabinet edges
    g.strokeStyle = 'rgba(148,128,96,0.28)';
    g.lineWidth = 10;
    g.strokeRect(6, 6, w - 12, h - 12);

    // Hand-painted vertical botanical vines along stiles
    for (const vx of [64, 448]) {
      g.strokeStyle = '#657d56';
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(vx, 18);
      for (let y = 18; y < h - 18; y += 22) {
        g.lineTo(vx + sin(y * 0.045) * 11, y);
      }
      g.stroke();
      for (let y = 44; y < h - 28; y += 54) {
        g.fillStyle = '#6d885d';
        g.beginPath();
        g.ellipse(vx + 16, y, 14, 6, -0.42, 0, PI * 2);
        g.ellipse(vx - 16, y + 18, 14, 6, 0.42, 0, PI * 2);
        g.fill();
        drawPainterlyRose(g, vx + (y % 108 ? 10 : -10), y + 6, 9, '#d68989', '#f2c1c1', '#9c5256');
      }
    }
  }, 1, 1);
}

export function makeFloralPaintingTex() {
  const rand = makeRand(707);
  return makeCanvasTex(1024, 576, (g, w, h) => {
    // Rich Impressionist ochre-cream wall & antique wooden tabletop backdrop
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#dcd28c');
    bg.addColorStop(0.58, '#d4c77f');
    bg.addColorStop(0.68, '#b9a277');
    bg.addColorStop(0.71, '#987c58');
    bg.addColorStop(1, '#7d6242');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Soft oil-on-canvas impasto brushwork + woven canvas texture
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,248,218,0.11)' : 'rgba(118,98,54,0.08)';
      g.save();
      g.translate(rand() * w, rand() * h);
      g.rotate((rand() - 0.5) * 0.6);
      g.fillRect(-20, -4, 18 + rand() * 48, 3 + rand() * 10);
      g.restore();
    }

    // Soft cast shadow under vase on table
    const vSh = g.createRadialGradient(540, 505, 10, 540, 505, 165);
    vSh.addColorStop(0, 'rgba(54,38,22,0.45)');
    vSh.addColorStop(1, 'rgba(54,38,22,0)');
    g.fillStyle = vSh;
    g.fillRect(360, 440, 360, 120);

    // Glazed French stoneware vase with sunlit specular highlight
    const vaseGrad = g.createRadialGradient(488, 412, 16, 512, 438, 115);
    vaseGrad.addColorStop(0, '#faf6ec');
    vaseGrad.addColorStop(0.45, '#dfe3d9');
    vaseGrad.addColorStop(0.85, '#9ea99c');
    vaseGrad.addColorStop(1, '#6f796e');
    g.fillStyle = vaseGrad;
    g.beginPath();
    g.ellipse(512, 438, 86, 98, 0, 0, PI * 2);
    g.fill();
    g.fillStyle = '#ece8dc';
    g.fillRect(472, 324, 80, 34);
    g.fillStyle = 'rgba(255,255,255,0.65)';
    g.beginPath();
    g.ellipse(480, 412, 14, 38, 0.18, 0, PI * 2);
    g.fill();

    // Rich botanical foliage & eucalyptus stems fanning outward
    const leafCols = ['#435f3d', '#58764d', '#6e8d5e', '#344c2f', '#89a375'];
    for (let i = 0; i < 95; i++) {
      const a = -PI * 0.94 + (i / 94) * PI * 0.88 + (rand() - 0.5) * 0.18;
      const dist = 70 + rand() * 235;
      const x = 512 + cos(a) * dist;
      const y = 338 + sin(a) * dist * 0.84;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = leafCols[i % leafCols.length];
      g.beginPath();
      g.ellipse(0, 0, 36 + rand() * 26, 10 + rand() * 8, 0, 0, PI * 2);
      g.fill();
      g.restore();
    }

    // Layered painterly French garden peonies, roses & cream cosmos
    const blooms = [
      [512, 242, 46, '#df826c', '#f7c1aa', '#a64d3c'],
      [406, 266, 42, '#d5747b', '#f4b5ba', '#983f48'],
      [620, 260, 40, '#e29c66', '#fae0b8', '#ad6c38'],
      [456, 168, 38, '#f1e7cf', '#fffaf0', '#bfa87e'],
      [572, 174, 36, '#d27c84', '#f2bbc1', '#95434d'],
      [332, 300, 32, '#e8c872', '#faf0c3', '#b3903d'],
      [692, 294, 34, '#db827a', '#f7c2bc', '#9c4a45'],
      [516, 314, 34, '#f3e3be', '#ffffff', '#bfa36f'],
      [374, 202, 28, '#ae94ba', '#ddd0e6', '#755c82'],
      [646, 208, 28, '#edd080', '#fcf0c7', '#b59442'],
      [464, 284, 26, '#e69b8e', '#fad2ca', '#ac6056'],
      [564, 286, 24, '#e9b77c', '#fae1be', '#b27f44'],
    ];
    for (const [bx, by, r, c1, c2, c3] of blooms) {
      drawPainterlyRose(g, bx, by, r, c1, c2, c3);
    }

    // Subtle canvas linen grain overlay
    for (let y = 0; y < h; y += 4) {
      g.fillStyle = 'rgba(255,250,238,0.035)';
      g.fillRect(0, y, w, 1);
    }
  }, 1, 1);
}

export function makeCeramicPlateTex(variant = 0) {
  return makeCanvasTex(512, 512, (g, w, h) => {
    const bg = g.createRadialGradient(240, 232, 20, 256, 256, 256);
    if (variant === 0) {
      bg.addColorStop(0, '#ebd08e');
      bg.addColorStop(0.76, '#d7b064');
      bg.addColorStop(1, '#b68c43');
    } else {
      bg.addColorStop(0, '#faf5ea');
      bg.addColorStop(0.78, '#ede4d2');
      bg.addColorStop(1, '#cfc2ad');
    }
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = variant === 0 ? '#8d622c' : '#7a8e9c';
    g.lineWidth = 14;
    g.beginPath();
    g.arc(256, 256, 220, 0, PI * 2);
    g.stroke();
    g.lineWidth = 4;
    g.beginPath();
    g.arc(256, 256, 178, 0, PI * 2);
    g.stroke();
    // Delicate floral rim dots
    g.fillStyle = variant === 0 ? '#a36e33' : '#8da0ad';
    for (let i = 0; i < 24; i++) {
      const a = (i * PI) / 12;
      g.beginPath();
      g.arc(256 + cos(a) * 198, 256 + sin(a) * 198, 5, 0, PI * 2);
      g.fill();
    }
    // Center botanical spray
    g.fillStyle = variant === 0 ? '#657546' : '#6f8760';
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      g.beginPath();
      g.ellipse(256 + cos(a) * 68, 256 + sin(a) * 68, 38, 14, a, 0, PI * 2);
      g.fill();
    }
    drawPainterlyRose(
      g, 256, 256, 44,
      variant === 0 ? '#c66c51' : '#ce858a',
      variant === 0 ? '#e6a588' : '#eebfc2',
      variant === 0 ? '#8c3e2a' : '#964c53',
    );
  }, 1, 1);
}

export function makeLaceRunnerTex() {
  return makeCanvasTex(512, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // Creamy woven linen runner body
    g.fillStyle = '#f5ede0';
    g.fillRect(34, 28, w - 68, h - 56);
    // Scalloped crocheted lace border along edges
    g.fillStyle = '#faf5ec';
    for (let y = 28; y < h - 28; y += 28) {
      g.beginPath();
      g.arc(34, y + 14, 14, 0, PI * 2);
      g.arc(w - 34, y + 14, 14, 0, PI * 2);
      g.fill();
      // Tiny eyelet cutout inside each scallop
      g.clearRect(27, y + 11, 6, 6);
      g.clearRect(w - 33, y + 11, 6, 6);
    }
    for (let x = 36; x < w - 36; x += 28) {
      g.beginPath();
      g.arc(x + 14, 28, 14, 0, PI * 2);
      g.arc(x + 14, h - 28, 14, 0, PI * 2);
      g.fill();
    }
    // Linen thread grain
    for (let y = 32; y < h - 32; y += 4) {
      g.fillStyle = y % 8 ? 'rgba(255,255,255,0.12)' : 'rgba(130,110,88,0.06)';
      g.fillRect(34, y, w - 68, 1);
    }
    // Delicate dusty-blue hemstitch frame & cross-stitch floral ends
    g.strokeStyle = 'rgba(124,148,172,0.68)';
    g.lineWidth = 4;
    g.setLineDash([8, 5]);
    g.strokeRect(58, 56, w - 116, h - 112);
    g.setLineDash([]);
    for (const cy of [158, 866]) {
      g.fillStyle = '#758fa5';
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4;
        g.beginPath();
        g.arc(w / 2 + cos(a) * 42, cy + sin(a) * 32, 10, 0, PI * 2);
        g.fill();
      }
      drawPainterlyRose(g, w / 2, cy, 18, '#c88b8f', '#ebbcc0', '#96565c');
      g.fillStyle = '#748e6c';
      g.beginPath();
      g.ellipse(w / 2 - 72, cy + 8, 28, 9, -0.28, 0, PI * 2);
      g.ellipse(w / 2 + 72, cy + 8, 28, 9, 0.28, 0, PI * 2);
      g.fill();
    }
  }, 1, 1);
}

export function makeBotanicalBookTex() {
  return makeCanvasTex(512, 384, (g, w, h) => {
    g.fillStyle = '#f4ead4';
    g.fillRect(0, 0, w, h);
    // Paper edge vignette & center spine shadow
    const spine = g.createLinearGradient(w / 2 - 30, 0, w / 2 + 30, 0);
    spine.addColorStop(0, 'rgba(130,104,76,0)');
    spine.addColorStop(0.5, 'rgba(98,74,48,0.42)');
    spine.addColorStop(1, 'rgba(130,104,76,0)');
    g.fillStyle = spine;
    g.fillRect(w / 2 - 30, 0, 60, h);
    // Page margin frames
    g.strokeStyle = 'rgba(155,132,102,0.32)';
    g.lineWidth = 2;
    g.strokeRect(24, 24, w / 2 - 42, h - 48);
    g.strokeRect(w / 2 + 18, 24, w / 2 - 42, h - 48);
    // Left page botanical watercolor illustration
    g.strokeStyle = '#677e57';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(126, 312);
    g.quadraticCurveTo(106, 198, 144, 88);
    g.stroke();
    g.fillStyle = '#7a9267';
    for (const [lx, ly, r] of [[98, 232, -0.5], [156, 206, 0.5], [104, 162, -0.4], [160, 144, 0.4]]) {
      g.beginPath();
      g.ellipse(lx, ly, 28, 11, r, 0, PI * 2);
      g.fill();
    }
    drawPainterlyRose(g, 144, 92, 26, '#d08488', '#f0bcc0', '#964951');
    // Right page lavender & antique French botanical caption
    g.strokeStyle = '#718762';
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(384, 282);
    g.quadraticCurveTo(372, 196, 392, 92);
    g.stroke();
    g.fillStyle = '#927ba2';
    for (let y = 86; y < 182; y += 18) {
      g.beginPath();
      g.ellipse(390 + (y % 36 ? 9 : -9), y, 12, 7, 0, 0, PI * 2);
      g.fill();
    }
    g.fillStyle = '#6c5640';
    g.font = 'italic 18px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('Lavandula · Flore', 384, 316);
    g.fillStyle = 'rgba(105,84,62,0.42)';
    for (let y = 328; y < 352; y += 10) g.fillRect(306, y, 156, 2);
  }, 1, 1);
}

export function makeMagazineCoverTex() {
  return makeCanvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#efe0ba';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b99f72';
    g.lineWidth = 4;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#7c9166';
    g.fillRect(22, 84, w - 44, h - 114);
    drawPainterlyRose(g, 128, 186, 48, '#d48a86', '#f2c1be', '#9b504c');
    g.fillStyle = '#5e422c';
    g.font = 'bold italic 44px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('LISETTE', 128, 62);
    g.font = '14px Georgia, serif';
    g.fillText('PRINTEMPS · PARIS', 128, 300);
  }, 1, 1);
}

function makeJacquardShadeTex() {
  return makeCanvasTex(512, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f3dfa8');
    bg.addColorStop(0.35, '#fff4cf');
    bg.addColorStop(0.75, '#fae7b6');
    bg.addColorStop(1, '#e8cf99');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle silk weave texture
    g.fillStyle = 'rgba(182,146,104,0.06)';
    for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h);

    // 6 arched jacquard tapestry panels with baroque scrollwork & tiny floral embroidery
    const panels = 6;
    const pw = w / panels;
    for (let p = 0; p < panels; p++) {
      const cx = (p + 0.5) * pw;
      const x0 = p * pw;

      // Vertical embroidered panel rib seam
      g.fillStyle = 'rgba(122,82,72,0.62)';
      g.fillRect(x0 - 2.5, 0, 5, h);
      g.fillStyle = 'rgba(255,244,218,0.52)';
      g.fillRect(x0 + 2.5, 0, 1.5, h);

      // Symmetrical baroque damask scrollwork inside each panel
      g.save();
      g.translate(cx, h * 0.52);
      g.strokeStyle = 'rgba(128,86,62,0.64)';
      g.lineWidth = 2.6;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(0, -175);
        g.bezierCurveTo(s * 30, -135, s * 36, -65, s * 10, -25);
        g.bezierCurveTo(s * 42, 15, s * 38, 105, s * 14, 155);
        g.bezierCurveTo(s * 28, 182, s * 18, 205, 0, 212);
        g.stroke();

        // Inner curling acanthus scrolls
        g.lineWidth = 1.9;
        g.beginPath();
        g.moveTo(s * 12, -92);
        g.bezierCurveTo(s * 32, -108, s * 36, -72, s * 20, -64);
        g.stroke();
        g.beginPath();
        g.moveTo(s * 14, 34);
        g.bezierCurveTo(s * 36, 12, s * 38, 66, s * 18, 78);
        g.stroke();
      }

      // Delicate embroidered floral rosettes & leaves
      const motifs = [
        [0, -138, 10], [0, -45, 14], [0, 56, 15], [0, 148, 12],
        [-22, -88, 8], [22, -88, 8], [-26, 6, 9], [26, 6, 9], [-22, 105, 9], [22, 105, 9],
      ];
      for (const [mx, my, mr] of motifs) {
        g.fillStyle = 'rgba(154,102,74,0.48)';
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * PI * 2;
          g.beginPath();
          g.ellipse(mx + cos(a) * mr * 0.55, my + sin(a) * mr * 0.55, mr * 0.48, mr * 0.32, a, 0, PI * 2);
          g.fill();
        }
        g.fillStyle = 'rgba(112,72,56,0.58)';
        g.beginPath();
        g.arc(mx, my, mr * 0.24, 0, PI * 2);
        g.fill();
      }
      g.restore();
    }

    // Top & bottom embroidered scalloped lace border bands
    g.strokeStyle = 'rgba(156,112,92,0.46)';
    g.lineWidth = 2;
    g.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const y = h - 24 + sin((x / w) * panels * PI * 2) * 8;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }, 1, 1);
}

function makeLaceTrimTex() {
  return makeCanvasTex(512, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const scallops = 18;
    const sw = w / scallops;
    // Translucent blush-pink embroidered tulle ruffle
    g.fillStyle = 'rgba(232,190,192,0.62)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w, 0);
    g.lineTo(w, h * 0.62);
    for (let i = scallops - 1; i >= 0; i--) {
      const cx = (i + 0.5) * sw;
      g.quadraticCurveTo(cx, h * 0.98, i * sw, h * 0.62);
    }
    g.closePath();
    g.fill();

    // Fine cream-blush embroidered lace netting & scalloped floral border
    g.strokeStyle = 'rgba(255,238,236,0.82)';
    g.lineWidth = 1.8;
    for (let i = 0; i < scallops; i++) {
      const cx = (i + 0.5) * sw;
      g.beginPath();
      g.arc(cx, h * 0.62, sw * 0.44, 0, PI);
      g.stroke();
      g.fillStyle = 'rgba(255,244,242,0.75)';
      g.beginPath();
      g.arc(cx, h * 0.52, 4.5, 0, PI * 2);
      g.fill();
      g.fillStyle = 'rgba(198,144,148,0.45)';
      g.beginPath();
      g.arc(cx, h * 0.3, 3.2, 0, PI * 2);
      g.fill();
    }
    // Delicate upper ruched gathering band
    g.fillStyle = 'rgba(222,174,178,0.78)';
    g.fillRect(0, 0, w, 16);
  }, 1, 1);
}

function makeLaceDoilyTex() {
  return makeCanvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;

    // Sheer outer organza ruffled skirt
    const rad = g.createRadialGradient(cx, cy, 40, cx, cy, 246);
    rad.addColorStop(0, 'rgba(255,250,246,0.85)');
    rad.addColorStop(0.62, 'rgba(252,244,240,0.68)');
    rad.addColorStop(0.88, 'rgba(248,236,234,0.46)');
    rad.addColorStop(1, 'rgba(248,236,234,0)');
    g.fillStyle = rad;
    g.beginPath();
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * PI * 2;
      const r = 228 + sin(a * 24) * 16 + cos(a * 12) * 5;
      const x = cx + cos(a) * r;
      const y = cy + sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fill();

    // Embroidered white lace petal rings & scalloped edge
    g.strokeStyle = 'rgba(255,253,250,0.86)';
    g.lineWidth = 2.2;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * PI * 2;
      const px = cx + cos(a) * 195;
      const py = cy + sin(a) * 195;
      g.beginPath();
      g.arc(px, py, 20, a - 1.1, a + 1.1);
      g.stroke();
      g.fillStyle = 'rgba(255,252,250,0.75)';
      g.beginPath();
      g.arc(cx + cos(a) * 162, cy + sin(a) * 162, 5, 0, PI * 2);
      g.fill();
    }
  }, 1, 1);
}

function makePearlCeramicTex() {
  const rand = makeRand(911);
  return makeCanvasTex(512, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#f7f1e7');
    bg.addColorStop(0.35, '#ece2d5');
    bg.addColorStop(0.68, '#f6efe4');
    bg.addColorStop(1, '#e5d8c8');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    // Subtle pearlescent hand-thrown glaze vertical luster bands
    for (let i = 0; i < 180; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,253,248,0.14)' : 'rgba(188,170,152,0.08)';
      g.fillRect(rand() * w, 0, 3 + rand() * 15, h);
    }
    for (let y = 0; y < h; y += 6) {
      g.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(164,146,128,0.05)';
      g.fillRect(0, y, w, 2);
    }
  }, 1, 1);
}

function makeTulipPetalTex() {
  return makeCanvasTex(256, 256, (g, w, h) => {
    // Authentic pink-to-ivory gradient double tulip petal (creamy base -> blush rose -> pale frosted rim)
    const bg = g.createLinearGradient(0, h, 0, 0);
    bg.addColorStop(0, '#fff7e8');
    bg.addColorStop(0.22, '#fce1e8');
    bg.addColorStop(0.55, '#f295b1');
    bg.addColorStop(0.84, '#e56f94');
    bg.addColorStop(0.95, '#f9c8d8');
    bg.addColorStop(1, '#fff2f6');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle botanical veins radiating from petal base to tip
    for (let i = -8; i <= 8; i++) {
      const xBase = w * 0.5 + i * 7;
      const xTip = w * 0.5 + i * 14.5;
      g.strokeStyle = i % 2 === 0 ? 'rgba(202,68,112,0.16)' : 'rgba(255,244,248,0.28)';
      g.lineWidth = i % 3 === 0 ? 1.8 : 1.1;
      g.beginPath();
      g.moveTo(xBase, h);
      g.quadraticCurveTo((xBase + xTip) * 0.5 + i * 2.5, h * 0.5, xTip, 4);
      g.stroke();
    }
    // Soft translucent highlight along outer edges
    const edgeL = g.createLinearGradient(0, 0, 36, 0);
    edgeL.addColorStop(0, 'rgba(255,246,250,0.65)');
    edgeL.addColorStop(1, 'rgba(255,246,250,0)');
    g.fillStyle = edgeL;
    g.fillRect(0, 0, 36, h);
    const edgeR = g.createLinearGradient(w, 0, w - 36, 0);
    edgeR.addColorStop(0, 'rgba(255,246,250,0.65)');
    edgeR.addColorStop(1, 'rgba(255,246,250,0)');
    g.fillStyle = edgeR;
    g.fillRect(w - 36, 0, 36, h);
  }, 1, 1);
}

function makeBoneChinaTex() {
  return makeCanvasTex(512, 256, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#c4325e');
    bg.addColorStop(0.48, '#ae204a');
    bg.addColorStop(1, '#8c1539');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Delicate white botanical toile / floral etching (vintage English/French bone china)
    g.strokeStyle = 'rgba(255,232,240,0.46)';
    g.fillStyle = 'rgba(255,236,242,0.28)';
    g.lineWidth = 1.6;
    for (let x = 28; x < w; x += 64) {
      g.beginPath();
      g.moveTo(x, h - 22);
      g.bezierCurveTo(x - 16, h * 0.68, x + 18, h * 0.36, x - 4, 28);
      g.stroke();
      for (const [dx, dy, r] of [[-12, -32, 11], [14, -12, 12], [-10, 18, 10], [12, 42, 9]]) {
        g.beginPath();
        g.ellipse(x + dx, h * 0.5 + dy, r, r * 0.55, dx > 0 ? -0.45 : 0.45, 0, PI * 2);
        g.fill();
        g.stroke();
      }
      // Tiny white floral rosette
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * PI * 2;
        g.beginPath();
        g.arc(x + cos(a) * 7, h * 0.42 + sin(a) * 7, 3.8, 0, PI * 2);
        g.fill();
      }
    }
    // Fine 24K gold rim filigree band at top & foot
    g.fillStyle = '#e8c474';
    g.fillRect(0, 0, w, 10);
    g.fillRect(0, h - 8, w, 8);
  }, 1, 1);
}

// ── 3D High-Detail French Country Builders ──

function buildCherubFigure(parent, porcelainMat, blushMat, wingMat, pose = 'climb') {
  const ch = new T.Group();
  parent.add(ch);
  // Sculpted ivory porcelain cherub body
  const torso = new T.Mesh(new T.SphereGeometry(0.032, 14, 12), porcelainMat);
  torso.scale.set(0.85, 1.28, 0.78);
  torso.position.set(0, 0.085, 0);
  ch.add(torso);
  // Draped blush-ivory cherub waist cloth
  const sash = new T.Mesh(new T.TorusGeometry(0.026, 0.011, 8, 16), blushMat);
  sash.rotation.x = PI / 2 + 0.25;
  sash.position.set(0, 0.062, 0.004);
  ch.add(sash);
  // Cherub head with rosy cheeks & curled ringlets
  const head = new T.Mesh(new T.SphereGeometry(0.028, 14, 12), porcelainMat);
  head.position.set(0, 0.145, 0.006);
  ch.add(head);
  for (let i = 0; i < 7; i++) {
    const a = -0.9 + (i / 6) * 1.8;
    const curl = new T.Mesh(new T.SphereGeometry(0.011, 8, 8), blushMat);
    curl.position.set(sin(a) * 0.023, 0.162 + cos(a) * 0.008, -0.006 + cos(a) * 0.008);
    ch.add(curl);
  }
  // Sculpted feathered angel wings (curved tapered blades)
  const wingShape = new T.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.025, 0.035, 0.068, 0.042, 0.088, 0.012);
  wingShape.bezierCurveTo(0.072, -0.014, 0.048, -0.028, 0.012, -0.022);
  wingShape.closePath();
  const wingGeo = new T.ExtrudeGeometry(wingShape, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
  for (const s of [-1, 1]) {
    const wMesh = new T.Mesh(wingGeo, wingMat);
    wMesh.position.set(s * 0.014, 0.112, -0.016);
    wMesh.scale.x = s;
    wMesh.rotation.y = s * -0.52;
    wMesh.rotation.z = s * 0.18;
    ch.add(wMesh);
  }
  // Posed arms & legs
  const limb = (pts, r = 0.01) => {
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 10, r, 8), porcelainMat);
    ch.add(m);
  };
  if (pose === 'climb') {
    limb([[-0.02, 0.112, 0], [-0.042, 0.128, 0.025], [-0.018, 0.155, 0.042]], 0.009);
    limb([[0.02, 0.112, 0], [0.042, 0.122, 0.028], [0.02, 0.145, 0.046]], 0.009);
    limb([[-0.016, 0.055, 0], [-0.028, 0.024, 0.018], [-0.018, -0.004, 0.01]], 0.011);
    limb([[0.016, 0.055, 0], [0.028, 0.032, 0.026], [0.022, 0.005, 0.032]], 0.011);
  } else {
    limb([[-0.022, 0.11, 0], [-0.042, 0.095, 0.024], [-0.028, 0.075, 0.038]], 0.009);
    limb([[0.022, 0.11, 0], [0.044, 0.104, 0.02], [0.032, 0.088, 0.036]], 0.009);
    limb([[-0.016, 0.055, 0], [-0.024, 0.044, 0.036], [-0.018, 0.01, 0.048]], 0.011);
    limb([[0.016, 0.055, 0], [0.026, 0.048, 0.038], [0.02, 0.012, 0.05]], 0.011);
  }
  return ch;
}

function buildPrincessCherubLamp(hearth, { group, mesh, ball, oval, cylinder, glow, point }) {
  const lamp = group(hearth, -1.20, 2.42, 0.50);

  // 1. Sheer ruffled white lace doily mat underneath the base
  const doilyTex = makeLaceDoilyTex();
  const doilyGeo = new T.CircleGeometry(0.24, 48);
  doilyGeo.rotateX(-PI / 2);
  const dPos = doilyGeo.attributes.position;
  for (let i = 0; i < dPos.count; i++) {
    const x = dPos.getX(i);
    const z = dPos.getZ(i);
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    if (r > 0.11) {
      const k = (r - 0.11) / 0.13;
      dPos.setY(i, 0.004 + (0.011 * k) * (0.5 + 0.5 * sin(a * 22)));
    } else {
      dPos.setY(i, 0.004);
    }
  }
  doilyGeo.computeVertexNormals();
  const doilyMat = new T.MeshStandardMaterial({
    map: doilyTex,
    transparent: true,
    alphaTest: 0.05,
    roughness: 0.92,
    side: T.DoubleSide,
    depthWrite: false,
  });
  mesh(lamp, doilyGeo, doilyMat, 0, 0, 0, 1, 1, 1, false);

  // 2. Sculpted cream-blush Rococo ceramic base & column + 2 angel cherubs
  const pearlTex = makePearlCeramicTex();
  const porcelainMat = new T.MeshStandardMaterial({
    color: '#f8efe6',
    map: pearlTex,
    bumpMap: pearlTex,
    bumpScale: 0.007,
    roughness: 0.28,
    metalness: 0.03,
  });
  const blushPorcelainMat = new T.MeshStandardMaterial({
    color: '#ecd4d2',
    map: pearlTex,
    roughness: 0.34,
    metalness: 0.03,
  });
  const wingMat = new T.MeshStandardMaterial({
    color: '#e6d8d4',
    roughness: 0.42,
    metalness: 0.04,
  });
  const antiqueGold = new T.MeshStandardMaterial({
    color: '#c9a66b',
    roughness: 0.3,
    metalness: 0.72,
  });

  const basePts = [
    [0.01, 0], [0.142, 0.002], [0.148, 0.022], [0.128, 0.046],
    [0.105, 0.072], [0.095, 0.095], [0.068, 0.118], [0.046, 0.145],
    [0.034, 0.215], [0.044, 0.285], [0.056, 0.335], [0.042, 0.375],
    [0.034, 0.425], [0.022, 0.465],
  ].map(([x, y]) => new T.Vector2(x, y));
  const pedMesh = mesh(lamp, new T.LatheGeometry(basePts, 32), porcelainMat, 0, 0.005, 0);
  pedMesh.castShadow = pedMesh.receiveShadow = true;

  // Delicate rococo blush scroll collar rings & gold accents on base
  for (const [ry, rr, matRef] of [[0.034, 0.138, blushPorcelainMat], [0.092, 0.098, antiqueGold], [0.335, 0.055, antiqueGold]]) {
    const ring = new T.Mesh(new T.TorusGeometry(rr, 0.008, 10, 28), matRef);
    ring.rotation.x = PI / 2;
    ring.position.y = ry;
    lamp.add(ring);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2;
    oval(lamp, blushPorcelainMat, cos(a) * 0.125, 0.044, sin(a) * 0.125, 0.032, 0.024, 0.026);
  }

  // Two carved ceramic cherubs: left cherub embracing column, right cherub seated on scroll
  const leftCherub = buildCherubFigure(lamp, porcelainMat, blushPorcelainMat, wingMat, 'climb');
  leftCherub.position.set(-0.055, 0.135, 0.032);
  leftCherub.rotation.y = 0.72;
  leftCherub.rotation.z = -0.14;
  leftCherub.scale.setScalar(1.02);

  const rightCherub = buildCherubFigure(lamp, porcelainMat, blushPorcelainMat, wingMat, 'sit');
  rightCherub.position.set(0.068, 0.065, 0.055);
  rightCherub.rotation.y = -0.35;
  rightCherub.scale.setScalar(0.96);

  // 3. Domed 6-lobed scalloped Victorian jacquard embroidered lampshade
  const jacquardTex = makeJacquardShadeTex();
  const shadeMat = new T.MeshStandardMaterial({
    map: jacquardTex,
    bumpMap: jacquardTex,
    bumpScale: 0.011,
    emissiveMap: jacquardTex,
    emissive: new T.Color('#ffd48c'),
    emissiveIntensity: 0.42,
    roughness: 0.84,
    metalness: 0,
    side: T.DoubleSide,
  });

  const segU = 48;
  const segV = 18;
  const domeGeo = new T.CylinderGeometry(1, 1, 1, segU, segV, true);
  const pos = domeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x0 = pos.getX(i);
    const z0 = pos.getZ(i);
    const y0 = pos.getY(i); // +0.5 (top) to -0.5 (bottom)
    const v = 0.5 - y0; // 0 = top neck, 1 = bottom scalloped hem
    const a = Math.atan2(z0, x0);
    // Curved Victorian bell dome profile with 6 subtle vertical ribs & scalloped hem
    const bellR = 0.072 + 0.168 * Math.pow(sin(v * PI * 0.64), 0.72);
    const rib = 1 + 0.028 * cos(a * 6) * sin(v * PI * 0.85);
    const r = bellR * rib;
    const scallopDrop = v > 0.72 ? ((v - 0.72) / 0.28) * 0.022 * (0.5 - 0.5 * cos(a * 6)) : 0;
    const y = 0.715 - v * 0.265 - scallopDrop;
    pos.setXYZ(i, cos(a) * r, y, sin(a) * r);
  }
  domeGeo.computeVertexNormals();
  mesh(lamp, domeGeo, shadeMat, 0, 0, 0);

  // Flared finely-pleated silk crown collar above the neck
  const crownGeo = new T.CylinderGeometry(0.105, 0.072, 0.068, 36, 4, true);
  const cPos = crownGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    const z = cPos.getZ(i);
    const y = cPos.getY(i);
    const a = Math.atan2(z, x);
    const r = Math.hypot(x, z) * (1 + 0.045 * sin(a * 24));
    cPos.setXYZ(i, cos(a) * r, y, sin(a) * r);
  }
  crownGeo.computeVertexNormals();
  mesh(lamp, crownGeo, shadeMat, 0, 0.746, 0);

  // Dark plum-brown satin ribbon band & sculpted bow at the cinched crown neck
  const bowMat = new T.MeshStandardMaterial({ color: '#452a38', roughness: 0.38, metalness: 0.08 });
  const neckBand = new T.Mesh(new T.TorusGeometry(0.075, 0.0095, 8, 28), bowMat);
  neckBand.rotation.x = PI / 2;
  neckBand.position.y = 0.713;
  lamp.add(neckBand);
  const bowGrp = group(lamp, 0, 0.706, 0.088);
  ball(bowGrp, bowMat, 0, 0, 0.008, 0.015);
  for (const s of [-1, 1]) {
    const lp = oval(bowGrp, bowMat, s * 0.044, 0.005, 0.004, 0.044, 0.022, 0.012);
    lp.rotation.z = s * -0.20;
    lp.rotation.y = s * -0.22;
    const tl = oval(bowGrp, bowMat, s * 0.028, -0.042, 0.012, 0.013, 0.044, 0.005);
    tl.rotation.z = s * 0.34;
  }

  // 4. Scalloped blush-pink lace ruffle skirt around the bottom hem
  const laceTrimTex = makeLaceTrimTex();
  const ruffleMat = new T.MeshStandardMaterial({
    map: laceTrimTex,
    transparent: true,
    alphaTest: 0.08,
    emissive: new T.Color('#f7c6b4'),
    emissiveIntensity: 0.16,
    roughness: 0.9,
    side: T.DoubleSide,
  });
  const rufGeo = new T.CylinderGeometry(0.232, 0.258, 0.072, 48, 3, true);
  const rPos = rufGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i);
    const z = rPos.getZ(i);
    const y = rPos.getY(i);
    const a = Math.atan2(z, x);
    const v = 0.5 - y / 0.072;
    const scallopDrop = 0.022 * (0.5 - 0.5 * cos(a * 6));
    const waveR = Math.hypot(x, z) + 0.012 * sin(a * 18) * v;
    rPos.setXYZ(i, cos(a) * waveR, y - scallopDrop, sin(a) * waveR);
  }
  rufGeo.computeVertexNormals();
  mesh(lamp, rufGeo, ruffleMat, 0, 0.432, 0, 1, 1, 1, false);

  // 5. 28 dangling translucent champagne-pearl & crystal bead tassels
  const beadMat = new T.MeshStandardMaterial({
    color: '#fff3da',
    emissive: '#ffcf80',
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.18,
  });
  const beadGeo = new T.SphereGeometry(0.0072, 8, 8);
  const dropGeo = new T.SphereGeometry(0.0095, 8, 8);
  dropGeo.scale(0.82, 1.38, 0.82);
  const threadGeo = new T.CylinderGeometry(0.0014, 0.0014, 0.068, 5);
  const tasselCount = 28;
  for (let i = 0; i < tasselCount; i++) {
    const a = (i / tasselCount) * PI * 2;
    const r = 0.232 * (1 + 0.022 * cos(a * 6));
    const scallopDrop = 0.022 * (0.5 - 0.5 * cos(a * 6));
    const tx = cos(a) * r;
    const tz = sin(a) * r;
    const topY = 0.436 - scallopDrop;
    const lenVar = 0.056 + 0.016 * (0.5 + 0.5 * sin(i * 1.7));
    const th = new T.Mesh(threadGeo, antiqueGold);
    th.position.set(tx, topY - lenVar * 0.5, tz);
    th.scale.y = lenVar / 0.068;
    lamp.add(th);
    for (let b = 0; b < 3; b++) {
      const bm = new T.Mesh(b === 2 ? dropGeo : beadGeo, beadMat);
      bm.position.set(tx, topY - lenVar * (0.28 + b * 0.34), tz);
      lamp.add(bm);
    }
  }

  // Warm inner glowing bulb + subtle local point light & soft warm halo
  ball(lamp, new T.MeshBasicMaterial({ color: '#fff2cc' }), 0, 0.55, 0, 0.042);
  const mantelLampGlow = glow(lamp, 0, 0.53, 0.15, 0.72, '#ffd690');
  const mantelLampPoint = point(hearth, '#ffce80', 2.4, -1.20, 2.94, 0.58, 2.6);

  return { lamp, pleatMat: shadeMat, mantelLampGlow, mantelLampPoint };
}

function createTulipPetalGeo() {
  // Sculpted spoon-cupped 3D tulip petal with natural upward taper & delicate curled tip
  const geo = new T.PlaneGeometry(1, 1, 6, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2; // -1..+1 across width
    const v = pos.getY(i) + 0.5; // 0 (base) .. 1 (tip)
    const widthProfile = sin(v * PI * 0.88 + 0.12) * (1 - 0.18 * v * v);
    const x = u * 0.028 * widthProfile;
    const y = v * 0.072;
    const cup = (1 - u * u) * 0.015 * sin(v * PI);
    const curl = Math.pow(v, 2.4) * 0.012 - Math.pow(v, 4) * 0.008;
    const ruffle = v > 0.72 ? sin(u * 4.5) * 0.0025 * ((v - 0.72) / 0.28) : 0;
    const z = cup + curl + ruffle;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildDoubleTulip(parent, petalGeo, petalMat, budMat, stamenMat, openness = 0.65, scale = 1) {
  const bloom = new T.Group();
  parent.add(bloom);
  // Inner cupped whorl (5 petals)
  const innerCount = 5;
  for (let i = 0; i < innerCount; i++) {
    const a = (i / innerCount) * PI * 2;
    const p = new T.Mesh(petalGeo, budMat);
    p.rotation.order = 'YXZ';
    p.rotation.y = a;
    p.rotation.x = 0.16 + openness * 0.22;
    p.position.set(sin(a) * 0.006, 0, cos(a) * 0.006);
    p.scale.set(0.88, 0.92, 0.9);
    bloom.add(p);
  }
  // Outer lush double-tulip whorl (6 staggered ruffled petals)
  const outerCount = 6;
  for (let i = 0; i < outerCount; i++) {
    const a = ((i + 0.5) / outerCount) * PI * 2;
    const p = new T.Mesh(petalGeo, petalMat);
    p.rotation.order = 'YXZ';
    p.rotation.y = a;
    p.rotation.x = 0.30 + openness * 0.34;
    p.position.set(sin(a) * 0.011, -0.003, cos(a) * 0.011);
    p.scale.set(1.04, 1.0, 1.0);
    bloom.add(p);
  }
  // Golden-amber botanical stamen cluster visible inside open blooms
  if (openness > 0.45) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      const st = new T.Mesh(new T.CylinderGeometry(0.0022, 0.0016, 0.024, 5), stamenMat);
      st.position.set(cos(a) * 0.006, 0.024, sin(a) * 0.006);
      st.rotation.z = cos(a) * -0.18;
      st.rotation.x = sin(a) * 0.18;
      bloom.add(st);
    }
  }
  bloom.scale.setScalar(scale);
  return bloom;
}

function buildTulipPitcherAndTeacup(hearth, { group, mesh, ball, tube }) {
  const mantelRight = group(hearth, 0, 2.42, 0);

  // ── A. Pearlescent Cream-White Ceramic Pitcher Vase with Beaded Handle ──
  const pitcherGrp = group(mantelRight, 1.04, 0, 0.49);
  const pearlTex = makePearlCeramicTex();
  const pearlPitcherMat = new T.MeshStandardMaterial({
    color: '#f8f2e8',
    map: pearlTex,
    bumpMap: pearlTex,
    bumpScale: 0.005,
    roughness: 0.15,
    metalness: 0.05,
  });

  // Plump round pitcher belly + subtly collared cylindrical neck + pinched pouring spout on +X
  const pPts = [
    [0.01, 0], [0.088, 0.002], [0.118, 0.032], [0.136, 0.085],
    [0.138, 0.145], [0.112, 0.205], [0.078, 0.242], [0.082, 0.254],
    [0.080, 0.345], [0.086, 0.376], [0.074, 0.382], [0.068, 0.335],
  ].map(([x, y]) => new T.Vector2(x, y));
  const pitcherGeo = new T.LatheGeometry(pPts, 36);
  const pp = pitcherGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i);
    const y = pp.getY(i);
    const z = pp.getZ(i);
    if (y > 0.31 && x > 0.03) {
      const lipFactor = ((y - 0.31) / 0.072) * Math.max(0, 1 - Math.abs(z) / 0.048);
      pp.setX(i, x + 0.026 * lipFactor);
      pp.setY(i, y + 0.008 * lipFactor);
    }
  }
  pitcherGeo.computeVertexNormals();
  mesh(pitcherGrp, pitcherGeo, pearlPitcherMat, 0, 0, 0);

  // Dark shadowed interior water cavity
  const waterDisc = new T.Mesh(new T.CircleGeometry(0.072, 20), new T.MeshBasicMaterial({ color: '#273422' }));
  waterDisc.rotation.x = -PI / 2;
  waterDisc.position.y = 0.32;
  pitcherGrp.add(waterDisc);

  // Signature sculpted beaded/bubbled C-handle on the left side (matching reference photo!)
  const handleCurve = new T.CatmullRomCurve3([
    new T.Vector3(-0.078, 0.352, 0),
    new T.Vector3(-0.152, 0.358, 0),
    new T.Vector3(-0.172, 0.295, 0),
    new T.Vector3(-0.142, 0.232, 0),
    new T.Vector3(-0.098, 0.205, 0),
  ]);
  mesh(pitcherGrp, new T.TubeGeometry(handleCurve, 20, 0.013, 10), pearlPitcherMat, 0, 0, 0);
  for (let i = 1; i <= 7; i++) {
    const pt = handleCurve.getPoint(i / 8);
    ball(pitcherGrp, pearlPitcherMat, pt.x, pt.y, pt.z, 0.021 + (i === 3 || i === 4 ? 0.004 : 0));
  }

  // ── B. 14 Realistic Pink-to-White Gradient Double Tulips + Lush Curved Emerald Leaves ──
  const petalTex = makeTulipPetalTex();
  const petalGeo = createTulipPetalGeo();
  const petalMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: petalTex,
    bumpMap: petalTex,
    bumpScale: 0.004,
    roughness: 0.44,
    metalness: 0,
    side: T.DoubleSide,
  });
  const paleBudMat = new T.MeshStandardMaterial({
    color: '#fff4f5',
    map: petalTex,
    roughness: 0.48,
    side: T.DoubleSide,
  });
  const stamenMat = new T.MeshStandardMaterial({
    color: '#f2b838',
    emissive: '#d67e20',
    emissiveIntensity: 0.14,
    roughness: 0.65,
  });
  const stemMat = new T.MeshStandardMaterial({ color: '#4f7a3d', roughness: 0.56 });
  const leafMat = new T.MeshStandardMaterial({ color: '#467236', roughness: 0.52, side: T.DoubleSide });

  // Staggered botanical bouquet layout inspired directly by the reference photo:
  // [tipX, tipY, tipZ, openAmt, tiltX, tiltZ, scale, paleBud]
  const tulipSpecs = [
    [-0.14, 0.69, -0.02, 0.20, 0.08, 0.22, 0.88, true],   // Tall pale blush bud upper-left
    [0.04, 0.68, -0.04, 0.26, -0.05, -0.10, 0.92, true],  // Tall creamy-pink bud upper-center
    [-0.06, 0.63, 0.01, 0.68, 0.18, 0.12, 1.06, false],   // Full double pink mid-upper left
    [0.12, 0.64, -0.01, 0.64, 0.12, -0.26, 1.08, false],  // Lush pink upper-right
    [0.20, 0.59, 0.03, 0.52, 0.22, -0.45, 0.98, false],   // Soft leaning right-upper bloom
    [-0.15, 0.55, 0.04, 0.72, 0.34, 0.42, 1.04, false],   // Cascading left-mid pink tulip
    [-0.03, 0.57, 0.06, 0.74, 0.36, 0.05, 1.08, false],   // Prominent center-front pink tulip
    [0.06, 0.56, 0.05, 0.70, 0.32, -0.16, 1.02, false],   // Center-right full double tulip
    [-0.09, 0.50, 0.10, 0.84, 0.68, 0.24, 1.06, false],   // Open front-left showing golden stamen!
    [-0.01, 0.46, 0.12, 0.88, 0.78, -0.06, 1.08, false],  // Open front-center showing golden stamen!
    [0.07, 0.49, 0.09, 0.80, 0.62, -0.28, 0.96, false],   // Open front-right bloom
    [-0.21, 0.45, 0.08, 0.66, 0.45, 0.96, 1.02, false],   // Gracefully drooping lower-left tulip
    [-0.13, 0.43, 0.11, 0.72, 0.55, 0.66, 0.98, false],   // Lower-left nodding tulip
    [0.23, 0.42, 0.07, 0.64, 0.32, -1.26, 1.04, false],   // Signature graceful nodding right tulip!
  ];

  for (let i = 0; i < tulipSpecs.length; i++) {
    const [tx, ty, tz, openAmt, rx, rz, sc, isPale] = tulipSpecs[i];
    const baseX = tx * 0.22;
    const baseZ = tz * 0.22;
    const midX = tx * 0.56;
    const midY = 0.34 + (ty - 0.34) * 0.58 + (Math.abs(tx) > 0.16 ? 0.055 : 0.015);
    const midZ = tz * 0.55;
    tube(pitcherGrp, stemMat, [[baseX, 0.31, baseZ], [midX, midY, midZ], [tx, ty, tz]], 0.0052);
    const bl = buildDoubleTulip(pitcherGrp, petalGeo, petalMat, isPale ? paleBudMat : petalMat, stamenMat, openAmt, sc);
    bl.position.set(tx, ty, tz);
    bl.rotation.set(rx, i * 0.7, rz);
  }

  // 7 curved sheathing emerald tulip leaves emerging from pitcher mouth
  const leafGeo = new T.PlaneGeometry(1, 1, 3, 7);
  const lPos = leafGeo.attributes.position;
  for (let i = 0; i < lPos.count; i++) {
    const u = lPos.getX(i) * 2;
    const v = lPos.getY(i) + 0.5;
    const wProf = sin(v * PI * 0.92 + 0.08) * (1 - 0.35 * v);
    lPos.setXYZ(i, u * 0.022 * wProf, v * 0.23, Math.pow(v, 2) * 0.06 + (1 - u * u) * 0.008);
  }
  leafGeo.computeVertexNormals();
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2 + 0.35;
    const lf = new T.Mesh(leafGeo, leafMat);
    lf.position.set(cos(a) * 0.032, 0.33, sin(a) * 0.032);
    lf.rotation.order = 'YXZ';
    lf.rotation.y = a;
    lf.rotation.x = 0.22 + (i % 3) * 0.12;
    pitcherGrp.add(lf);
  }

  // ── C. Vintage Rose-Crimson Gold-Rim Bone China Teacup & Matching Saucer ──
  const cupGrp = group(mantelRight, 1.44, 0, 0.57);
  const chinaTex = makeBoneChinaTex();
  const roseChinaMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: chinaTex,
    roughness: 0.14,
    metalness: 0.05,
  });
  const ivoryChinaMat = new T.MeshStandardMaterial({
    color: '#faf4ea',
    roughness: 0.16,
    metalness: 0.03,
  });
  const goldRimMat = new T.MeshStandardMaterial({
    color: '#e5be68',
    roughness: 0.22,
    metalness: 0.85,
  });

  // Saucer (curved plate with rose-crimson glaze & gold rim)
  const saucerPts = [
    [0.01, 0], [0.056, 0.001], [0.072, 0.007], [0.118, 0.021], [0.122, 0.025], [0.114, 0.026], [0.064, 0.011], [0.01, 0.009],
  ].map(([x, y]) => new T.Vector2(x, y));
  mesh(cupGrp, new T.LatheGeometry(saucerPts, 32), roseChinaMat, 0, 0, 0);
  const saucerRim = new T.Mesh(new T.TorusGeometry(0.118, 0.0028, 8, 32), goldRimMat);
  saucerRim.rotation.x = PI / 2;
  saucerRim.position.y = 0.024;
  cupGrp.add(saucerRim);

  // Teacup exterior (rose-crimson floral bone china) + glossy ivory interior + gold rim + dainty handle
  const cupOutPts = [
    [0.01, 0.011], [0.044, 0.012], [0.054, 0.028], [0.066, 0.068], [0.071, 0.106], [0.068, 0.108],
  ].map(([x, y]) => new T.Vector2(x, y));
  mesh(cupGrp, new T.LatheGeometry(cupOutPts, 32), roseChinaMat, 0, 0, 0);
  const cupInPts = [
    [0.066, 0.106], [0.061, 0.066], [0.048, 0.028], [0.01, 0.018],
  ].map(([x, y]) => new T.Vector2(x, y));
  const cupInMat = ivoryChinaMat.clone();
  cupInMat.side = T.DoubleSide;
  mesh(cupGrp, new T.LatheGeometry(cupInPts, 28), cupInMat, 0, 0, 0);
  const cupRim = new T.Mesh(new T.TorusGeometry(0.069, 0.0026, 8, 32), goldRimMat);
  cupRim.rotation.x = PI / 2;
  cupRim.position.y = 0.107;
  cupGrp.add(cupRim);

  // Graceful curved bone china teacup ear handle with gold trim
  const earCurve = new T.CatmullRomCurve3([
    new T.Vector3(0.066, 0.094, 0),
    new T.Vector3(0.102, 0.094, 0),
    new T.Vector3(0.106, 0.062, 0),
    new T.Vector3(0.088, 0.036, 0),
    new T.Vector3(0.055, 0.032, 0),
  ]);
  mesh(cupGrp, new T.TubeGeometry(earCurve, 16, 0.0058, 8), ivoryChinaMat, 0, 0, 0);
  mesh(cupGrp, new T.TubeGeometry(earCurve, 16, 0.0032, 6), goldRimMat, 0.003, 0.002, 0);

  return { pitcherGrp, cupGrp };
}

function makePineSprigTex() {
  const rand = makeRand(642);
  return makeCanvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const drawBranch = (x0, y0, x1, y1, spread, count, widthScale = 1) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);

      // Subtle woody dark brown-green central twig
      g.strokeStyle = '#1b2819';
      g.lineWidth = 5 * widthScale;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();

      // Hundreds of crisp individual Nordmann fir / spruce pine needles
      const shades = ['#0a2113', '#102e1b', '#163b23', '#1f4b2e', '#2a5a39', '#0e2817'];
      for (let i = 0; i < count; i++) {
        const t = i / count;
        const bx = x0 + dx * t;
        const by = y0 + dy * t;
        const tipTaper = 1 - 0.58 * Math.pow(t, 1.7);
        for (const s of [-1, 1]) {
          const nAng = ang + s * (0.42 + rand() * 0.62) + (rand() - 0.5) * 0.14;
          const nLen = spread * tipTaper * (0.68 + rand() * 0.45);
          const nx = bx + cos(nAng) * nLen;
          const ny = by + sin(nAng) * nLen;
          g.strokeStyle = shades[Math.floor(rand() * shades.length)];
          g.lineWidth = (2.1 + rand() * 1.5) * widthScale;
          g.beginPath();
          g.moveTo(bx, by);
          g.quadraticCurveTo(
            (bx + nx) * 0.5 + s * 4,
            (by + ny) * 0.5 - 3,
            nx,
            ny,
          );
          g.stroke();

          // Tiny light-catching needle tip highlight on 35% of needles
          if (rand() < 0.35) {
            g.strokeStyle = 'rgba(84,136,92,0.42)';
            g.lineWidth = 1.2 * widthScale;
            g.beginPath();
            g.moveTo(bx + cos(nAng) * nLen * 0.65, by + sin(nAng) * nLen * 0.65);
            g.lineTo(nx, ny);
            g.stroke();
          }
        }
      }
      // Dense forward pine needles fanning around the twig tip
      for (let k = 0; k < 14; k++) {
        const a = ang + ((k / 13) - 0.5) * 1.35;
        const nLen = spread * (0.36 + rand() * 0.24);
        g.strokeStyle = shades[k % shades.length];
        g.lineWidth = 2.2 * widthScale;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x1 + cos(a) * nLen, y1 + sin(a) * nLen);
        g.stroke();
      }
    };

    // Main central fir shoot + two natural forked side shoots for lush fluffy wreath texture
    drawBranch(w * 0.5, h * 0.94, w * 0.5, h * 0.12, 118, 92, 1.0);
    drawBranch(w * 0.5, h * 0.72, w * 0.21, h * 0.30, 82, 54, 0.85);
    drawBranch(w * 0.5, h * 0.66, w * 0.79, h * 0.26, 82, 54, 0.85);
  }, 1, 1);
}

function makeChampagneSatinTex() {
  const rand = makeRand(812);
  return makeCanvasTex(512, 512, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, '#c69991');
    bg.addColorStop(0.18, '#e3bfb7');
    bg.addColorStop(0.48, '#f0d3cb');
    bg.addColorStop(0.76, '#d8b0a7');
    bg.addColorStop(1, '#bd8e86');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Fine woven silk satin horizontal shimmer & cross-grain
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = y % 4 === 0 ? 'rgba(255,244,240,0.14)' : 'rgba(138,88,82,0.06)';
      g.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 6500; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,248,244,0.10)' : 'rgba(128,80,74,0.06)';
      g.fillRect(rand() * w, rand() * h, 1, 5);
    }
    // Delicate stitched selvedge edges along left & right ribbon borders
    g.fillStyle = 'rgba(255,240,236,0.34)';
    g.fillRect(8, 0, 5, h);
    g.fillRect(w - 13, 0, 5, h);
    g.fillStyle = 'rgba(148,96,90,0.28)';
    g.fillRect(0, 0, 7, h);
    g.fillRect(w - 7, 0, 7, h);
  }, 1, 1);
}

function buildSwallowtailRibbonGeo(width, length, bowOut = 0.035, swayX = 0.025) {
  // Continuous draped ribbon strip ending in a crisp V-notched swallowtail cut
  const geo = new T.PlaneGeometry(1, 1, 6, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2; // -1..+1 across width
    const v = 0.5 - pos.getY(i); // 0 = top knot, 1 = swallowtail bottom
    const pinch = 0.42 + 0.58 * Math.min(1, v * 4.5);
    const x = u * (width * 0.5) * pinch + sin(v * PI * 1.15) * swayX;
    // Crisp V-notch cut into the bottom 12% of the ribbon
    const vNotch = v > 0.86 ? ((v - 0.86) / 0.14) * (1 - Math.abs(u)) * (width * 0.62) : 0;
    const y = -v * length + vNotch;
    const z = sin(v * PI) * bowOut + (1 - u * u) * 0.008 * sin(v * PI);
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildSatinBowLoopGeo(width, loopLen, puffZ = 0.055) {
  // Real 3D folded silk bow loop pinching tight at origin (x=0) and puffing outward along +X
  const geo = new T.PlaneGeometry(1, 1, 18, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getX(i) + 0.5; // 0..1 around the folded loop perimeter
    const w = pos.getY(i) * 2; // -1..+1 across ribbon width
    const a = t * PI; // 0 (front knot) -> PI/2 (outer fold tip) -> PI (back knot)
    const x = sin(a) * loopLen;
    const z = sin(t * PI * 2) * puffZ * 0.5 + sin(a) * puffZ * 0.55;
    const pinch = 0.34 + 0.66 * Math.pow(sin(a), 0.65);
    const y = w * (width * 0.5) * pinch + cos(a) * 0.006;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildChampagneBow(parent, satinMat, scale = 1, doubleLayer = false, tails = []) {
  const bow = new T.Group();
  parent.add(bow);
  const loopGeo = buildSatinBowLoopGeo(0.115 * scale, 0.21 * scale, 0.068 * scale);

  // Main left & right satin bow loops
  for (const s of [-1, 1]) {
    const lp = new T.Mesh(loopGeo, satinMat);
    lp.scale.x = s;
    lp.rotation.z = s * -0.08;
    lp.rotation.y = s * -0.14;
    bow.add(lp);
  }
  // Optional upper/outer double-bow loops (for the lush large right-side bow!)
  if (doubleLayer) {
    const loopGeo2 = buildSatinBowLoopGeo(0.098 * scale, 0.175 * scale, 0.058 * scale);
    for (const s of [-1, 1]) {
      const lp2 = new T.Mesh(loopGeo2, satinMat);
      lp2.scale.x = s;
      lp2.position.set(0, 0.025 * scale, 0.018 * scale);
      lp2.rotation.z = s * 0.24;
      lp2.rotation.y = s * -0.18;
      bow.add(lp2);
    }
  }
  // Pinched silk center knot wrapping the loops
  const knot = new T.Mesh(new T.SphereGeometry(0.036 * scale, 14, 12), satinMat);
  knot.scale.set(0.85, 1.15, 0.92);
  knot.position.set(0, 0, 0.028 * scale);
  bow.add(knot);

  // Flowing swallowtail ribbon tails
  for (const [tw, tl, rotZ, sway, zOff] of tails) {
    const tMesh = new T.Mesh(buildSwallowtailRibbonGeo(tw * scale, tl * scale, 0.028 * scale, sway * scale), satinMat);
    tMesh.position.set(0, -0.01 * scale, (zOff ?? 0.015) * scale);
    tMesh.rotation.z = rotZ;
    bow.add(tMesh);
  }
  return bow;
}

function buildPineBellWreath(room, { group, mesh, box, round, ball, tube, pick, chime }) {
  // Position centered prominently on the left cream wall above the sage cabinet
  const wreath = group(room, -5.31, 2.50, -0.30);
  wreath.rotation.y = PI / 2;

  // ── 1. Classic Cream-White French Raised Wall Molding Frame (matching paneled door/wall aesthetic) ──
  const panelBackMat = new T.MeshStandardMaterial({ color: '#f3ebdd', roughness: 0.72, metalness: 0 });
  const moldMat = new T.MeshStandardMaterial({ color: '#f8f2e6', roughness: 0.52, metalness: 0 });
  const moldShadowMat = new T.MeshStandardMaterial({ color: '#dfd3be', roughness: 0.78, metalness: 0 });

  // Recessed cream wall panel plane flush against the left wall
  box(wreath, panelBackMat, 0, 0.12, -0.048, 1.82, 2.74, 0.02);
  // Outer stepped French molding frame rails (top, bottom, left, right)
  for (const [x, y, w, h, z, d, mRef] of [
    [0, 1.46, 1.80, 0.072, -0.024, 0.04, moldMat],
    [0, -1.22, 1.80, 0.072, -0.024, 0.04, moldMat],
    [-0.88, 0.12, 0.072, 2.74, -0.024, 0.04, moldMat],
    [0.88, 0.12, 0.072, 2.74, -0.024, 0.04, moldMat],
    [0, 1.38, 1.64, 0.022, -0.033, 0.018, moldShadowMat],
    [0, -1.14, 1.64, 0.022, -0.033, 0.018, moldShadowMat],
    [-0.80, 0.12, 0.022, 2.54, -0.033, 0.018, moldShadowMat],
    [0.80, 0.12, 0.022, 2.54, -0.033, 0.018, moldShadowMat],
    [0, 1.34, 1.58, 0.038, -0.028, 0.028, moldMat],
    [0, -1.10, 1.58, 0.038, -0.028, 0.028, moldMat],
    [-0.77, 0.12, 0.038, 2.46, -0.028, 0.028, moldMat],
    [0.77, 0.12, 0.038, 2.46, -0.028, 0.028, moldMat],
  ]) {
    round(wreath, mRef, x, y, z, w, h, d, 0.008);
  }

  // Soft natural drop shadow cast by the lush wreath onto the cream molding wall
  const wallShadowTex = makeCanvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const rg = g.createRadialGradient(w / 2, h / 2, 42, w / 2, h / 2, 126);
    rg.addColorStop(0, 'rgba(65,48,34,0)');
    rg.addColorStop(0.30, 'rgba(65,48,34,0.20)');
    rg.addColorStop(0.60, 'rgba(65,48,34,0.34)');
    rg.addColorStop(0.84, 'rgba(65,48,34,0.14)');
    rg.addColorStop(1, 'rgba(65,48,34,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, w, h);
  }, 1, 1, false);
  const wShadow = new T.Mesh(
    new T.PlaneGeometry(1.50, 1.50),
    new T.MeshBasicMaterial({ map: wallShadowTex, transparent: true, depthWrite: false }),
  );
  wShadow.position.set(0.03, -0.04, -0.032);
  wreath.add(wShadow);

  // ── 2. Lush Deep-Green Nordmann Fir / Pine-Needle Wreath (184 Layered Curved 3D Sprigs, Zero Exposed Core) ──
  const pineCoreMat = new T.MeshStandardMaterial({ color: '#0e2817', roughness: 0.94, metalness: 0 });
  mesh(wreath, new T.TorusGeometry(0.50, 0.024, 8, 28), pineCoreMat, 0, 0, 0.022);

  // Curved 3D pine frond geometry so each sprig arches naturally with real botanical volume
  const sprigGeo = new T.PlaneGeometry(0.31, 0.37, 4, 6);
  const sPos = sprigGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const u = sPos.getX(i) / 0.155; // -1..+1
    const v = (sPos.getY(i) + 0.185) / 0.37; // 0 (base) .. 1 (tip)
    const archZ = sin(v * PI) * 0.038 + (1 - u * u) * 0.016;
    sPos.setXYZ(i, sPos.getX(i), v * 0.37, archZ);
  }
  sprigGeo.computeVertexNormals();

  const pineTex = makePineSprigTex();
  const pineMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: pineTex,
    alphaTest: 0.25,
    roughness: 0.78,
    metalness: 0.02,
    side: T.DoubleSide,
  });

  const rand = makeRand(3141);
  const totalSprigs = 184;
  const pineInst = new T.InstancedMesh(sprigGeo, pineMat, totalSprigs);
  const dummy = new T.Object3D();
  const tint = new T.Color();
  const greens = ['#7ea087', '#96b49c', '#b6ceb7', '#dce8db', '#ffffff', '#8aab92'];
  for (let i = 0; i < totalSprigs; i++) {
    const layer = i % 4; // 0 = outer fluffy flare, 1 = front crown, 2 = inner lush cover, 3 = inward feathery trim
    const a = (i / totalSprigs) * PI * 2 + (rand() - 0.5) * 0.08;
    const baseR =
      layer === 0 ? 0.50 + rand() * 0.05 :
      layer === 1 ? 0.47 + (rand() - 0.5) * 0.05 :
      layer === 2 ? 0.41 + rand() * 0.04 :
      0.38 + rand() * 0.03;
    dummy.position.set(
      cos(a) * baseR,
      sin(a) * baseR,
      (layer === 0 ? 0.018 : layer === 1 ? 0.072 : layer === 2 ? 0.056 : 0.042) + (rand() - 0.5) * 0.02,
    );
    const tangent = a - PI / 2;
    const splay =
      layer === 0 ? (0.48 + rand() * 0.44) :
      layer === 1 ? (0.08 + (rand() - 0.5) * 0.38) :
      layer === 2 ? (-0.28 - rand() * 0.24) :
      (-0.62 - rand() * 0.34);
    dummy.rotation.set(
      (layer === 1 ? -0.26 : -0.12) + (rand() - 0.5) * 0.28,
      (rand() - 0.5) * 0.34,
      tangent + splay,
    );
    const sc = (layer === 0 ? 0.96 : layer === 1 ? 0.90 : layer === 2 ? 0.84 : 0.72) + rand() * 0.26;
    dummy.scale.set(sc * (0.9 + rand() * 0.2), sc, sc);
    dummy.updateMatrix();
    pineInst.setMatrixAt(i, dummy.matrix);
    tint.set(greens[Math.floor(rand() * greens.length)]);
    pineInst.setColorAt(i, tint);
  }
  pineInst.instanceMatrix.needsUpdate = true;
  if (pineInst.instanceColor) pineInst.instanceColor.needsUpdate = true;
  wreath.add(pineInst);

  // ── 3. Scattered Petite Pastel Blush-Pink & Pearl-White Round Berries ──
  const pinkBerryMat = new T.MeshStandardMaterial({ color: '#eab0ba', roughness: 0.36, metalness: 0.04 });
  const whiteBerryMat = new T.MeshStandardMaterial({ color: '#f6f1e8', roughness: 0.30, metalness: 0.05 });
  const berrySpecs = [
    [0.44, 0.34, true], [0.54, 0.14, false], [0.46, 0.04, false], [0.22, 0.50, true],
    [0.34, 0.42, false], [-0.24, 0.44, false], [-0.46, 0.30, false], [-0.54, 0.08, true],
    [-0.50, -0.14, true], [-0.42, -0.28, false], [-0.12, -0.44, false], [0.10, -0.48, true],
    [0.26, -0.42, false], [0.34, -0.34, true], [-0.36, 0.40, true], [-0.56, 0.22, false],
  ];
  for (let i = 0; i < berrySpecs.length; i++) {
    const [bx, by, isPink] = berrySpecs[i];
    ball(wreath, isPink ? pinkBerryMat : whiteBerryMat, bx, by, 0.112 + (i % 3) * 0.012, isPink ? 0.024 : 0.021);
  }

  // ── 4. Lustrous Champagne-Pink Silk Satin Hanging Ribbon, Top Knot & Sculpted Bows ──
  const satinTex = makeChampagneSatinTex();
  const satinMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: satinTex,
    bumpMap: satinTex,
    bumpScale: 0.004,
    roughness: 0.34,
    metalness: 0.16,
    side: T.DoubleSide,
  });

  // Silver-pearl wall hook pin at top + knotted champagne ribbon ears (higher & cleaner like reference photo!)
  const hookMat = new T.MeshStandardMaterial({ color: '#d8d4ce', roughness: 0.28, metalness: 0.72 });
  ball(wreath, hookMat, 0, 1.21, -0.004, 0.022);
  const topKnot = group(wreath, 0, 1.17, 0.024);
  ball(topKnot, satinMat, 0, 0, 0.014, 0.026);
  for (const s of [-1, 1]) {
    const ear = new T.Mesh(buildSwallowtailRibbonGeo(0.082, 0.22, 0.012, s * 0.01), satinMat);
    ear.position.set(0, 0.008, 0.008);
    ear.rotation.z = s * (1.36 + (s < 0 ? 0.12 : -0.06));
    topKnot.add(ear);
  }

  // Smooth vertical champagne-pink hanging satin strap curving gracefully over the top of the wreath (zero normal kink!)
  const strapGeo = new T.PlaneGeometry(0.104, 0.78, 4, 20);
  const stPos = strapGeo.attributes.position;
  for (let i = 0; i < stPos.count; i++) {
    const rawX = stPos.getX(i);
    const rawY = stPos.getY(i); // +0.39 (top) .. -0.39 (bottom)
    const v = (0.39 - rawY) / 0.78; // 0 = top knot .. 1 = bottom tucked cleanly around inner top arch
    const pinchTop = 0.56 + 0.44 * sin(Math.min(1, v * 2.2) * PI * 0.5);
    // Smooth outward arch over the front of the top pine twigs, then curving neatly back inward at the bottom
    const zCurve = v < 0.78
      ? 0.022 + 0.116 * Math.pow(v / 0.78, 1.35)
      : 0.138 - 0.072 * Math.pow((v - 0.78) / 0.22, 1.4);
    const yPos = 1.16 - v * 0.78;
    stPos.setXYZ(i, rawX * pinchTop, yPos, zCurve);
  }
  strapGeo.computeVertexNormals();
  mesh(wreath, strapGeo, satinMat, 0, 0, 0);

  // Right-side large double-layered champagne-pink satin bow (~3:30 o'clock, cleanly in front of pine sprigs)
  const rightBow = buildChampagneBow(wreath, satinMat, 1.14, true, [
    [0.106, 0.36, -0.30, -0.02, 0.024],
    [0.098, 0.32, 0.62, 0.02, 0.018],
    [0.092, 0.28, 1.12, 0.015, 0.012],
  ]);
  rightBow.position.set(0.45, -0.09, 0.148);
  rightBow.rotation.z = -0.08;

  // Lower-left smaller champagne-pink satin bow with two long graceful swallowtail tails cascading IN FRONT of pine sprigs
  const leftBow = buildChampagneBow(wreath, satinMat, 0.90, false, [
    [0.102, 0.70, -0.10, -0.024, 0.028],
    [0.096, 0.64, 0.07, 0.022, 0.022],
  ]);
  leftBow.position.set(-0.34, -0.38, 0.152);
  leftBow.rotation.z = 0.22;

  // ── 5. Center Hanging Vintage Matte-Brass Bell on Fine String ──
  const bellPivot = group(wreath, 0, 0.41, 0.076);
  const cordMat = new T.MeshStandardMaterial({ color: '#e6dcc8', roughness: 0.85 });
  tube(bellPivot, cordMat, [[-0.044, 0.02, 0], [-0.020, -0.13, 0.004], [0, -0.25, 0.006]], 0.0035);
  tube(bellPivot, cordMat, [[0.044, 0.02, 0], [0.020, -0.13, 0.004], [0, -0.25, 0.006]], 0.0035);

  const matteBrass = new T.MeshStandardMaterial({
    color: '#cdb064',
    roughness: 0.34,
    metalness: 0.80,
  });
  const bellPts = [
    [0.001, 0.135], [0.016, 0.125], [0.024, 0.105], [0.034, 0.072],
    [0.048, 0.036], [0.068, 0.008], [0.074, 0], [0.065, -0.002], [0.056, 0.012],
  ].map(([x, y]) => new T.Vector2(x, y));
  const bellMesh = mesh(bellPivot, new T.LatheGeometry(bellPts, 28), matteBrass, 0, -0.375, 0.006);
  bellMesh.castShadow = true;
  const eyelet = new T.Mesh(new T.TorusGeometry(0.012, 0.0032, 8, 16), matteBrass);
  eyelet.position.set(0, -0.242, 0.006);
  bellPivot.add(eyelet);
  ball(bellPivot, matteBrass, 0, -0.382, 0.006, 0.013);

  // Clicking the wreath rings the vintage brass bell softly!
  if (pick && chime) {
    pick(wreath, '松针花环铃铛', () => {
      chime();
      bellPivot.rotation.z = 0.24;
      setTimeout(() => { bellPivot.rotation.z = -0.16; }, 160);
      setTimeout(() => { bellPivot.rotation.z = 0.08; }, 320);
      setTimeout(() => { bellPivot.rotation.z = 0; }, 480);
    });
  }

  return { wreath, bellPivot };
}

function makePlushFurTex(baseHex, lightHex, darkHex, seed = 501) {
  const rand = makeRand(seed);
  return makeCanvasTex(512, 512, (g, w, h) => {
    g.fillStyle = baseHex;
    g.fillRect(0, 0, w, h);
    // Layered soft curly plush fur fibers (undercoat shadow -> main strands -> sunlit highlights)
    const palette = [darkHex, baseHex, lightHex];
    g.lineCap = 'round';
    for (let i = 0; i < 9500; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 5 + rand() * 11;
      const ang = (rand() - 0.5) * 1.4 + PI * 0.5;
      const cx = x + cos(ang + 0.5) * len * 0.6;
      const cy = y + sin(ang + 0.5) * len * 0.6;
      const ex = x + cos(ang) * len;
      const ey = y + sin(ang) * len;
      g.strokeStyle = palette[i % 3];
      g.globalAlpha = i % 3 === 2 ? 0.52 : 0.44;
      g.lineWidth = 1.1 + rand() * 1.4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(cx, cy, ex, ey);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, 2, 2);
}

function makePlaidBowTex() {
  return makeCanvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#e8e2d8';
    g.fillRect(0, 0, w, h);
    // Classic British charcoal-black, slate-grey, cream-white & warm tan woven plaid
    const step = 64;
    for (let x = 0; x < w; x += step) {
      g.fillStyle = 'rgba(30,32,36,0.82)';
      g.fillRect(x, 0, 14, h);
      g.fillStyle = 'rgba(110,114,120,0.45)';
      g.fillRect(x + 20, 0, 8, h);
      g.fillStyle = 'rgba(176,126,96,0.42)';
      g.fillRect(x + 42, 0, 4, h);
    }
    for (let y = 0; y < h; y += step) {
      g.fillStyle = 'rgba(30,32,36,0.72)';
      g.fillRect(0, y, w, 14);
      g.fillStyle = 'rgba(110,114,120,0.40)';
      g.fillRect(0, y + 20, w, 8);
      g.fillStyle = 'rgba(176,126,96,0.38)';
      g.fillRect(0, y + 42, w, 4);
    }
    // Fine woven diagonal twill sheen
    g.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < w; i += 4) g.fillRect(i, 0, 1, h);
  }, 2, 2);
}

function makeBridalVeilTex() {
  return makeCanvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // Translucent sheer bridal tulle veil
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(255,254,252,0.62)');
    grad.addColorStop(0.7, 'rgba(255,253,250,0.48)');
    grad.addColorStop(1, 'rgba(255,253,250,0.72)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    // Ultra-fine tulle mesh crosshatch
    g.fillStyle = 'rgba(255,255,255,0.22)';
    for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 1, h);

    // Embroidered white floral lace scalloped border along bottom & outer veil edges
    g.strokeStyle = 'rgba(255,255,255,0.92)';
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = 2.4;
    for (let x = 16; x < w; x += 32) {
      g.beginPath();
      g.arc(x, h - 22, 16, 0, PI);
      g.stroke();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * PI * 2;
        g.beginPath();
        g.arc(x + cos(a) * 6, h - 38 + sin(a) * 6, 3.2, 0, PI * 2);
        g.fill();
      }
    }
    for (let y = 24; y < h - 36; y += 36) {
      for (const ex of [18, w - 18]) {
        g.beginPath();
        g.arc(ex, y, 10, 0, PI * 2);
        g.stroke();
        g.beginPath();
        g.arc(ex, y, 4, 0, PI * 2);
        g.fill();
      }
    }
  }, 1, 1);
}

function buildPlaidTeddyBear(parent, { group, ball, oval }) {
  const bear = group(parent, 0, 0, 0);
  const furTex = makePlushFurTex('#c89c5e', '#ebd09a', '#946834', 501);
  const furMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: furTex,
    bumpMap: furTex,
    bumpScale: 0.024,
    roughness: 0.96,
    metalness: 0,
  });
  const suedeMat = new T.MeshStandardMaterial({
    color: '#dfc092',
    bumpMap: furTex,
    bumpScale: 0.008,
    roughness: 0.92,
    metalness: 0,
  });
  const earInnerMat = new T.MeshStandardMaterial({ color: '#a87d48', roughness: 0.94 });
  const noseMat = new T.MeshStandardMaterial({ color: '#3b2115', roughness: 0.65 });
  const eyeMat = new T.MeshStandardMaterial({ color: '#0d0d10', roughness: 0.08, metalness: 0.15 });
  const glintMat = new T.MeshBasicMaterial({ color: '#ffffff' });
  const plaidTex = makePlaidBowTex();
  const plaidMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: plaidTex,
    bumpMap: plaidTex,
    bumpScale: 0.006,
    roughness: 0.72,
    side: T.DoubleSide,
  });

  // Plump seated fuzzy torso
  oval(bear, furMat, 0, 0.075, 0, 0.115, 0.132, 0.105);
  oval(bear, furMat, 0, 0.055, 0.032, 0.092, 0.098, 0.085);

  // Fluffy head with adorable slight tilt + furry cheek puffs + round ears
  const headGrp = group(bear, 0, 0.252, 0.015);
  headGrp.rotation.z = 0.04;
  oval(headGrp, furMat, 0, 0, 0, 0.108, 0.098, 0.102);
  for (const s of [-1, 1]) {
    // Soft cheek & brow fur puffs so silhouette reads unmistakably fluffy teddy bear
    oval(headGrp, furMat, s * 0.068, -0.022, 0.042, 0.056, 0.052, 0.052);
    oval(headGrp, furMat, s * 0.045, 0.048, 0.048, 0.044, 0.038, 0.042);
    // Round teddy ears with recessed warm inner dimple
    oval(headGrp, furMat, s * 0.088, 0.078, -0.006, 0.044, 0.042, 0.028);
    oval(headGrp, earInnerMat, s * 0.088, 0.076, 0.012, 0.024, 0.024, 0.012);
    // Glossy jet-black button eyes + tiny specular catchlight dot
    ball(headGrp, eyeMat, s * 0.038, 0.016, 0.088, 0.0135);
    ball(headGrp, glintMat, s * 0.038 + 0.004, 0.021, 0.099, 0.0036);
  }
  // Velvety pale-tan protruding teddy snout + dark espresso triangular nose + stitched mouth
  oval(headGrp, suedeMat, 0, -0.022, 0.084, 0.048, 0.038, 0.038);
  oval(headGrp, noseMat, 0, -0.008, 0.118, 0.022, 0.013, 0.013);
  oval(headGrp, noseMat, 0, -0.030, 0.117, 0.0035, 0.014, 0.004);

  // Classic British black-white-grey plaid ribbon bow tied around the neck
  const neckBow = group(bear, 0, 0.156, 0.078);
  ball(neckBow, plaidMat, 0, 0, 0.008, 0.018);
  const bowLoopGeo = buildSatinBowLoopGeo(0.036, 0.068, 0.024);
  for (const s of [-1, 1]) {
    const lp = new T.Mesh(bowLoopGeo, plaidMat);
    lp.scale.x = s;
    lp.rotation.z = s * -0.14;
    lp.rotation.y = s * -0.22;
    neckBow.add(lp);
    const tl = new T.Mesh(buildSwallowtailRibbonGeo(0.032, 0.092, 0.012, s * 0.012), plaidMat);
    tl.position.set(s * 0.01, -0.006, 0.008);
    tl.rotation.z = s * 0.36;
    neckBow.add(tl);
  }

  // Outstretched fuzzy plush arms & seated plump legs with pale velvety suede paw pads
  for (const s of [-1, 1]) {
    const arm = oval(bear, furMat, s * 0.118, 0.082, 0.048, 0.048, 0.088, 0.048);
    arm.rotation.z = s * 0.42;
    arm.rotation.x = -0.35;
    const leg = oval(bear, furMat, s * 0.086, -0.018, 0.092, 0.064, 0.068, 0.095);
    leg.rotation.y = s * -0.22;
    // Pale tan suede paw pad facing forward
    const pad = oval(bear, suedeMat, s * 0.096, -0.022, 0.172, 0.044, 0.052, 0.018);
    pad.rotation.y = s * -0.22;
  }
  return bear;
}

function buildWeddingPenguins(parent, { group, mesh, ball, oval, cylinder }) {
  const pair = group(parent, 0, 0, 0);
  const greyFurTex = makePlushFurTex('#4c4f56', '#727680', '#32343a', 602);
  const whiteFurTex = makePlushFurTex('#f4efe5', '#fffdf8', '#d8cfc0', 603);
  const orangeTex = makePlushFurTex('#ea7a45', '#f79c68', '#c85a2a', 604);

  const greyFurMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: greyFurTex,
    bumpMap: greyFurTex,
    bumpScale: 0.022,
    roughness: 0.95,
  });
  const whiteFurMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: whiteFurTex,
    bumpMap: whiteFurTex,
    bumpScale: 0.022,
    roughness: 0.95,
  });
  const orangeMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: orangeTex,
    bumpMap: orangeTex,
    bumpScale: 0.014,
    roughness: 0.88,
  });
  const eyeMat = new T.MeshStandardMaterial({ color: '#0d0d10', roughness: 0.08, metalness: 0.15 });
  const glintMat = new T.MeshBasicMaterial({ color: '#ffffff' });

  const makeBasePenguin = (xPos, rotY, reachDir) => {
    const pg = group(pair, xPos, 0, 0);
    pg.rotation.y = rotY;
    // Plump fuzzy penguin body (charcoal grey back + big super-fluffy cream-white belly)
    oval(pg, greyFurMat, 0, 0.092, -0.008, 0.108, 0.128, 0.098);
    oval(pg, whiteFurMat, 0, 0.086, 0.032, 0.094, 0.114, 0.078);
    // Fuzzy charcoal head + twin puffy white cheek patches creating the classic penguin widow's-peak V!
    const head = group(pg, 0, 0.242, 0.006);
    oval(head, greyFurMat, 0, 0.006, -0.006, 0.094, 0.086, 0.088);
    for (const s of [-1, 1]) {
      oval(head, whiteFurMat, s * 0.036, -0.012, 0.044, 0.052, 0.056, 0.050);
      ball(head, eyeMat, s * 0.034, 0.004, 0.084, 0.012);
      ball(head, glintMat, s * 0.034 + 0.0035, 0.0085, 0.094, 0.0032);
    }
    // Cute soft orange plush penguin beak
    const beak = oval(head, orangeMat, 0, -0.020, 0.092, 0.026, 0.019, 0.026);
    beak.rotation.x = 0.18;

    // Fuzzy charcoal flippers (reaching warmly inward to hold flippers with partner!)
    for (const s of [-1, 1]) {
      const fl = oval(pg, greyFurMat, s * 0.112, 0.118, 0.018, 0.052, 0.028, 0.026);
      fl.rotation.z = s === reachDir ? s * 0.22 : s * -0.45;
      fl.rotation.y = s * -0.25;
    }
    // Chubby orange plush webbed feet sticking forward at base
    for (const s of [-1, 1]) {
      const ft = oval(pg, orangeMat, s * 0.052, -0.024, 0.072, 0.040, 0.024, 0.052);
      ft.rotation.y = s * -0.28;
    }
    return { pg, head };
  };

  // ── Left: Penguin Groom (企鹅新郎 — Black Top Hat & Black Satin Bow Tie) ──
  const { pg: groom, head: gHead } = makeBasePenguin(-0.155, 0.12, 1);
  const feltBlack = new T.MeshStandardMaterial({ color: '#1b1c20', roughness: 0.88, metalness: 0.04 });
  const satinBlack = new T.MeshStandardMaterial({ color: '#141519', roughness: 0.34, metalness: 0.12, side: T.DoubleSide });

  // Dapper black felt miniature top hat tilted slightly on his head
  const hat = group(groom, 0.006, 0.312, 0.006);
  hat.rotation.z = 0.06;
  hat.rotation.x = -0.05;
  cylinder(hat, feltBlack, 0, 0.005, 0, 0.118, 0.011);
  cylinder(hat, feltBlack, 0, 0.048, 0, 0.070, 0.082);
  cylinder(hat, satinBlack, 0, 0.016, 0, 0.072, 0.016);

  // Crisp black satin bow tie right beneath his orange beak
  const tie = group(groom, 0, 0.172, 0.094);
  ball(tie, satinBlack, 0, 0, 0.005, 0.012);
  const tieLoopGeo = buildSatinBowLoopGeo(0.032, 0.048, 0.016);
  for (const s of [-1, 1]) {
    const tl = new T.Mesh(tieLoopGeo, satinBlack);
    tl.scale.x = s;
    tl.rotation.y = s * -0.18;
    tie.add(tl);
  }

  // ── Right: Penguin Bride (企鹅新娘 — Silver Tiara, White Lace Veil, Pearl Necklace & Layered Bridal Dress) ──
  const { pg: bride, head: bHead } = makeBasePenguin(0.155, -0.08, -1);
  const silverTiara = new T.MeshStandardMaterial({ color: '#f0f4f8', roughness: 0.14, metalness: 0.90 });
  const pearlMat = new T.MeshStandardMaterial({ color: '#fffcf6', roughness: 0.15, metalness: 0.12 });
  const satinWhite = new T.MeshStandardMaterial({ color: '#fbf8f2', roughness: 0.28, metalness: 0.06, side: T.DoubleSide });
  const veilTex = makeBridalVeilTex();
  const veilMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: veilTex,
    transparent: true,
    alphaTest: 0.04,
    roughness: 0.72,
    side: T.DoubleSide,
    depthWrite: false,
  });

  // Sparkling silver princess tiara / crown on top of bride's head
  const tiara = group(bHead, 0, 0.078, 0.022);
  const band = new T.Mesh(new T.TorusGeometry(0.046, 0.0038, 8, 24, PI * 1.15), silverTiara);
  band.rotation.x = PI / 2;
  band.rotation.z = -PI * 0.075;
  tiara.add(band);
  // 3 graceful arched tiara filigree peaks + tiny sparkling crystal tips
  for (const [ax, ah, ar] of [[0, 0.048, 0.022], [-0.030, 0.030, 0.015], [0.030, 0.030, 0.015]]) {
    const arch = new T.Mesh(new T.TorusGeometry(ar, 0.0035, 8, 16, PI), silverTiara);
    arch.position.set(ax, ah * 0.45, 0.032 - Math.abs(ax) * 0.35);
    tiara.add(arch);
    ball(tiara, pearlMat, ax, ah * 0.45 + ar + 0.004, 0.032 - Math.abs(ax) * 0.35, 0.006);
  }

  // Flowing sheer white embroidered lace bridal veil draping from behind tiara down past her shoulders
  const veilGeo = new T.CylinderGeometry(0.088, 0.185, 0.34, 24, 10, true, -PI * 0.72, PI * 1.44);
  const vPos = veilGeo.attributes.position;
  for (let i = 0; i < vPos.count; i++) {
    const x = vPos.getX(i);
    const y = vPos.getY(i); // +0.17 .. -0.17
    const z = vPos.getZ(i);
    const v = (0.17 - y) / 0.34;
    const ripple = sin(Math.atan2(z, x) * 9) * 0.014 * v;
    vPos.setXYZ(i, x * (1 + ripple), y, z * (1 + ripple) - 0.018 * v);
  }
  veilGeo.computeVertexNormals();
  const veilMesh = mesh(bride, veilGeo, veilMat, 0, 0.195, -0.012, 1, 1, 1, false);
  veilMesh.rotation.y = PI;

  // Delicate white pearl necklace encircling her neck right under her beak
  for (let i = 0; i < 12; i++) {
    const a = -PI * 0.42 + (i / 11) * PI * 0.84;
    ball(bride, pearlMat, sin(a) * 0.082, 0.168 - cos(a) * 0.014, cos(a) * 0.086 + 0.004, 0.010);
  }

  // Layered white bridal dress skirt (upper ruffled satin + lower sheer organza tulle + pearl waist trim!)
  const makeRuffledSkirtGeo = (rTop, rBot, h, pleats) => {
    const g = new T.CylinderGeometry(rTop, rBot, h, 36, 5, true);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const z = p.getZ(i);
      const v = (h * 0.5 - y) / h;
      const a = Math.atan2(z, x);
      const r = Math.hypot(x, z) + 0.015 * sin(a * pleats) * v;
      p.setXYZ(i, cos(a) * r, y, sin(a) * r);
    }
    g.computeVertexNormals();
    return g;
  };
  mesh(bride, makeRuffledSkirtGeo(0.095, 0.148, 0.092, 14), satinWhite, 0, 0.056, 0.004);
  const tulleMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: veilTex,
    transparent: true,
    opacity: 0.82,
    roughness: 0.45,
    side: T.DoubleSide,
  });
  mesh(bride, makeRuffledSkirtGeo(0.102, 0.168, 0.116, 18), tulleMat, 0, 0.036, 0.004, 1, 1, 1, false);

  // Row of glossy white pearls accenting the bridal skirt waistline
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * PI * 2;
    ball(bride, pearlMat, sin(a) * 0.102, 0.102, cos(a) * 0.096 + 0.004, 0.0105);
  }

  return pair;
}

// ── Bespoke Interactive Floor Props (1: Wild Lily Basket, 2: Vintage Star Rocking Horse, 3: French Picnic Food Basket) ──

function makeLilyPetalTex() {
  const rand = makeRand(731);
  return makeCanvasTex(256, 256, (g, w, h) => {
    // Ivory-white edges, glowing pastel-pink midrib, lime-cream base & dark pink Oriental lily speckles
    const bg = g.createLinearGradient(0, h, 0, 0);
    bg.addColorStop(0, '#eef3cc');
    bg.addColorStop(0.18, '#f6d4de');
    bg.addColorStop(0.55, '#f8dce6');
    bg.addColorStop(0.85, '#fdf4f7');
    bg.addColorStop(1, '#ffffff');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Soft glowing pink central midrib stripe
    const mid = g.createLinearGradient(w * 0.22, 0, w * 0.78, 0);
    mid.addColorStop(0, 'rgba(240,148,180,0)');
    mid.addColorStop(0.5, 'rgba(235,134,172,0.52)');
    mid.addColorStop(1, 'rgba(240,148,180,0)');
    g.fillStyle = mid;
    g.fillRect(w * 0.22, 0, w * 0.56, h * 0.88);

    // Delicate longitudinal lily petal veins
    for (let i = -5; i <= 5; i++) {
      g.strokeStyle = i === 0 ? 'rgba(182,202,126,0.45)' : 'rgba(220,126,160,0.16)';
      g.lineWidth = i === 0 ? 3 : 1.2;
      g.beginPath();
      g.moveTo(w * 0.5 + i * 8, h);
      g.quadraticCurveTo(w * 0.5 + i * 16, h * 0.48, w * 0.5 + i * 6, 8);
      g.stroke();
    }

    // Authentic dark magenta-pink Oriental lily freckles/speckles in lower-middle throat
    for (let i = 0; i < 62; i++) {
      const t = 0.14 + rand() * 0.54;
      const spread = (1 - Math.abs(t - 0.4) * 1.4) * 68;
      const sx = w * 0.5 + (rand() - 0.5) * 2 * spread;
      const sy = h * (1 - t);
      g.fillStyle = i % 3 === 0 ? '#8c204a' : '#b83464';
      g.globalAlpha = 0.65 + rand() * 0.3;
      g.beginPath();
      g.ellipse(sx, sy, 1.8 + rand() * 2.2, 2.8 + rand() * 3.4, (rand() - 0.5) * 0.4, 0, PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  }, 1, 1);
}

function makeBaguetteTex() {
  const rand = makeRand(841);
  return makeCanvasTex(512, 256, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, 0);
    bg.addColorStop(0, '#966134');
    bg.addColorStop(0.28, '#be844a');
    bg.addColorStop(0.55, '#a86e3b');
    bg.addColorStop(0.82, '#c88f54');
    bg.addColorStop(1, '#8c582e');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Crackle crusty baked bread pores & blistered texture
    for (let i = 0; i < 4200; i++) {
      g.fillStyle = i % 3 === 0 ? 'rgba(68,36,14,0.22)' : i % 3 === 1 ? 'rgba(248,224,186,0.22)' : 'rgba(130,78,34,0.18)';
      g.fillRect(rand() * w, rand() * h, 2 + rand() * 4, 2 + rand() * 3);
    }
    // 5 diagonal artisan baker's slashes with flour dusting
    for (let k = 0; k < 5; k++) {
      const cy = 28 + k * 48;
      g.strokeStyle = 'rgba(242,216,168,0.72)';
      g.lineWidth = 10;
      g.beginPath();
      g.moveTo(w * 0.16, cy + 16);
      g.quadraticCurveTo(w * 0.5, cy - 6, w * 0.84, cy - 16);
      g.stroke();
      g.strokeStyle = 'rgba(92,48,18,0.52)';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(w * 0.18, cy + 12);
      g.quadraticCurveTo(w * 0.5, cy - 10, w * 0.82, cy - 20);
      g.stroke();
    }
    // Subtle dusty white artisan flour patches
    for (let i = 0; i < 45; i++) {
      const rg = g.createRadialGradient(rand() * w, rand() * h, 2, rand() * w, rand() * h, 18 + rand() * 26);
      rg.addColorStop(0, 'rgba(255,248,236,0.28)');
      rg.addColorStop(1, 'rgba(255,248,236,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, w, h);
    }
  }, 1, 1);
}

function makeRedStripeNapkinTex() {
  const rand = makeRand(852);
  return makeCanvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#f6f0e6';
    g.fillRect(0, 0, w, h);
    // Natural unbleached cotton-linen weave
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = y % 6 === 0 ? 'rgba(182,168,148,0.12)' : 'rgba(255,255,255,0.18)';
      g.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 3) {
      g.fillStyle = x % 6 === 0 ? 'rgba(182,168,148,0.10)' : 'rgba(255,255,255,0.14)';
      g.fillRect(x, 0, 1, h);
    }
    for (let i = 0; i < 6000; i++) {
      g.fillStyle = i % 2 ? 'rgba(170,154,132,0.08)' : 'rgba(255,255,255,0.12)';
      g.fillRect(rand() * w, rand() * h, 2, 2);
    }
    // Crisp French bistro crimson-red woven stripe bands along the hem
    g.fillStyle = '#b43242';
    g.fillRect(0, h - 72, w, 14);
    g.fillRect(0, h - 48, w, 5);
    g.fillRect(0, h - 38, w, 5);
    g.fillRect(0, h - 22, w, 9);
  }, 1, 1);
}

function makeWineLabelTex() {
  return makeCanvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f5eedc';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c4b086';
    g.lineWidth = 4;
    g.strokeRect(10, 10, w - 20, h - 20);
    // Vintage botanical orchard peach/pear vignette & French serif title
    g.fillStyle = '#4e6b3c';
    g.beginPath();
    g.ellipse(112, 134, 24, 10, -0.45, 0, PI * 2);
    g.ellipse(148, 132, 22, 9, 0.5, 0, PI * 2);
    g.fill();
    g.fillStyle = '#e5bd56';
    g.beginPath();
    g.arc(128, 152, 24, 0, PI * 2);
    g.fill();
    g.fillStyle = '#5a432e';
    g.font = 'bold 24px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('DOMAINE', 128, 66);
    g.font = 'italic 18px Georgia, serif';
    g.fillText('Blanc de Pêche', 128, 212);
  }, 1, 1);
}

export function buildStarRockingHorse(p, { group, mesh, ball, oval, cylinder, tube }) {
  // Reference: vintage pastel cream-yellow plastic rocking horse with pale pink saddle, pearled collar & star-embossed pink rockers
  const yellowMat = new T.MeshStandardMaterial({ color: '#fae8b6', roughness: 0.34, metalness: 0.02 });
  const yellowWarm = new T.MeshStandardMaterial({ color: '#f3db9e', roughness: 0.38, metalness: 0.02 });
  const pinkMat = new T.MeshStandardMaterial({ color: '#f3b7c4', roughness: 0.36, metalness: 0.02 });
  const pinkEdgeMat = new T.MeshStandardMaterial({ color: '#e8a2b2', roughness: 0.4, metalness: 0.02 });
  const starSilverMat = new T.MeshStandardMaterial({ color: '#f4f4f8', roughness: 0.24, metalness: 0.38 });
  const eyeMat = new T.MeshStandardMaterial({ color: '#3b2012', roughness: 0.10, metalness: 0.1 });
  const glintMat = new T.MeshBasicMaterial({ color: '#ffffff' });

  // 1. Wide sculpted pastel-pink curved rocker arcs with upturned lip rims + 5 silver-white embossed stars & dots on BOTH outer faces!
  const rockerShape = new T.Shape();
  rockerShape.moveTo(-0.44, 0.072);
  rockerShape.quadraticCurveTo(0.02, 0.015, 0.44, 0.295);
  rockerShape.quadraticCurveTo(0.475, 0.320, 0.455, 0.348);
  rockerShape.quadraticCurveTo(0.432, 0.360, 0.398, 0.335);
  rockerShape.quadraticCurveTo(0.0, 0.088, -0.435, 0.132);
  rockerShape.quadraticCurveTo(-0.470, 0.130, -0.472, 0.102);
  rockerShape.quadraticCurveTo(-0.470, 0.074, -0.44, 0.072);
  const rockerGeo = new T.ExtrudeGeometry(rockerShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 3,
  });
  rockerGeo.translate(0, 0, -0.013);

  // 5-pointed star geometry for embossed silver-white stars along the rockers
  const starShape = new T.Shape();
  for (let k = 0; k < 10; k++) {
    const a = (k * PI) / 5 + PI / 2;
    const r = k % 2 === 0 ? 0.024 : 0.010;
    if (k === 0) starShape.moveTo(cos(a) * r, sin(a) * r);
    else starShape.lineTo(cos(a) * r, sin(a) * r);
  }
  starShape.closePath();
  const starGeo = new T.ExtrudeGeometry(starShape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 1 });
  starGeo.translate(0, 0, -0.004);

  const rockerPt = (t) => {
    const mt = 1 - t;
    const x = mt * mt * -0.438 + 2 * mt * t * 0.01 + t * t * 0.419;
    const y = mt * mt * 0.102 + 2 * mt * t * 0.052 + t * t * 0.315;
    const dx = 2 * mt * (0.01 + 0.438) + 2 * t * (0.419 - 0.01);
    const dy = 2 * mt * (0.052 - 0.102) + 2 * t * (0.315 - 0.052);
    return [x, y, Math.atan2(dy, dx)];
  };
  const starPositions = [0.27, 0.41, 0.55, 0.69, 0.82].map(rockerPt);
  const dotPositions = [0.13, 0.91].map(rockerPt);

  for (const s of [-1, 1]) {
    const rz = s * 0.118;
    mesh(p, rockerGeo, pinkMat, 0, 0, rz);
    // Embossed silver-white stars & pastel dots centered flush on outer face of each rocker
    for (const [sx, sy, rot] of starPositions) {
      const st = mesh(p, starGeo, starSilverMat, sx, sy, rz + s * 0.019);
      st.rotation.z = rot;
    }
    for (const [dx, dy] of dotPositions) {
      ball(p, pinkEdgeMat, dx, dy, rz + s * 0.018, 0.012);
    }
  }
  // Pink crossbars connecting the twin rockers beneath the hooves
  for (const [cx, cy] of [[-0.22, 0.095], [0.24, 0.182]]) {
    const bar = cylinder(p, pinkMat, cx, cy, 0, 0.015, 0.235);
    bar.rotation.x = PI / 2;
  }

  // 2. Plump cream-yellow rounded horse torso, legs, arched neck & sculpted head
  oval(p, yellowMat, -0.04, 0.365, 0, 0.225, 0.128, 0.112);
  // Muscular front legs reaching gracefully onto upper front rocker + sturdy rear legs standing on rear rocker
  for (const s of [-1, 1]) {
    const z = s * 0.088;
    tube(p, yellowMat, [[0.10, 0.36, z * 0.72], [0.21, 0.31, z * 0.92], [0.29, 0.225, z]], 0.042);
    cylinder(p, yellowWarm, 0.295, 0.220, z, 0.044, 0.036).rotation.z = 0.62;
    tube(p, yellowMat, [[-0.17, 0.34, z * 0.72], [-0.20, 0.22, z * 0.92], [-0.19, 0.125, z]], 0.044);
    cylinder(p, yellowWarm, -0.19, 0.118, z, 0.046, 0.036);
  }
  // Upright arched neck + sculpted wavy mane ridge down back of neck
  const neck = oval(p, yellowMat, 0.125, 0.515, 0, 0.096, 0.175, 0.092);
  neck.rotation.z = -0.22;
  for (let k = 0; k < 8; k++) {
    oval(p, yellowWarm, 0.055 + k * 0.008, 0.44 + k * 0.034, 0, 0.032, 0.026, 0.032);
  }
  // Rounded cute vintage toy head + muzzle + warm dark-brown eyes + pink-lined ears
  const head = oval(p, yellowMat, 0.195, 0.665, 0, 0.125, 0.088, 0.082);
  head.rotation.z = -0.24;
  oval(p, yellowMat, 0.292, 0.638, 0, 0.058, 0.052, 0.056);
  oval(p, yellowWarm, 0.155, 0.742, 0, 0.035, 0.028, 0.032); // forelock tuft
  for (const s of [-1, 1]) {
    const ear = oval(p, yellowMat, 0.118, 0.745, s * 0.046, 0.026, 0.054, 0.022);
    ear.rotation.z = 0.34;
    ear.rotation.x = s * 0.22;
    const earIn = oval(p, pinkMat, 0.124, 0.742, s * 0.052, 0.015, 0.036, 0.012);
    earIn.rotation.z = 0.34;
    earIn.rotation.x = s * 0.22;
    ball(p, eyeMat, 0.212, 0.688, s * 0.072, 0.015);
    ball(p, glintMat, 0.218, 0.694, s * 0.083, 0.004);
  }

  // Sculpted grooved/fluted cream-yellow fan tail curving behind the rump
  for (let k = -2; k <= 2; k++) {
    const zOff = k * 0.016;
    const yOff = Math.abs(k) * -0.008;
    tube(p, k % 2 === 0 ? yellowMat : yellowWarm, [
      [-0.22, 0.395, zOff * 0.5],
      [-0.33, 0.375 + yOff, zOff],
      [-0.40, 0.295 + yOff, zOff * 1.15],
      [-0.42, 0.215 + yOff, zOff * 1.1],
    ], 0.022);
  }

  // 3. Pale pink sculpted saddle + twin girth straps + pearled collar + bridle
  oval(p, pinkMat, -0.025, 0.468, 0, 0.132, 0.048, 0.118);
  oval(p, pinkEdgeMat, -0.105, 0.488, 0, 0.048, 0.036, 0.098); // cantle rim
  for (const s of [-1, 1]) {
    // Sculpted side saddle flap & twin pastel-pink girth straps wrapping around belly
    const flap = oval(p, pinkMat, -0.025, 0.395, s * 0.105, 0.096, 0.082, 0.026);
    flap.rotation.z = 0.12;
    for (const gx of [-0.055, 0.018]) {
      tube(p, pinkEdgeMat, [[gx, 0.42, s * 0.112], [gx + 0.01, 0.33, s * 0.116], [gx + 0.02, 0.245, s * 0.05]], 0.011);
    }
    // Pale pink bridle cheek strap + noseband + tiny silver pearl buckles
    tube(p, pinkMat, [[0.145, 0.72, s * 0.064], [0.185, 0.67, s * 0.082], [0.275, 0.642, s * 0.062]], 0.010);
    tube(p, pinkMat, [[0.185, 0.67, s * 0.082], [0.175, 0.59, s * 0.072]], 0.009);
    ball(p, starSilverMat, 0.185, 0.67, s * 0.086, 0.011);
    ball(p, starSilverMat, 0.275, 0.642, s * 0.066, 0.010);
  }
  const noseBand = new T.Mesh(new T.TorusGeometry(0.058, 0.0095, 8, 22), pinkMat);
  noseBand.position.set(0.285, 0.640, 0);
  noseBand.rotation.y = PI / 2;
  noseBand.rotation.x = 0.24;
  p.add(noseBand);

  // Pastel-pink collar encircling lower neck studded with neat white pearls
  const collar = new T.Mesh(new T.TorusGeometry(0.102, 0.019, 10, 26), pinkMat);
  collar.position.set(0.102, 0.448, 0);
  collar.rotation.x = PI / 2;
  collar.rotation.y = 0.34;
  p.add(collar);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2;
    const px = 0.102 + cos(a) * 0.106 * cos(0.34);
    const py = 0.448 - cos(a) * 0.106 * sin(0.34);
    const pz = sin(a) * 0.106;
    ball(p, starSilverMat, px, py, pz, 0.012);
  }
  return p;
}

export function buildWildLilyBasket(p, { group, mesh, ball, oval, tube }) {
  // Reference: natural brown boat-shaped woven rattan basket filled with speckled pink-white lilies (orange stamens), white hydrangeas & tall airy wild laceflowers
  const wTex = makeWickerTex(4, 3, 0.35);
  const rattanMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: wTex,
    bumpMap: wTex,
    bumpScale: 0.026,
    emissive: '#3d2816',
    emissiveIntensity: 0.16,
    roughness: 0.84,
  });
  const handleMat = new T.MeshStandardMaterial({
    color: '#f4e0c8',
    map: wTex,
    bumpMap: wTex,
    bumpScale: 0.024,
    emissive: '#362212',
    emissiveIntensity: 0.14,
    roughness: 0.82,
  });

  // 1. Shallow flared boat-shaped woven wicker basket + braided rim + twisted arching handle
  const bPts = [
    [0.01, 0], [0.14, 0.005], [0.22, 0.048], [0.285, 0.118], [0.315, 0.175], [0.295, 0.182], [0.255, 0.115],
  ].map(([x, y]) => new T.Vector2(x, y));
  const basket = mesh(p, new T.LatheGeometry(bPts, 32), rattanMat, 0, 0, 0);
  basket.scale.set(1.26, 1.0, 0.92);
  const rim = new T.Mesh(new T.TorusGeometry(0.305, 0.017, 10, 32), handleMat);
  rim.rotation.x = PI / 2;
  rim.scale.set(1.26, 0.92, 1.0);
  rim.position.y = 0.175;
  p.add(rim);

  // Twisted double-strand arching rattan handle
  for (let s = 0; s < 2; s++) {
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const ang = t * PI;
      const hx = -cos(ang) * 0.24;
      const hy = 0.17 + sin(ang) * 0.34;
      const twist = t * PI * 9 + s * PI;
      pts.push(new T.Vector3(hx + cos(twist) * 0.008, hy + sin(twist) * 0.005, sin(twist) * 0.012));
    }
    mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 28, 0.014, 8), handleMat, 0, 0, 0);
  }

  // Dark mossy floral foam base inside basket
  const mossMat = new T.MeshStandardMaterial({ color: '#3b4e30', roughness: 0.96 });
  oval(p, mossMat, 0, 0.125, 0, 0.29, 0.065, 0.21);

  // 2. Lush cream-white hydrangea clusters nestled deeply inside the basket
  const hydCream = new T.MeshStandardMaterial({ color: '#f6f2e4', roughness: 0.78 });
  const hydLime = new T.MeshStandardMaterial({ color: '#e6ead4', roughness: 0.80 });
  const rand = makeRand(9201);
  for (const [hx, hy, hz, r] of [[-0.14, 0.22, -0.02, 0.082], [0.03, 0.23, -0.05, 0.088], [0.16, 0.21, 0.02, 0.078], [-0.04, 0.21, 0.07, 0.076]]) {
    for (let j = 0; j < 14; j++) {
      const a = (j / 14) * PI * 2 + rand() * 0.4;
      const d = (0.3 + rand() * 0.7) * r;
      ball(p, j % 3 === 0 ? hydLime : hydCream, hx + cos(a) * d, hy + (rand() - 0.3) * 0.05, hz + sin(a) * d, 0.024 + rand() * 0.01);
    }
  }

  // 3. 6 Large Blooming Oriental Pink-White Speckled Lilies with Curled Petals & Rust-Orange Stamens!
  const lilyTex = makeLilyPetalTex();
  const lilyMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: lilyTex,
    bumpMap: lilyTex,
    bumpScale: 0.005,
    roughness: 0.46,
    side: T.DoubleSide,
  });
  // Sculpted recurved 3D pointed lily petal geometry (flaring gracefully out & curling backward at tip)
  const lPetalGeo = new T.PlaneGeometry(1, 1, 5, 10);
  const lpPos = lPetalGeo.attributes.position;
  for (let i = 0; i < lpPos.count; i++) {
    const u = lpPos.getX(i) * 2; // -1..+1
    const v = lpPos.getY(i) + 0.5; // 0 (throat) .. 1 (pointed tip)
    const wProf = sin(Math.pow(v, 0.78) * PI) * (1 - 0.12 * v);
    const x = u * 0.042 * wProf;
    const y = v * 0.145;
    // Outward flare + recurved tip curl + subtle ruffled lily petal edge
    const flare = Math.pow(v, 1.8) * 0.062;
    const cup = (1 - u * u) * 0.011 * sin(v * PI);
    const ruffle = sin(v * PI * 5) * 0.004 * Math.abs(u) * sin(v * PI);
    lpPos.setXYZ(i, x, y, -flare + cup + ruffle);
  }
  lPetalGeo.computeVertexNormals();

  const filMat = new T.MeshStandardMaterial({ color: '#c4d8a2', roughness: 0.65 });
  const antherMat = new T.MeshStandardMaterial({ color: '#c44a1c', roughness: 0.72 });
  const buildLilyBloom = (x, y, z, rx, ry, rz, sc = 1) => {
    const fl = group(p, x, y, z);
    fl.rotation.set(rx, ry, rz);
    fl.scale.setScalar(sc);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * PI * 2;
      const pet = new T.Mesh(lPetalGeo, lilyMat);
      pet.rotation.order = 'YXZ';
      pet.rotation.y = a;
      pet.rotation.x = k % 2 === 0 ? 0.56 : 0.74;
      fl.add(pet);
    }
    // 6 graceful curving pale-green stamens tipped with rust-orange pollen anthers
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * PI * 2 + 0.25;
      const r1 = 0.022;
      const r2 = 0.044;
      tube(fl, filMat, [[0, 0.01, 0], [cos(a) * r1, 0.055, sin(a) * r1], [cos(a) * r2, 0.095, sin(a) * r2]], 0.0024);
      const anth = oval(fl, antherMat, cos(a) * r2, 0.098, sin(a) * r2, 0.011, 0.0042, 0.0042);
      anth.rotation.y = -a;
      anth.rotation.z = 0.4;
    }
    // Central pale green pistil
    tube(fl, filMat, [[0, 0.01, 0], [0.004, 0.06, 0.002], [0.012, 0.112, 0.005]], 0.0032);
    ball(fl, filMat, 0.012, 0.114, 0.005, 0.0075);
    return fl;
  };

  // Hero large front-right Oriental lily + 5 lush companions facing outward across the basket
  buildLilyBloom(0.14, 0.25, 0.16, 1.05, 0.28, -0.18, 1.18);
  buildLilyBloom(0.06, 0.30, 0.02, 0.42, -0.35, -0.15, 0.96);
  buildLilyBloom(-0.11, 0.28, 0.09, 0.72, -0.62, 0.28, 0.98);
  buildLilyBloom(-0.24, 0.23, 0.06, 1.12, -1.15, 0.35, 0.94);
  buildLilyBloom(0.27, 0.24, -0.02, 0.98, 1.08, -0.25, 1.02);
  buildLilyBloom(-0.02, 0.29, -0.13, -0.78, 0.15, 0.12, 0.92);

  // Dark emerald lance-shaped lily leaves poking around edges
  const leafMat = new T.MeshStandardMaterial({ color: '#3b6432', roughness: 0.56, side: T.DoubleSide });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * PI * 2 + 0.2;
    const lf = oval(p, leafMat, cos(a) * 0.24, 0.22, sin(a) * 0.18, 0.095, 0.012, 0.032);
    lf.rotation.y = -a;
    lf.rotation.z = -0.38;
  }

  // 4. Tall Delicate Airy Wild White Laceflower (Queen Anne's Lace) Sprigs Arching High Above the Handle!
  const stemMat = new T.MeshStandardMaterial({ color: '#4c7538', roughness: 0.68 });
  const laceFloretMat = new T.MeshStandardMaterial({ color: '#faf8f2', roughness: 0.82 });
  const laceBlushMat = new T.MeshStandardMaterial({ color: '#f2dbe2', roughness: 0.82 });
  const laceSprigs = [
    [-0.18, 0.54, -0.08], [-0.04, 0.62, -0.12], [0.16, 0.65, -0.06], [0.32, 0.56, -0.04],
    [-0.36, 0.42, 0.06], [-0.28, 0.49, -0.02], [0.36, 0.38, 0.10], [0.08, 0.48, -0.16],
    [-0.12, 0.44, -0.16], [0.24, 0.46, 0.08],
  ];
  for (let s = 0; s < laceSprigs.length; s++) {
    const [tx, ty, tz] = laceSprigs[s];
    tube(p, stemMat, [[tx * 0.22, 0.16, tz * 0.22], [tx * 0.62, 0.18 + (ty - 0.18) * 0.62, tz * 0.6], [tx, ty, tz]], 0.0032);
    // Frothy airy umbel spray of tiny white laceflower florets branching at tip
    for (let j = 0; j < 11; j++) {
      const a = (j / 11) * PI * 2 + s;
      const r = 0.018 + (j % 3) * 0.022;
      const fy = ty + (j % 2 === 0 ? 0.015 : -0.008);
      const fx = tx + cos(a) * r;
      const fz = tz + sin(a) * r;
      if (j < 5) tube(p, stemMat, [[tx, ty - 0.02, tz], [fx, fy, fz]], 0.0018);
      ball(p, s % 4 === 1 && j % 2 === 0 ? laceBlushMat : laceFloretMat, fx, fy, fz, 0.0085 + (j % 2) * 0.003);
    }
  }
  return p;
}

export function buildFrenchPicnicBasket(p, { group, mesh, ball, oval, cylinder, tube }) {
  // Reference: rustic light-brown willow picnic basket with red-striped white cotton napkin, crusty baguette, carrots, orange, yellow cherry tomatoes, white wine, dark berry bottle, raspberry cake, paper-wrapped deli roll & clear glass tumblers!
  const wTex = makeWickerTex(5, 3, 0.45);
  const willowMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: wTex,
    bumpMap: wTex,
    bumpScale: 0.024,
    emissive: '#442c16',
    emissiveIntensity: 0.18,
    roughness: 0.84,
  });
  const willowDark = new T.MeshStandardMaterial({
    color: '#eed6b8',
    map: wTex,
    bumpMap: wTex,
    bumpScale: 0.022,
    emissive: '#382210',
    emissiveIntensity: 0.14,
    roughness: 0.86,
  });

  // 1. Wide oval light-brown woven willow picnic basket + arched woven handle
  const bPts = [
    [0.01, 0], [0.19, 0.005], [0.24, 0.075], [0.285, 0.185], [0.305, 0.255], [0.285, 0.262], [0.255, 0.18],
  ].map(([x, y]) => new T.Vector2(x, y));
  const basket = mesh(p, new T.LatheGeometry(bPts, 34), willowMat, 0, 0, 0);
  basket.scale.set(1.16, 1.0, 0.94);
  const rim = new T.Mesh(new T.TorusGeometry(0.296, 0.018, 10, 34), willowDark);
  rim.rotation.x = PI / 2;
  rim.scale.set(1.16, 0.94, 1.0);
  rim.position.y = 0.255;
  p.add(rim);
  // Wide flat arched woven willow handle
  const hMesh = tube(p, willowDark, [[-0.33, 0.25, 0], [-0.25, 0.49, 0], [0, 0.56, 0], [0.25, 0.49, 0], [0.33, 0.25, 0]], 0.018);
  hMesh.scale.z = 1.45;

  // 2. White cotton-linen napkin with crimson-red stripes lining interior & draping naturally over front edge!
  const napTex = makeRedStripeNapkinTex();
  const napMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: napTex,
    bumpMap: napTex,
    bumpScale: 0.008,
    roughness: 0.92,
    side: T.DoubleSide,
  });
  // Soft fabric liner pillow inside the basket
  oval(p, new T.MeshStandardMaterial({ color: '#f3ece0', roughness: 0.94 }), 0, 0.17, 0, 0.29, 0.075, 0.22);
  // Sculpted draped napkin cascading over the front rim (+Z) onto the wooden floor
  const napGeo = new T.PlaneGeometry(0.42, 0.44, 12, 14);
  const nPos = napGeo.attributes.position;
  for (let i = 0; i < nPos.count; i++) {
    const u = nPos.getX(i) / 0.21; // -1..+1
    const v = (0.22 - nPos.getY(i)) / 0.44; // 0 (inside basket) .. 1 (draped hem on floor)
    const x = u * (0.21 + 0.05 * v) + sin(v * PI * 1.4) * 0.015;
    let y;
    let z;
    if (v < 0.28) {
      const k = v / 0.28;
      y = 0.23 + sin(k * PI * 0.5) * 0.045;
      z = 0.14 + k * 0.15;
    } else {
      const k = (v - 0.28) / 0.72;
      y = 0.275 * (1 - k * 0.94) + 0.015;
      z = 0.29 + k * 0.15 + sin(u * PI * 2.5) * 0.018 * k;
    }
    nPos.setXYZ(i, x, y, z);
  }
  napGeo.computeVertexNormals();
  mesh(p, napGeo, napMat, 0.02, 0, 0);

  // 3. Crusty Artisanal French Baguette protruding proudly along center
  const bagTex = makeBaguetteTex();
  const bagMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: bagTex,
    bumpMap: bagTex,
    bumpScale: 0.022,
    roughness: 0.84,
  });
  const bag = oval(p, bagMat, -0.02, 0.34, -0.05, 0.056, 0.24, 0.052);
  bag.rotation.set(-0.62, 0.08, -0.08);

  // 4. Three Fresh Orange Carrots with Feathery Bright-Green Leafy Tops (left side)
  const carrotMat = new T.MeshStandardMaterial({ color: '#e66c22', roughness: 0.52 });
  const frondMat = new T.MeshStandardMaterial({ color: '#4d8a32', roughness: 0.65 });
  const carrotSpecs = [
    [-0.14, 0.27, 0.02, -0.78, 0.18, 0.22],
    [-0.19, 0.25, 0.05, -0.84, 0.12, 0.34],
    [-0.11, 0.24, 0.08, -0.92, 0.24, 0.15],
  ];
  for (const [cx, cy, cz, rx, ry, rz] of carrotSpecs) {
    const cg = group(p, cx, cy, cz);
    cg.rotation.set(rx, ry, rz);
    mesh(cg, new T.ConeGeometry(0.024, 0.19, 14), carrotMat, 0, 0, 0).rotation.x = PI;
    for (let f = 0; f < 4; f++) {
      const fa = (f / 4) * PI * 2;
      tube(cg, frondMat, [[0, 0.09, 0], [cos(fa) * 0.022, 0.15, sin(fa) * 0.022], [cos(fa) * 0.042, 0.19, sin(fa) * 0.042]], 0.004);
    }
  }

  // 5. Whole Glossy Orange + Cut Green Lime Half + 5 Shiny Yellow Cherry Tomatoes (left-front)
  const orangeMat = new T.MeshStandardMaterial({ color: '#ef7f16', roughness: 0.34, metalness: 0.02 });
  ball(p, orangeMat, -0.22, 0.24, 0.11, 0.062);
  ball(p, frondMat, -0.22, 0.30, 0.11, 0.008);
  // Cut green lime half
  const limeRind = new T.MeshStandardMaterial({ color: '#467a28', roughness: 0.45 });
  const limePulp = new T.MeshStandardMaterial({ color: '#8ab848', roughness: 0.32 });
  const lime = cylinder(p, limeRind, -0.15, 0.23, 0.18, 0.040, 0.024);
  lime.rotation.set(0.45, 0, 0.2);
  const limeTop = cylinder(p, limePulp, -0.15, 0.242, 0.184, 0.036, 0.004);
  limeTop.rotation.set(0.45, 0, 0.2);
  // 5 glossy yellow cherry tomatoes / kumquats
  const tomatoMat = new T.MeshStandardMaterial({ color: '#ebb622', roughness: 0.18, metalness: 0.04 });
  for (const [tx, ty, tz] of [[-0.09, 0.27, -0.02], [-0.08, 0.26, 0.05], [-0.12, 0.28, -0.08], [-0.05, 0.25, 0.10], [-0.09, 0.24, 0.14]]) {
    ball(p, tomatoMat, tx, ty, tz, 0.024);
  }

  // 6. Pale-Yellow White/Fruit Wine Bottle with Vintage Paper Label + Dark Berry Swing-Top Bottle (right-back)
  const wineGlass = new T.MeshStandardMaterial({ color: '#dfe398', roughness: 0.14, metalness: 0.08 });
  const foilCream = new T.MeshStandardMaterial({ color: '#f2ead2', roughness: 0.44 });
  const labelTex = makeWineLabelTex();
  const labelMat = new T.MeshStandardMaterial({ color: '#ffffff', map: labelTex, roughness: 0.72 });

  const wineGrp = group(p, 0.17, 0.32, -0.06);
  wineGrp.rotation.set(-0.56, -0.24, -0.44);
  cylinder(wineGrp, wineGlass, 0, -0.04, 0, 0.048, 0.21);
  oval(wineGrp, wineGlass, 0, 0.068, 0, 0.048, 0.055, 0.048);
  cylinder(wineGrp, wineGlass, 0, 0.145, 0, 0.019, 0.10);
  cylinder(wineGrp, foilCream, 0, 0.185, 0, 0.0205, 0.055);
  mesh(wineGrp, new T.CylinderGeometry(0.049, 0.049, 0.11, 24, 1, true), labelMat, 0, -0.02, 0);

  // Dark berry juice / jam bottle tucked beside baguette
  const darkJuiceMat = new T.MeshStandardMaterial({ color: '#541424', roughness: 0.14, metalness: 0.08 });
  const jamGrp = group(p, 0.07, 0.30, -0.10);
  jamGrp.rotation.set(-0.58, 0.1, -0.24);
  cylinder(jamGrp, darkJuiceMat, 0, -0.02, 0, 0.042, 0.16);
  cylinder(jamGrp, darkJuiceMat, 0, 0.10, 0, 0.017, 0.08);
  cylinder(jamGrp, foilCream, 0, 0.148, 0, 0.020, 0.026);

  // 7. Artisanal Raspberry-Topped Cake Slice (right-front)
  const cakeGrp = group(p, 0.16, 0.27, 0.07);
  cakeGrp.rotation.set(0.24, -0.42, -0.14);
  const cakeMat = new T.MeshStandardMaterial({ color: '#d8a66e', roughness: 0.82 });
  const glazeMat = new T.MeshStandardMaterial({ color: '#f7f1e6', roughness: 0.35 });
  const raspMat = new T.MeshStandardMaterial({ color: '#d4264a', roughness: 0.38 });
  mesh(cakeGrp, new T.BoxGeometry(0.095, 0.078, 0.135), cakeMat, 0, 0, 0);
  mesh(cakeGrp, new T.BoxGeometry(0.098, 0.016, 0.138), glazeMat, 0, 0.042, 0);
  for (let r = 0; r < 18; r++) {
    const rx = ((r % 3) - 1) * 0.028 + (r % 2 ? 0.005 : -0.005);
    const rz = (Math.floor(r / 3) - 2.5) * 0.022;
    ball(cakeGrp, raspMat, rx, 0.056 + (r % 2) * 0.006, rz, 0.014);
  }

  // 8. Paper-Wrapped French Deli Cheese / Brioche Roll (front-center resting on napkin)
  const rollGrp = group(p, 0.02, 0.26, 0.15);
  rollGrp.rotation.set(0.28, 0.25, 0.06);
  const paperMat = new T.MeshStandardMaterial({ color: '#ede3cf', roughness: 0.88, side: T.DoubleSide });
  const cheeseRollMat = new T.MeshStandardMaterial({ color: '#f4e0a4', roughness: 0.52 });
  const oliveMat = new T.MeshStandardMaterial({ color: '#3b242c', roughness: 0.24 });
  mesh(rollGrp, new T.CylinderGeometry(0.048, 0.046, 0.145, 16, 1, true, 0, PI * 1.35), paperMat, 0, 0, 0).rotation.z = PI / 2;
  const roll = cylinder(rollGrp, cheeseRollMat, 0, 0.012, 0, 0.040, 0.135);
  roll.rotation.z = PI / 2;
  ball(rollGrp, oliveMat, -0.055, 0.018, 0.028, 0.018);

  // 9. Two Clear Translucent Glass Tumblers resting visibly on the floor right beside the picnic basket!
  const clearGlass = new T.MeshStandardMaterial({
    color: '#f2f9fd',
    transparent: true,
    opacity: 0.44,
    roughness: 0.08,
    metalness: 0.16,
    side: T.DoubleSide,
  });
  const glassRim = new T.MeshStandardMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.72,
    roughness: 0.08,
    metalness: 0.24,
  });
  // Tall faceted glass tumbler on right-front floor beside basket
  mesh(p, new T.CylinderGeometry(0.050, 0.038, 0.132, 20, 1, true), clearGlass, 0.44, 0.068, 0.08, 1, 1, 1, false);
  mesh(p, new T.CylinderGeometry(0.038, 0.038, 0.014, 20), clearGlass, 0.44, 0.008, 0.08, 1, 1, 1, false);
  mesh(p, new T.TorusGeometry(0.050, 0.0032, 8, 24), glassRim, 0.44, 0.134, 0.08, 1, 1, 1, false).rotation.x = PI / 2;
  // Footed glass coupe right beside it
  mesh(p, new T.CylinderGeometry(0.062, 0.034, 0.072, 20, 1, true), clearGlass, 0.40, 0.084, 0.25, 1, 1, 1, false);
  mesh(p, new T.TorusGeometry(0.062, 0.0032, 8, 24), glassRim, 0.40, 0.120, 0.25, 1, 1, 1, false).rotation.x = PI / 2;
  cylinder(p, clearGlass, 0.40, 0.030, 0.25, 0.008, 0.048);
  cylinder(p, glassRim, 0.40, 0.005, 0.25, 0.042, 0.009);

  return p;
}

// ── Bespoke French Neoclassical Champagne-Silver Carved Armchair + Honey-Brown Eyelet-Lace Rattan Basket ──

function makePeonySilkTex() {
  const rand = makeRand(941);
  return makeCanvasTex(512, 768, (g, w, h) => {
    // Luminous cream-ivory silk damask background with subtle tone-on-tone jacquard shadow swirls
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#f3ecde');
    bg.addColorStop(0.45, '#f8f2e6');
    bg.addColorStop(1, '#eae0ce');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle silk satin sheen weave
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = y % 6 === 0 ? 'rgba(255,253,248,0.22)' : 'rgba(176,162,138,0.06)';
      g.fillRect(0, y, w, 1);
    }
    // Delicate tone-on-tone cream jacquard damask background motif
    g.strokeStyle = 'rgba(206,192,166,0.30)';
    g.lineWidth = 4;
    for (let y = 80; y < h; y += 160) {
      for (let x = 96; x < w; x += 160) {
        g.beginPath();
        g.ellipse(x, y, 42, 24, 0.5, 0, PI * 2);
        g.ellipse(x, y, 42, 24, -0.5, 0, PI * 2);
        g.stroke();
      }
    }

    // Graceful antique olive-bronze embroidered floral stems curving upward
    g.strokeStyle = '#6c5c42';
    g.lineCap = 'round';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(w * 0.40, h * 0.94);
    g.bezierCurveTo(w * 0.44, h * 0.72, w * 0.50, h * 0.52, w * 0.47, h * 0.16);
    g.stroke();
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(w * 0.45, h * 0.68);
    g.quadraticCurveTo(w * 0.64, h * 0.56, w * 0.72, h * 0.46);
    g.stroke();
    g.beginPath();
    g.moveTo(w * 0.44, h * 0.54);
    g.quadraticCurveTo(w * 0.26, h * 0.44, w * 0.22, h * 0.34);
    g.stroke();

    // Embroidered antique bronze-olive peony leaves with fine satin stitch veining
    const leaves = [
      [w * 0.56, h * 0.63, -0.42, 54, 24, '#8b7958'],
      [w * 0.62, h * 0.55, -0.18, 46, 21, '#786647'],
      [w * 0.36, h * 0.68, 0.68, 44, 19, '#938160'],
      [w * 0.28, h * 0.48, 0.46, 48, 20, '#857454'],
      [w * 0.34, h * 0.30, -0.72, 36, 15, '#9b8a68'],
      [w * 0.58, h * 0.36, 0.55, 38, 16, '#8d7c5b'],
      [w * 0.52, h * 0.78, -0.58, 48, 20, '#7c6a4a'],
    ];
    for (const [lx, ly, rot, rx, ry, col] of leaves) {
      g.save();
      g.translate(lx, ly);
      g.rotate(rot);
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(0, 0, rx, ry, 0, 0, PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(246,238,220,0.45)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-rx * 0.85, 0);
      g.lineTo(rx * 0.85, 0);
      g.stroke();
      g.restore();
    }

    // Painterly silk-embroidered dusty-pink peony blossom builder (matching reference chair!)
    const drawEmbroideredPeony = (cx, cy, rad) => {
      // Outer ruffled soft blush-pink petals
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * PI * 2 + 0.2;
        const px = cx + cos(a) * rad * 0.56;
        const py = cy + sin(a) * rad * 0.56;
        const rg = g.createRadialGradient(cx, cy, rad * 0.12, px, py, rad * 0.68);
        rg.addColorStop(0, '#c87e7e');
        rg.addColorStop(0.55, '#e5b0ae');
        rg.addColorStop(1, '#f4dcd8');
        g.fillStyle = rg;
        g.beginPath();
        g.ellipse(px, py, rad * 0.48, rad * 0.36, a, 0, PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(176,104,106,0.34)';
        g.lineWidth = 1.4;
        g.stroke();
      }
      // Mid-layer cupped rosy petals
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2 + 0.55;
        const px = cx + cos(a) * rad * 0.32;
        const py = cy + sin(a) * rad * 0.32;
        g.fillStyle = i % 2 ? '#e9bbb8' : '#d99898';
        g.beginPath();
        g.ellipse(px, py, rad * 0.34, rad * 0.25, a, 0, PI * 2);
        g.fill();
      }
      // Delicate golden-ochre embroidered stamen center
      g.fillStyle = '#c49852';
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * PI * 2;
        const r = rad * (0.08 + rand() * 0.12);
        g.beginPath();
        g.arc(cx + cos(a) * r, cy + sin(a) * r, 3.2, 0, PI * 2);
        g.fill();
      }
      g.fillStyle = '#e8c474';
      g.beginPath();
      g.arc(cx, cy, rad * 0.08, 0, PI * 2);
      g.fill();
    };

    // Hero blooming pink peony in center + dainty upper peony bud + delicate gold-leaf accent wisps
    drawEmbroideredPeony(w * 0.50, h * 0.44, 112);
    drawEmbroideredPeony(w * 0.47, h * 0.20, 48);
    // Tiny secondary blossom tuck on lower right
    drawEmbroideredPeony(w * 0.69, h * 0.35, 32);
  }, 1, 1);
}

function makeEyeletLaceTex() {
  return makeCanvasTex(512, 160, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const scallops = 14;
    const sw = w / scallops;
    // Crisp white cotton eyelet crochet lace body with scalloped bottom border
    g.fillStyle = 'rgba(252,248,240,0.92)';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(w, 0);
    g.lineTo(w, h * 0.72);
    for (let i = scallops - 1; i >= 0; i--) {
      const cx = (i + 0.5) * sw;
      g.quadraticCurveTo(cx, h * 0.98, i * sw, h * 0.72);
    }
    g.closePath();
    g.fill();

    // Punch genuine transparent hollow-out eyelet embroidery holes (broderie anglaise!)
    g.save();
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < scallops; i++) {
      const cx = (i + 0.5) * sw;
      // Central daisy eyelet cutout + 6 surrounding petal eyelets
      g.beginPath();
      g.arc(cx, h * 0.54, 4.2, 0, PI * 2);
      g.fill();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * PI * 2;
        g.beginPath();
        g.ellipse(cx + cos(a) * 10.5, h * 0.54 + sin(a) * 10.5, 4.2, 2.5, a, 0, PI * 2);
        g.fill();
      }
      // Upper row of tiny circular eyelet cutouts
      g.beginPath();
      g.arc(cx, h * 0.22, 3.8, 0, PI * 2);
      g.arc(cx + sw * 0.5, h * 0.28, 3.0, 0, PI * 2);
      g.fill();
    }
    g.restore();

    // Raised bright white embroidered buttonhole stitching outlining scallops & eyelets
    g.strokeStyle = 'rgba(255,253,249,0.96)';
    g.lineWidth = 2.0;
    for (let i = 0; i < scallops; i++) {
      const cx = (i + 0.5) * sw;
      g.beginPath();
      g.arc(cx, h * 0.54, 5.2, 0, PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(i * sw, h * 0.72);
      g.quadraticCurveTo(cx, h * 0.96, (i + 1) * sw, h * 0.72);
      g.stroke();
    }
  }, 1, 1);
}

function buildRococoArmchair(parent, { group, mesh, ball, oval, cylinder, tube }) {
  // Reference: French neoclassical champagne-silver leaf carved armchair with cream silk pink-peony backrest, thick cream leather nailhead seat, curved armrests & cabriole legs
  const chair = group(parent, 0, 0, 0);

  const silverTex = makeCanvasTex(256, 256, (g, w, h) => {
    const rand = makeRand(982);
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#c8bca6');
    bg.addColorStop(0.35, '#ddd3be');
    bg.addColorStop(0.65, '#b6a890');
    bg.addColorStop(1, '#cfc3ae');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = i % 2 ? 'rgba(255,250,238,0.16)' : 'rgba(92,80,62,0.12)';
      g.fillRect(rand() * w, rand() * h, 14 + rand() * 24, 1.5);
    }
  }, 2, 2);
  const silverLeaf = new T.MeshStandardMaterial({
    color: '#d4c8b2',
    map: silverTex,
    bumpMap: silverTex,
    bumpScale: 0.005,
    roughness: 0.25,
    metalness: 0.78,
  });
  const silverAccent = new T.MeshStandardMaterial({
    color: '#bfb198',
    map: silverTex,
    roughness: 0.20,
    metalness: 0.85,
  });
  const nailMat = new T.MeshStandardMaterial({
    color: '#9b8d76',
    roughness: 0.22,
    metalness: 0.86,
  });
  const leatherTex = makeCanvasTex(256, 256, (g, w, h) => {
    const rand = makeRand(977);
    g.fillStyle = '#f8efe0';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4800; i++) {
      g.fillStyle = i % 2 ? 'rgba(216,198,168,0.10)' : 'rgba(255,253,246,0.16)';
      g.fillRect(rand() * w, rand() * h, 2, 2);
    }
  }, 2, 2);
  const creamLeather = new T.MeshStandardMaterial({
    color: '#fff9ef',
    map: leatherTex,
    bumpMap: leatherTex,
    bumpScale: 0.004,
    roughness: 0.44,
    metalness: 0.02,
  });
  const peonyTex = makePeonySilkTex();
  const peonySilk = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: peonyTex,
    bumpMap: peonyTex,
    bumpScale: 0.008,
    roughness: 0.56,
    metalness: 0.04,
  });

  // 1. Four Curved Cabriole Legs (复古猫脚微弯椅腿) with carved acanthus knees & scrolled hoof feet
  for (const sx of [-1, 1]) {
    // Front S-curve cabriole legs
    tube(chair, silverLeaf, [
      [sx * 0.295, 0.48, 0.275],
      [sx * 0.335, 0.38, 0.305],
      [sx * 0.295, 0.18, 0.275],
      [sx * 0.318, 0.04, 0.305],
      [sx * 0.325, 0.018, 0.315],
    ], 0.024);
    ball(chair, silverAccent, sx * 0.325, 0.022, 0.315, 0.026);
    // Carved rococo acanthus knee medallion on front legs
    oval(chair, silverAccent, sx * 0.318, 0.435, 0.292, 0.032, 0.046, 0.030);

    // Back gracefully swept saber/cabriole legs rising continuously into backrest stiles
    tube(chair, silverLeaf, [
      [sx * 0.245, 0.49, -0.255],
      [sx * 0.252, 0.30, -0.275],
      [sx * 0.262, 0.08, -0.325],
      [sx * 0.268, 0.018, -0.342],
    ], 0.023);
    ball(chair, silverAccent, sx * 0.268, 0.020, -0.342, 0.024);
  }

  // 2. Arched Carved Champagne-Silver Seat Apron Frame + Plump Cream Leather Cushion + Fine Silver Nailhead Trim!
  const apronCurve = new T.CatmullRomCurve3([
    new T.Vector3(-0.295, 0.475, 0.275),
    new T.Vector3(-0.14, 0.465, 0.325),
    new T.Vector3(0, 0.455, 0.340),
    new T.Vector3(0.14, 0.465, 0.325),
    new T.Vector3(0.295, 0.475, 0.275),
    new T.Vector3(0.285, 0.480, 0.0),
    new T.Vector3(0.245, 0.485, -0.255),
    new T.Vector3(0, 0.485, -0.270),
    new T.Vector3(-0.245, 0.485, -0.255),
    new T.Vector3(-0.285, 0.480, 0.0),
  ], true);
  mesh(chair, new T.TubeGeometry(apronCurve, 48, 0.026, 10, true), silverLeaf, 0, 0, 0);
  // Central carved scroll ornament along front seat apron
  oval(chair, silverAccent, 0, 0.452, 0.348, 0.075, 0.026, 0.016);

  // Thick plump cream-white nubuck leather seat cushion (beveled rounded trapezoidal profile)
  const seatShape = new T.Shape();
  seatShape.moveTo(-0.24, -0.24);
  seatShape.quadraticCurveTo(0, -0.265, 0.24, -0.24);
  seatShape.quadraticCurveTo(0.295, 0.0, 0.285, 0.255);
  seatShape.quadraticCurveTo(0, 0.335, -0.285, 0.255);
  seatShape.quadraticCurveTo(-0.295, 0.0, -0.24, -0.24);
  const seatGeo = new T.ExtrudeGeometry(seatShape, {
    depth: 0.078,
    bevelEnabled: true,
    bevelThickness: 0.048,
    bevelSize: 0.028,
    bevelSegments: 5,
  });
  seatGeo.rotateX(PI / 2);
  mesh(chair, seatGeo, creamLeather, 0, 0.585, 0.01);

  // Fine gleaming champagne-silver nailhead trim lining the entire seat perimeter!
  const nailGeo = new T.SphereGeometry(0.0105, 6, 6);
  const nailPts = apronCurve.getSpacedPoints(54);
  for (let i = 0; i < 54; i++) {
    const np = nailPts[i];
    const nm = new T.Mesh(nailGeo, nailMat);
    nm.position.set(np.x * 1.03, np.y + 0.028, np.z * 1.03);
    chair.add(nm);
  }

  // 3. Gracefully Curved Sweeping Rococo Armrests (优雅弯曲香槟银扶手)
  for (const sx of [-1, 1]) {
    tube(chair, silverLeaf, [
      [sx * 0.295, 0.495, 0.245],
      [sx * 0.325, 0.625, 0.245],
      [sx * 0.332, 0.725, 0.215],
      [sx * 0.315, 0.735, 0.065],
      [sx * 0.275, 0.725, -0.155],
      [sx * 0.252, 0.715, -0.265],
    ], 0.023);
    // Subtle carved armrest knuckle scroll at front bend
    oval(chair, silverAccent, sx * 0.332, 0.728, 0.220, 0.026, 0.024, 0.032);
  }

  // 4. Ornate Shield-Shaped Backrest (米白真丝粉牡丹刺绣靠背 + 顶部繁复洛可可雕花)
  const backGrp = group(chair, 0, 0.56, -0.255);
  backGrp.rotation.x = -0.16; // Gentle ergonomic recline matching reference armchair

  // Sculpted shield silhouette for upholstered peony silk backrest
  const shieldShape = new T.Shape();
  shieldShape.moveTo(0, 0.02);
  shieldShape.bezierCurveTo(0.20, 0.02, 0.24, 0.14, 0.265, 0.42);
  shieldShape.bezierCurveTo(0.29, 0.62, 0.28, 0.74, 0.18, 0.77);
  shieldShape.quadraticCurveTo(0.09, 0.78, 0, 0.85);
  shieldShape.quadraticCurveTo(-0.09, 0.78, -0.18, 0.77);
  shieldShape.bezierCurveTo(-0.28, 0.74, -0.29, 0.62, -0.265, 0.42);
  shieldShape.bezierCurveTo(-0.24, 0.14, -0.20, 0.02, 0, 0.02);

  // Upholstered cream-silk peony front panel (normalized planar UVs so the peony embroidery fills the shield!)
  const padGeo = new T.ExtrudeGeometry(shieldShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.012,
    bevelSegments: 4,
  });
  const pPos = padGeo.attributes.position;
  const pUv = padGeo.attributes.uv;
  for (let i = 0; i < pPos.count; i++) {
    const px = pPos.getX(i);
    const py = pPos.getY(i);
    pUv.setXY(i, (px + 0.29) / 0.58, (py - 0.01) / 0.85);
  }
  pUv.needsUpdate = true;
  mesh(backGrp, padGeo, peonySilk, 0, 0, -0.02);

  // Carved champagne-silver molded outer backrest frame wrapping the entire shield perimeter
  const framePts2D = shieldShape.getSpacedPoints(56);
  const framePts3D = framePts2D.map((v) => new T.Vector3(v.x * 1.07, v.y * 1.01 + 0.005, 0.006));
  const frameCurve = new T.CatmullRomCurve3(framePts3D, true);
  mesh(backGrp, new T.TubeGeometry(frameCurve, 64, 0.026, 10, true), silverLeaf, 0, 0, 0);
  // Inner delicate silver beading trim molding
  const innerFramePts = framePts2D.map((v) => new T.Vector3(v.x * 0.99, v.y * 0.995 + 0.008, 0.028));
  mesh(backGrp, new T.TubeGeometry(new T.CatmullRomCurve3(innerFramePts, true), 56, 0.009, 8, true), silverAccent, 0, 0, 0);

  // Ornate Rococo Shell & Acanthus Floral Crest Carving crowning the top center of the backrest!
  const crest = group(backGrp, 0, 0.86, 0.015);
  // Central sculpted Rococo fan shell medallion
  for (let k = -2; k <= 2; k++) {
    const a = k * 0.24;
    const lobe = oval(crest, silverAccent, sin(a) * 0.042, 0.036 + cos(a) * 0.024, 0.006, 0.018, 0.048, 0.018);
    lobe.rotation.z = -a;
  }
  ball(crest, silverAccent, 0, 0.095, 0.008, 0.022);
  // Symmetrical curling acanthus volute scrolls & beaded flourishes flanking the shell crest
  for (const s of [-1, 1]) {
    tube(crest, silverAccent, [
      [s * 0.025, 0.068, 0.008],
      [s * 0.088, 0.055, 0.010],
      [s * 0.145, 0.010, 0.008],
      [s * 0.215, -0.025, 0.006],
    ], 0.017);
    ball(crest, silverAccent, s * 0.092, 0.052, 0.016, 0.019);
    ball(crest, silverAccent, s * 0.155, 0.012, 0.014, 0.016);
    // Shoulder ear scrollwork at upper-left & upper-right shield corners
    oval(backGrp, silverAccent, s * 0.258, 0.745, 0.012, 0.032, 0.044, 0.022).rotation.z = s * -0.45;
  }

  return chair;
}

function buildEyeletLaceBasket(parent, { group, mesh, ball, tube }) {
  // Reference: handcrafted honey-brown woven rattan egg basket with white hollow-out eyelet lace rim, lace-wrapped handle grip & large trailing white eyelet lace bow!
  const bGrp = group(parent, 0, 0, 0);
  const wTex = makeWickerTex(5, 3, 0.36);
  const honeyRattan = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: wTex,
    bumpMap: wTex,
    bumpScale: 0.026,
    emissive: '#452b14',
    emissiveIntensity: 0.18,
    roughness: 0.84,
  });
  const handleRattan = new T.MeshStandardMaterial({
    color: '#ebd0b0',
    map: wTex,
    bumpMap: wTex,
    bumpScale: 0.024,
    emissive: '#38210f',
    emissiveIntensity: 0.15,
    roughness: 0.82,
  });
  const innerRattan = new T.MeshStandardMaterial({
    color: '#d4b088',
    map: wTex,
    bumpMap: wTex,
    bumpScale: 0.02,
    emissive: '#3b2512',
    emissiveIntensity: 0.14,
    roughness: 0.88,
    side: T.BackSide,
  });

  // 1. Handcrafted honey-brown oval rattan egg basket + woven rattan interior + braided rim
  const bPts = [
    [0.01, 0], [0.135, 0.005], [0.175, 0.055], [0.205, 0.135], [0.222, 0.215], [0.206, 0.222], [0.184, 0.145],
  ].map(([x, y]) => new T.Vector2(x, y));
  const body = mesh(bGrp, new T.LatheGeometry(bPts, 32), honeyRattan, 0, 0, 0);
  body.scale.set(1.12, 1.0, 0.96);
  const inner = new T.Mesh(new T.CylinderGeometry(0.198, 0.135, 0.195, 22, 1, true), innerRattan);
  inner.position.y = 0.115;
  inner.scale.set(1.10, 1.0, 0.94);
  bGrp.add(inner);
  const innerFloor = new T.Mesh(new T.CircleGeometry(0.142, 22), honeyRattan);
  innerFloor.rotation.x = -PI / 2;
  innerFloor.position.y = 0.024;
  innerFloor.scale.set(1.10, 0.94, 1);
  bGrp.add(innerFloor);
  const rim = new T.Mesh(new T.TorusGeometry(0.215, 0.014, 10, 32), handleRattan);
  rim.rotation.x = PI / 2;
  rim.scale.set(1.12, 0.96, 1.0);
  rim.position.y = 0.215;
  bGrp.add(rim);

  // 2. Tall Twisted Double-Strand Braided Rattan Arched Handle + White Lace Grip Wrap at Top!
  for (let s = 0; s < 2; s++) {
    const pts = [];
    for (let k = 0; k <= 18; k++) {
      const t = k / 18;
      const a = t * PI;
      const hx = -cos(a) * 0.22;
      const hy = 0.21 + sin(a) * 0.285;
      const twist = t * PI * 10 + s * PI;
      pts.push(new T.Vector3(hx + cos(twist) * 0.006, hy + sin(twist) * 0.004, sin(twist) * 0.009));
    }
    mesh(bGrp, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 30, 0.012, 8), handleRattan, 0, 0, 0);
  }

  // White hollow-out eyelet crochet lace texture for rim ruffle & large bow, plus opaque white woven cotton-lace wrap for handle grip
  const eyeletTex = makeEyeletLaceTex();
  const eyeletMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: eyeletTex,
    bumpMap: eyeletTex,
    bumpScale: 0.006,
    transparent: true,
    alphaTest: 0.14,
    roughness: 0.88,
    side: T.DoubleSide,
  });
  const wrapTex = makeCanvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#faf5ec';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(218,208,192,0.55)';
    g.lineWidth = 3;
    for (let y = 12; y < h; y += 24) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    g.fillStyle = 'rgba(226,216,200,0.45)';
    for (let y = 12; y < h; y += 24) {
      for (let x = 16; x < w; x += 32) {
        g.beginPath();
        g.arc(x, y, 4.5, 0, PI * 2);
        g.fill();
      }
    }
  }, 2, 1);
  const solidLaceMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: wrapTex,
    bumpMap: wrapTex,
    bumpScale: 0.008,
    roughness: 0.88,
    side: T.DoubleSide,
  });

  // White lace protective wrap tightly wound around the top center arc of the handle!
  const gripPts = [];
  for (let k = 0; k <= 12; k++) {
    const t = 0.28 + (k / 12) * 0.44;
    const a = t * PI;
    gripPts.push(new T.Vector3(-cos(a) * 0.22, 0.21 + sin(a) * 0.285, 0));
  }
  mesh(bGrp, new T.TubeGeometry(new T.CatmullRomCurve3(gripPts), 20, 0.023, 12), solidLaceMat, 0, 0, 0);

  // 3. Ruffled White Eyelet Crochet Lace Collar Encircling the Basket Rim!
  const ruffleGeo = new T.CylinderGeometry(0.228, 0.242, 0.088, 48, 4, true);
  const rPos = ruffleGeo.attributes.position;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i);
    const y = rPos.getY(i);
    const z = rPos.getZ(i);
    const v = (0.044 - y) / 0.088; // 0 (top gathered) .. 1 (bottom scalloped ruffle)
    const a = Math.atan2(z, x);
    const wave = 1 + 0.048 * sin(a * 16) * (0.35 + 0.65 * v);
    rPos.setXYZ(i, x * 1.12 * wave, y, z * 0.96 * wave);
  }
  ruffleGeo.computeVertexNormals();
  mesh(bGrp, ruffleGeo, eyeletMat, 0, 0.182, 0, 1, 1, 1, false);

  // 4. Large Sculpted White Eyelet Lace Bow with Naturally Trailing Ribbons Tied at the Handle Base!
  const laceBow = group(bGrp, -0.175, 0.212, 0.165);
  laceBow.rotation.y = -0.45;
  laceBow.rotation.z = 0.06;
  const bowLoop = buildSatinBowLoopGeo(0.088, 0.138, 0.046);
  for (const s of [-1, 1]) {
    const lp = new T.Mesh(bowLoop, eyeletMat);
    lp.scale.x = s;
    lp.rotation.z = s * -0.14;
    lp.rotation.y = s * -0.16;
    laceBow.add(lp);
  }
  ball(laceBow, solidLaceMat, 0, 0, 0.022, 0.024);
  // Two graceful trailing white eyelet lace ribbons cascading down the front of the basket
  const tail1 = new T.Mesh(buildSwallowtailRibbonGeo(0.072, 0.24, 0.026, -0.018), eyeletMat);
  tail1.position.set(-0.012, -0.01, 0.026);
  tail1.rotation.z = -0.22;
  laceBow.add(tail1);
  const tail2 = new T.Mesh(buildSwallowtailRibbonGeo(0.068, 0.21, 0.022, 0.016), eyeletMat);
  tail2.position.set(0.014, -0.01, 0.022);
  tail2.rotation.z = 0.14;
  laceBow.add(tail2);

  return bGrp;
}

function buildPleatedCurtain(parent, material, sideSign, rodY) {
  // Continuous sculpted linen drapery cloth with realistic soft gathers & natural tie-back sweep
  const segX = 36;
  const segY = 26;
  const geo = new T.PlaneGeometry(1, 1, segX, segY);
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    // u: 0 = inner edge toward fireplace, 1 = outer edge against wall
    // v: 0 = top at rod, 1 = bottom hem at floor
    const u = pos.getX(i) + 0.5;
    const v = 0.5 - pos.getY(i);

    // Sweeping French curtain edge curve (tucked softly outward near mid-lower height)
    const innerEdge = 3.48 + 0.72 * sin(v * PI * 0.72) + 0.36 * v * v;
    const outerEdge = 5.18;
    const x = sideSign * (innerEdge + u * (outerEdge - innerEdge));
    const y = (rodY - 0.08) * (1 - v) + 0.03 * v;

    // 7 organic vertical drapery pleats (deeper near bottom, pinched tighter at top rings)
    const pleatFreq = 7 * PI * 2;
    const pleatDepth = (0.08 + 0.065 * sin(v * PI)) * (0.72 + 0.28 * (1 - u));
    const wave = sin(u * pleatFreq + sideSign * 0.6) * pleatDepth;
    const belly = sin(v * PI) * 0.14 * (1 - u * 0.5);
    const z = wave + belly;

    pos.setXYZ(i, x, y, z);
    uv.setXY(i, u * 1.45, 1 - v);

    // Subtle real-time ambient occlusion darkening inside the recessed curtain pleats
    const ao = 0.84 + 0.16 * (0.5 + 0.5 * sin(u * pleatFreq + sideSign * 0.6));
    col[3 * i] = ao;
    col[3 * i + 1] = ao * 0.99;
    col[3 * i + 2] = ao * 0.98;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const m = new T.Mesh(geo, material);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function buildRuffledValance(parent, material, sideSign, rodY) {
  const segX = 28;
  const segY = 6;
  const geo = new T.PlaneGeometry(1, 1, segX, segY);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5;
    const v = 0.5 - pos.getY(i);
    const x = sideSign * (3.18 + u * 2.0);
    const ruffle = sin(u * 11 * PI) * (0.045 * v);
    const y = rodY - 0.02 - v * 0.36 + 0.02 * sin(u * 11 * PI) * v;
    const z = 0.11 + ruffle + 0.02 * sin(v * PI);
    pos.setXYZ(i, x, y, z);
    uv.setXY(i, u * 1.6, 1 - v * 0.35);
  }
  geo.computeVertexNormals();
  const m = new T.Mesh(geo, material);
  parent.add(m);
  return m;
}

function buildWickerBasket(parent, wickerMat, darkInnerMat, r, h, hasHandle = true) {
  const b = new T.Group();
  parent.add(b);
  const pts = [
    [0.01, 0],
    [r * 0.62, 0.01],
    [r * 0.95, h * 0.38],
    [r * 1.02, h * 0.72],
    [r * 0.92, h],
    [r * 0.85, h * 0.96],
  ].map(([x, y]) => new T.Vector2(x, y));
  const body = new T.Mesh(new T.LatheGeometry(pts, 28), wickerMat);
  body.castShadow = true;
  body.receiveShadow = true;
  b.add(body);
  // Dark shadowed interior cavity so hanging baskets look genuinely hollow & deep
  const inner = new T.Mesh(new T.CylinderGeometry(r * 0.84, r * 0.58, h * 0.86, 20, 1, true), darkInnerMat);
  inner.position.y = h * 0.52;
  b.add(inner);
  // Braided woven rim collar
  const rim = new T.Mesh(new T.TorusGeometry(r * 0.9, 0.022, 10, 28), wickerMat);
  rim.rotation.x = PI / 2;
  rim.position.y = h;
  b.add(rim);
  if (hasHandle) {
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(-r * 0.88, h, 0),
      new T.Vector3(-r * 0.62, h + r * 0.95, 0),
      new T.Vector3(0, h + r * 1.15, 0),
      new T.Vector3(r * 0.62, h + r * 0.95, 0),
      new T.Vector3(r * 0.88, h, 0),
    ]);
    b.add(new T.Mesh(new T.TubeGeometry(curve, 20, 0.017, 8, false), wickerMat));
  }
  return b;
}

// Soft cream linen-paper fallback/loading texture for the mantel painting
function createPaintingStatusTex(label, maxAniso = 4) {
  const w = 1600;
  const h = 900;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#fbf8f1';
  g.fillRect(0, 0, w, h);
  if (label) {
    g.fillStyle = '#7a604b';
    g.font = '500 44px system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, w / 2, h / 2 - 20);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

// Auto-crop excess pure-white margins while preserving pigtails, arms & shoe shadows,
// then composite cleanly onto a warm cream-ivory fine-art linen canvas (1600x900) nudged slightly up above the mantel clock.
function createCouplePaintingTex(img, maxAniso = 4) {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;

  // 1. Scan downscaled probe canvas to detect exact non-white illustration bounding box
  const probeMax = 512;
  const probeScale = Math.min(1, probeMax / Math.max(natW, natH));
  const pw = Math.max(1, Math.round(natW * probeScale));
  const ph = Math.max(1, Math.round(natH * probeScale));
  const probe = document.createElement('canvas');
  probe.width = pw;
  probe.height = ph;
  const pg = probe.getContext('2d', { willReadFrequently: true });
  pg.fillStyle = '#ffffff';
  pg.fillRect(0, 0, pw, ph);
  pg.drawImage(img, 0, 0, pw, ph);

  const data = pg.getImageData(0, 0, pw, ph).data;
  let minX = pw, minY = ph, maxX = 0, maxY = 0;
  let found = false;
  for (let y = 0; y < ph; y++) {
    const row = y * pw * 4;
    for (let x = 0; x < pw; x++) {
      const i = row + x * 4;
      if (data[i] < 245 || data[i + 1] < 245 || data[i + 2] < 245) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  let sx = 0, sy = 0, sw = natW, sh = natH;
  if (found && maxX > minX && maxY > minY) {
    const bw = (maxX - minX + 1) / probeScale;
    const bh = (maxY - minY + 1) / probeScale;
    // Conservative 6.5% uniform safety margin so twin pigtails, hair top, hands & floor shadow stay 100% intact
    const padX = bw * 0.065;
    const padY = bh * 0.065;
    sx = Math.max(0, Math.floor(minX / probeScale - padX));
    sy = Math.max(0, Math.floor(minY / probeScale - padY));
    const ex = Math.min(natW, Math.ceil((maxX + 1) / probeScale + padX));
    const ey = Math.min(natH, Math.ceil((maxY + 1) / probeScale + padY));
    sw = Math.max(1, ex - sx);
    sh = Math.max(1, ey - sy);
  }

  // 2. Compose onto horizontal gallery canvas (1600x900 matching 2.54x1.43 frame interior)
  const cw = 1600;
  const ch = 900;
  const out = document.createElement('canvas');
  out.width = cw;
  out.height = ch;
  const g = out.getContext('2d');

  // Warm cream-ivory paper background matching the French cottage palette
  const bg = g.createRadialGradient(cw * 0.5, ch * 0.45, 120, cw * 0.5, ch * 0.5, cw * 0.68);
  bg.addColorStop(0, '#fcf9f3');
  bg.addColorStop(0.75, '#faf6ee');
  bg.addColorStop(1, '#f4ede1');
  g.fillStyle = bg;
  g.fillRect(0, 0, cw, ch);

  // Fit cropped subject via contain (~83% of canvas height), centered horizontally & nudged +4.2% upward to clear mantel clock
  const maxDrawW = cw * 0.88;
  const maxDrawH = ch * 0.83;
  const fitScale = Math.min(maxDrawW / sw, maxDrawH / sh);
  const drawW = sw * fitScale;
  const drawH = sh * fitScale;
  const dx = (cw - drawW) * 0.5;
  const dy = (ch - drawH) * 0.5 - ch * 0.042;

  // Multiply blends the pure-white source margins seamlessly into the cream-ivory canvas (zero hard white box seam)
  g.save();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.globalCompositeOperation = 'multiply';
  g.drawImage(img, sx, sy, sw, sh, dx, dy, drawW, drawH);
  g.restore();

  // 3. Subtle fine cotton/linen canvas paper grain (very low alpha so illustration lines stay razor-sharp)
  const rand = makeRand(20261228);
  g.save();
  g.fillStyle = 'rgba(148, 126, 102, 0.028)';
  for (let y = 0; y < ch; y += 4) {
    g.fillRect(0, y, cw, 1);
  }
  g.fillStyle = 'rgba(136, 114, 92, 0.022)';
  for (let x = 0; x < cw; x += 5) {
    g.fillRect(x, 0, 1, ch);
  }
  for (let i = 0; i < 4800; i++) {
    const px = rand() * cw;
    const py = rand() * ch;
    g.fillStyle = rand() > 0.5 ? 'rgba(255,253,248,0.08)' : 'rgba(150,128,104,0.045)';
    g.fillRect(px, py, 2 + rand() * 3, 1.5);
  }
  g.restore();

  const tex = new T.CanvasTexture(out);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function buildFrenchCountryDecor({ room, hearth, art, table, sofa, group, mat, mesh, box, round, ball, oval, cylinder, tube, glow, point, shadow, pick, travel, chime, renderer, tasks }) {
  const wickerTexA = makeWickerTex(4, 3, 0.0);
  const wickerTexB = makeWickerTex(4, 3, -0.35);
  const wickerTexC = makeWickerTex(4, 3, 0.32);
  const makeWickerMat = (t) => mat('#ffffff', 0.88, 0, { map: t, bumpMap: t, bumpScale: 0.028 });
  const wickerMats = [makeWickerMat(wickerTexA), makeWickerMat(wickerTexB), makeWickerMat(wickerTexC)];
  const wickerMat = wickerMats[0];
  const basketDarkInner = mat('#4e341e', 0.96, 0, { side: T.BackSide });

  const warmWoodMat = mat('#98683e', 0.52, 0.02);
  const darkChairWood = mat('#5c3b24', 0.48, 0.03);
  const creamPlasterMat = mat('#f3eadb', 0.82, 0);
  const brassMat = mat('#c69f58', 0.28, 0.82);
  const silverMat = mat('#d6cfc5', 0.24, 0.88);
  const twineMat = mat('#b49266', 0.94, 0);

  const blueStripeTex = makeStripeFabricTex('#ede6d8', '#8697a2', 24, 62, 2, 1);
  const curtainMat = new T.MeshStandardMaterial({
    map: blueStripeTex,
    bumpMap: blueStripeTex,
    bumpScale: 0.015,
    vertexColors: true,
    roughness: 0.9,
    metalness: 0,
    side: T.DoubleSide,
  });
  const valanceMat = new T.MeshStandardMaterial({
    map: blueStripeTex,
    bumpMap: blueStripeTex,
    bumpScale: 0.014,
    roughness: 0.9,
    metalness: 0,
    side: T.DoubleSide,
  });

  const floralTex = makeFloralFabricTex('#f3e9d9', '#cf8488', '#738a65', '#e4c282', 2, 2);
  const floralMat = new T.MeshStandardMaterial({
    map: floralTex,
    bumpMap: floralTex,
    bumpScale: 0.012,
    roughness: 0.9,
    metalness: 0,
    side: T.DoubleSide,
  });

  // ── 1. Overhead Wooden Curtain Rod + Sculpted Pleated Vertical-Stripe Curtains + 5 Detailed Wicker Baskets ──
  const canopy = group(room, 0, 0, -1.78);
  const rodY = 4.28;
  const rodMesh = cylinder(canopy, warmWoodMat, 0, rodY, 0, 0.036, 9.8);
  rodMesh.rotation.z = PI / 2;
  for (const s of [-1, 1]) ball(canopy, brassMat, s * 4.92, rodY, 0, 0.068);
  for (let x = -4.7; x <= 4.7; x += 0.32) {
    if (Math.abs(x) < 3.05) continue;
    const ring = mesh(canopy, new T.TorusGeometry(0.052, 0.011, 8, 18), warmWoodMat, x, rodY, 0);
    ring.rotation.y = PI / 2;
  }
  for (const s of [-1, 1]) {
    buildPleatedCurtain(canopy, curtainMat, s, rodY);
    buildRuffledValance(canopy, valanceMat, s, rodY);
  }

  // Row of 5 varied-tone woven wicker baskets hanging across the center rod (each rigged on a fixed-top pendulum pivot!)
  const basketSpecs = [
    { x: -1.48, drop: 0.32, r: 0.26, h: 0.25, rot: 0.25, m: 0 },
    { x: -0.78, drop: 0.27, r: 0.23, h: 0.28, rot: -0.35, m: 1 },
    { x: -0.14, drop: 0.36, r: 0.18, h: 0.19, rot: 0.45, m: 2 },
    { x: 0.56, drop: 0.28, r: 0.25, h: 0.22, rot: -0.2, m: 0 },
    { x: 1.24, drop: 0.40, r: 0.17, h: 0.23, rot: 0.3, m: 1 },
  ];
  const hangingBaskets = [];
  basketSpecs.forEach((bs, idx) => {
    // Pivot sits strictly at the top of the hanging rope on the wooden beam rod so swings stay anchored!
    const pivot = group(canopy, bs.x, rodY, 0);
    pivot.name = `basket_${idx}`;
    pivot.userData.basketIndex = idx;

    const rope = cylinder(pivot, twineMat, 0, -bs.drop * 0.5, 0, 0.007, bs.drop);
    rope.userData.basketIndex = idx;

    const b = buildWickerBasket(pivot, wickerMats[bs.m], basketDarkInner, bs.r, bs.h, true);
    const baseY = -(bs.drop + bs.h + bs.r * 0.92);
    b.position.set(0, baseY, 0);
    b.rotation.y = bs.rot;
    b.name = `basketBody_${idx}`;
    b.traverse((ch) => { ch.userData.basketIndex = idx; });

    // Enlarged invisible hitSphere (~25% wider than visual outline for effortless desktop & mobile clicking)
    const hitRadius = Math.max(bs.r, bs.h) * 1.42;
    const hitSphere = new T.Mesh(
      new T.SphereGeometry(hitRadius, 12, 12),
      new T.MeshBasicMaterial({ visible: false })
    );
    hitSphere.name = `basketHit_${idx}`;
    hitSphere.position.set(0, bs.h * 0.58, 0);
    hitSphere.userData.basketIndex = idx;
    hitSphere.userData.isBasketHit = true;
    b.add(hitSphere);

    // Subtle warm hover / click glow halo at basket mouth
    const glowMat = new T.MeshBasicMaterial({
      color: '#ffe4a6',
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      depthWrite: false,
    });
    const mouthGlow = new T.Mesh(new T.RingGeometry(bs.r * 0.55, bs.r * 1.28, 28), glowMat);
    mouthGlow.rotation.x = -PI / 2;
    mouthGlow.position.set(0, bs.h + 0.015, 0);
    b.add(mouthGlow);

    hangingBaskets.push({
      index: idx,
      name: `basket_${idx}`,
      pivot,
      basket: b,
      hitSphere,
      glowMat,
      baseY,
      mouthY: bs.h,
      radius: bs.r,
      height: bs.h,
    });
  });

  // ── 2. Foreground Conical Floral Fabric Pendant Lamp (crisp floral print + linen trim piping!) ──
  const pendant = group(room, -1.78, 3.24, 1.38);
  cylinder(pendant, twineMat, 0, 0.92, 0, 0.01, 1.75);
  const shadeGeo = new T.CylinderGeometry(0.32, 0.62, 0.56, 40, 1, true);
  const shadeMat = new T.MeshStandardMaterial({
    map: floralTex,
    bumpMap: floralTex,
    bumpScale: 0.01,
    emissiveMap: floralTex,
    emissive: new T.Color('#ffd99e'),
    emissiveIntensity: 0.26,
    roughness: 0.88,
    side: T.DoubleSide,
  });
  mesh(pendant, shadeGeo, shadeMat, 0, 0, 0);
  // Subtle cream fabric bias trim piping on top & bottom rim of lampshade
  const trimPiping = mat('#e8dcc7', 0.86, 0);
  mesh(pendant, new T.TorusGeometry(0.322, 0.011, 8, 36), trimPiping, 0, 0.28, 0).rotation.x = PI / 2;
  mesh(pendant, new T.TorusGeometry(0.622, 0.013, 8, 40), trimPiping, 0, -0.28, 0).rotation.x = PI / 2;
  const bulbMat = new T.MeshBasicMaterial({ color: '#fff3d4' });
  ball(pendant, bulbMat, 0, -0.05, 0, 0.068);
  const pendantGlow = glow(pendant, 0, -0.18, 0, 1.05, '#ffdba0');
  const pendantLight = point(room, '#ffdda6', 4.2, -1.78, 2.86, 1.38, 6.4);

  // ── 3. French Carved Fireplace Molding + High-Res Impressionist Floral Oil Painting + Glossy Ceramic Wall Plates ──
  for (const s of [-1, 1]) {
    round(hearth, creamPlasterMat, s * 1.44, 1.15, 0.56, 0.26, 2.24, 0.26, 0.03);
    round(hearth, creamPlasterMat, s * 1.44, 2.22, 0.6, 0.34, 0.14, 0.34, 0.02);
    // Subtle recessed vertical flute trim on each pilaster
    round(hearth, mat('#e4d8c4', 0.84, 0), s * 1.44, 1.15, 0.688, 0.08, 1.78, 0.02, 0.008);
  }
  round(hearth, creamPlasterMat, 0, 2.34, 0.55, 3.36, 0.16, 0.56, 0.03);

  const paintAniso = renderer?.capabilities ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
  let currentPaintingTex = createPaintingStatusTex('', paintAniso);
  const paintingMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: currentPaintingTex,
    roughness: 0.78,
    metalness: 0,
  });
  const paintingMesh = mesh(
    art,
    new T.PlaneGeometry(2.54, 1.43),
    paintingMat,
    0,
    0,
    0.072,
  );
  paintingMesh.name = 'mantelCouplePainting';

  const paintingLoadTask = new Promise((resolve) => {
    new T.TextureLoader().load(
      PAINTING_IMAGE_URL,
      (loadedTex) => {
        try {
          loadedTex.colorSpace = T.SRGBColorSpace;
          const composedTex = createCouplePaintingTex(loadedTex.image, paintAniso);
          loadedTex.dispose();
          const prevTex = currentPaintingTex;
          currentPaintingTex = composedTex;
          paintingMat.map = composedTex;
          paintingMat.needsUpdate = true;
          prevTex?.dispose();
        } catch (err) {
          console.warn('壁炉上方挂画合成失败，回退至原图:', err);
          loadedTex.colorSpace = T.SRGBColorSpace;
          loadedTex.anisotropy = paintAniso;
          const prevTex = currentPaintingTex;
          currentPaintingTex = loadedTex;
          paintingMat.map = loadedTex;
          paintingMat.needsUpdate = true;
          prevTex?.dispose();
        }
        resolve();
      },
      undefined,
      () => {
        console.warn(`未能加载壁炉上方挂画 (${PAINTING_IMAGE_URL})，请确认已将图片保存为 couple-painting.jpg`);
        const fallbackTex = createPaintingStatusTex('请放入 couple-painting.jpg 图片', paintAniso);
        const prevTex = currentPaintingTex;
        currentPaintingTex = fallbackTex;
        paintingMat.map = fallbackTex;
        paintingMat.needsUpdate = true;
        prevTex?.dispose();
        resolve();
      },
    );
  });
  if (Array.isArray(tasks)) tasks.push(paintingLoadTask);

  // Glossy glazed ceramic decorative wall plates
  const plateGeo = new T.CylinderGeometry(0.27, 0.21, 0.045, 32);
  plateGeo.rotateX(PI / 2);
  for (const [px, py, variant] of [[-1.78, 3.78, 0], [1.76, 3.78, 1]]) {
    const pTex = makeCeramicPlateTex(variant);
    const pMat = new T.MeshStandardMaterial({
      color: '#ffffff',
      map: pTex,
      roughness: 0.22,
    });
    mesh(room, plateGeo, pMat, px, py, -4.68);
  }

  // Bespoke vintage French princess lace cherub lamp (left) + pearlescent ceramic pitcher with pink-white double tulips & rose bone china teacup (right)
  const ceramicMat = new T.MeshStandardMaterial({
    color: '#f4ede1',
    roughness: 0.22,
    metalness: 0.02,
  });
  const dryRoseMat = mat('#d18b8e', 0.86, 0);
  buildTulipPitcherAndTeacup(hearth, { group, mesh, ball, tube });
  const { pleatMat, mantelLampGlow, mantelLampPoint } = buildPrincessCherubLamp(hearth, {
    group, mesh, ball, oval, cylinder, glow, point,
  });

  // ── 4. Left Wall Cleared Cleanly for Retractable Motorized Cinema Screen (cinema.js) ──
  // (Legacy pine wreath & molding frame removed cleanly so the Venetian cream plaster wall stays spotless.)

  // ── 5. Pastel Sage Low Side Cabinet with Warm Natural Wood Tabletop (directly beneath projection wall!) ──
  const sageTex = makeSageCabinetTex();
  const sageMat = mat('#ffffff', 0.62, 0, { map: sageTex, bumpMap: sageTex, bumpScale: 0.01 });
  const cabTopWoodMat = new T.MeshStandardMaterial({
    color: '#c9a378',
    roughness: 0.46,
    metalness: 0.04,
  });
  const cab = group(room, -4.92, 0, -0.3);
  cab.name = 'leftWallCabinet';
  cab.rotation.y = PI / 2;
  round(cab, sageMat, 0, 0.54, 0, 1.04, 1.02, 0.48, 0.025);
  const cabTopMesh = round(cab, cabTopWoodMat, 0, 1.08, 0, 1.12, 0.06, 0.54, 0.018);
  cabTopMesh.name = 'leftWallCabinetTop';
  cabTopMesh.receiveShadow = true;
  for (const s of [-1, 1]) {
    round(cab, sageMat, s * 0.24, 0.54, 0.245, 0.42, 0.82, 0.03, 0.01);
    ball(cab, brassMat, s * 0.07, 0.60, 0.275, 0.024);
  }
  shadow(room, -4.86, 0.022, -0.3, 0.76, 1.3);

  // ── 6. French Neoclassical Champagne-Silver Carved Armchair (Peony Silk Backrest + Cream Leather Seat) + Honey-Brown Eyelet-Lace Rattan Basket ──
  const chair = group(room, 3.68, 0, 1.32);
  chair.rotation.y = -2.06;
  shadow(chair, 0, 0.018, 0, 1.05, 1.05);
  buildRococoArmchair(chair, { group, mesh, ball, oval, cylinder, tube });
  const laceBasket = buildEyeletLaceBasket(chair, { group, mesh, ball, tube });
  laceBasket.position.set(0.03, 0.628, 0.06);
  laceBasket.rotation.y = 0.22;
  laceBasket.scale.setScalar(0.84);
  shadow(chair, 0.03, 0.635, 0.06, 0.42, 0.38);

  // ── 7. Curly Plaid-Bow Teddy Bear & Wedding Penguin Groom/Bride Plushies on Sofa Backrest ──
  const bearGrp = buildPlaidTeddyBear(sofa, { group, ball, oval });
  bearGrp.position.set(-1.28, 1.50, -0.32);
  bearGrp.rotation.y = 0.22;
  bearGrp.scale.setScalar(1.06);

  const penguinsGrp = buildWeddingPenguins(sofa, { group, mesh, ball, oval, cylinder });
  penguinsGrp.position.set(-0.74, 1.51, -0.36);
  penguinsGrp.rotation.y = 0.14;
  penguinsGrp.scale.setScalar(1.04);

  // ── 8. Coffee Table French Country Styling (Crisp Lace Runner, Metallic Silver Candelabra, Books, Glazed Jar, Wicker Lamp) ──
  const laceTex = makeLaceRunnerTex();
  const laceMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: laceTex,
    bumpMap: laceTex,
    bumpScale: 0.008,
    alphaTest: 0.42,
    roughness: 0.92,
    side: T.DoubleSide,
  });
  const runnerTop = mesh(table, new T.PlaneGeometry(0.56, 1.48), laceMat, -0.02, 0.713, 0);
  runnerTop.rotation.x = -PI / 2;
  for (const s of [-1, 1]) {
    const drop = mesh(table, new T.PlaneGeometry(0.56, 0.24), laceMat, -0.02, 0.59, s * 0.742);
    if (s < 0) drop.rotation.y = PI;
  }

  // Antique metallic silver 3-branch candelabra (controlled warm flames, no blown-out bloom!)
  const cand = group(table, 0.05, 0.715, -0.45);
  cylinder(cand, silverMat, 0, 0.015, 0, 0.09, 0.03);
  cylinder(cand, silverMat, 0, 0.17, 0, 0.021, 0.30);
  const candleWaxMat = new T.MeshStandardMaterial({ color: '#faf3e4', roughness: 0.46 });
  const flameGlows = [];
  for (const [cx, cy, ch] of [[0, 0.32, 0.22], [-0.15, 0.28, 0.18], [0.15, 0.28, 0.18]]) {
    if (cx !== 0) {
      tube(cand, silverMat, [[0, 0.22, 0], [cx * 0.6, 0.20, 0], [cx, cy, 0]], 0.01);
    }
    cylinder(cand, silverMat, cx, cy, 0, 0.036, 0.022);
    cylinder(cand, candleWaxMat, cx, cy + ch * 0.5, 0, 0.018, ch);
    oval(cand, new T.MeshBasicMaterial({ color: '#ffe5a3' }), cx, cy + ch + 0.024, 0, 0.011, 0.024, 0.011);
    flameGlows.push(glow(cand, cx, cy + ch + 0.032, 0, 0.18, '#ffd48a'));
  }

  // Open botanical illustration book + LISETTE vintage magazine
  const bookTex = makeBotanicalBookTex();
  const bookMat = mat('#ffffff', 0.86, 0, { map: bookTex, bumpMap: bookTex, bumpScale: 0.005 });
  const bookGrp = group(table, -0.54, 0.715, 0.48);
  bookGrp.rotation.y = 0.14;
  round(bookGrp, mat('#7c5a3e', 0.72), 0, 0.01, 0, 0.46, 0.018, 0.33, 0.005);
  mesh(bookGrp, new T.PlaneGeometry(0.43, 0.30), bookMat, 0, 0.022, 0).rotation.x = -PI / 2;

  const magTex = makeMagazineCoverTex();
  const magGrp = group(table, -0.94, 0.715, 0.44);
  magGrp.rotation.y = -0.18;
  round(magGrp, mat('#ffffff', 0.65, 0, { map: magTex }), 0, 0.008, 0, 0.22, 0.014, 0.28, 0.003);

  // Sugar jar & left tabletop dish are now built by sugar.js (mint gilded sugar jar + cut-crystal dish & silver tongs)
  return {
    pendantLight,
    pendantGlow,
    mantelLampGlow,
    mantelLampPoint,
    flameGlows,
    shadeMat,
    pleatMat,
    leftCabinet: cab,
    leftCabinetTop: cabTopMesh,
    hangingBaskets,
    botanicalBook: bookGrp,
    setLighting(dayFactor, warmth) {
      const lampAmt = (0.24 + 0.76 * (1 - dayFactor)) * (0.3 + 0.7 * warmth);
      pendantLight.intensity = (1.8 + 5.2 * (1 - dayFactor)) * (0.25 + 0.75 * warmth);
      mantelLampPoint.intensity = (1.2 + 2.8 * (1 - dayFactor)) * (0.35 + 0.65 * warmth);
      pendantGlow.material.opacity = 0.14 + 0.44 * lampAmt;
      mantelLampGlow.material.opacity = 0.20 + 0.48 * lampAmt;
      shadeMat.emissiveIntensity = 0.18 + 0.48 * lampAmt;
      pleatMat.emissiveIntensity = 0.28 + 0.62 * lampAmt;
      for (const fg of flameGlows) fg.material.opacity = 0.28 + 0.48 * lampAmt;
    },
  };
}

export function styleFrenchSofa(obj) {
  const pinkStripe = makeStripeFabricTex('#f5ece4', '#d69497', 22, 52, 3, 2);
  obj.traverse((m) => {
    if (!m.isMesh) return;
    const isWood = /leg|wood|foot|frame/i.test(m.name || '');
    if (isWood) {
      m.material = new T.MeshStandardMaterial({ color: '#825636', roughness: 0.54, metalness: 0.03 });
    } else {
      m.material = new T.MeshStandardMaterial({
        map: pinkStripe,
        bumpMap: pinkStripe,
        bumpScale: 0.014,
        color: '#ffffff',
        roughness: 0.92,
        metalness: 0,
      });
    }
    m.castShadow = m.receiveShadow = true;
  });
}

let cachedSageMat;
export function styleFrenchBookshelf(obj) {
  if (!cachedSageMat) {
    const sageTex = makeSageCabinetTex();
    cachedSageMat = new T.MeshStandardMaterial({
      map: sageTex,
      bumpMap: sageTex,
      bumpScale: 0.01,
      color: '#ecf3e4',
      roughness: 0.64,
      metalness: 0,
    });
  }
  obj.traverse((m) => {
    if (!m.isMesh) return;
    m.material = cachedSageMat;
    m.castShadow = m.receiveShadow = true;
  });
}

export function styleFrenchCoffeeTable(obj) {
  obj.traverse((m) => {
    if (!m.isMesh) return;
    m.material = m.material.clone();
    m.material.color.set('#b8895b');
    m.material.roughness = 0.48;
    m.material.metalness = 0.04;
    m.material.envMapIntensity = 0.75;
    m.material.needsUpdate = true;
    m.castShadow = m.receiveShadow = true;
  });
}
