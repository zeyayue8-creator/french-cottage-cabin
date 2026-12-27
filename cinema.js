// ============================================================================
// 法式乡村小屋 · 隐藏式电动投影幕布 + 复古投影仪 + 实体/网页遥控器模块
// ============================================================================
// 固定默认视频配置（不想每次手动上传时，改这一行即可；把视频文件和 cabin.html 放在同一目录）
// 本地网页“＋ 添加我的视频”通过 Blob URL 仅保存在本次页面会话中，刷新后需重新选择；
// 若想每次打开网页自动固定播放，请直接填写下方 MY_VIDEO_URL。
export const MY_VIDEO_URL = "./media/our-movie.mp4?v=1"; // 固定预置的专属视频（H.264/AAC 全平台兼容）

import * as T from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/round.js';

const { PI, sin, cos, abs, min, max, atan2 } = Math;

function easeInOutSine(t) {
  const x = max(0, min(1, t));
  return -(cos(PI * x) - 1) / 2;
}

function easeOutCubic(t) {
  const u = 1 - max(0, min(1, t));
  return 1 - u * u * u;
}

function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = rx > 1 ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  t.wrapT = ry > 1 ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// ── 1. Procedural Textures (Matte Screen Cloth, Walnut Wood, Remote Icons) ───

function makeMatteClothTex() {
  const rand = makeRand(4021);
  return makeCanvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f6f1e6';
    g.fillRect(0, 0, w, h);
    // Subtle warm-white matte woven fabric grain (prevents harsh plastic slab look)
    g.strokeStyle = 'rgba(208,198,180,0.22)';
    g.lineWidth = 1;
    for (let y = 0; y < h; y += 3) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    for (let x = 0; x < w; x += 4) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(196,184,166,0.16)';
      g.fillRect(rand() * w, rand() * h, 1.5, 1.5);
    }
  }, 3, 2);
}

function makeWalnutTex() {
  const rand = makeRand(8817);
  return makeCanvasTex(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#5a3a24');
    gr.addColorStop(0.5, '#6d472c');
    gr.addColorStop(1, '#52331f');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const wave = sin(y * 0.08) * 14 + sin(y * 0.23) * 5;
      g.strokeStyle = rand() > 0.45 ? 'rgba(42,24,13,0.34)' : 'rgba(148,104,68,0.18)';
      g.lineWidth = 1 + rand() * 1.8;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(w * 0.33, y + wave * 0.4, w * 0.66, y - wave * 0.4, w, y);
      g.stroke();
    }
  });
}

function makeNameplateTex() {
  return makeCanvasTex(512, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#e5c782');
    gr.addColorStop(0.5, '#cfa858');
    gr.addColorStop(1, '#b68c3e');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6b4c16';
    g.lineWidth = 5;
    g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#3b270b';
    g.font = '600 44px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('CINÉMA · 1954', w / 2, h / 2 + 2);
  });
}

function makeDpadRingTex() {
  return makeCanvasTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    const gr = g.createRadialGradient(cx - 40, cy - 40, 20, cx, cy, w * 0.52);
    gr.addColorStop(0, '#96989e');
    gr.addColorStop(0.65, '#82848a');
    gr.addColorStop(1, '#6f7177');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    // Subtle concentric bevels
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, w * 0.46, 0, PI * 2);
    g.stroke();

    // Crisp off-white chevron arrows at Top (∧), Bottom (∨), Left (<), Right (>)
    const drawChevron = (x, y, rot) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.strokeStyle = '#f4f0e8';
      g.lineWidth = 10;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(-20, 10);
      g.lineTo(0, -10);
      g.lineTo(20, 10);
      g.stroke();
      g.restore();
    };
    const r = w * 0.345;
    drawChevron(cx, cy - r, 0);        // Up (Volume +)
    drawChevron(cx, cy + r, PI);       // Down (Volume -)
    drawChevron(cx - r, cy, -PI / 2);  // Left (Prev)
    drawChevron(cx + r, cy, PI / 2);   // Right (Next)
  });
}

function makeButtonIconTex(kind) {
  return makeCanvasTex(256, 256, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    const gr = g.createRadialGradient(cx - 24, cy - 28, 10, cx, cy, w * 0.54);
    gr.addColorStop(0, '#9a9ca2');
    gr.addColorStop(0.68, '#818389');
    gr.addColorStop(1, '#6c6e74');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#f5f2ea';
    g.lineWidth = 12;
    g.lineJoin = 'round';
    if (kind === 'circle') {
      g.beginPath();
      g.arc(cx, cy, 42, 0, PI * 2);
      g.stroke();
    } else if (kind === 'square') {
      const s = 68;
      g.strokeRect(cx - s / 2, cy - s / 2, s, s);
    }
  });
}

// Built-in cozy ambient cinema CanvasTexture (warm hearth glow, floating golden bokeh & gentle guide text)
function createAmbientCinemaFeed() {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 540;
  const g = c.getContext('2d');
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.minFilter = T.LinearFilter;
  tex.magFilter = T.LinearFilter;

  const rand = makeRand(1954);
  const bokeh = Array.from({ length: 28 }, () => ({
    x: rand() * c.width,
    y: rand() * c.height,
    r: 14 + rand() * 52,
    vy: 6 + rand() * 16,
    phase: rand() * PI * 2,
    warm: rand(),
  }));

  function render(t, caption = '点击遥控器面板「＋ 添加我的视频」换上喜欢的影片') {
    const w = c.width, h = c.height;
    // Deep cozy cinema night backdrop with flickering warm hearth light
    const bg = g.createRadialGradient(
      w * (0.5 + 0.04 * sin(t * 0.7)),
      h * 0.82,
      20,
      w * 0.5,
      h * 0.52,
      w * 0.68
    );
    const pulse = 0.5 + 0.5 * sin(t * 2.4) * cos(t * 1.3);
    bg.addColorStop(0, `rgb(${Math.round(238 + pulse * 14)}, ${Math.round(146 + pulse * 20)}, 74)`);
    bg.addColorStop(0.32, '#8d4828');
    bg.addColorStop(0.68, '#361f18');
    bg.addColorStop(1, '#19100e');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Soft glowing embers / hearth silhouette glow at bottom
    for (let i = 0; i < 7; i++) {
      const fx = w * (0.34 + i * 0.055) + sin(t * 3.1 + i) * 14;
      const fh = 72 + 28 * sin(t * 4.2 + i * 1.4);
      const fg = g.createRadialGradient(fx, h - 22, 6, fx, h - fh * 0.45, fh);
      fg.addColorStop(0, 'rgba(255,232,168,0.44)');
      fg.addColorStop(0.55, 'rgba(235,118,52,0.18)');
      fg.addColorStop(1, 'rgba(235,118,52,0)');
      g.fillStyle = fg;
      g.beginPath();
      g.arc(fx, h - 20, fh, 0, PI * 2);
      g.fill();
    }

    // Floating warm golden bokeh orbs
    for (const b of bokeh) {
      const y = ((b.y - t * b.vy) % (h + 120) + (h + 120)) % (h + 120) - 60;
      const x = b.x + sin(t * 0.65 + b.phase) * 26;
      const a = (0.09 + 0.10 * sin(t * 1.6 + b.phase)) * (0.7 + 0.3 * b.warm);
      const bg2 = g.createRadialGradient(x, y, 2, x, y, b.r);
      bg2.addColorStop(0, `rgba(255,234,192,${a * 1.8})`);
      bg2.addColorStop(0.6, `rgba(244,182,118,${a * 0.7})`);
      bg2.addColorStop(1, 'rgba(244,182,118,0)');
      g.fillStyle = bg2;
      g.beginPath();
      g.arc(x, y, b.r, 0, PI * 2);
      g.fill();
    }

    // Subtle French cinema vintage corner vignette & fine gold border
    g.strokeStyle = 'rgba(244,218,170,0.34)';
    g.lineWidth = 2;
    g.strokeRect(32, 26, w - 64, h - 52);

    // Elegant French header & Chinese guidance caption
    g.textAlign = 'center';
    g.fillStyle = 'rgba(255,244,224,0.92)';
    g.font = 'italic 40px Georgia, serif';
    g.fillText('Cinéma de la Maison · 1954', w / 2, h * 0.42);

    g.fillStyle = 'rgba(245,222,186,0.72)';
    g.font = '18px Georgia, serif';
    g.fillText('✦   暖炉微光 · 法式家庭放映室   ✦', w / 2, h * 0.51);

    // Crisp pill behind guidance text
    g.fillStyle = 'rgba(30,18,14,0.46)';
    const pw = 660, ph = 46, px = (w - pw) / 2, py = h * 0.64;
    g.beginPath();
    g.roundRect(px, py, pw, ph, 23);
    g.fill();
    g.strokeStyle = 'rgba(246,218,176,0.36)';
    g.lineWidth = 1.5;
    g.stroke();

    g.fillStyle = '#fdf4e4';
    g.font = '21px system-ui, sans-serif';
    g.fillText(caption, w / 2, py + 30);

    tex.needsUpdate = true;
  }

  render(0);
  return { texture: tex, render };
}

// ── 2. Build Motorized Retractable Ceiling Screen (`screenAssembly`) ─────────

function buildMotorizedScreen(room, { software }) {
  // Left wall inner surface is x = -5.37; curtain ends around z = -1.35; front shelves start at z = 4.13.
  // Centered cleanly in the red rectangle of Reference Photo 1:
  //   screenCenterZ = 0.85, screenX = -5.26 (0.11 units off wall → zero z-fighting)
  //   W = 2.96, H = W * 9 / 16 = 1.665 (strict 16:9!), topY = 3.74 → bottomY = 2.075
  //   Clears left cabinet (y=1.11), remote (y=1.13), rocking horse (y=0.72), phonograph (y=1.15) by >0.92m!
  const SCREEN_W = 2.96;
  const SCREEN_H = SCREEN_W * 9 / 16; // 1.665
  const BORDER_W = 0.052; // ~1.76% of W (within 1.5%–2%)
  const INNER_W = SCREEN_W - BORDER_W * 2;
  const INNER_H = SCREEN_H - BORDER_W * 2;
  const SCREEN_X = -5.26;
  const SCREEN_Z = 0.85;
  const TOP_Y = 3.74;

  const screenAssembly = new T.Group();
  screenAssembly.name = 'screenAssembly';
  // Local +Z faces +X (into room); local +X points toward -Z (viewer's right when looking at screen)
  screenAssembly.position.set(SCREEN_X, 0, SCREEN_Z);
  screenAssembly.rotation.y = PI / 2;
  room.add(screenAssembly);

  // Continuous French architectural ceiling bulkhead spanning cleanly from curtain (-Z) to front wall (+Z)
  // Matches Reference Photo 3 & 4: flush ceiling soffit with flat white recessed housing plate & thin black slot!
  const soffitMat = new T.MeshStandardMaterial({
    color: '#dfd0ba',
    roughness: 0.88,
    metalness: 0,
  });
  const soffit = new T.Mesh(new T.BoxGeometry(6.40, 1.12, 0.34), soffitMat);
  soffit.position.set(-0.55, 4.32, 0.05);
  soffit.receiveShadow = true;
  screenAssembly.add(soffit);
  // Subtle plaster cove molding along the full lower front edge of the bulkhead
  const cornice = new T.Mesh(new T.BoxGeometry(6.42, 0.042, 0.032), new T.MeshStandardMaterial({
    color: '#e8dcc8',
    roughness: 0.84,
  }));
  cornice.position.set(-0.55, 3.78, 0.22);
  screenAssembly.add(cornice);

  // A. Ceiling Recessed Housing Plate (`ceilingHousing`) — flat warm-white rounded-rect cover flush on soffit underside!
  const housingW = SCREEN_W * 1.055; // ~5.5% wider than W (3.12m)
  const housingD = 0.22;
  const plateShape = new T.Shape();
  const hw = housingW / 2, hd = housingD / 2, cr = 0.034;
  plateShape.moveTo(-hw + cr, -hd);
  plateShape.lineTo(hw - cr, -hd);
  plateShape.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  plateShape.lineTo(hw, hd - cr);
  plateShape.quadraticCurveTo(hw, hd, hw - cr, hd);
  plateShape.lineTo(-hw + cr, hd);
  plateShape.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  plateShape.lineTo(-hw, -hd + cr);
  plateShape.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);

  const housingMat = new T.MeshStandardMaterial({
    color: '#f8f4ec',
    roughness: 0.44,
    metalness: 0.06,
  });
  const plateGeo = new T.ExtrudeGeometry(plateShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  plateGeo.rotateX(PI / 2);

  const ceilingHousing = new T.Group();
  ceilingHousing.name = 'ceilingHousing';
  ceilingHousing.position.set(0, TOP_Y + 0.022, 0.01);
  screenAssembly.add(ceilingHousing);

  const coverPlate = new T.Mesh(plateGeo, housingMat);
  coverPlate.receiveShadow = true;
  ceilingHousing.add(coverPlate);

  // Narrow crisp black exit slot (`slotOpening`) + dark recessed cavity inside
  const slotMat = new T.MeshStandardMaterial({
    color: '#111114',
    roughness: 0.92,
    metalness: 0.05,
  });
  const slotW = SCREEN_W * 1.032; // slightly wider than white cloth
  const slotOpening = new T.Mesh(new T.BoxGeometry(slotW, 0.010, 0.036), slotMat);
  slotOpening.name = 'slotOpening';
  slotOpening.position.set(0, -0.015, -0.010);
  ceilingHousing.add(slotOpening);

  const slotCavity = new T.Mesh(new T.BoxGeometry(slotW, 0.06, 0.044), slotMat);
  slotCavity.position.set(0, 0.012, -0.010);
  ceilingHousing.add(slotCavity);

  // B. Synchronized Moving Screen Pivot (`screenSwayGroup` anchored at TOP_Y)
  const screenSwayGroup = new T.Group();
  screenSwayGroup.name = 'screenSwayGroup';
  screenSwayGroup.position.set(0, TOP_Y, 0);
  screenAssembly.add(screenSwayGroup);

  const clothTex = makeMatteClothTex();
  const clothMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: clothTex,
    roughness: 0.86,
    metalness: 0.02,
    side: T.DoubleSide,
  });
  const clothMesh = new T.Mesh(new T.PlaneGeometry(SCREEN_W, SCREEN_H), clothMat);
  clothMesh.name = 'clothMesh';
  clothMesh.castShadow = true;
  clothMesh.receiveShadow = true;
  clothMesh.userData.cinemaAction = 'screenToggle';
  screenSwayGroup.add(clothMesh);

  // 4 Separate Matte Charcoal-Black Frame Bars (no stretched frame textures!)
  const borderMat = new T.MeshStandardMaterial({
    color: '#1e1f22',
    roughness: 0.88,
    metalness: 0.06,
  });
  const blackFrame = new T.Group();
  blackFrame.name = 'blackFrame';
  screenSwayGroup.add(blackFrame);

  const leftBorder = new T.Mesh(new T.BoxGeometry(BORDER_W, SCREEN_H, 0.008), borderMat);
  leftBorder.name = 'leftBorder';
  leftBorder.position.set(-SCREEN_W / 2 + BORDER_W / 2, -SCREEN_H / 2, 0.003);
  blackFrame.add(leftBorder);

  const rightBorder = new T.Mesh(new T.BoxGeometry(BORDER_W, SCREEN_H, 0.008), borderMat);
  rightBorder.name = 'rightBorder';
  rightBorder.position.set(SCREEN_W / 2 - BORDER_W / 2, -SCREEN_H / 2, 0.003);
  blackFrame.add(rightBorder);

  const topBorder = new T.Mesh(new T.BoxGeometry(SCREEN_W, BORDER_W, 0.008), borderMat);
  topBorder.name = 'topBorder';
  topBorder.position.set(0, -BORDER_W / 2, 0.0035);
  blackFrame.add(topBorder);

  const bottomInnerBorder = new T.Mesh(new T.BoxGeometry(SCREEN_W, BORDER_W, 0.008), borderMat);
  bottomInnerBorder.name = 'bottomInnerBorder';
  bottomInnerBorder.position.set(0, -SCREEN_H + BORDER_W / 2, 0.0035);
  blackFrame.add(bottomInnerBorder);

  // Sleek White Weighted Bottom Pull Bar (`bottomBar`) with rounded end caps
  const bottomBar = new T.Group();
  bottomBar.name = 'bottomBar';
  screenSwayGroup.add(bottomBar);

  const barLen = SCREEN_W * 1.028; // 2.8% wider than cloth
  const barMat = new T.MeshStandardMaterial({
    color: '#f8f5ee',
    roughness: 0.36,
    metalness: 0.12,
  });
  const barRod = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, barLen, 16), barMat);
  barRod.rotation.z = PI / 2;
  barRod.castShadow = true;
  bottomBar.add(barRod);

  const capMat = new T.MeshStandardMaterial({ color: '#e6e0d4', roughness: 0.42, metalness: 0.15 });
  for (const s of [-1, 1]) {
    const cap = new T.Mesh(new T.SphereGeometry(0.0165, 12, 12), capMat);
    cap.position.x = s * (barLen / 2);
    cap.scale.set(0.75, 1, 1);
    bottomBar.add(cap);
  }

  // C. Dual Non-Stretching Video Layer (`videoBacking` + `videoMesh`) — ONLY visible once fully deployed!
  const videoBackingMat = new T.MeshBasicMaterial({
    color: '#08080a',
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const videoBacking = new T.Mesh(new T.PlaneGeometry(INNER_W, INNER_H), videoBackingMat);
  videoBacking.name = 'videoBacking';
  videoBacking.position.set(0, -SCREEN_H / 2, 0.0075);
  videoBacking.visible = false;
  videoBacking.userData.cinemaAction = 'screenToggle';
  screenSwayGroup.add(videoBacking);

  const videoMat = new T.MeshBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0,
    toneMapped: false,
  });
  const videoMesh = new T.Mesh(new T.PlaneGeometry(INNER_W, INNER_H), videoMat);
  videoMesh.name = 'videoMesh';
  videoMesh.position.set(0, -SCREEN_H / 2, 0.0105);
  videoMesh.visible = false;
  videoMesh.userData.cinemaAction = 'screenToggle';
  screenSwayGroup.add(videoMesh);

  // Subtle warm wall ambient spill light + halo when projector plays
  const screenSpillLight = new T.PointLight('#ffe9c6', 0, 5.2, 1.5);
  screenSpillLight.position.set(0, -SCREEN_H / 2, 0.85);
  screenSwayGroup.add(screenSpillLight);

  const spillHaloMat = new T.MeshBasicMaterial({
    map: makeCanvasTex(256, 256, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, w * 0.12, w / 2, h / 2, w * 0.5);
      gr.addColorStop(0, 'rgba(255,236,204,0.42)');
      gr.addColorStop(0.6, 'rgba(255,222,175,0.16)');
      gr.addColorStop(1, 'rgba(255,222,175,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }),
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const spillHalo = new T.Mesh(new T.PlaneGeometry(SCREEN_W * 1.42, SCREEN_H * 1.55), spillHaloMat);
  spillHalo.position.set(0, -SCREEN_H / 2, -0.04);
  screenSwayGroup.add(spillHalo);

  // Synchronized extension updater (strictly follows Section 2 formula!)
  function setExtension(h, visible = true, swayRad = 0) {
    const clampedH = max(0.001, min(SCREEN_H, h));
    const ratio = clampedH / SCREEN_H;

    clothMesh.visible = visible;
    blackFrame.visible = visible;
    bottomBar.visible = visible;

    if (!visible) {
      screenSwayGroup.rotation.x = 0;
      screenSwayGroup.rotation.z = 0;
      return;
    }

    clothMesh.scale.y = ratio;
    clothMesh.position.y = -clampedH / 2;

    leftBorder.scale.y = ratio;
    leftBorder.position.y = -clampedH / 2;
    rightBorder.scale.y = ratio;
    rightBorder.position.y = -clampedH / 2;

    topBorder.position.y = -min(BORDER_W / 2, clampedH / 2);
    topBorder.scale.y = min(1, clampedH / BORDER_W);

    bottomInnerBorder.position.y = -clampedH + min(BORDER_W / 2, clampedH / 2);
    bottomInnerBorder.scale.y = min(1, clampedH / BORDER_W);

    bottomBar.position.y = -clampedH - 0.014;

    // Very gentle air-damped sway (≤ 0.45°), decaying smoothly to 0 at bottom
    screenSwayGroup.rotation.z = swayRad;
  }

  // Start cleanly retracted inside the ceiling slot!
  setExtension(0.001, false, 0);

  // World positions of inner screen center & 4 inner corners (for exact projector aiming & frustum beam!)
  screenAssembly.updateMatrixWorld(true);
  const screenCenterWorld = new T.Vector3(0, TOP_Y - SCREEN_H / 2, 0.01);
  screenAssembly.localToWorld(screenCenterWorld);

  const screenCornersWorld = [
    new T.Vector3(-INNER_W / 2, TOP_Y - BORDER_W, 0.012),             // top-left
    new T.Vector3(INNER_W / 2, TOP_Y - BORDER_W, 0.012),              // top-right
    new T.Vector3(INNER_W / 2, TOP_Y - SCREEN_H + BORDER_W, 0.012),   // bottom-right
    new T.Vector3(-INNER_W / 2, TOP_Y - SCREEN_H + BORDER_W, 0.012),  // bottom-left
  ].map((p) => screenAssembly.localToWorld(p));

  // Bottom-right outer corner for projecting the "点击开启声音 🔊" fallback button
  const unmuteAnchorWorld = new T.Vector3(SCREEN_W / 2 + 0.06, TOP_Y - SCREEN_H - 0.05, 0.04);
  screenAssembly.localToWorld(unmuteAnchorWorld);

  return {
    screenAssembly,
    ceilingHousing,
    slotOpening,
    clothMesh,
    blackFrame,
    bottomBar,
    videoBacking,
    videoBackingMat,
    videoMesh,
    videoMat,
    screenSpillLight,
    spillHaloMat,
    SCREEN_W,
    SCREEN_H,
    INNER_W,
    INNER_H,
    screenCenterWorld,
    screenCornersWorld,
    unmuteAnchorWorld,
    setExtension,
  };
}

// ── 3. Build Vintage Cream-Walnut Projector (`projectorGroup`) & Beam Cone ───

function buildVintageProjector(room, { screenCenterWorld, screenCornersWorld, shadow, software }) {
  const walnutTex = makeWalnutTex();
  const walnutMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: walnutTex,
    bumpMap: walnutTex,
    bumpScale: 0.008,
    roughness: 0.48,
    metalness: 0.04,
  });
  const creamEnamelMat = new T.MeshPhysicalMaterial({
    color: '#f5efe2',
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
  });
  creamEnamelMat.userData.keepMetal = true;

  const brushedGoldMat = new T.MeshPhysicalMaterial({
    color: '#dfb763',
    metalness: software ? 0.65 : 0.86,
    roughness: 0.25,
    clearcoat: 0.4,
    emissive: software ? '#523b0e' : '#1b1202',
    emissiveIntensity: software ? 0.28 : 0.08,
  });
  brushedGoldMat.userData.keepMetal = true;

  const darkMetalMat = new T.MeshStandardMaterial({
    color: '#2b2d31',
    metalness: 0.75,
    roughness: 0.34,
  });
  darkMetalMat.userData.keepMetal = true;

  // A. Sturdy French Walnut & Cream Pedestal Side Stand (placed at clear open spot (-1.05, 0, 2.42))
  const standPos = new T.Vector3(-1.05, 0, 2.42);
  const STAND_H = 0.92;
  const stand = new T.Group();
  stand.name = 'projectorStand';
  stand.position.copy(standPos);
  room.add(stand);

  // Align stand & projector horizontally straight toward screenCenterWorld!
  const aimYaw = atan2(screenCenterWorld.x - standPos.x, screenCenterWorld.z - standPos.z);
  stand.rotation.y = aimYaw;

  const standTop = new T.Mesh(new RoundedBoxGeometry(0.54, 0.042, 0.44, 3, 0.008), walnutMat);
  standTop.position.y = STAND_H - 0.021;
  standTop.castShadow = true;
  standTop.receiveShadow = true;
  stand.add(standTop);

  const standShelf = new T.Mesh(new RoundedBoxGeometry(0.46, 0.028, 0.36, 2, 0.006), creamEnamelMat);
  standShelf.position.y = 0.28;
  standShelf.receiveShadow = true;
  stand.add(standShelf);

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new T.Mesh(new T.CylinderGeometry(0.020, 0.014, STAND_H - 0.03, 12), walnutMat);
      leg.position.set(sx * 0.21, (STAND_H - 0.03) / 2, sz * 0.16);
      leg.castShadow = true;
      stand.add(leg);
      const foot = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.045, 10), brushedGoldMat);
      foot.position.set(sx * 0.21, 0.0225, sz * 0.16);
      stand.add(foot);
    }
  }
  if (shadow) shadow(room, standPos.x, 0.014, standPos.z, 0.78, 0.68);

  // B. Vintage Cream & Walnut Projector Body (`projectorGroup`, flush on stand top y = STAND_H)
  const projectorGroup = new T.Group();
  projectorGroup.name = 'projectorGroup';
  projectorGroup.position.set(standPos.x, STAND_H, standPos.z);
  projectorGroup.rotation.y = aimYaw;
  room.add(projectorGroup);

  // 4 small brass-tipped rubber feet sitting flush on stand top (y = 0..0.024)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pf = new T.Mesh(new T.CylinderGeometry(0.016, 0.019, 0.024, 12), darkMetalMat);
      pf.position.set(sx * 0.135, 0.012, sz * 0.115);
      pf.userData.cinemaAction = 'power';
      projectorGroup.add(pf);
    }
  }

  // Main rounded cream-enamel chassis (y = 0.024..0.184)
  const chassis = new T.Mesh(new RoundedBoxGeometry(0.34, 0.16, 0.28, 4, 0.022), creamEnamelMat);
  chassis.position.set(0, 0.104, 0);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  chassis.userData.cinemaAction = 'power';
  projectorGroup.add(chassis);

  // Walnut wood side trim cheeks + thin gold accent rails
  for (const sx of [-1, 1]) {
    const cheek = new T.Mesh(new RoundedBoxGeometry(0.018, 0.128, 0.245, 2, 0.006), walnutMat);
    cheek.position.set(sx * 0.172, 0.104, 0);
    cheek.castShadow = true;
    cheek.userData.cinemaAction = 'power';
    projectorGroup.add(cheek);

    // Side cooling louver slats
    for (let k = -3; k <= 3; k++) {
      const slat = new T.Mesh(new T.BoxGeometry(0.008, 0.056, 0.008), darkMetalMat);
      slat.position.set(sx * 0.182, 0.104, k * 0.024);
      slat.userData.cinemaAction = 'power';
      projectorGroup.add(slat);
    }
  }

  // Thin brushed-gold decorative belt around front & top rim
  const frontBezel = new T.Mesh(new RoundedBoxGeometry(0.326, 0.146, 0.012, 3, 0.018), brushedGoldMat);
  frontBezel.position.set(0, 0.104, 0.138);
  frontBezel.userData.cinemaAction = 'power';
  projectorGroup.add(frontBezel);

  const frontFace = new T.Mesh(new RoundedBoxGeometry(0.312, 0.132, 0.012, 3, 0.016), creamEnamelMat);
  frontFace.position.set(0, 0.104, 0.142);
  frontFace.userData.cinemaAction = 'power';
  projectorGroup.add(frontFace);

  // Brass nameplate "CINÉMA · 1954" on front lower-left
  const plateMat = new T.MeshStandardMaterial({
    map: makeNameplateTex(),
    metalness: 0.72,
    roughness: 0.28,
  });
  plateMat.userData.keepMetal = true;
  const nameplate = new T.Mesh(new T.PlaneGeometry(0.115, 0.028), plateMat);
  nameplate.position.set(-0.075, 0.058, 0.149);
  nameplate.userData.cinemaAction = 'power';
  projectorGroup.add(nameplate);

  // Top knurled focus & elevation dial knob
  const topKnobBase = new T.Mesh(new T.CylinderGeometry(0.028, 0.032, 0.014, 24), brushedGoldMat);
  topKnobBase.position.set(0.06, 0.190, 0.02);
  topKnobBase.userData.cinemaAction = 'power';
  projectorGroup.add(topKnobBase);
  const topKnob = new T.Mesh(new T.CylinderGeometry(0.022, 0.024, 0.020, 24), darkMetalMat);
  topKnob.position.set(0.06, 0.202, 0.02);
  topKnob.userData.cinemaAction = 'power';
  projectorGroup.add(topKnob);

  // Front LED status indicator (dim red off → soft emerald green on)
  const ledMat = new T.MeshStandardMaterial({
    color: '#6b1818',
    emissive: '#6b1818',
    emissiveIntensity: 0.45,
    roughness: 0.2,
  });
  ledMat.userData.keepMetal = true;
  const ledMesh = new T.Mesh(new T.SphereGeometry(0.0075, 12, 12), ledMat);
  ledMesh.position.set(-0.112, 0.142, 0.149);
  projectorGroup.add(ledMesh);

  // Front dark IR receiver window (`irReceiver`)
  const irRecvMat = new T.MeshPhysicalMaterial({
    color: '#171116',
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0,
  });
  irRecvMat.userData.keepMetal = true;
  const irReceiver = new T.Mesh(new RoundedBoxGeometry(0.034, 0.018, 0.010, 2, 0.004), irRecvMat);
  irReceiver.name = 'irReceiver';
  irReceiver.position.set(-0.072, 0.142, 0.148);
  projectorGroup.add(irReceiver);

  // Naturally draped dark braided power cord running from rear of projector down to floor
  const cordCurve = new T.CatmullRomCurve3([
    new T.Vector3(-0.06, 0.06, -0.14),
    new T.Vector3(-0.08, 0.01, -0.22),
    new T.Vector3(-0.11, -0.28, -0.26),
    new T.Vector3(-0.13, -0.66, -0.23),
    new T.Vector3(-0.10, -STAND_H + 0.012, -0.18),
    new T.Vector3(0.02, -STAND_H + 0.010, -0.24),
  ]);
  const cordMesh = new T.Mesh(
    new T.TubeGeometry(cordCurve, 28, 0.0065, 8, false),
    new T.MeshStandardMaterial({ color: '#262321', roughness: 0.82 })
  );
  projectorGroup.add(cordMesh);

  // C. Protruding Coated Metallic Lens Barrel (`lensGroup`), angled accurately upward to aim straight at screenCenterWorld!
  const lensGroup = new T.Group();
  lensGroup.name = 'lensGroup';
  lensGroup.position.set(0.055, 0.110, 0.144);
  projectorGroup.add(lensGroup);

  // Compute exact pitch angle from lens center to screenCenterWorld!
  projectorGroup.updateMatrixWorld(true);
  const lensOriginWorld = new T.Vector3();
  lensGroup.getWorldPosition(lensOriginWorld);
  const horizDist = Math.hypot(screenCenterWorld.x - lensOriginWorld.x, screenCenterWorld.z - lensOriginWorld.z);
  const pitchUp = atan2(screenCenterWorld.y - lensOriginWorld.y, horizDist);
  // In local space (+Z forward), rotating X by -pitchUp aims +Z upward toward the screen!
  lensGroup.rotation.x = -pitchUp;

  const barrelOuter = new T.Mesh(new T.CylinderGeometry(0.048, 0.054, 0.078, 32), darkMetalMat);
  barrelOuter.rotation.x = PI / 2;
  barrelOuter.position.z = 0.036;
  barrelOuter.castShadow = true;
  barrelOuter.userData.cinemaAction = 'power';
  lensGroup.add(barrelOuter);

  // Gold focus scale ring & outer metallic lip
  const focusRing = new T.Mesh(new T.CylinderGeometry(0.051, 0.051, 0.016, 32), brushedGoldMat);
  focusRing.rotation.x = PI / 2;
  focusRing.position.z = 0.044;
  focusRing.userData.cinemaAction = 'power';
  lensGroup.add(focusRing);

  const lensLip = new T.Mesh(new T.TorusGeometry(0.045, 0.0045, 10, 32), brushedGoldMat);
  lensLip.position.z = 0.074;
  lensLip.userData.cinemaAction = 'power';
  lensGroup.add(lensLip);

  // Multi-coated blue-violet/emerald glass lens optic (MeshPhysicalMaterial, high clearcoat + luminous core)
  const coatedGlassMat = new T.MeshPhysicalMaterial({
    color: '#1b2b4a',
    emissive: '#385896',
    emissiveIntensity: software ? 0.35 : 0.22,
    roughness: 0.06,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.85,
    iridescenceIOR: 1.45,
    iridescenceThicknessRange: [260, 520],
    envMapIntensity: 1.8,
  });
  coatedGlassMat.userData.keepMetal = true;
  const lensGlass = new T.Mesh(new T.SphereGeometry(0.041, 24, 16, 0, PI * 2, 0, PI * 0.42), coatedGlassMat);
  lensGlass.rotation.x = PI / 2;
  lensGlass.position.z = 0.046;
  lensGlass.userData.cinemaAction = 'power';
  lensGroup.add(lensGlass);

  // Subtle internal optical glow disc (ramps up softly when projector starts!)
  const lensGlowMat = new T.MeshBasicMaterial({
    color: '#fff1d0',
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const lensGlowDisc = new T.Mesh(new T.CircleGeometry(0.036, 24), lensGlowMat);
  lensGlowDisc.position.z = 0.076;
  lensGroup.add(lensGlowDisc);

  // D. Custom Truncated 4-Sided Frustum Light Cone (`beamMesh`) + Floating Dust Motes!
  projectorGroup.updateMatrixWorld(true);
  const lensExitLocal = new T.Vector3(0, 0, 0.078);
  const lensExitWorld = lensGroup.localToWorld(lensExitLocal.clone());
  const irReceiverWorld = new T.Vector3();
  irReceiver.getWorldPosition(irReceiverWorld);

  // Build 4 small corner points around lens exit matching the 4 inner screen corners
  const beamRight = new T.Vector3().subVectors(screenCornersWorld[1], screenCornersWorld[0]).normalize();
  const beamUp = new T.Vector3().subVectors(screenCornersWorld[0], screenCornersWorld[3]).normalize();
  const rLens = 0.036;
  const nearCorners = [
    lensExitWorld.clone().addScaledVector(beamRight, -rLens).addScaledVector(beamUp, rLens),
    lensExitWorld.clone().addScaledVector(beamRight, rLens).addScaledVector(beamUp, rLens),
    lensExitWorld.clone().addScaledVector(beamRight, rLens).addScaledVector(beamUp, -rLens),
    lensExitWorld.clone().addScaledVector(beamRight, -rLens).addScaledVector(beamUp, -rLens),
  ];
  const farCorners = screenCornersWorld;

  // 4 quad faces (8 triangles) connecting nearCorners[i] -> farCorners[i] with distance vertex-alpha fade
  const bPositions = [];
  const bColors = [];
  const nearC = [1.0, 0.94, 0.82];
  const farC = [0.22, 0.19, 0.15];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const n0 = nearCorners[i], n1 = nearCorners[j];
    const f0 = farCorners[i], f1 = farCorners[j];
    bPositions.push(
      n0.x, n0.y, n0.z, f0.x, f0.y, f0.z, f1.x, f1.y, f1.z,
      n0.x, n0.y, n0.z, f1.x, f1.y, f1.z, n1.x, n1.y, n1.z
    );
    bColors.push(
      ...nearC, ...farC, ...farC,
      ...nearC, ...farC, ...nearC
    );
  }
  const beamGeo = new T.BufferGeometry();
  beamGeo.setAttribute('position', new T.Float32BufferAttribute(bPositions, 3));
  beamGeo.setAttribute('color', new T.Float32BufferAttribute(bColors, 3));
  beamGeo.computeVertexNormals();

  const beamMat = new T.MeshBasicMaterial({
    color: '#fff4dc',
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const beamMesh = new T.Mesh(beamGeo, beamMat);
  beamMesh.name = 'beamMesh';
  beamMesh.castShadow = false;
  beamMesh.visible = false;
  room.add(beamMesh);

  // Subtle floating dust motes (`THREE.Points`) inside the beam volume
  const dustCount = 54;
  const dRand = makeRand(31415);
  const dustMeta = [];
  const dustPosArr = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const frac = 0.08 + dRand() * 0.86;
    const u = (dRand() - 0.5) * 0.82;
    const v = (dRand() - 0.5) * 0.82;
    dustMeta.push({ frac, u, v, phase: dRand() * PI * 2, speed: 0.4 + dRand() * 0.6 });
  }
  const dustGeo = new T.BufferGeometry();
  dustGeo.setAttribute('position', new T.BufferAttribute(dustPosArr, 3));
  const dustMat = new T.PointsMaterial({
    color: '#fff3d4',
    size: 0.022,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new T.Points(dustGeo, dustMat);
  dustPoints.visible = false;
  room.add(dustPoints);

  function updateDust(t, intensity) {
    dustPoints.visible = intensity > 0.01;
    if (!dustPoints.visible) return;
    dustMat.opacity = 0.28 * intensity;
    const pos = dustGeo.attributes.position;
    const farW = farCorners[1].distanceTo(farCorners[0]);
    const farH = farCorners[0].distanceTo(farCorners[3]);
    for (let i = 0; i < dustCount; i++) {
      const m = dustMeta[i];
      const f = m.frac;
      const cx = lensExitWorld.x + (screenCenterWorld.x - lensExitWorld.x) * f;
      const cy = lensExitWorld.y + (screenCenterWorld.y - lensExitWorld.y) * f;
      const cz = lensExitWorld.z + (screenCenterWorld.z - lensExitWorld.z) * f;
      const halfW = rLens + (farW * 0.48 - rLens) * f;
      const halfH = rLens + (farH * 0.48 - rLens) * f;
      const driftU = m.u + 0.08 * sin(t * m.speed + m.phase);
      const driftV = m.v + 0.08 * cos(t * m.speed * 0.8 + m.phase);
      pos.setXYZ(
        i,
        cx + beamRight.x * driftU * halfW + beamUp.x * driftV * halfH,
        cy + beamRight.y * driftU * halfW + beamUp.y * driftV * halfH,
        cz + beamRight.z * driftU * halfW + beamUp.z * driftV * halfH
      );
    }
    pos.needsUpdate = true;
  }

  function setBeamStrength(strength) {
    const s = max(0, min(1, strength));
    beamMesh.visible = s > 0.005;
    beamMat.opacity = 0.062 * s;
    lensGlowMat.opacity = 0.72 * s;
    coatedGlassMat.emissiveIntensity = (software ? 0.35 : 0.22) + 0.75 * s;
  }

  function setLedState(on) {
    if (on) {
      ledMat.color.set('#55e688');
      ledMat.emissive.set('#44d878');
      ledMat.emissiveIntensity = 1.15;
    } else {
      ledMat.color.set('#6b1818');
      ledMat.emissive.set('#6b1818');
      ledMat.emissiveIntensity = 0.45;
    }
  }

  return {
    projectorGroup,
    lensGroup,
    irReceiver,
    irReceiverWorld,
    beamMesh,
    setBeamStrength,
    setLedState,
    updateDust,
  };
}

// ── 4. Build Physical Graphite Capsule Remote (`remote3DGroup`, Exact Photo 2) ─

function buildPhysicalRemote(room, { leftCabinetTop, shadow, software }) {
  const remote3DGroup = new T.Group();
  remote3DGroup.name = 'remote3DGroup';
  room.add(remote3DGroup);

  // Measure exact tabletop Y using a REAL downward THREE.Raycaster onto the low cabinet directly under the projection wall!
  // (NOT on the coffee table!)
  let landX = -4.84;
  let landZ = -0.18;
  let landY = 1.11;
  if (leftCabinetTop) {
    leftCabinetTop.updateMatrixWorld(true);
    const downRay = new T.Raycaster(new T.Vector3(landX, 2.2, landZ), new T.Vector3(0, -1, 0));
    const hits = downRay.intersectObject(leftCabinetTop, true);
    if (hits.length > 0) {
      landY = hits[0].point.y;
    } else {
      const box = new T.Box3().setFromObject(leftCabinetTop);
      if (Number.isFinite(box.max.y)) landY = box.max.y;
    }
  }

  // Place flat face-up on cabinet top, angled neatly ~20° toward room for natural reach & clear readability
  const basePos = new T.Vector3(landX, landY + 0.001, landZ);
  remote3DGroup.position.copy(basePos);
  remote3DGroup.scale.setScalar(1.18);
  // Rotate so top end (-Z local) points roughly toward the projector / room center, yaw ≈ 20° from cabinet edge
  remote3DGroup.rotation.y = PI / 2 - 0.36;

  // Dimensions: slender capsule ~0.23m long × 0.076m wide (clearly legible ~1.5× mug rim diameter!)
  const REM_L = 0.232;
  const REM_W = 0.076;
  const REM_R = REM_W / 2;
  const BODY_DEPTH = 0.015;
  const BEVEL = 0.005;

  // Capsule 2D outline (semicircular top & bottom ends, straight sides)
  const capShape = new T.Shape();
  const straightHalf = (REM_L - REM_W) / 2;
  capShape.absarc(0, straightHalf, REM_R, 0, PI, false);
  capShape.absarc(0, -straightHalf, REM_R, PI, PI * 2, false);

  const bodyGeo = new T.ExtrudeGeometry(capShape, {
    depth: BODY_DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 5,
    curveSegments: 28,
  });
  // Lay flat face-up: shape +Y (top of remote) maps to local -Z, shape +X maps to local +X, extrusion goes along +Y!
  bodyGeo.rotateX(-PI / 2);
  bodyGeo.translate(0, BEVEL, 0);
  const topSurfaceY = BODY_DEPTH + BEVEL * 2; // ~0.025m

  // Medium-value matte graphite grey (#83868c) so it NEVER disappears against dark wood!
  const bodyMat = new T.MeshStandardMaterial({
    color: '#83868c',
    roughness: 0.48,
    metalness: 0.22,
    emissive: software ? '#24262a' : '#0c0d0f',
    emissiveIntensity: software ? 0.24 : 0.08,
  });
  const seamMat = new T.MeshStandardMaterial({
    color: '#1b1c1f',
    roughness: 0.78,
    metalness: 0.1,
  });

  const bodyMesh = new T.Mesh(bodyGeo, bodyMat);
  bodyMesh.name = 'remoteBody';
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyMesh.userData.cinemaAction = 'togglePanel';
  remote3DGroup.add(bodyMesh);

  // Subtle rim accent light right above the remote so it gleams gently in both day & night themes
  const remoteAccent = new T.PointLight('#fff4e2', software ? 0.35 : 0.45, 0.75, 1.8);
  remoteAccent.position.set(0, 0.26, 0);
  remote3DGroup.add(remoteAccent);

  // Track tactile button animations (`pressAnim`) cleanly per button mesh
  const buttonStates = new Map();
  function registerBtn(meshObj, thickness) {
    buttonStates.set(meshObj, {
      baseY: meshObj.position.y,
      depth: thickness * 0.14,
      timer: 0,
      dur: 0.13,
    });
  }

  // A. Top Circular D-Pad Ring (`dpadRing`) + Dark Seam + Raised Center Button (`dpadCenterBtn`)
  const dpadZ = -0.068;
  const dpadSeam = new T.Mesh(new T.CylinderGeometry(0.0305, 0.0305, 0.0022, 36), seamMat);
  dpadSeam.position.set(0, topSurfaceY + 0.0004, dpadZ);
  remote3DGroup.add(dpadSeam);

  const dpadRingTex = makeDpadRingTex();
  const dpadRingMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: dpadRingTex,
    roughness: 0.42,
    metalness: 0.18,
    emissive: software ? '#202226' : '#08090a',
    emissiveIntensity: software ? 0.18 : 0.06,
  });
  const dpadRingGeo = new T.CylinderGeometry(0.0292, 0.0296, 0.0044, 36);
  const dpadRing = new T.Mesh(dpadRingGeo, dpadRingMat);
  dpadRing.name = 'dpadRing';
  dpadRing.position.set(0, topSurfaceY + 0.0022, dpadZ);
  dpadRing.castShadow = true;
  dpadRing.userData.cinemaAction = 'dpad';
  dpadRing.userData.isRemoteButton = true;
  remote3DGroup.add(dpadRing);
  registerBtn(dpadRing, 0.0044);

  const centerSeam = new T.Mesh(new T.CylinderGeometry(0.0148, 0.0148, 0.0048, 28), seamMat);
  centerSeam.position.set(0, topSurfaceY + 0.0024, dpadZ);
  remote3DGroup.add(centerSeam);

  const centerBtnMat = new T.MeshStandardMaterial({
    color: '#8f9298',
    roughness: 0.38,
    metalness: 0.22,
    emissive: software ? '#222428' : '#0a0b0d',
    emissiveIntensity: software ? 0.18 : 0.06,
  });
  const dpadCenterBtn = new T.Mesh(new T.CylinderGeometry(0.0132, 0.0136, 0.0062, 28), centerBtnMat);
  dpadCenterBtn.name = 'dpadCenterBtn';
  dpadCenterBtn.position.set(0, topSurfaceY + 0.0033, dpadZ);
  dpadCenterBtn.castShadow = true;
  dpadCenterBtn.userData.action = 'togglePanel';
  dpadCenterBtn.userData.cinemaAction = 'togglePanel';
  dpadCenterBtn.userData.isRemoteButton = true;
  remote3DGroup.add(dpadCenterBtn);
  registerBtn(dpadCenterBtn, 0.0062);

  // B. Middle Button 1: Power Button (`remotePowerBtn`, "○" icon — THE ONLY POWER/SCREEN BUTTON!)
  const powerZ = -0.014;
  const pwrGroove = new T.Mesh(new T.CylinderGeometry(0.0156, 0.0156, 0.0022, 28), seamMat);
  pwrGroove.position.set(0, topSurfaceY + 0.0005, powerZ);
  remote3DGroup.add(pwrGroove);

  const pwrMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: makeButtonIconTex('circle'),
    roughness: 0.38,
    metalness: 0.20,
    emissive: software ? '#202226' : '#090a0c',
    emissiveIntensity: software ? 0.18 : 0.06,
  });
  const remotePowerBtn = new T.Mesh(new T.CylinderGeometry(0.0140, 0.0145, 0.0056, 28), pwrMat);
  remotePowerBtn.name = 'remotePowerBtn';
  remotePowerBtn.position.set(0, topSurfaceY + 0.0029, powerZ);
  remotePowerBtn.castShadow = true;
  remotePowerBtn.userData.action = 'power';
  remotePowerBtn.userData.cinemaAction = 'power';
  remotePowerBtn.userData.isRemoteButton = true;
  remote3DGroup.add(remotePowerBtn);
  registerBtn(remotePowerBtn, 0.0056);

  // C. Middle Button 2: Stop Button (`remoteStopBtn`, "□" icon)
  const stopZ = 0.028;
  const stopGroove = new T.Mesh(new T.CylinderGeometry(0.0156, 0.0156, 0.0022, 28), seamMat);
  stopGroove.position.set(0, topSurfaceY + 0.0005, stopZ);
  remote3DGroup.add(stopGroove);

  const stopMat = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: makeButtonIconTex('square'),
    roughness: 0.38,
    metalness: 0.20,
    emissive: software ? '#202226' : '#090a0c',
    emissiveIntensity: software ? 0.18 : 0.06,
  });
  const remoteStopBtn = new T.Mesh(new T.CylinderGeometry(0.0140, 0.0145, 0.0056, 28), stopMat);
  remoteStopBtn.name = 'remoteStopBtn';
  remoteStopBtn.position.set(0, topSurfaceY + 0.0029, stopZ);
  remoteStopBtn.castShadow = true;
  remoteStopBtn.userData.action = 'stop';
  remoteStopBtn.userData.cinemaAction = 'stop';
  remoteStopBtn.userData.isRemoteButton = true;
  remote3DGroup.add(remoteStopBtn);
  registerBtn(remoteStopBtn, 0.0056);

  // D. Bottom Recessed Pearl-White Dome Button (`remotePlayPauseBtn`, Play/Pause ONLY — NOT Power!)
  const playZ = 0.076;
  const playWellOuter = new T.Mesh(new T.TorusGeometry(0.0168, 0.0036, 10, 32), new T.MeshStandardMaterial({
    color: '#4e5056',
    roughness: 0.52,
    metalness: 0.2,
  }));
  playWellOuter.rotation.x = PI / 2;
  playWellOuter.position.set(0, topSurfaceY + 0.0006, playZ);
  remote3DGroup.add(playWellOuter);

  const playSeam = new T.Mesh(new T.CylinderGeometry(0.0156, 0.0156, 0.0022, 28), seamMat);
  playSeam.position.set(0, topSurfaceY + 0.0005, playZ);
  remote3DGroup.add(playSeam);

  const pearlWhiteMat = new T.MeshPhysicalMaterial({
    color: '#fbf8f0',
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    emissive: '#fff4dc',
    emissiveIntensity: 0.06,
  });
  pearlWhiteMat.userData.keepMetal = true;
  const remotePlayPauseBtn = new T.Mesh(
    new T.SphereGeometry(0.0138, 24, 16, 0, PI * 2, 0, PI * 0.56),
    pearlWhiteMat
  );
  remotePlayPauseBtn.name = 'remotePlayPauseBtn';
  remotePlayPauseBtn.position.set(0, topSurfaceY + 0.0012, playZ);
  remotePlayPauseBtn.scale.set(1, 0.62, 1);
  remotePlayPauseBtn.castShadow = true;
  remotePlayPauseBtn.userData.action = 'playPause';
  remotePlayPauseBtn.userData.cinemaAction = 'playPause';
  remotePlayPauseBtn.userData.isRemoteButton = true;
  remote3DGroup.add(remotePlayPauseBtn);
  registerBtn(remotePlayPauseBtn, 0.008);

  // Subtle warm glow ring around bottom white dome when actively playing
  const playGlowMat = new T.MeshBasicMaterial({
    color: '#ffefcf',
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const playGlowRing = new T.Mesh(new T.RingGeometry(0.0145, 0.0195, 28), playGlowMat);
  playGlowRing.rotation.x = -PI / 2;
  playGlowRing.position.set(0, topSurfaceY + 0.0018, playZ);
  remote3DGroup.add(playGlowRing);

  // E. Top-Edge Translucent IR Emitter Window (`irEmitter`)
  const irEmitterMat = new T.MeshStandardMaterial({
    color: '#251a1c',
    emissive: '#ff2b2b',
    emissiveIntensity: 0.0,
    roughness: 0.22,
    metalness: 0.25,
    transparent: true,
    opacity: 0.88,
  });
  const irEmitter = new T.Mesh(new RoundedBoxGeometry(0.020, 0.008, 0.007, 2, 0.002), irEmitterMat);
  irEmitter.name = 'irEmitter';
  irEmitter.position.set(0, topSurfaceY * 0.52, -(REM_L / 2 + BEVEL * 0.65));
  remote3DGroup.add(irEmitter);

  // F. Transparent 20%-Wider Mobile Touch Assist Hitbox (LOWEST priority in Raycaster sorting!)
  const touchBox = new T.Mesh(
    new T.BoxGeometry(REM_W * 1.25, topSurfaceY * 1.6, REM_L * 1.15),
    new T.MeshBasicMaterial({ visible: false })
  );
  touchBox.name = 'remoteTouchHitbox';
  touchBox.position.set(0, topSurfaceY * 0.65, 0);
  touchBox.userData.cinemaAction = 'togglePanel';
  touchBox.userData.isTouchAssist = true;
  remote3DGroup.add(touchBox);

  // Soft contact shadow directly under the remote on the wood cabinet top
  if (shadow) shadow(remote3DGroup, 0, 0.0015, 0, REM_W * 1.45, REM_L * 1.15);

  // Tactile animation triggers
  let liftTimer = -1;
  function triggerButtonPress(btnMesh) {
    const st = buttonStates.get(btnMesh);
    if (st) st.timer = st.dur;
  }
  function triggerRemoteConfirmLift() {
    liftTimer = 0;
  }
  function tickRemote(dt) {
    for (const [meshObj, st] of buttonStates.entries()) {
      if (st.timer > 0) {
        st.timer = max(0, st.timer - dt);
        const u = 1 - st.timer / st.dur;
        const dip = sin(u * PI) * st.depth;
        meshObj.position.y = st.baseY - dip;
      } else {
        meshObj.position.y = st.baseY;
      }
    }
    if (liftTimer >= 0) {
      liftTimer += dt;
      const dur = 0.34;
      const u = min(1, liftTimer / dur);
      remote3DGroup.position.y = basePos.y + sin(u * PI) * 0.028;
      remote3DGroup.rotation.x = sin(u * PI) * -0.06;
      if (u >= 1) {
        remote3DGroup.position.copy(basePos);
        remote3DGroup.rotation.x = 0;
        liftTimer = -1;
      }
    }
  }

  return {
    remote3DGroup,
    dpadRing,
    dpadCenterBtn,
    remotePowerBtn,
    remoteStopBtn,
    remotePlayPauseBtn,
    irEmitter,
    irEmitterMat,
    pearlWhiteMat,
    playGlowMat,
    triggerButtonPress,
    triggerRemoteConfirmLift,
    tickRemote,
  };
}

// ── 5. Main Export: Complete Cinema System, State Machine, Video & Web UI ────

export function buildCinemaSystem({
  room,
  camera,
  canvas,
  leftCabinetTop,
  travel,
  wakeScene,
  audio,
  shadow,
  software,
}) {
  // 1. Build 3D Assemblies
  const screen = buildMotorizedScreen(room, { software });
  const projector = buildVintageProjector(room, {
    screenCenterWorld: screen.screenCenterWorld,
    screenCornersWorld: screen.screenCornersWorld,
    shadow,
    software,
  });
  const remote = buildPhysicalRemote(room, { leftCabinetTop, shadow, software });

  // Glowing translucent red IR pulse orb (flies from irEmitter → irReceiver in 0.35s!)
  const irOrbMat = new T.MeshBasicMaterial({
    color: '#ff3838',
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const irOrb = new T.Mesh(new T.SphereGeometry(0.022, 14, 14), irOrbMat);
  irOrb.castShadow = false;
  irOrb.visible = false;
  room.add(irOrb);

  // 2. Single Global `<video>` + Single `VideoTexture` + Built-In Cozy Ambient Canvas Fallback
  const videoEl = document.createElement('video');
  videoEl.playsInline = true;
  videoEl.setAttribute('playsinline', '');
  videoEl.setAttribute('webkit-playsinline', '');
  videoEl.loop = true;
  videoEl.preload = 'auto';
  videoEl.crossOrigin = 'anonymous';
  videoEl.volume = 0.75;

  const videoTexture = new T.VideoTexture(videoEl);
  videoTexture.colorSpace = T.SRGBColorSpace;
  videoTexture.minFilter = T.LinearFilter;
  videoTexture.magFilter = T.LinearFilter;

  const ambientFeed = createAmbientCinemaFeed();
  let ambientCaption = '点击遥控器面板「＋ 添加我的视频」换上喜欢的影片';
  let usingVideo = false;
  let videoMutedFallback = false;

  // Playlist items: { id, name, url, isBlob }
  const playlist = [];
  let activeIndex = -1; // -1 = MY_VIDEO_URL or ambient fallback
  let defaultVideoFailed = false;
  let nextItemId = 1;

  function applyContainScale() {
    if (!usingVideo || !videoEl.videoWidth || !videoEl.videoHeight) {
      screen.videoMesh.scale.set(1, 1, 1);
      return;
    }
    const vidAspect = videoEl.videoWidth / videoEl.videoHeight;
    const boxAspect = screen.INNER_W / screen.INNER_H;
    if (vidAspect > boxAspect) {
      screen.videoMesh.scale.set(1, boxAspect / vidAspect, 1);
    } else {
      screen.videoMesh.scale.set(vidAspect / boxAspect, 1, 1);
    }
  }

  videoEl.addEventListener('loadedmetadata', () => {
    applyContainScale();
    updatePanelUI();
  });

  let defaultVideoBlobTried = false;
  let defaultVideoBlobUrl = '';

  videoEl.addEventListener('error', () => {
    if (activeIndex === -1 && MY_VIDEO_URL && !defaultVideoFailed) {
      if (!defaultVideoBlobTried) {
        defaultVideoBlobTried = true;
        fetch(MY_VIDEO_URL)
          .then((res) => {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.blob();
          })
          .then((blob) => {
            defaultVideoBlobUrl = URL.createObjectURL(blob);
            if (activeIndex === -1 && usingVideo) {
              videoEl.setAttribute('data-src', defaultVideoBlobUrl);
              videoEl.src = defaultVideoBlobUrl;
              videoEl.load();
              if (state === 'ready' && playStatus === 'playing') attemptPlayVideo();
            }
          })
          .catch(() => {
            defaultVideoFailed = true;
            showToast('默认视频加载失败，已切换备用画面', 3.6);
            setPanelNote('默认视频加载失败，已切换备用画面');
            if (playlist.length > 0) {
              activeIndex = 0;
              activateCurrentSource(state === 'ready' && playStatus === 'playing');
            } else {
              switchToAmbient();
            }
          });
        return;
      }
      defaultVideoFailed = true;
      showToast('默认视频加载失败，已切换备用画面', 3.6);
      setPanelNote('默认视频加载失败，已切换备用画面');
      if (playlist.length > 0) {
        activeIndex = 0;
        activateCurrentSource(state === 'ready' && playStatus === 'playing');
      } else {
        switchToAmbient();
      }
    } else if (usingVideo) {
      showToast('当前视频无法解码，已切换备用画面', 3.4);
      switchToAmbient();
    }
  });

  function switchToAmbient() {
    usingVideo = false;
    videoEl.pause();
    screen.videoMat.map = ambientFeed.texture;
    screen.videoMat.needsUpdate = true;
    screen.videoMesh.scale.set(1, 1, 1);
    unmuteBtn.hidden = true;
    videoMutedFallback = false;
    updatePanelUI();
  }

  function resolveCurrentVideoUrl() {
    // Priority: 1) MY_VIDEO_URL (unless user explicitly selected a local playlist item or default failed)
    if (activeIndex >= 0 && playlist[activeIndex]) {
      return playlist[activeIndex].url;
    }
    if (MY_VIDEO_URL && MY_VIDEO_URL.trim() && !defaultVideoFailed) {
      return defaultVideoBlobUrl || MY_VIDEO_URL.trim();
    }
    if (playlist.length > 0) {
      activeIndex = 0;
      return playlist[0].url;
    }
    return '';
  }

  function attemptPlayVideo() {
    if (!usingVideo) return;
    try {
      const p = videoEl.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Browser blocked unmuted autoplay → fall back to muted playback + show floating unmute button!
          videoEl.muted = true;
          videoMutedFallback = true;
          unmuteBtn.hidden = false;
          updatePanelUI();
          const p2 = videoEl.play();
          if (p2 && typeof p2.catch === 'function') p2.catch(() => {});
        });
      }
    } catch {
      videoEl.muted = true;
      videoMutedFallback = true;
      unmuteBtn.hidden = false;
    }
  }

  function activateCurrentSource(autoPlay = true) {
    const url = resolveCurrentVideoUrl();
    if (!url) {
      switchToAmbient();
      return;
    }
    usingVideo = true;
    screen.videoMat.map = videoTexture;
    screen.videoMat.needsUpdate = true;
    if (videoEl.getAttribute('data-src') !== url) {
      videoEl.setAttribute('data-src', url);
      videoEl.src = url;
      videoEl.load();
    }
    applyContainScale();
    if (autoPlay) attemptPlayVideo();
    updatePanelUI();
  }

  // 3. Web Audio Synthesis (Gentle Motor Hum + Crisp Stop Click + Subtle Beep)
  let motorNode = null;
  function startMotorHum() {
    stopMotorHum();
    try {
      const pair = audio?.();
      if (!pair) return;
      const [ac, master] = pair;
      if (ac.state === 'suspended') return;
      const osc = ac.createOscillator();
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      const gain = ac.createGain();
      const filter = ac.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.value = 66;
      filter.type = 'lowpass';
      filter.frequency.value = 175;
      lfo.frequency.value = 7.5;
      lfoGain.gain.value = 2.5;
      lfo.connect(lfoGain).connect(osc.frequency);
      gain.gain.setValueAtTime(0.0001, ac.currentTime);
      gain.gain.linearRampToValueAtTime(0.014, ac.currentTime + 0.18);
      osc.connect(filter).connect(gain).connect(master);
      osc.start();
      lfo.start();
      motorNode = { osc, lfo, gain, ac };
    } catch {
      // Silently skip when audio is locked
    }
  }

  function stopMotorHum(playClick = false) {
    if (motorNode) {
      try {
        const { osc, lfo, gain, ac } = motorNode;
        const now = ac.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(max(0.0001, gain.gain.value), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.stop(now + 0.10);
        lfo.stop(now + 0.10);
      } catch {}
      motorNode = null;
    }
    if (playClick) playSoftClick(1280, 0.025);
  }

  function playSoftClick(freq = 1650, vol = 0.02) {
    try {
      const pair = audio?.();
      if (!pair) return;
      const [ac, master] = pair;
      if (ac.state === 'suspended') return;
      const now = ac.currentTime;
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now);
      o.frequency.exponentialRampToValueAtTime(freq * 0.48, now + 0.045);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      o.connect(g).connect(master);
      o.start(now);
      o.stop(now + 0.06);
    } catch {}
  }

  function unlockMediaOnUserGesture() {
    try {
      audio?.();
    } catch {}
  }

  // 4. HTML UI: Web Visual Remote Panel (`#cinemaPanel`), Hover Tip (`#cinemaHoverTip`), Unmute Pill (`#cinemaUnmuteBtn`)
  const hoverTip = document.createElement('div');
  hoverTip.id = 'cinemaHoverTip';
  hoverTip.hidden = true;
  document.body.appendChild(hoverTip);

  const toastEl = document.createElement('div');
  toastEl.id = 'cinemaToast';
  toastEl.setAttribute('role', 'status');
  toastEl.hidden = true;
  document.body.appendChild(toastEl);

  const unmuteBtn = document.createElement('button');
  unmuteBtn.id = 'cinemaUnmuteBtn';
  unmuteBtn.type = 'button';
  unmuteBtn.textContent = '点击开启声音 🔊';
  unmuteBtn.hidden = true;
  unmuteBtn.onclick = () => {
    videoEl.muted = false;
    videoMutedFallback = false;
    unmuteBtn.hidden = true;
    updatePanelUI();
    showToast('已开启视频声音 🔊', 2.0);
  };
  document.body.appendChild(unmuteBtn);

  let toastTimer = 0;
  function showToast(text, dur = 2.8) {
    toastEl.textContent = text;
    toastEl.hidden = false;
    toastTimer = dur;
  }

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'video/*';
  fileInput.multiple = true;
  fileInput.hidden = true;
  document.body.appendChild(fileInput);

  const panel = document.createElement('aside');
  panel.id = 'cinemaPanel';
  panel.setAttribute('aria-label', '投影仪遥控面板');
  panel.hidden = true;
  panel.innerHTML = `
    <div class="cp-head">
      <span>CINÉMA 遥控器</span>
      <button type="button" class="cp-close" aria-label="收起面板">×</button>
    </div>
    <div class="cp-dpad" role="group" aria-label="方向控制">
      <button type="button" class="cp-dir cp-up" data-act="volUp" title="音量+">∧</button>
      <button type="button" class="cp-dir cp-down" data-act="volDown" title="音量−">∨</button>
      <button type="button" class="cp-dir cp-left" data-act="prev" title="上一段">&lt;</button>
      <button type="button" class="cp-dir cp-right" data-act="next" title="下一段">&gt;</button>
      <button type="button" class="cp-center" data-act="closePanel" title="收起面板">收起</button>
    </div>
    <div class="cp-mid-btns">
      <button type="button" class="cp-round" data-act="power"><span>○</span><small>电源/幕布</small></button>
      <button type="button" class="cp-round" data-act="stop"><span>□</span><small>停止</small></button>
      <button type="button" class="cp-white-btn" data-act="playPause"><span class="cp-dome"></span><small>播放/暂停</small></button>
    </div>
    <div class="cp-cream">
      <div class="cp-row">
        <button type="button" class="cp-add" id="cpAddVideo">＋ 添加我的视频</button>
        <button type="button" class="cp-look" id="cpLookScreen">看向幕布</button>
      </div>
      <div class="cp-status" id="cpStatus">状态：已关机</div>
      <div class="cp-progress">
        <input type="range" id="cpSeek" min="0" max="1000" value="0" aria-label="视频进度">
        <div class="cp-time"><span id="cpCur">00:00</span><span id="cpDur">00:00</span></div>
      </div>
      <div class="cp-vol">
        <button type="button" id="cpMute" aria-label="静音切换">🔊</button>
        <span id="cpVolPct">75%</span>
        <span class="cp-note" id="cpNote">本地视频仅本次有效</span>
      </div>
      <ul class="cp-list" id="cpList"></ul>
    </div>
  `;
  document.body.appendChild(panel);

  const $p = (sel) => panel.querySelector(sel);
  const cpStatus = $p('#cpStatus');
  const cpSeek = $p('#cpSeek');
  const cpCur = $p('#cpCur');
  const cpDur = $p('#cpDur');
  const cpMute = $p('#cpMute');
  const cpVolPct = $p('#cpVolPct');
  const cpNote = $p('#cpNote');
  const cpList = $p('#cpList');

  function setPanelNote(txt) {
    cpNote.textContent = txt;
  }

  function togglePanel(force) {
    panel.hidden = typeof force === 'boolean' ? !force : !panel.hidden;
    if (!panel.hidden) updatePanelUI();
  }

  $p('.cp-close').onclick = () => togglePanel(false);
  $p('#cpAddVideo').onclick = () => fileInput.click();
  $p('#cpLookScreen').onclick = () => {
    wakeScene?.();
    travel?.('cinema');
  };

  $p('#cpMute').onclick = () => toggleMute();

  let seeking = false;
  cpSeek.addEventListener('pointerdown', () => { seeking = true; });
  cpSeek.addEventListener('pointerup', () => { seeking = false; });
  cpSeek.addEventListener('input', () => {
    if (usingVideo && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
      videoEl.currentTime = (Number(cpSeek.value) / 1000) * videoEl.duration;
    }
  });

  panel.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    unlockMediaOnUserGesture();
    const act = btn.dataset.act;
    if (act === 'closePanel') togglePanel(false);
    else if (act === 'power') handlePower(false);
    else if (act === 'stop') handleStop();
    else if (act === 'playPause') handlePlayPause();
    else if (act === 'volUp') adjustVolume(0.1);
    else if (act === 'volDown') adjustVolume(-0.1);
    else if (act === 'prev') switchTrack(-1);
    else if (act === 'next') switchTrack(1);
  });

  fileInput.onchange = () => {
    const files = [...(fileInput.files || [])];
    fileInput.value = '';
    if (!files.length) return;
    let lastIdx = activeIndex;
    for (const f of files) {
      const url = URL.createObjectURL(f);
      playlist.push({ id: nextItemId++, name: f.name, url, isBlob: true });
      lastIdx = playlist.length - 1;
    }
    activeIndex = lastIdx;
    setPanelNote('已添加本地视频（刷新需重选）');
    showToast(`已添加 ${files.length} 个视频`, 2.6);
    if (state === 'ready') {
      playStatus = 'playing';
      videoFadeTarget = 1;
      screen.videoBacking.visible = true;
      screen.videoMesh.visible = true;
      activateCurrentSource(true);
    } else {
      updatePanelUI();
    }
  };

  function updatePanelUI() {
    const stateLabels = {
      off: '已关机',
      starting: '幕布展开中…',
      closing: '幕布收回中…',
      ready: playStatus === 'playing' ? '正在播放' : playStatus === 'paused' ? '已暂停' : '已停止（幕布展开）',
    };
    cpStatus.textContent = `状态：${stateLabels[state] || state}`;
    cpVolPct.textContent = `${Math.round(videoEl.volume * 100)}%`;
    cpMute.textContent = videoEl.muted || videoEl.volume === 0 ? '🔇' : '🔊';
    panel.dataset.state = state;
    panel.dataset.play = playStatus;

    cpList.innerHTML = '';
    if (!playlist.length) {
      const li = document.createElement('li');
      li.className = 'cp-empty';
      li.textContent = MY_VIDEO_URL && !defaultVideoFailed
        ? '专属小屋纪念影片 · 已就绪'
        : '内置温馨壁炉氛围画面 · 可添加本地视频';
      cpList.appendChild(li);
      return;
    }
    playlist.forEach((item, idx) => {
      const li = document.createElement('li');
      if (idx === activeIndex) li.className = 'active';
      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'cp-item-name';
      titleBtn.textContent = `${idx + 1}. ${item.name}`;
      titleBtn.title = item.name;
      titleBtn.onclick = () => {
        activeIndex = idx;
        if (state === 'ready') {
          playStatus = 'playing';
          videoFadeTarget = 1;
          screen.videoBacking.visible = true;
          screen.videoMesh.visible = true;
          activateCurrentSource(true);
        } else {
          showToast(`已选中：${item.name}，按 ○ 键开机播放`, 2.8);
          updatePanelUI();
        }
      };
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'cp-item-del';
      delBtn.textContent = '×';
      delBtn.ariaLabel = `删除 ${item.name}`;
      delBtn.onclick = (ev) => {
        ev.stopPropagation();
        removeTrack(idx);
      };
      li.append(titleBtn, delBtn);
      cpList.appendChild(li);
    });
  }

  function removeTrack(idx) {
    const removed = playlist.splice(idx, 1)[0];
    if (removed?.isBlob) URL.revokeObjectURL(removed.url);
    if (!playlist.length) {
      activeIndex = -1;
      if (state === 'ready') activateCurrentSource(playStatus === 'playing');
    } else if (idx === activeIndex) {
      activeIndex = idx % playlist.length;
      if (state === 'ready') activateCurrentSource(playStatus === 'playing');
    } else if (idx < activeIndex) {
      activeIndex -= 1;
    }
    updatePanelUI();
  }

  // 5. Single Clear State Machine (`off` | `starting` | `ready` | `closing`)
  let state = 'off';
  let playStatus = 'stopped'; // 'playing' | 'paused' | 'stopped'
  let runId = 0;
  let phase = null; // current deltaTime sequence object
  let currentH = 0.001;
  let beamStrength = 0;
  let videoFade = 0;
  let videoFadeTarget = 0;
  let irFlight = null;

  function launchIrPulse() {
    remote.remote3DGroup.updateMatrixWorld(true);
    const startW = new T.Vector3();
    remote.irEmitter.getWorldPosition(startW);
    const endW = projector.irReceiverWorld.clone();
    irFlight = { t: 0, dur: 0.35, start: startW, end: endW };
    irOrb.visible = true;
    irOrb.position.copy(startW);
    irOrbMat.opacity = 0.95;
    remote.irEmitterMat.emissiveIntensity = 2.4;
  }

  function handlePower(fromPhysicalRemote = false) {
    unlockMediaOnUserGesture();
    if (state === 'starting') {
      showToast('幕布正在展开，请稍候…', 2.2);
      return;
    }
    if (state === 'closing') {
      showToast('幕布正在收回，请稍候…', 2.2);
      return;
    }
    wakeScene?.();
    remote.triggerButtonPress(remote.remotePowerBtn);
    if (fromPhysicalRemote) remote.triggerRemoteConfirmLift();
    playSoftClick(1720, 0.022);
    launchIrPulse();

    if (state === 'off') {
      // ── FULL STARTUP SEQUENCE ──
      const myRun = ++runId;
      state = 'starting';
      playStatus = 'stopped';
      videoFade = 0;
      videoFadeTarget = 0;
      screen.videoBacking.visible = false;
      screen.videoMesh.visible = false;
      updatePanelUI();
      showToast('投影仪开机中，幕布缓缓降下…', 2.6);
      phase = {
        runId: myRun,
        kind: 'startup',
        step: 0, // 0: IR & LED preheat (0.4s) → 1: descend 3.0s → 2: settle 0.2s → 3: beam+video fade-in 0.4s
        t: 0,
      };
    } else if (state === 'ready') {
      // ── FULL SHUTDOWN SEQUENCE ──
      const myRun = ++runId;
      state = 'closing';
      videoFadeTarget = 0;
      unmuteBtn.hidden = true;
      updatePanelUI();
      showToast('投影仪关机，幕布收回中…', 2.4);
      phase = {
        runId: myRun,
        kind: 'shutdown',
        step: 0, // 0: video & beam fade out (0.4s) → 1: retract 2.5s → done
        t: 0,
        startBeam: beamStrength,
        startFade: videoFade,
      };
    }
  }

  function handleStop() {
    unlockMediaOnUserGesture();
    remote.triggerButtonPress(remote.remoteStopBtn);
    playSoftClick(1280, 0.02);
    if (state !== 'ready') {
      showToast('先按遥控器中间的 ○ 键开机哦', 2.4);
      return;
    }
    videoEl.pause();
    try { videoEl.currentTime = 0; } catch {}
    playStatus = 'stopped';
    videoFadeTarget = 0; // fade out video + backing, exposing clean warm-white cloth while screen stays deployed!
    unmuteBtn.hidden = true;
    showToast('已停止播放（幕布保持展开）', 2.2);
    updatePanelUI();
  }

  function handlePlayPause() {
    unlockMediaOnUserGesture();
    remote.triggerButtonPress(remote.remotePlayPauseBtn);
    playSoftClick(1520, 0.02);
    if (state === 'off') {
      showToast('先按遥控器中间的 ○ 键开机哦', 2.6);
      return;
    }
    if (state !== 'ready') {
      showToast(state === 'starting' ? '幕布正在展开，请稍候…' : '幕布正在收回，请稍候…', 2.0);
      return;
    }
    if (playStatus === 'playing') {
      if (usingVideo) videoEl.pause();
      playStatus = 'paused';
      showToast('已暂停播放', 1.8);
    } else {
      const fromStop = playStatus === 'stopped';
      playStatus = 'playing';
      videoFadeTarget = 1;
      screen.videoBacking.visible = true;
      screen.videoMesh.visible = true;
      if (usingVideo) {
        if (fromStop) {
          try { videoEl.currentTime = 0; } catch {}
        }
        attemptPlayVideo();
      } else {
        activateCurrentSource(true);
      }
      showToast(fromStop ? '从头开始播放 ▶' : '继续播放 ▶', 1.8);
    }
    updatePanelUI();
  }

  function adjustVolume(delta) {
    unlockMediaOnUserGesture();
    remote.triggerButtonPress(remote.dpadRing);
    playSoftClick(delta > 0 ? 1860 : 1180, 0.018);
    videoEl.muted = false;
    videoEl.volume = max(0, min(1, Math.round((videoEl.volume + delta) * 100) / 100));
    unmuteBtn.hidden = true;
    showToast(`音量 ${Math.round(videoEl.volume * 100)}%`, 1.8);
    updatePanelUI();
  }

  function toggleMute() {
    unlockMediaOnUserGesture();
    videoEl.muted = !videoEl.muted;
    if (!videoEl.muted) unmuteBtn.hidden = true;
    showToast(videoEl.muted ? '已静音 🔇' : `已取消静音（${Math.round(videoEl.volume * 100)}%）🔊`, 1.8);
    updatePanelUI();
  }

  function switchTrack(dir) {
    unlockMediaOnUserGesture();
    remote.triggerButtonPress(remote.dpadRing);
    playSoftClick(1460, 0.02);
    if (!playlist.length) {
      showToast('播放列表暂无本地视频，点「＋ 添加我的视频」上传吧', 2.8);
      return;
    }
    if (activeIndex < 0) activeIndex = 0;
    else activeIndex = (activeIndex + dir + playlist.length) % playlist.length;
    const item = playlist[activeIndex];
    showToast(`切换视频：${item.name}`, 2.4);
    if (state === 'ready') {
      playStatus = 'playing';
      videoFadeTarget = 1;
      screen.videoBacking.visible = true;
      screen.videoMesh.visible = true;
      activateCurrentSource(true);
    } else {
      updatePanelUI();
    }
  }

  // 6. Priority-Sorted Raycaster (Visible Remote Buttons ALWAYS Beat Body & Touch Assist Box!)
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const rayTargets = [remote.remote3DGroup, projector.projectorGroup, screen.screenAssembly];

  function updateNdc(e) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }

  function getDpadSector(hitPointWorld) {
    const lp = remote.dpadRing.worldToLocal(hitPointWorld.clone());
    // In dpadRing local space: +X = right, -Z = top (up), +Z = bottom (down)
    // Spec: Math.atan2(localX, localY) where localY = -lp.z (upward along remote!)
    const ang = atan2(lp.x, -lp.z);
    if (ang >= -PI / 4 && ang < PI / 4) return 'volUp';
    if (ang >= PI / 4 && ang < (3 * PI) / 4) return 'next';
    if (ang >= (-3 * PI) / 4 && ang < -PI / 4) return 'prev';
    return 'volDown';
  }

  function findCinemaHit(e) {
    updateNdc(e);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(rayTargets, true);
    if (!hits.length) return null;

    // Priority order:
    //   0: visible specific remote buttons (remotePowerBtn, remoteStopBtn, remotePlayPauseBtn, dpadCenterBtn, dpadRing)
    //   1: projector body / lens
    //   2: screen (only clickable when state === 'ready')
    //   3: remote body (non-button surface)
    //   4: transparent mobile touch assist box (lowest priority!)
    let best = null;
    let bestPrio = 99;
    for (const h of hits) {
      let cur = h.object;
      let vis = true;
      for (let p = cur; p; p = p.parent) {
        if (!p.visible) { vis = false; break; }
      }
      const isTouch = !!cur.userData?.isTouchAssist;
      if (!vis && !isTouch) continue;

      let act = cur.userData?.cinemaAction;
      while (!act && cur.parent) {
        cur = cur.parent;
        act = cur.userData?.cinemaAction;
      }
      if (!act) continue;
      if (act === 'screenToggle' && state !== 'ready') continue;

      let prio = 3;
      if (cur.userData?.isRemoteButton) prio = 0;
      else if (cur.parent === projector.projectorGroup || cur.parent === projector.lensGroup) prio = 1;
      else if (act === 'screenToggle') prio = 2;
      else if (isTouch) prio = 4;

      if (prio < bestPrio) {
        bestPrio = prio;
        best = { action: act, object: cur, point: h.point };
        if (prio === 0) break;
      }
    }
    return best;
  }

  function getHoverLabel(hit) {
    if (!hit) return '';
    if (hit.action === 'power') {
      return hit.object.name === 'remotePowerBtn'
        ? '电源：打开 / 关闭投影仪'
        : '复古投影仪：点击开 / 关机';
    }
    if (hit.action === 'stop') return '停止播放（保持幕布展开）';
    if (hit.action === 'playPause') return '播放 / 暂停';
    if (hit.action === 'togglePanel') return '打开 / 收起遥控面板';
    if (hit.action === 'screenToggle') return playStatus === 'playing' ? '点击暂停画面' : '点击继续播放';
    if (hit.action === 'dpad') {
      const sec = getDpadSector(hit.point);
      return sec === 'volUp' ? '方向上：音量 +'
        : sec === 'volDown' ? '方向下：音量 −'
          : sec === 'prev' ? '方向左：上一段视频'
            : '方向右：下一段视频';
    }
    return '';
  }

  canvas.addEventListener('pointermove', (e) => {
    const hit = findCinemaHit(e);
    if (hit) {
      canvas.style.cursor = 'pointer';
      const label = getHoverLabel(hit);
      if (label) {
        hoverTip.textContent = label;
        hoverTip.style.left = `${min(innerWidth - 160, max(16, e.clientX + 14))}px`;
        hoverTip.style.top = `${max(18, e.clientY - 34)}px`;
        hoverTip.hidden = false;
      }
    } else {
      hoverTip.hidden = true;
    }
  });
  canvas.addEventListener('pointerleave', () => { hoverTip.hidden = true; });

  function handleTap(e) {
    const hit = findCinemaHit(e);
    if (!hit) return false;
    unlockMediaOnUserGesture();

    if (hit.action === 'power') {
      handlePower(hit.object.name === 'remotePowerBtn');
      return true;
    }
    if (hit.action === 'stop') {
      handleStop();
      return true;
    }
    if (hit.action === 'playPause') {
      handlePlayPause();
      return true;
    }
    if (hit.action === 'togglePanel') {
      if (hit.object === remote.dpadCenterBtn) remote.triggerButtonPress(remote.dpadCenterBtn);
      playSoftClick(1420, 0.018);
      togglePanel();
      return true;
    }
    if (hit.action === 'dpad') {
      const sec = getDpadSector(hit.point);
      if (sec === 'volUp') adjustVolume(0.1);
      else if (sec === 'volDown') adjustVolume(-0.1);
      else if (sec === 'prev') switchTrack(-1);
      else switchTrack(1);
      return true;
    }
    if (hit.action === 'screenToggle' && state === 'ready') {
      handlePlayPause();
      return true;
    }
    return false;
  }

  // Keyboard shortcuts (Space = Play/Pause when ready, M = Mute; ignored while typing in inputs/textareas!)
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || document.querySelector('dialog[open]')) return;
    if (e.code === 'Space' && state === 'ready') {
      e.preventDefault();
      handlePlayPause();
    } else if (e.key.toLowerCase() === 'm' && (state === 'ready' || !panel.hidden)) {
      toggleMute();
    }
  });

  // 7. Frame Tick (dt clamped ≤ 0.05 to prevent background-tab teleport!)
  let ambientTickClock = 0;
  function tick(dt, t) {
    const stepDt = min(0.05, max(0.001, dt || 0.016));

    if (toastTimer > 0) {
      toastTimer -= stepDt;
      if (toastTimer <= 0) toastEl.hidden = true;
    }

    remote.tickRemote(stepDt);

    // IR glowing red pulse orb flight (0.35s)
    if (irFlight) {
      irFlight.t += stepDt;
      const u = min(1, irFlight.t / irFlight.dur);
      irOrb.position.lerpVectors(irFlight.start, irFlight.end, u);
      irOrb.position.y += sin(u * PI) * 0.14;
      irOrbMat.opacity = (1 - u * 0.35) * 0.95;
      remote.irEmitterMat.emissiveIntensity = 2.4 * (1 - u);
      if (u >= 1) {
        irOrb.visible = false;
        irOrbMat.opacity = 0;
        remote.irEmitterMat.emissiveIntensity = 0;
        irFlight = null;
      }
    }

    // Drive startup / shutdown state machine
    if (phase && phase.runId === runId) {
      phase.t += stepDt;
      if (phase.kind === 'startup') {
        if (phase.step === 0) {
          // Step 1: IR & projector LED green + 20% preheat beam (0.40s)
          const u = min(1, phase.t / 0.40);
          if (u > 0.45) projector.setLedState(true);
          beamStrength = 0.20 * easeOutCubic(u);
          projector.setBeamStrength(beamStrength);
          if (u >= 1) {
            phase.step = 1;
            phase.t = 0;
            startMotorHum();
          }
        } else if (phase.step === 1) {
          // Step 2: Motorized screen descends from ceiling slot over 3.0s (easeInOutSine!)
          const u = min(1, phase.t / 3.0);
          const k = easeInOutSine(u);
          currentH = 0.001 + (screen.SCREEN_H - 0.001) * k;
          // Subtle air-damped sway ≤ 0.42° decaying cleanly to 0 at bottom
          const sway = sin(u * PI * 3.5) * 0.0072 * (1 - u) * sin(u * PI);
          screen.setExtension(currentH, true, sway);
          beamStrength = 0.20;
          projector.setBeamStrength(beamStrength);
          if (u >= 1) {
            currentH = screen.SCREEN_H;
            screen.setExtension(currentH, true, 0);
            stopMotorHum(true);
            phase.step = 2;
            phase.t = 0;
          }
        } else if (phase.step === 2) {
          // Brief 0.20s mechanical settle pause at bottom before lighting up video
          if (phase.t >= 0.20) {
            phase.step = 3;
            phase.t = 0;
            screen.videoBacking.visible = true;
            screen.videoMesh.visible = true;
            playStatus = 'playing';
            videoFadeTarget = 1;
            activateCurrentSource(true);
          }
        } else if (phase.step === 3) {
          // Step 3: Beam ramps 20% → 100% + wall spill + video fade-in over 0.40s!
          const u = min(1, phase.t / 0.40);
          beamStrength = 0.20 + 0.80 * easeOutCubic(u);
          projector.setBeamStrength(beamStrength);
          videoFade = easeOutCubic(u);
          screen.videoBackingMat.opacity = videoFade;
          screen.videoMat.opacity = videoFade;
          screen.screenSpillLight.intensity = 1.65 * videoFade;
          screen.spillHaloMat.opacity = 0.36 * videoFade;
          if (u >= 1) {
            state = 'ready';
            phase = null;
            updatePanelUI();
          }
        }
      } else if (phase.kind === 'shutdown') {
        if (phase.step === 0) {
          // Fade out video & backing (0.35s) and dim beam/spill (0.40s)
          const uv = min(1, phase.t / 0.35);
          const ub = min(1, phase.t / 0.40);
          videoFade = phase.startFade * (1 - uv);
          screen.videoBackingMat.opacity = videoFade;
          screen.videoMat.opacity = videoFade;
          beamStrength = phase.startBeam * (1 - ub);
          projector.setBeamStrength(beamStrength);
          screen.screenSpillLight.intensity = 1.65 * (1 - ub);
          screen.spillHaloMat.opacity = 0.36 * (1 - ub);
          if (ub >= 1) {
            screen.videoBacking.visible = false;
            screen.videoMesh.visible = false;
            videoEl.pause();
            try { videoEl.currentTime = 0; } catch {}
            playStatus = 'stopped';
            phase.step = 1;
            phase.t = 0;
            startMotorHum();
          }
        } else if (phase.step === 1) {
          // Retract motorized screen cleanly into ceiling slot over 2.5s (easeInOutSine!)
          const u = min(1, phase.t / 2.5);
          const k = 1 - easeInOutSine(u);
          currentH = 0.001 + (screen.SCREEN_H - 0.001) * k;
          const sway = sin(u * PI * 3.0) * 0.0065 * (1 - u) * sin(u * PI);
          screen.setExtension(currentH, true, sway);
          if (u >= 1) {
            currentH = 0.001;
            screen.setExtension(0.001, false, 0); // completely hidden inside ceiling slot!
            stopMotorHum(true);
            projector.setLedState(false);
            state = 'off';
            phase = null;
            updatePanelUI();
          }
        }
      }
    } else if (state === 'ready') {
      // Smooth video fade for Stop / Resume while screen remains deployed
      const diff = videoFadeTarget - videoFade;
      if (abs(diff) > 0.004) {
        videoFade += diff * min(1, stepDt * 7.5);
      } else {
        videoFade = videoFadeTarget;
      }
      screen.videoBackingMat.opacity = videoFade;
      screen.videoMat.opacity = videoFade;
      screen.videoBacking.visible = videoFade > 0.01;
      screen.videoMesh.visible = videoFade > 0.01;
      screen.screenSpillLight.intensity = 1.65 * (0.25 + 0.75 * videoFade);
      screen.spillHaloMat.opacity = 0.36 * (0.20 + 0.80 * videoFade);
    }

    // Subtle warm pearl glow on remote's white play/pause button while actively playing
    const playGlowTarget = state === 'ready' && playStatus === 'playing' ? 1 : 0;
    remote.playGlowMat.opacity += (0.48 * playGlowTarget - remote.playGlowMat.opacity) * min(1, stepDt * 6);
    remote.pearlWhiteMat.emissiveIntensity = 0.06 + 0.16 * playGlowTarget;

    // Update beam dust motes
    projector.updateDust(t, beamStrength);

    // Update built-in cozy ambient canvas texture when playing without external video
    if (state === 'ready' && !usingVideo && playStatus === 'playing' && screen.videoMesh.visible) {
      ambientTickClock += stepDt;
      if (ambientTickClock >= (software ? 0.25 : 0.05)) {
        ambientTickClock = 0;
        ambientFeed.render(t, ambientCaption);
      }
    }

    // Update video progress bar in panel when open
    if (!panel.hidden && usingVideo && Number.isFinite(videoEl.duration) && videoEl.duration > 0) {
      cpCur.textContent = formatTime(videoEl.currentTime);
      cpDur.textContent = formatTime(videoEl.duration);
      if (!seeking) cpSeek.value = String(Math.round((videoEl.currentTime / videoEl.duration) * 1000));
    }

    // Project floating "点击开启声音 🔊" button cleanly to screen bottom-right outer corner when needed
    if (!unmuteBtn.hidden && state === 'ready') {
      const p = screen.unmuteAnchorWorld.clone().project(camera);
      if (p.z < 1 && p.z > -1) {
        unmuteBtn.style.left = `${min(innerWidth - 150, max(16, (p.x * 0.5 + 0.5) * innerWidth))}px`;
        unmuteBtn.style.top = `${min(innerHeight - 90, max(64, (-p.y * 0.5 + 0.5) * innerHeight))}px`;
      }
    }
  }

  updatePanelUI();

  return {
    screenAssembly: screen.screenAssembly,
    projectorGroup: projector.projectorGroup,
    remote3DGroup: remote.remote3DGroup,
    handleTap,
    togglePanel,
    handlePower,
    handleStop,
    handlePlayPause,
    tick,
    isAnimating: () => state === 'starting' || state === 'closing' || !!irFlight,
    getState: () => ({
      state,
      playStatus,
      currentH,
      usingVideo,
      playlistCount: playlist.length,
      panelOpen: !panel.hidden,
      muted: videoEl.muted,
      volume: videoEl.volume,
    }),
  };
}
