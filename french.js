import * as T from './vendor/three.module.js';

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

// ── 3D High-Detail French Country Builders ──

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

export function buildFrenchCountryDecor({ room, hearth, art, table, sofa, group, mat, mesh, box, round, ball, oval, cylinder, tube, glow, point, shadow, pick, travel }) {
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

  // Row of 5 varied-tone woven wicker baskets hanging across the center rod
  const basketSpecs = [
    { x: -1.48, drop: 0.32, r: 0.26, h: 0.25, rot: 0.25, m: 0 },
    { x: -0.78, drop: 0.27, r: 0.23, h: 0.28, rot: -0.35, m: 1 },
    { x: -0.14, drop: 0.36, r: 0.18, h: 0.19, rot: 0.45, m: 2 },
    { x: 0.56, drop: 0.28, r: 0.25, h: 0.22, rot: -0.2, m: 0 },
    { x: 1.24, drop: 0.40, r: 0.17, h: 0.23, rot: 0.3, m: 1 },
  ];
  for (const bs of basketSpecs) {
    cylinder(canopy, twineMat, bs.x, rodY - bs.drop * 0.5, 0, 0.007, bs.drop);
    const b = buildWickerBasket(canopy, wickerMats[bs.m], basketDarkInner, bs.r, bs.h, true);
    b.position.set(bs.x, rodY - bs.drop - bs.h - bs.r * 0.92, 0);
    b.rotation.y = bs.rot;
  }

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

  const paintingTex = makeFloralPaintingTex();
  mesh(
    art,
    new T.PlaneGeometry(2.54, 1.43),
    new T.MeshStandardMaterial({
      color: '#ffffff',
      map: paintingTex,
      bumpMap: paintingTex,
      bumpScale: 0.008,
      roughness: 0.48,
      emissive: '#d8c5a2',
      emissiveMap: paintingTex,
      emissiveIntensity: 0.10,
    }),
    0,
    0,
    0.072,
  );

  // Glossy glazed ceramic decorative wall plates
  const plateGeo = new T.CylinderGeometry(0.27, 0.21, 0.045, 32);
  plateGeo.rotateX(PI / 2);
  for (const [px, py, variant] of [[-1.76, 3.68, 0], [1.74, 3.74, 1]]) {
    const pTex = makeCeramicPlateTex(variant);
    const pMat = new T.MeshStandardMaterial({
      color: '#ffffff',
      map: pTex,
      roughness: 0.22,
    });
    mesh(room, plateGeo, pMat, px, py, -4.68);
  }

  // Glossy glazed ceramic pitcher with dried dusty roses + striped pleated-shade mantel lamp
  const pitcherPts = [
    [0.01, 0], [0.11, 0], [0.15, 0.12], [0.14, 0.26], [0.09, 0.35], [0.11, 0.43], [0.08, 0.43],
  ].map(([x, y]) => new T.Vector2(x, y));
  const ceramicMat = new T.MeshStandardMaterial({
    color: '#f4ede1',
    roughness: 0.22,
    metalness: 0.02,
  });
  mesh(hearth, new T.LatheGeometry(pitcherPts, 28), ceramicMat, 1.18, 2.41, 0.48);
  const stemMat = mat('#667b59', 0.88, 0);
  const dryRoseMat = mat('#d18b8e', 0.86, 0);
  const dryCreamMat = mat('#f0dfc0', 0.86, 0);
  for (let i = 0; i < 13; i++) {
    const dx = ((i % 5) - 2) * 0.09 + sin(i * 2.1) * 0.03;
    const dz = (Math.floor(i / 5) - 1) * 0.055;
    const dy = 0.22 + (i % 3) * 0.085;
    tube(hearth, stemMat, [[1.18, 2.78, 0.48], [1.18 + dx * 0.6, 2.86 + dy * 0.6, 0.48 + dz], [1.18 + dx, 2.86 + dy, 0.48 + dz]], 0.0055);
    ball(hearth, i % 3 === 0 ? dryCreamMat : dryRoseMat, 1.18 + dx, 2.88 + dy, 0.48 + dz, i % 2 ? 0.04 : 0.03);
  }

  const mLamp = group(hearth, -1.16, 2.41, 0.48);
  cylinder(mLamp, ceramicMat, 0, 0.2, 0, 0.09, 0.4);
  const pleatTex = makeStripeFabricTex('#f5eee2', '#7e92a1', 16, 36, 4, 1);
  const pleatMat = new T.MeshStandardMaterial({
    map: pleatTex,
    bumpMap: pleatTex,
    bumpScale: 0.012,
    emissiveMap: pleatTex,
    emissive: new T.Color('#ffd696'),
    emissiveIntensity: 0.28,
    roughness: 0.86,
    side: T.DoubleSide,
  });
  mesh(mLamp, new T.CylinderGeometry(0.11, 0.23, 0.24, 28, 1, true), pleatMat, 0, 0.48, 0);
  const mantelLampGlow = glow(mLamp, 0, 0.42, 0.14, 0.58, '#ffd89a');

  // ── 4. French Dried Lavender & Rose Wall Wreath ──
  const wreath = group(room, -5.16, 2.18, -0.3);
  wreath.rotation.y = PI / 2;
  mesh(wreath, new T.TorusGeometry(0.54, 0.072, 12, 36), wickerMat, 0, 0, 0);
  const lavMat = mat('#9880a8', 0.88, 0);
  const sageLeafMat = mat('#7c916e', 0.86, 0);
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * PI * 2;
    const rx = cos(a) * 0.54;
    const ry = sin(a) * 0.54;
    const lf = oval(wreath, sageLeafMat, rx, ry, 0.06, 0.105, 0.048, 0.04);
    lf.rotation.z = a + 0.5;
    if (i % 2 === 0) ball(wreath, i % 4 === 0 ? dryRoseMat : lavMat, rx * 1.03, ry * 1.03, 0.095, 0.048);
  }
  const ribbonMat = new T.MeshStandardMaterial({ color: '#f3ead8', roughness: 0.88 });
  for (const s of [-1, 1]) {
    const loop = oval(wreath, ribbonMat, s * 0.12, -0.56, 0.1, 0.13, 0.058, 0.028);
    loop.rotation.z = s * 0.25;
    const tail = box(wreath, ribbonMat, s * 0.08, -0.78, 0.08, 0.065, 0.36, 0.014);
    tail.rotation.z = s * 0.18;
  }

  // ── 5. Pastel Sage Hand-Painted Side Cabinet (satin chalk-paint finish!) ──
  const sageTex = makeSageCabinetTex();
  const sageMat = mat('#ffffff', 0.62, 0, { map: sageTex, bumpMap: sageTex, bumpScale: 0.01 });
  const cab = group(room, -4.92, 0, -0.3);
  cab.rotation.y = PI / 2;
  round(cab, sageMat, 0, 0.54, 0, 1.04, 1.02, 0.48, 0.025);
  round(cab, creamPlasterMat, 0, 1.08, 0, 1.12, 0.06, 0.54, 0.018);
  for (const s of [-1, 1]) {
    round(cab, sageMat, s * 0.24, 0.54, 0.245, 0.42, 0.82, 0.03, 0.01);
    ball(cab, brassMat, s * 0.07, 0.60, 0.275, 0.024);
  }
  shadow(room, -4.86, 0.022, -0.3, 0.76, 1.3);

  // ── 6. Right-Side French Wooden Spindle Chair + Floral Ruffled Cushion + Hanging Wicker Bag ──
  const chair = group(room, 3.62, 0, 1.34);
  chair.rotation.y = -2.28;
  shadow(chair, 0, 0.02, 0, 0.88, 0.88);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      cylinder(chair, darkChairWood, sx * 0.25, 0.29, sz * 0.24, 0.023, 0.58);
    }
    cylinder(chair, darkChairWood, sx * 0.25, 0.16, 0, 0.013, 0.48).rotation.x = PI / 2;
  }
  round(chair, darkChairWood, 0, 0.58, 0, 0.58, 0.045, 0.54, 0.015);
  round(chair, floralMat, 0, 0.64, 0.01, 0.59, 0.095, 0.55, 0.035);
  for (let i = 0; i < 6; i++) {
    oval(chair, floralMat, -0.25 + i * 0.1, 0.54, 0.28, 0.068, 0.085, 0.03);
    oval(chair, floralMat, 0.29, 0.54, -0.22 + i * 0.088, 0.03, 0.085, 0.068);
  }
  for (const sx of [-1, 1]) {
    cylinder(chair, darkChairWood, sx * 0.25, 0.96, -0.25, 0.023, 0.78);
  }
  for (const y of [0.84, 1.06, 1.28]) {
    round(chair, darkChairWood, 0, y, -0.25, 0.54, 0.055, 0.035, 0.012);
  }
  const bag = buildWickerBasket(chair, wickerMats[2], basketDarkInner, 0.21, 0.26, true);
  bag.position.set(0.02, 0.68, -0.11);
  bag.scale.set(1.15, 1.0, 0.58);
  const bagCloth = round(chair, floralMat, 0.02, 0.88, -0.02, 0.42, 0.18, 0.14, 0.02);
  bagCloth.rotation.x = 0.08;

  // ── 7. Vintage Teddy Bear & Antique Cloth Dolls on Sofa Backrest ──
  const bearMat = new T.MeshStandardMaterial({ color: '#b4875a', roughness: 0.96 });
  const dollDress1 = mat('#8798a4', 0.9, 0);
  const dollDress2 = mat('#d69c9e', 0.9, 0);
  const skinMat = mat('#f3dfd0', 0.82, 0);
  const hairMat = mat('#6a4a35', 0.88, 0);
  const toySpecs = [
    { x: -1.32, y: 1.46, z: -0.34, type: 'bear' },
    { x: -0.92, y: 1.52, z: -0.38, type: 'doll', dress: dollDress1 },
    { x: -0.58, y: 1.50, z: -0.40, type: 'doll', dress: dollDress2 },
  ];
  for (const ts of toySpecs) {
    const toy = group(sofa, ts.x, ts.y, ts.z);
    toy.rotation.y = 0.15;
    if (ts.type === 'bear') {
      oval(toy, bearMat, 0, 0.04, 0, 0.11, 0.13, 0.1);
      ball(toy, bearMat, 0, 0.21, 0.02, 0.095);
      for (const s of [-1, 1]) {
        ball(toy, bearMat, s * 0.075, 0.29, 0.01, 0.036);
        oval(toy, bearMat, s * 0.1, 0.08, 0.05, 0.045, 0.07, 0.045);
        oval(toy, bearMat, s * 0.065, -0.06, 0.09, 0.048, 0.048, 0.085);
      }
      ball(toy, mat('#4a301e', 0.6), 0, 0.2, 0.11, 0.022);
    } else {
      mesh(toy, new T.ConeGeometry(0.12, 0.24, 18), ts.dress, 0, 0.05, 0);
      ball(toy, skinMat, 0, 0.22, 0.01, 0.072);
      ball(toy, hairMat, 0, 0.245, -0.015, 0.075);
      for (const s of [-1, 1]) oval(toy, ts.dress, s * 0.09, 0.09, 0.03, 0.035, 0.075, 0.035);
    }
  }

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

  // Glossy white ceramic lidded sugar jar
  const jar = group(table, 0.34, 0.715, -0.45);
  oval(jar, ceramicMat, 0, 0.068, 0, 0.075, 0.068, 0.075);
  oval(jar, new T.MeshStandardMaterial({ color: '#7b926c', roughness: 0.25 }), 0, 0.125, 0, 0.062, 0.025, 0.062);
  ball(jar, ceramicMat, 0, 0.155, 0, 0.02);

  // Mini wicker basket warm night-lamp on table
  const tBasket = buildWickerBasket(table, wickerMats[0], basketDarkInner, 0.11, 0.12, true);
  tBasket.position.set(-0.32, 0.715, -0.44);
  ball(tBasket, new T.MeshBasicMaterial({ color: '#ffdf9e' }), 0, 0.12, 0, 0.048);
  const tableLampGlow = glow(tBasket, 0, 0.14, 0, 0.38, '#ffd487');

  return {
    pendantLight,
    pendantGlow,
    mantelLampGlow,
    tableLampGlow,
    flameGlows,
    shadeMat,
    pleatMat,
    setLighting(dayFactor, warmth) {
      const lampAmt = (0.24 + 0.76 * (1 - dayFactor)) * (0.3 + 0.7 * warmth);
      pendantLight.intensity = (1.8 + 5.2 * (1 - dayFactor)) * (0.25 + 0.75 * warmth);
      pendantGlow.material.opacity = 0.14 + 0.44 * lampAmt;
      mantelLampGlow.material.opacity = 0.14 + 0.42 * lampAmt;
      tableLampGlow.material.opacity = 0.18 + 0.46 * lampAmt;
      shadeMat.emissiveIntensity = 0.18 + 0.48 * lampAmt;
      pleatMat.emissiveIntensity = 0.18 + 0.48 * lampAmt;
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
