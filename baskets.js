// ============================================================================
// 壁炉上方 5 只吊篮互动 + 第 3 只篮子蜜桃糖果拆糖纸揭晓第 4 位密码线索
// ============================================================================
import * as T from './vendor/three.module.js';

const { PI, sin, cos, abs, min, max, exp } = Math;

function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function easeOutBack(t) {
  const x = max(0, min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeInOutCubic(t) {
  const x = max(0, min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// ── 1. Procedural 3D Flower Bouquet Builder (Multi-Layered Petals + Stems + Leaves) ──

function makeCuppedPetalGeo(w = 0.032, h = 0.044) {
  const geo = new T.PlaneGeometry(w, h, 4, 5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = x / (w * 0.5);
    const v = (y + h * 0.5) / h; // 0 = base, 1 = rounded tip
    const taper = sin(min(1, v * 0.92 + 0.08) * PI);
    const cup = (1 - u * u) * 0.008 * sin(v * PI);
    const curl = v > 0.65 ? -Math.pow((v - 0.65) / 0.35, 2) * 0.009 : 0;
    pos.setXYZ(i, x * (0.42 + 0.72 * taper), v * h, cup + curl);
  }
  geo.computeVertexNormals();
  return geo;
}

const sharedOuterPetal = makeCuppedPetalGeo(0.034, 0.048);
const sharedInnerPetal = makeCuppedPetalGeo(0.024, 0.034);
const sharedLeafGeo = makeCuppedPetalGeo(0.026, 0.056);

const FLOWER_PALETTES = {
  0: ['#fbf5eb', '#f0c4ca', '#e8a8b4', '#f7e6d6'], // 奶油白 + 雾粉
  1: ['#f9d2bc', '#f3b49d', '#fceee0', '#f7c3b2'], // 蜜桃粉 + 奶杏
  3: ['#dcc8ea', '#ebdcf4', '#f8e6ec', '#c9b2de'], // 淡薰衣草紫 + 珠光粉
  4: ['#efb2be', '#f7d6c6', '#fcf6ee', '#e69ead'], // 柔雾玫瑰 + 奶油蜜桃
};

function build3DFlower(petalColorHex, stemHeight = 0.16, bendX = 0.03, bendZ = 0.02, seed = 11) {
  const rand = makeRand(seed);
  const flGrp = new T.Group();

  const stemMat = new T.MeshStandardMaterial({ color: '#78946e', roughness: 0.76 });
  const leafMat = new T.MeshStandardMaterial({ color: '#88a47c', roughness: 0.72, side: T.DoubleSide });
  const petalMat = new T.MeshStandardMaterial({
    color: petalColorHex,
    roughness: 0.58,
    metalness: 0.02,
    emissive: petalColorHex,
    emissiveIntensity: 0.10,
    side: T.DoubleSide,
  });
  const stamenMat = new T.MeshStandardMaterial({
    color: '#f2c866',
    emissive: '#e5a838',
    emissiveIntensity: 0.22,
    roughness: 0.52,
  });

  const stemCurve = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0),
    new T.Vector3(bendX * 0.45, stemHeight * 0.52, bendZ * 0.45),
    new T.Vector3(bendX, stemHeight, bendZ),
  ]);
  flGrp.add(new T.Mesh(new T.TubeGeometry(stemCurve, 10, 0.0042, 6, false), stemMat));

  // Two sage leaves mid-stem
  for (let l = 0; l < 2; l++) {
    const lf = new T.Mesh(sharedLeafGeo, leafMat);
    const pt = stemCurve.getPoint(0.45 + l * 0.18);
    lf.position.copy(pt);
    lf.rotation.set(0.65 + rand() * 0.25, l * PI + rand() * 0.8, 0.28);
    flGrp.add(lf);
  }

  // Multi-layered cupped blossom head at stem tip
  const head = new T.Group();
  head.position.set(bendX, stemHeight, bendZ);
  head.rotation.set(bendZ * 2.2, rand() * PI * 2, -bendX * 2.2);
  flGrp.add(head);

  // Outer 6 petals
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * PI * 2;
    const pm = new T.Mesh(sharedOuterPetal, petalMat);
    pm.rotation.y = a;
    pm.rotation.x = 0.88 + (rand() - 0.5) * 0.12;
    head.add(pm);
  }
  // Inner 5 cupped petals
  for (let p = 0; p < 5; p++) {
    const a = (p / 5) * PI * 2 + 0.34;
    const pm = new T.Mesh(sharedInnerPetal, petalMat);
    pm.rotation.y = a;
    pm.rotation.x = 0.48 + (rand() - 0.5) * 0.1;
    pm.position.y = 0.004;
    head.add(pm);
  }
  // Golden center stamen
  const center = new T.Mesh(new T.SphereGeometry(0.011, 10, 10), stamenMat);
  center.position.y = 0.007;
  center.scale.set(1, 0.65, 1);
  head.add(center);

  return flGrp;
}

// ── 2. Procedural 3D Wrapped Mini Candy Builder (Core + Twisted Pleated Tails) ──

function build3DWrappedCandy(coreColorHex, isFeaturedPeach = false) {
  const cGrp = new T.Group();

  const coreMat = new T.MeshPhysicalMaterial({
    color: coreColorHex,
    emissive: coreColorHex,
    emissiveIntensity: isFeaturedPeach ? 0.30 : 0.18,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.92,
  });
  coreMat.userData.keepMetal = true;

  const wrapMat = new T.MeshPhysicalMaterial({
    color: isFeaturedPeach ? '#fff4f2' : '#fcf8f2',
    emissive: coreColorHex,
    emissiveIntensity: 0.08,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.84,
    side: T.DoubleSide,
  });
  wrapMat.userData.keepMetal = true;

  // Plump oval hard-candy core
  const core = new T.Mesh(new T.SphereGeometry(0.032, 18, 14), coreMat);
  core.scale.set(1.22, 0.86, 0.86);
  cGrp.add(core);

  // Subtle translucent cellophane band around candy waist
  const band = new T.Mesh(new T.SphereGeometry(0.035, 16, 12), wrapMat);
  band.scale.set(1.25, 0.90, 0.90);
  cGrp.add(band);

  // Left & right twisted knots + flared pleated fan tails
  for (const sx of [-1, 1]) {
    const knot = new T.Mesh(new T.CylinderGeometry(0.007, 0.009, 0.014, 10), wrapMat);
    knot.rotation.z = PI / 2;
    knot.position.x = sx * 0.042;
    cGrp.add(knot);

    const wingGeo = new T.ConeGeometry(0.028, 0.046, 7, 1, true);
    wingGeo.scale(1.0, 1.0, 0.45);
    const wing = new T.Mesh(wingGeo, wrapMat);
    wing.rotation.z = sx * (PI / 2);
    wing.position.x = sx * 0.068;
    cGrp.add(wing);
  }

  return cGrp;
}

// ── 3. Reference-Photo-3 Peach Candy SVG Artwork Helper ─────────────────────

function createPeachWingSvg(side) {
  const flip = side === 'right' ? 'transform="scale(-1,1) translate(-240,0)"' : '';
  return `
    <svg viewBox="0 0 240 200" class="cw-wing-svg" aria-hidden="true">
      <defs>
        <linearGradient id="cwCell_${side}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
          <stop offset="55%" stop-color="#fff8f5" stop-opacity="0.90"/>
          <stop offset="100%" stop-color="#fbe6e1" stop-opacity="0.92"/>
        </linearGradient>
        <radialGradient id="cwPeachA_${side}" cx="35%" cy="32%" r="70%">
          <stop offset="0%" stop-color="#ffe0c8"/>
          <stop offset="48%" stop-color="#f7958c"/>
          <stop offset="100%" stop-color="#df5d60"/>
        </radialGradient>
        <radialGradient id="cwPeachB_${side}" cx="32%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#ffebd2"/>
          <stop offset="52%" stop-color="#f8a797"/>
          <stop offset="100%" stop-color="#e56d6e"/>
        </radialGradient>
        <clipPath id="cwFanClip_${side}">
          <path d="M 228 84 L 228 116 C 174 128 106 164 34 182 C 18 152 14 124 14 100 C 14 74 22 46 38 18 C 106 38 174 72 228 84 Z"/>
        </clipPath>
      </defs>
      <g ${flip}>
        <path d="M 228 84 L 228 116 C 174 128 106 164 34 182 C 18 152 14 124 14 100 C 14 74 22 46 38 18 C 106 38 174 72 228 84 Z"
              fill="url(#cwCell_${side})" stroke="rgba(218,162,154,0.42)" stroke-width="2"/>
        <g clip-path="url(#cwFanClip_${side})">
          <!-- Watercolor pale pink polka dots -->
          <circle cx="72" cy="52" r="9" fill="#f7b7ba" opacity="0.58"/>
          <circle cx="152" cy="70" r="7" fill="#f9c2c0" opacity="0.55"/>
          <circle cx="122" cy="144" r="10" fill="#f7b4b8" opacity="0.52"/>
          <circle cx="64" cy="148" r="6" fill="#f8c2be" opacity="0.6"/>
          <circle cx="176" cy="118" r="8" fill="#f5aeb4" opacity="0.52"/>
          <!-- Peach fruit 1 (upper left) -->
          <g transform="translate(88, 76) rotate(-18)">
            <ellipse cx="0" cy="0" rx="28" ry="25" fill="url(#cwPeachA_${side})"/>
            <path d="M -2 -22 Q 10 -2 2 22" fill="none" stroke="rgba(255,232,216,0.65)" stroke-width="3"/>
            <path d="M 6 -20 C 18 -34 32 -28 24 -14 C 18 -8 10 -12 6 -20 Z" fill="#82a866"/>
            <path d="M -4 -20 C -18 -32 -26 -22 -16 -12 C -10 -8 -6 -13 -4 -20 Z" fill="#98ba78"/>
          </g>
          <!-- Peach fruit 2 (lower left) -->
          <g transform="translate(64, 134) rotate(22)">
            <ellipse cx="0" cy="0" rx="23" ry="20" fill="url(#cwPeachB_${side})"/>
            <path d="M 4 -18 C 16 -28 24 -20 18 -10 C 12 -6 6 -10 4 -18 Z" fill="#7da362"/>
          </g>
          <!-- Peach fruit 3 (mid right near twist) -->
          <g transform="translate(154, 102) rotate(-8)">
            <ellipse cx="0" cy="0" rx="24" ry="21" fill="url(#cwPeachA_${side})"/>
            <path d="M -3 -18 Q 8 0 0 18" fill="none" stroke="rgba(255,236,220,0.6)" stroke-width="2.5"/>
            <path d="M 6 -16 C 18 -28 28 -18 20 -8 C 14 -4 8 -9 6 -16 Z" fill="#84aa68"/>
          </g>
          <!-- Realistic glossy cellophane crinkle rays -->
          <path d="M 226 92 L 32 42" stroke="rgba(255,255,255,0.88)" stroke-width="5" stroke-linecap="round"/>
          <path d="M 226 98 L 22 98" stroke="rgba(220,175,172,0.34)" stroke-width="4" stroke-linecap="round"/>
          <path d="M 226 105 L 34 152" stroke="rgba(255,255,255,0.82)" stroke-width="6" stroke-linecap="round"/>
          <path d="M 226 112 L 76 172" stroke="rgba(216,162,158,0.28)" stroke-width="3.5" stroke-linecap="round"/>
        </g>
      </g>
    </svg>
  `;
}

// ── 4. Main Export: Interactive 5 Hanging Baskets + Peach Candy Unwrap Overlay ──

export function buildBasketPuzzle({
  room,
  camera,
  canvas,
  hangingBaskets = [],
  lockCode = '0906',
  travel,
  wakeScene,
  audio,
  vaultCtrl,
}) {
  // Always derive the 4th digit directly from the live lock code (single source of truth!)
  const fourthDigit = String(lockCode).padStart(4, '0')[3];
  const CANDY_BASKET_INDEX = 2; // 3rd basket from left to right (0-based index 2!)

  // ── A. Web Audio Synthesis (Floral Pop/Rustle, Candy Sparkle, Cellophane Crinkle) ──
  function playFlowerPop() {
    try {
      const pair = audio?.();
      if (!pair) return;
      const [ac, master] = pair;
      if (ac.state === 'suspended') return;
      const now = ac.currentTime;
      // Soft bubbly "pop"
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.08);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.055, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      osc.connect(g).connect(master);
      osc.start(now);
      osc.stop(now + 0.15);

      // Gentle leafy rustle burst (bandpass filtered noise)
      const len = Math.floor(ac.sampleRate * 0.24);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * exp(-i / (len * 0.42));
      const src = ac.createBufferSource();
      src.buffer = buf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2600;
      bp.Q.value = 1.6;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.04, now + 0.03);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);
      src.connect(bp).connect(ng).connect(master);
      src.start(now + 0.03);
    } catch {}
  }

  function playCandySparkle() {
    try {
      const pair = audio?.();
      if (!pair) return;
      const [ac, master] = pair;
      if (ac.state === 'suspended') return;
      const now = ac.currentTime;
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now + i * 0.065);
        g.gain.setValueAtTime(0.0001, now + i * 0.065);
        g.gain.linearRampToValueAtTime(0.038, now + i * 0.065 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.36);
        o.connect(g).connect(master);
        o.start(now + i * 0.065);
        o.stop(now + i * 0.065 + 0.40);
      });
    } catch {}
  }

  function playCellophaneCrinkle() {
    try {
      const pair = audio?.();
      if (!pair) return;
      const [ac, master] = pair;
      if (ac.state === 'suspended') return;
      const now = ac.currentTime;
      const len = Math.floor(ac.sampleRate * 0.34);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = sin((i / len) * PI) * (0.55 + 0.45 * sin(i * 0.09));
        ch[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ac.createBufferSource();
      src.buffer = buf;
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 3400;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.065, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
      src.connect(hp).connect(g).connect(master);
      src.start(now);
    } catch {}
  }

  // ── B. Per-Basket State & 3D VFX Pools ────────────────────────────────────
  const basketStates = hangingBaskets.map((hb) => ({
    ...hb,
    opened: false,
    swingTime: 99,
    swingAmpX: 0,
    swingAmpZ: 0,
    flashTimer: 0,
    bouquetItems: [], // animated easeOutBack flowers inside basket
  }));

  const driftingParticles = []; // falling petals, golden stars, pink sparkles
  const particleGeo = new T.PlaneGeometry(0.032, 0.032);
  const starGeo = new T.OctahedronGeometry(0.015, 0);

  function spawnMouthParticles(worldPos, colors, count = 12, isPetal = false) {
    const rand = makeRand((performance.now() | 0) + count * 17);
    for (let i = 0; i < count; i++) {
      const col = colors[i % colors.length];
      const mat = new T.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.92,
        side: T.DoubleSide,
        depthWrite: false,
      });
      const m = new T.Mesh(isPetal ? particleGeo : starGeo, mat);
      m.position.copy(worldPos);
      m.position.x += (rand() - 0.5) * 0.22;
      m.position.z += (rand() - 0.5) * 0.22;
      m.rotation.set(rand() * PI, rand() * PI, rand() * PI);
      room.add(m);
      driftingParticles.push({
        mesh: m,
        mat,
        vel: new T.Vector3(
          (rand() - 0.5) * (isPetal ? 0.42 : 0.55),
          isPetal ? 0.35 + rand() * 0.42 : 0.48 + rand() * 0.55,
          (rand() - 0.5) * (isPetal ? 0.42 : 0.55)
        ),
        grav: isPetal ? 0.55 : 0.95,
        age: 0,
        life: isPetal ? 1.85 + rand() * 0.7 : 0.95 + rand() * 0.45,
        spin: (rand() - 0.5) * 6,
      });
    }
  }

  function kickSwing(st, strong = true) {
    st.swingTime = 0;
    const amp = strong ? 0.21 : 0.13; // ~12° strong swing (8°–14° spec), ~7.5° gentle revisit
    st.swingAmpX = amp * (0.85 + Math.random() * 0.25);
    st.swingAmpZ = amp * (Math.random() > 0.5 ? 0.55 : -0.55);
    st.flashTimer = 0.85;
  }

  function getBasketMouthWorld(st) {
    st.basket.updateMatrixWorld(true);
    const p = new T.Vector3(0, st.mouthY + 0.04, 0);
    return st.basket.localToWorld(p);
  }

  // Spawn a romantic 6–7 flower 3D bouquet attached as child of `st.basket`!
  function spawnBouquetInBasket(st) {
    const palette = FLOWER_PALETTES[st.index] || FLOWER_PALETTES[0];
    const count = 6 + (st.index % 2); // 6–7 flowers per basket
    const rand = makeRand(900 + st.index * 73);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * PI * 2 + rand() * 0.4;
      const spread = st.radius * (0.34 + rand() * 0.46);
      const stemH = 0.14 + rand() * 0.12;
      const fl = build3DFlower(
        palette[i % palette.length],
        stemH,
        cos(a) * spread * 0.55,
        sin(a) * spread * 0.55,
        120 + st.index * 31 + i
      );
      fl.position.set(cos(a) * spread * 0.35, st.mouthY - 0.06, sin(a) * spread * 0.35);
      fl.scale.setScalar(0.001);
      st.basket.add(fl);
      st.bouquetItems.push({
        mesh: fl,
        delay: i * 0.072, // staggered over ~0.45–0.5s!
        age: 0,
        dur: 0.48,
        done: false,
      });
    }
  }

  // ── C. 3rd Basket Candy Pop → Hover 1s → Peach Candy Flight to Camera ─────
  let candySeq = null;
  let candyOverlayOpen = false;
  let candyLeftOpen = false;
  let candyRightOpen = false;
  let clueDiscovered = false;

  const CANDY_COLORS = [
    '#f27978', // 0: Featured peach-pink candy!
    '#8fd8be', // mint green
    '#f8dc82', // butter yellow
    '#ccb4ea', // soft lavender
    '#f69c9e', // rosy coral
    '#fad0b8', // cream peach
    '#a8d8a4', // pastel pistachio
    '#f5b2c4', // blush pink
  ];

  function startCandySequence(st) {
    if (candySeq) return;
    const mouthW = getBasketMouthWorld(st);
    const items = CANDY_COLORS.map((col, idx) => {
      const mesh = build3DWrappedCandy(col, idx === 0);
      mesh.position.copy(mouthW);
      mesh.scale.setScalar(idx === 0 ? 1.15 : 0.92);
      room.add(mesh);
      const a = (idx / CANDY_COLORS.length) * PI * 2;
      const r = idx === 0 ? 0.04 : 0.24 + (idx % 3) * 0.08;
      const target = new T.Vector3(
        mouthW.x + cos(a) * r,
        mouthW.y + (idx === 0 ? 0.42 : 0.24 + (idx % 3) * 0.09),
        mouthW.z + sin(a) * r * 0.85
      );
      return {
        mesh,
        start: mouthW.clone(),
        hoverTarget: target,
        spinSpeed: 1.8 + (idx % 4) * 0.55,
        bobPhase: idx * 0.9,
      };
    });

    candySeq = {
      phase: 'pop', // 'pop' (0.55s) → 'hover' (1.0s) → 'fly' (0.85s) → open overlay!
      t: 0,
      items,
      featured: items[0],
      flyFrom: null,
      sparkleClock: 0,
    };
  }

  function cleanupCandySeq() {
    if (!candySeq) return;
    for (const it of candySeq.items) {
      it.mesh.parent?.remove(it.mesh);
    }
    candySeq = null;
  }

  // ── D. Reference-Photo-3 Full-Screen Peach Candy Unwrap Overlay & Navigation UI ──
  const hoverTip = document.createElement('div');
  hoverTip.id = 'basketHoverTip';
  hoverTip.hidden = true;
  hoverTip.textContent = '里面藏着什么？点一下看看';
  document.body.appendChild(hoverTip);

  const backToVaultBtn = document.createElement('button');
  backToVaultBtn.id = 'backToVaultBtn';
  backToVaultBtn.type = 'button';
  backToVaultBtn.textContent = '返回密码锁';
  backToVaultBtn.hidden = true;
  backToVaultBtn.onclick = () => {
    backToVaultBtn.hidden = true;
    vaultCtrl?.openVault();
  };
  document.body.appendChild(backToVaultBtn);

  const overlay = document.createElement('div');
  overlay.id = 'candyOverlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '拆开蜜桃糖纸');
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="cw-backdrop"></div>
    <button type="button" class="cw-close" id="cwCloseBtn" aria-label="关闭糖果特写">×</button>
    <button type="button" class="cw-corner-lock" id="cwCornerLock" hidden>去开锁</button>
    <div class="cw-stage" id="cwStage">
      <div class="cw-sparkles" id="cwSparkles" aria-hidden="true"></div>
      <!-- Unfolded crisp white inner wrapper paper revealing handwritten 4th digit (NEVER mirrored or blocked!) -->
      <div class="cw-inner-paper" id="cwInnerPaper">
        <div class="cw-digit-label">糖纸内侧的手写数字</div>
        <div class="cw-digit" id="cwDigit">${fourthDigit}</div>
      </div>

      <!-- Interactive Peach Candy (Reference Photo 3 faithful silhouette & peach-print cellophane wings) -->
      <div class="cw-candy-wrap" id="cwCandyWrap">
        <button type="button" class="cw-wing cw-wing-left" id="cwWingLeft" aria-label="拉开左侧糖纸">
          <div class="cw-wing-face cw-wing-front">${createPeachWingSvg('left')}</div>
          <div class="cw-wing-face cw-wing-back"></div>
          <span class="cw-wing-cue">← 拉开左侧</span>
        </button>

        <div class="cw-core-box" id="cwCoreBox">
          <div class="cw-core-orb">
            <div class="cw-core-refract"></div>
            <div class="cw-core-shine-a"></div>
            <div class="cw-core-shine-b"></div>
          </div>
          <div class="cw-core-sheath" id="cwCoreSheath"></div>
        </div>

        <button type="button" class="cw-wing cw-wing-right" id="cwWingRight" aria-label="拉开右侧糖纸">
          <div class="cw-wing-face cw-wing-front">${createPeachWingSvg('right')}</div>
          <div class="cw-wing-face cw-wing-back"></div>
          <span class="cw-wing-cue">拉开右侧 →</span>
        </button>
      </div>
    </div>

    <div class="cw-footer" id="cwFooter">
      <p class="cw-prompt" id="cwPrompt">轻轻拉开两边的糖纸，看看里面写了什么</p>
      <div class="cw-actions" id="cwActions" hidden>
        <button type="button" class="cw-btn-primary" id="cwGoLockBtn">记住啦，去开锁</button>
        <button type="button" class="cw-btn-secondary" id="cwAdmireBtn">再欣赏一下糖果</button>
        <button type="button" class="cw-btn-ghost" id="cwRewrapBtn">重新拆一次</button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const $c = (sel) => overlay.querySelector(sel);
  const cwStage = $c('#cwStage');
  const cwWingLeft = $c('#cwWingLeft');
  const cwWingRight = $c('#cwWingRight');
  const cwPrompt = $c('#cwPrompt');
  const cwActions = $c('#cwActions');
  const cwFooter = $c('#cwFooter');
  const cwCornerLock = $c('#cwCornerLock');
  const cwSparkles = $c('#cwSparkles');

  // Seed delicate drifting sugar-frost sparkles inside overlay
  for (let i = 0; i < 18; i++) {
    const sp = document.createElement('span');
    sp.className = 'cw-sp';
    sp.style.setProperty('--x', `${10 + ((i * 37) % 80)}%`);
    sp.style.setProperty('--y', `${12 + ((i * 53) % 76)}%`);
    sp.style.setProperty('--d', `${(i % 6) * 0.32}s`);
    cwSparkles.appendChild(sp);
  }

  function syncOverlayUI() {
    overlay.classList.toggle('left-open', candyLeftOpen);
    overlay.classList.toggle('right-open', candyRightOpen);
    const bothOpen = candyLeftOpen && candyRightOpen;
    overlay.classList.toggle('unwrapped', bothOpen);

    if (bothOpen) {
      clueDiscovered = true;
      vaultCtrl?.setClueDiscovered?.(true);
      cwPrompt.textContent = '原来第 4 位密码是藏在糖纸上的呀';
      cwActions.hidden = false;
    } else if (candyLeftOpen || candyRightOpen) {
      cwPrompt.textContent = '再轻轻拉开另一边的糖纸吧 ✨';
      cwActions.hidden = true;
    } else {
      cwPrompt.textContent = '轻轻拉开两边的糖纸，看看里面写了什么';
      cwActions.hidden = true;
    }
  }

  function openSide(side) {
    if (side === 'left' && !candyLeftOpen) {
      candyLeftOpen = true;
      playCellophaneCrinkle();
      syncOverlayUI();
      if (candyRightOpen) playCandySparkle();
    } else if (side === 'right' && !candyRightOpen) {
      candyRightOpen = true;
      playCellophaneCrinkle();
      syncOverlayUI();
      if (candyLeftOpen) playCandySparkle();
    }
  }

  // Support BOTH tap/click AND horizontal swipe on each cellophane wing!
  function bindWingInteraction(el, side) {
    let startX = null;
    el.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      if ((side === 'left' && dx < -22) || (side === 'right' && dx > 22)) {
        startX = null;
        openSide(side);
      }
    });
    el.addEventListener('pointerup', () => {
      if (startX !== null) {
        startX = null;
        openSide(side);
      }
    });
    el.addEventListener('pointercancel', () => { startX = null; });
  }
  bindWingInteraction(cwWingLeft, 'left');
  bindWingInteraction(cwWingRight, 'right');

  function openCandyOverlay(preserveState = true) {
    if (!preserveState) {
      candyLeftOpen = false;
      candyRightOpen = false;
    }
    candyOverlayOpen = true;
    cwFooter.hidden = false;
    cwCornerLock.hidden = true;
    overlay.classList.remove('closing');
    overlay.hidden = false;
    syncOverlayUI();
  }

  function closeCandyOverlay(goToVault = false) {
    if (!candyOverlayOpen) return;
    overlay.classList.add('closing');
    setTimeout(() => {
      overlay.hidden = true;
      overlay.classList.remove('closing');
      candyOverlayOpen = false;
      if (goToVault) {
        backToVaultBtn.hidden = true;
        travel?.('table');
        setTimeout(() => vaultCtrl?.openVault?.(), 180);
      }
    }, 260);
  }

  $c('#cwGoLockBtn').onclick = () => closeCandyOverlay(true);
  cwCornerLock.onclick = () => closeCandyOverlay(true);
  $c('#cwCloseBtn').onclick = () => closeCandyOverlay(true);
  $c('#cwAdmireBtn').onclick = () => {
    cwFooter.hidden = true;
    cwCornerLock.hidden = false;
  };
  $c('#cwRewrapBtn').onclick = () => {
    candyLeftOpen = false;
    candyRightOpen = false;
    playCellophaneCrinkle();
    syncOverlayUI();
  };

  // ── E. Raycaster Hover & Click Handling (displacement < 5px checked by inside.js!) ──
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const basketHitObjects = [];
  for (const st of basketStates) {
    basketHitObjects.push(st.hitSphere, st.basket);
  }
  let hoveredBasketIndex = -1;

  function findBasketHit(e) {
    if (candyOverlayOpen || !basketHitObjects.length) return -1;
    const r = canvas.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(basketHitObjects, true);
    for (const h of hits) {
      let cur = h.object;
      while (cur && typeof cur.userData?.basketIndex !== 'number') cur = cur.parent;
      if (typeof cur?.userData?.basketIndex === 'number') {
        return cur.userData.basketIndex;
      }
    }
    return -1;
  }

  canvas.addEventListener('pointermove', (e) => {
    if (candyOverlayOpen) {
      hoverTip.hidden = true;
      hoveredBasketIndex = -1;
      return;
    }
    const idx = findBasketHit(e);
    hoveredBasketIndex = idx;
    if (idx >= 0) {
      canvas.style.cursor = 'pointer';
      hoverTip.style.left = `${min(innerWidth - 190, max(16, e.clientX + 14))}px`;
      hoverTip.style.top = `${max(18, e.clientY - 34)}px`;
      hoverTip.hidden = false;
    } else {
      hoverTip.hidden = true;
    }
  });
  canvas.addEventListener('pointerleave', () => {
    hoveredBasketIndex = -1;
    hoverTip.hidden = true;
  });

  function triggerBasket(idx) {
    const st = basketStates[idx];
    if (!st) return;
    wakeScene?.();
    kickSwing(st, !st.opened);
    const mouthW = getBasketMouthWorld(st);

    if (idx === CANDY_BASKET_INDEX) {
      // 3rd basket from left to right → Candy surprise!
      playCandySparkle();
      spawnMouthParticles(mouthW, ['#ffdfe2', '#ffd894', '#ffb7c5', '#fff8ee'], 14, false);
      if (!st.opened) {
        st.opened = true;
        startCandySequence(st);
      } else if (!candySeq) {
        // Re-open peach candy close-up cleanly on revisit (zero deadlock!)
        openCandyOverlay(true);
      }
    } else {
      // Other baskets (0, 1, 3, 4) → Romantic 3D floral bouquet pop!
      playFlowerPop();
      const pal = FLOWER_PALETTES[idx] || FLOWER_PALETTES[0];
      if (!st.opened) {
        st.opened = true;
        spawnBouquetInBasket(st);
        spawnMouthParticles(mouthW, ['#ffe5a0', '#fff4d4'], 10, false);
        spawnMouthParticles(mouthW, pal, 10, true);
      } else {
        // Gentle revisit: soft wobble + 4 drifting petals & sparkles (no stacking meshes!)
        spawnMouthParticles(mouthW, pal, 4, true);
        spawnMouthParticles(mouthW, ['#ffe8ae'], 3, false);
      }
    }
  }

  function handleTap(e) {
    if (candyOverlayOpen) return true;
    const idx = findBasketHit(e);
    if (idx < 0) return false;
    triggerBasket(idx);
    return true;
  }

  // ── F. Frame Tick (Damped Pendulums, easeOutBack Bouquets, Candy Flight & Particles) ──
  function tick(dt, t) {
    const stepDt = min(0.05, max(0.001, dt || 0.016));

    for (const st of basketStates) {
      // 1. Damped pendulum swing anchored strictly at the top of the hanging rope!
      let rx = 0;
      let rz = 0;
      if (st.swingTime < 6.0) {
        st.swingTime += stepDt;
        const decay = exp(-1.15 * st.swingTime);
        rx = st.swingAmpX * decay * sin(st.swingTime * 5.6);
        rz = st.swingAmpZ * decay * sin(st.swingTime * 4.8 + 0.6);
      }
      // Subtle hover sway & warm glow
      const isHov = hoveredBasketIndex === st.index;
      if (isHov) {
        rz += sin(t * 4.5) * 0.032;
        st.basket.position.y = st.baseY + sin(t * 5.2) * 0.012;
      } else {
        st.basket.position.y += (st.baseY - st.basket.position.y) * min(1, stepDt * 8);
      }
      st.pivot.rotation.set(rx, 0, rz);

      if (st.flashTimer > 0) st.flashTimer = max(0, st.flashTimer - stepDt);
      const wantGlow = max(isHov ? 0.55 : 0, (st.flashTimer / 0.85) * 0.92);
      st.glowMat.opacity += (wantGlow - st.glowMat.opacity) * min(1, stepDt * 10);

      // 2. Staggered easeOutBack bouquet pop animations
      for (const fl of st.bouquetItems) {
        if (fl.done) continue;
        fl.age += stepDt;
        if (fl.age < fl.delay) continue;
        const u = min(1, (fl.age - fl.delay) / fl.dur);
        const s = max(0.001, easeOutBack(u));
        fl.mesh.scale.setScalar(s);
        if (u >= 1) {
          fl.mesh.scale.setScalar(1);
          fl.done = true;
        }
      }
    }

    // 3. 3rd Basket Candy Pop → Hover 1s → Peach Candy Flight to Camera!
    if (candySeq) {
      candySeq.t += stepDt;
      if (candySeq.phase === 'pop') {
        const u = min(1, candySeq.t / 0.55);
        const k = easeOutBack(u);
        for (const it of candySeq.items) {
          it.mesh.position.lerpVectors(it.start, it.hoverTarget, min(1.08, k));
          it.mesh.position.y += sin(u * PI) * 0.16;
          it.mesh.rotation.y += stepDt * it.spinSpeed;
          it.mesh.rotation.z = sin(t * 4 + it.bobPhase) * 0.25;
        }
        if (u >= 1) {
          candySeq.phase = 'hover';
          candySeq.t = 0;
        }
      } else if (candySeq.phase === 'hover') {
        candySeq.sparkleClock += stepDt;
        for (const it of candySeq.items) {
          it.mesh.position.y = it.hoverTarget.y + sin(t * 3.8 + it.bobPhase) * 0.032;
          it.mesh.rotation.y += stepDt * it.spinSpeed;
          it.mesh.rotation.x = sin(t * 2.4 + it.bobPhase) * 0.18;
        }
        if (candySeq.sparkleClock > 0.28) {
          candySeq.sparkleClock = 0;
          spawnMouthParticles(candySeq.featured.mesh.position, ['#ffc4d0', '#ffe7a6', '#ffffff'], 4, false);
        }
        if (candySeq.t >= 1.0) {
          // Other 7 candies burst into fine pink/gold sparkles while featured peach candy flies to camera!
          for (let i = 1; i < candySeq.items.length; i++) {
            const other = candySeq.items[i];
            spawnMouthParticles(other.mesh.position, ['#ffc5cf', '#ffe6a8', '#d4f2e6'], 5, false);
            other.mesh.visible = false;
          }
          candySeq.flyFrom = candySeq.featured.mesh.position.clone();
          candySeq.phase = 'fly';
          candySeq.t = 0;
          playCandySparkle();
        }
      } else if (candySeq.phase === 'fly') {
        const u = min(1, candySeq.t / 0.78);
        const k = easeInOutCubic(u);
        const camForward = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        const flyTarget = camera.position.clone().addScaledVector(camForward, 0.56);
        const fm = candySeq.featured.mesh;
        fm.position.lerpVectors(candySeq.flyFrom, flyTarget, k);
        fm.position.y += sin(k * PI) * 0.18;
        fm.rotation.y += stepDt * 4.5;
        fm.rotation.z = sin(k * PI) * 0.35;
        fm.scale.setScalar(1.15 + k * 1.45);
        if (u >= 1) {
          cleanupCandySeq();
          openCandyOverlay(false);
        }
      }
    }

    // 4. Falling petals & sparkling stars
    for (let i = driftingParticles.length - 1; i >= 0; i--) {
      const p = driftingParticles[i];
      p.age += stepDt;
      p.vel.y -= p.grav * stepDt;
      p.mesh.position.addScaledVector(p.vel, stepDt);
      p.mesh.rotation.x += p.spin * stepDt;
      p.mesh.rotation.y += p.spin * 0.7 * stepDt;
      const u = p.age / p.life;
      p.mat.opacity = max(0, 0.92 * (1 - u));
      if (u >= 1) {
        p.mesh.parent?.remove(p.mesh);
        p.mat.dispose();
        driftingParticles.splice(i, 1);
      }
    }
  }

  return {
    fourthDigit,
    handleTap,
    triggerBasket,
    tick,
    openCandyOverlay,
    closeCandyOverlay,
    setBackToVaultVisible(v) { backToVaultBtn.hidden = !v; },
    isOverlayOpen: () => candyOverlayOpen,
    isAnimating: () => !!candySeq || driftingParticles.length > 0 || basketStates.some((s) => s.swingTime < 2.5 || s.bouquetItems.some((f) => !f.done)),
    getState: () => ({
      fourthDigit,
      candyBasketIndex: CANDY_BASKET_INDEX,
      openedBaskets: basketStates.filter((s) => s.opened).map((s) => s.index),
      candyOverlayOpen,
      candyLeftOpen,
      candyRightOpen,
      clueDiscovered,
    }),
  };
}
