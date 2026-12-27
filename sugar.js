import * as T from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/round.js';

const { PI, sin, cos, abs, min, max, sqrt } = Math;

function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = T.RepeatWrapping;
  t.wrapT = T.ClampToEdgeWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 4;
  return t;
}

function easeOutCubic(t) {
  const u = 1 - Math.max(0, Math.min(1, t));
  return 1 - u * u * u;
}

function easeInOutCubic(t) {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// ── 1. High-Res Canvas Textures ──────────────────────────────────────────────

function makeMintPearlGlazeTex() {
  return makeTex(1024, 512, (g, w, h) => {
    // Vertical gradient: UV v=1 is top (y=0 on canvas), v=0 is bottom (y=h on canvas)
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.00, '#e3be68'); // gold lip edge
    grad.addColorStop(0.03, '#f7f4ec'); // thin cream porcelain rim highlight
    grad.addColorStop(0.06, '#74b3a6'); // soft vintage seafoam mint green
    grad.addColorStop(0.24, '#84c2b5'); // luminous pearlescent mint
    grad.addColorStop(0.36, '#a3d4c8'); // soft mint upper-mid belly
    grad.addColorStop(0.45, '#e8f3ee'); // silky pearl transition band right across belly
    grad.addColorStop(0.53, '#fbf9f4'); // warm iridescent pearl ivory
    grad.addColorStop(0.90, '#f5f1e8'); // lower ivory belly
    grad.addColorStop(0.95, '#d9b45e'); // subtle gold foot trim
    grad.addColorStop(1.00, '#ebe7dd');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    // Subtle vertical shell-lobe pearlescent sheen (8 scalloped flutes)
    for (let i = 0; i < 8; i++) {
      const cx = (i + 0.5) * (w / 8);
      const lobe = g.createLinearGradient(cx - w / 16, 0, cx + w / 16, 0);
      lobe.addColorStop(0.0, 'rgba(62,102,94,0.16)');
      lobe.addColorStop(0.34, 'rgba(255,255,255,0.28)');
      lobe.addColorStop(0.58, 'rgba(255,244,230,0.14)');
      lobe.addColorStop(1.0, 'rgba(62,102,94,0.16)');
      g.fillStyle = lobe;
      g.fillRect(cx - w / 16, h * 0.04, w / 8, h * 0.90);
    }

    // Subtle mother-of-pearl iridescent veil across the lower ivory zone
    for (let i = 0; i < 16; i++) {
      const x = (i / 16) * w;
      const irid = g.createRadialGradient(x, h * 0.64, 6, x, h * 0.64, 98);
      irid.addColorStop(0, i % 2 === 0 ? 'rgba(255,218,234,0.18)' : 'rgba(188,238,236,0.18)');
      irid.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = irid;
      g.fillRect(0, h * 0.42, w, h * 0.50);
    }

    // Fine gold-painted chrysanthemum / daisy garland straddling the mint-to-pearl seam (exact match to reference 2 & 3)
    const drawGoldChrysanthemum = (cx, cy, r, petals, goldColor, shadowColor) => {
      g.save();
      g.translate(cx, cy);
      for (let p = 0; p < petals; p++) {
        const a = (p / petals) * PI * 2;
        g.save();
        g.rotate(a);
        g.beginPath();
        g.ellipse(r * 0.56, 0, r * 0.44, r * 0.145, 0, 0, PI * 2);
        g.fillStyle = goldColor;
        g.fill();
        g.strokeStyle = shadowColor;
        g.lineWidth = 1.3;
        g.stroke();
        g.restore();
      }
      g.beginPath();
      g.arc(0, 0, r * 0.25, 0, PI * 2);
      g.fillStyle = '#c48f2e';
      g.fill();
      g.strokeStyle = '#5e3f0e';
      g.lineWidth = 1.4;
      g.stroke();
      g.fillStyle = '#fde6a4';
      for (let d = 0; d < 7; d++) {
        const a = (d / 7) * PI * 2;
        g.beginPath();
        g.arc(cos(a) * r * 0.12, sin(a) * r * 0.12, 2.0, 0, PI * 2);
        g.fill();
      }
      g.restore();
    };

    const drawGoldSprig = (cx, cy, dir, scale = 1) => {
      g.save();
      g.translate(cx, cy);
      g.scale(dir * scale, scale);
      g.strokeStyle = 'rgba(164,116,32,0.90)';
      g.lineWidth = 1.9;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(22, -16, 48, -24);
      g.stroke();
      for (const [lx, ly, ang, len] of [
        [12, -8, -0.9, 17], [22, -14, -0.35, 20], [30, -18, 0.28, 18],
        [16, -4, 0.65, 15], [38, -21, -0.55, 15],
      ]) {
        g.save();
        g.translate(lx, ly);
        g.rotate(ang);
        g.beginPath();
        g.ellipse(len * 0.5, 0, len * 0.5, 3.6, 0, 0, PI * 2);
        g.fillStyle = 'rgba(214,168,66,0.84)';
        g.fill();
        g.strokeStyle = 'rgba(116,80,18,0.75)';
        g.lineWidth = 1.0;
        g.stroke();
        g.restore();
      }
      g.restore();
    };

    // 8 repeating floral clusters positioned right on the visible mid-belly so they shine from tabletop view!
    for (let i = 0; i < 8; i++) {
      const x = (i + 0.5) * (w / 8);
      drawGoldSprig(x - 10, h * 0.48, -1, 1.12);
      drawGoldSprig(x + 10, h * 0.50, 1, 1.12);
      // Main gold chrysanthemum straddling the mint→pearl transition
      drawGoldChrysanthemum(x, h * 0.44, 30, 16, 'rgba(226,182,76,0.94)', 'rgba(114,76,18,0.85)');
      // Companion gold daisies on the luminous pearl-ivory belly
      drawGoldChrysanthemum(x + 38, h * 0.57, 20, 13, 'rgba(232,190,88,0.88)', 'rgba(136,94,26,0.72)');
      drawGoldChrysanthemum(x - 34, h * 0.62, 16, 12, 'rgba(234,196,98,0.84)', 'rgba(136,94,26,0.65)');
      // Delicate golden starburst dots
      g.fillStyle = 'rgba(212,162,58,0.88)';
      for (const [dx, dy] of [[-48, 0.46], [50, 0.44], [-18, 0.68], [20, 0.70], [0, 0.74]]) {
        g.beginPath();
        g.arc(x + dx, h * dy, 2.5, 0, PI * 2);
        g.fill();
      }
    }

    // Crisp gilded rim line & scalloped lower foot trim
    g.fillStyle = '#d9b154';
    g.fillRect(0, 0, w, h * 0.032);
    g.fillStyle = 'rgba(222,184,96,0.88)';
    g.fillRect(0, h * 0.942, w, h * 0.026);
  });
}

function makeLidMintGlazeTex() {
  return makeTex(512, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.00, '#85bfb3');
    grad.addColorStop(0.55, '#7bb7ab');
    grad.addColorStop(0.84, '#92c9bd');
    grad.addColorStop(0.89, '#e0bc66'); // gleaming gold outer lid border
    grad.addColorStop(0.95, '#c89d42');
    grad.addColorStop(1.00, '#f3efe6'); // white porcelain lip
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    // 8 shell flute highlights on dome
    for (let i = 0; i < 8; i++) {
      const cx = (i + 0.5) * (w / 8);
      const lobe = g.createLinearGradient(cx - w / 16, 0, cx + w / 16, 0);
      lobe.addColorStop(0.0, 'rgba(65,108,100,0.16)');
      lobe.addColorStop(0.38, 'rgba(255,255,255,0.24)');
      lobe.addColorStop(1.0, 'rgba(65,108,100,0.16)');
      g.fillStyle = lobe;
      g.fillRect(cx - w / 16, 0, w / 8, h * 0.88);
    }
  });
}

function makeSugarCubeTex() {
  const rand = makeRand(7331);
  return makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#faf6ee';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 0.8 + rand() * 2.1;
      const v = rand();
      g.fillStyle = v > 0.65 ? 'rgba(255,255,255,0.92)'
        : v > 0.3 ? 'rgba(232,224,210,0.62)'
          : 'rgba(210,200,185,0.45)';
      g.fillRect(x, y, r, r);
    }
  }, 1, 1);
}

function makeCrystalStarburstTex(forBump = false) {
  return makeTex(512, 512, (g, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    g.fillStyle = forBump ? '#808080' : '#f4f8fc';
    g.fillRect(0, 0, w, h);

    // Concentric subtle cut-glass bevel rings
    for (const [r, alpha] of [[w * 0.44, 0.25], [w * 0.36, 0.38], [w * 0.29, 0.22]]) {
      g.beginPath();
      g.arc(cx, cy, r, 0, PI * 2);
      g.strokeStyle = forBump ? `rgba(245,245,245,${alpha * 2})` : `rgba(255,255,255,${alpha * 2})`;
      g.lineWidth = 6;
      g.stroke();
    }

    // 12-point cut-crystal starburst petals radiating from center (exact match to photo 4 & 5!)
    const rays = 12;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * PI * 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(a);

      // Deep cut V-facet petal
      g.beginPath();
      g.moveTo(4, 0);
      g.lineTo(w * 0.24, -14);
      g.lineTo(w * 0.34, 0);
      g.lineTo(w * 0.24, 14);
      g.closePath();

      const pGrad = g.createLinearGradient(0, -14, 0, 14);
      if (forBump) {
        pGrad.addColorStop(0.0, '#ffffff');
        pGrad.addColorStop(0.48, '#2a2a2a');
        pGrad.addColorStop(0.52, '#e8e8e8');
        pGrad.addColorStop(1.0, '#555555');
      } else {
        pGrad.addColorStop(0.0, 'rgba(255,255,255,0.85)');
        pGrad.addColorStop(0.48, 'rgba(182,196,210,0.45)');
        pGrad.addColorStop(0.52, 'rgba(255,255,255,0.92)');
        pGrad.addColorStop(1.0, 'rgba(210,222,232,0.38)');
      }
      g.fillStyle = pGrad;
      g.fill();
      g.strokeStyle = forBump ? '#ffffff' : 'rgba(255,255,255,0.92)';
      g.lineWidth = 1.6;
      g.stroke();

      // Secondary diamond facet between main star rays
      g.rotate(PI / rays);
      g.beginPath();
      g.moveTo(w * 0.16, 0);
      g.lineTo(w * 0.26, -7);
      g.lineTo(w * 0.33, 0);
      g.lineTo(w * 0.26, 7);
      g.closePath();
      g.fillStyle = forBump ? 'rgba(220,220,220,0.75)' : 'rgba(255,255,255,0.68)';
      g.fill();
      g.restore();
    }

    // Center crystal rosette
    const cGrad = g.createRadialGradient(cx, cy, 2, cx, cy, 26);
    cGrad.addColorStop(0, '#ffffff');
    cGrad.addColorStop(1, forBump ? '#707070' : 'rgba(240,248,255,0)');
    g.fillStyle = cGrad;
    g.beginPath();
    g.arc(cx, cy, 26, 0, PI * 2);
    g.fill();
  }, 1, 1);
}

function makeSilverEngraveTex() {
  return makeTex(256, 64, (g, w, h) => {
    g.fillStyle = '#c8ced6';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.2;
    // Vintage beaded border + scrolling rococo vine engraving along tongs arms
    g.strokeRect(4, 7, w - 8, h - 14);
    g.strokeStyle = '#6c7480';
    g.lineWidth = 1.6;
    for (let x = 14; x < w - 14; x += 26) {
      g.beginPath();
      g.moveTo(x, h * 0.5);
      g.bezierCurveTo(x + 6, h * 0.18, x + 18, h * 0.18, x + 22, h * 0.5);
      g.bezierCurveTo(x + 18, h * 0.82, x + 6, h * 0.82, x + 12, h * 0.5);
      g.stroke();
    }
    // Fine anti-slip vertical grip grooves near tip end
    for (let x = w - 42; x < w - 8; x += 5) {
      g.beginPath();
      g.moveTo(x, 12);
      g.lineTo(x, h - 12);
      g.stroke();
    }
  }, 1, 1);
}

// ── 2. Procedural 3D Builders ────────────────────────────────────────────────

function buildMintSugarJar(parent, { software, shadow }) {
  const sugarJarGroup = new T.Group();
  sugarJarGroup.name = 'sugarJarGroup';
  parent.add(sugarJarGroup);

  const mintTex = makeMintPearlGlazeTex();
  const lidTex = makeLidMintGlazeTex();
  const sugarTex = makeSugarCubeTex();

  // Pearlescent shell-glaze porcelain material (MeshPhysicalMaterial)
  const jarBodyMat = new T.MeshPhysicalMaterial({
    color: '#ffffff',
    map: mintTex,
    bumpMap: mintTex,
    bumpScale: 0.0028,
    roughness: software ? 0.20 : 0.14,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    iridescence: 0.58,
    iridescenceIOR: 1.38,
    iridescenceThicknessRange: [180, 420],
    envMapIntensity: 1.35,
    emissive: software ? '#1a2420' : '#000000',
    emissiveIntensity: software ? 0.12 : 0,
  });
  jarBodyMat.userData.keepMetal = true;

  const lidDomeMat = new T.MeshPhysicalMaterial({
    color: '#ffffff',
    map: lidTex,
    roughness: software ? 0.18 : 0.12,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    iridescence: 0.52,
    iridescenceIOR: 1.36,
    iridescenceThicknessRange: [190, 400],
    envMapIntensity: 1.35,
    emissive: software ? '#162420' : '#000000',
    emissiveIntensity: software ? 0.12 : 0,
  });
  lidDomeMat.userData.keepMetal = true;

  const innerPorcelainMat = new T.MeshStandardMaterial({
    color: '#d9d3c6',
    roughness: 0.34,
    metalness: 0.02,
    side: T.DoubleSide,
  });

  // Rich sculpted vintage 24k gilt gold (handles, rim, lid finial)
  const giltGoldMat = new T.MeshPhysicalMaterial({
    color: '#e5bc5b',
    metalness: software ? 0.65 : 0.90,
    roughness: 0.22,
    clearcoat: 0.45,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.5,
    emissive: software ? '#5c4110' : '#211503',
    emissiveIntensity: software ? 0.34 : 0.12,
  });
  giltGoldMat.userData.keepMetal = true;

  // A. Sculpted Hollow Jar Body (LatheGeometry + 8-lobe scalloped shell flutes & wavy petal rim/foot)
  const outerProfile = [
    [0.002, 0.000],
    [0.054, 0.000],
    [0.066, 0.007], // scalloped foot ring
    [0.064, 0.015],
    [0.078, 0.028],
    [0.095, 0.054], // plump rounded lower belly
    [0.092, 0.078],
    [0.077, 0.104], // pinched rococo waist
    [0.081, 0.118],
    [0.091, 0.129], // flared petal-wave rim lip
    [0.087, 0.133],
    [0.074, 0.124], // lip roll-in
  ].map(([r, y]) => new T.Vector2(r, y));

  const bodyGeo = new T.LatheGeometry(outerProfile, 64);
  const bPos = bodyGeo.attributes.position;
  const bUv = bodyGeo.attributes.uv;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const y = bPos.getY(i);
    const z = bPos.getZ(i);
    const r = Math.hypot(x, z);
    const a = Math.atan2(z, x);
    // 8 soft vertical shell lobes along belly & neck + scalloped petal wave along top rim & foot
    const fluteAmp = (y > 0.012 && y < 0.132) ? 0.036 * sin(min(1, y / 0.133) * PI) : 0.025;
    const lobe = 1 + fluteAmp * cos(a * 8);
    const rimWave = y > 0.114 ? 0.0042 * cos(a * 8) * ((y - 0.114) / 0.019) : 0;
    const footWave = y < 0.018 && r > 0.05 ? 0.0022 * cos(a * 8) : 0;
    bPos.setXYZ(i, x * lobe, y + rimWave + footWave, z * lobe);
    // Clean cylindrical V coordinate mapped to jar height [0..0.133] so gradient & flowers sit accurately!
    const v = max(0, min(1, y / 0.134));
    bUv.setY(i, v);
  }
  bodyGeo.computeVertexNormals();
  const bodyMesh = new T.Mesh(bodyGeo, jarBodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyMesh.userData.action = 'toggleLid';
  sugarJarGroup.add(bodyMesh);

  // Hollow interior cavity (darker pearl-grey depth so open jar clearly reads hollow!)
  const innerProfile = [
    [0.075, 0.125],
    [0.068, 0.102],
    [0.080, 0.058],
    [0.062, 0.022],
    [0.002, 0.018],
  ].map(([r, y]) => new T.Vector2(r, y));
  const innerMesh = new T.Mesh(new T.LatheGeometry(innerProfile, 40), innerPorcelainMat);
  innerMesh.userData.action = 'toggleLid';
  sugarJarGroup.add(innerMesh);

  // Scalloped gilded rim bead following the 8-lobe wave
  const rimPts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * PI * 2;
    const r = 0.089 * (1 + 0.022 * cos(a * 8));
    const y = 0.131 + 0.0040 * cos(a * 8);
    rimPts.push(new T.Vector3(cos(a) * r, y, sin(a) * r));
  }
  const rimTrim = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(rimPts, true), 64, 0.0030, 8, true),
    giltGoldMat
  );
  rimTrim.userData.action = 'toggleLid';
  sugarJarGroup.add(rimTrim);

  // Scalloped gilded foot ring
  const footPts = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * PI * 2;
    const r = 0.065 * (1 + 0.024 * cos(a * 8));
    footPts.push(new T.Vector3(cos(a) * r, 0.006 + 0.0014 * cos(a * 8), sin(a) * r));
  }
  const footTrim = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(footPts, true), 48, 0.0024, 6, true),
    giltGoldMat
  );
  sugarJarGroup.add(footTrim);

  // B. Sculpted Ornate Vintage Gold Double Ear Handles (left & right, scroll volutes & thumb rest!)
  for (const sx of [-1, 1]) {
    const earGrp = new T.Group();
    const earCurve = new T.CatmullRomCurve3([
      new T.Vector3(sx * 0.078, 0.104, 0),
      new T.Vector3(sx * 0.104, 0.118, 0),
      new T.Vector3(sx * 0.130, 0.112, 0),
      new T.Vector3(sx * 0.136, 0.086, 0),
      new T.Vector3(sx * 0.120, 0.056, 0),
      new T.Vector3(sx * 0.102, 0.036, 0),
      new T.Vector3(sx * 0.084, 0.032, 0),
    ]);
    const earGeo = new T.TubeGeometry(earCurve, 28, 0.0078, 10, false);
    // Subtle organic rib tapering on handle profile
    const ePos = earGeo.attributes.position;
    for (let i = 0; i < ePos.count; i++) {
      ePos.setZ(i, ePos.getZ(i) * 1.12);
    }
    earGeo.computeVertexNormals();
    const earMesh = new T.Mesh(earGeo, giltGoldMat);
    earMesh.castShadow = true;
    earMesh.userData.action = 'toggleLid';
    earGrp.add(earMesh);

    // Ornate rococo scroll volutes & thumb-rest curls matching reference 2 & 3
    for (const [hx, hy, rx, ry, rz] of [
      [0.095, 0.112, 0.011, 0.014, 0.011], // upper scroll volute
      [0.125, 0.114, 0.010, 0.009, 0.010], // crest thumb-rest bump
      [0.133, 0.096, 0.009, 0.012, 0.011], // outer mid acanthus curl
      [0.092, 0.033, 0.010, 0.012, 0.011], // lower scroll attachment
    ]) {
      const vol = new T.Mesh(new T.SphereGeometry(1, 10, 10), giltGoldMat);
      vol.position.set(sx * hx, hy, 0);
      vol.scale.set(rx, ry, rz);
      vol.userData.action = 'toggleLid';
      earGrp.add(vol);
    }
    sugarJarGroup.add(earGrp);
  }

  // C. Separate Removable Domed Mint Lid + Sculpted Gilded Open-Arch Finial (`lidGroup`)
  const lidGroup = new T.Group();
  lidGroup.name = 'lidGroup';
  lidGroup.position.set(0, 0.125, 0); // closed resting Y on jar mouth
  sugarJarGroup.add(lidGroup);

  // Inner white porcelain flange that seats snugly inside the jar opening (visible in Photo 3!)
  const flangeMat = new T.MeshStandardMaterial({ color: '#f3f0e8', roughness: 0.26, metalness: 0.02 });
  const flange = new T.Mesh(new T.CylinderGeometry(0.066, 0.063, 0.016, 36), flangeMat);
  flange.position.y = -0.007;
  flange.userData.action = 'toggleLid';
  lidGroup.add(flange);

  // Rounded 8-lobe fluted mint-green porcelain dome
  const domeProfile = [
    [0.079, 0.000],
    [0.077, 0.012],
    [0.071, 0.028],
    [0.058, 0.046],
    [0.037, 0.059],
    [0.014, 0.065],
    [0.001, 0.066],
  ].map(([r, y]) => new T.Vector2(r, y));
  const domeGeo = new T.LatheGeometry(domeProfile, 56);
  const dPos = domeGeo.attributes.position;
  const dUv = domeGeo.attributes.uv;
  for (let i = 0; i < dPos.count; i++) {
    const x = dPos.getX(i);
    const y = dPos.getY(i);
    const z = dPos.getZ(i);
    const a = Math.atan2(z, x);
    const lobe = 1 + 0.028 * cos(a * 8) * sin(min(1, y / 0.066) * PI);
    dPos.setXYZ(i, x * lobe, y, z * lobe);
    dUv.setY(i, 1 - min(1, max(0, y / 0.066)));
  }
  domeGeo.computeVertexNormals();
  const domeMesh = new T.Mesh(domeGeo, lidDomeMat);
  domeMesh.castShadow = true;
  domeMesh.userData.action = 'toggleLid';
  lidGroup.add(domeMesh);

  // Gold edge trim encircling the lid rim
  const lidRim = new T.Mesh(new T.TorusGeometry(0.0785, 0.0032, 8, 48), giltGoldMat);
  lidRim.rotation.x = PI / 2;
  lidRim.position.y = 0.003;
  lidRim.userData.action = 'toggleLid';
  lidGroup.add(lidRim);

  // Sculpted gilded open teardrop / arch finial handle on top of lid (exact match to Photo 2 & 3!)
  const finialCollar = new T.Mesh(new T.CylinderGeometry(0.016, 0.020, 0.008, 20), giltGoldMat);
  finialCollar.position.y = 0.066;
  finialCollar.userData.action = 'toggleLid';
  lidGroup.add(finialCollar);

  const finialLoopPts = [
    new T.Vector3(0.000, 0.120, 0),
    new T.Vector3(0.014, 0.106, 0),
    new T.Vector3(0.020, 0.088, 0),
    new T.Vector3(0.014, 0.071, 0),
    new T.Vector3(0.000, 0.068, 0),
    new T.Vector3(-0.014, 0.071, 0),
    new T.Vector3(-0.020, 0.088, 0),
    new T.Vector3(-0.014, 0.106, 0),
  ];
  const finialArch = new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(finialLoopPts, true), 32, 0.0056, 10, true),
    giltGoldMat
  );
  finialArch.castShadow = true;
  finialArch.userData.action = 'toggleLid';
  lidGroup.add(finialArch);

  // Tiny pointed rococo crest bud atop the finial arch
  const crestTip = new T.Mesh(new T.SphereGeometry(1, 10, 10), giltGoldMat);
  crestTip.position.set(0, 0.125, 0);
  crestTip.scale.set(0.0055, 0.0095, 0.0055);
  crestTip.userData.action = 'toggleLid';
  lidGroup.add(crestTip);

  // Soft gold highlight ring around jar base (used for gentle flash guidance when user clicks tongs before opening lid!)
  const guideHaloMat = new T.MeshBasicMaterial({
    color: '#ffe399',
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const guideHalo = new T.Mesh(new T.RingGeometry(0.095, 0.135, 36), guideHaloMat);
  guideHalo.rotation.x = -PI / 2;
  guideHalo.position.y = 0.005;
  sugarJarGroup.add(guideHalo);

  // D. 8 Crystalline White Sugar Cubes inside the hollow jar (only revealed once lid opens!)
  const cubeGeo = new RoundedBoxGeometry(0.025, 0.022, 0.025, 3, 0.0032);
  const cubeMat = new T.MeshStandardMaterial({
    color: '#fffdf8',
    map: sugarTex,
    bumpMap: sugarTex,
    bumpScale: 0.004,
    roughness: 0.72,
    metalness: 0.02,
    emissive: '#fff7e8',
    emissiveIntensity: 0.08,
  });

  // 2 neat tucked layers inside jar interior (y = 0.036..0.084, completely below closed lid at y=0.125!)
  const cubeSlots = [
    // Upper layer (grabbed first — clearly visible right inside the open mouth!)
    [0.015, 0.082, 0.014, 0.28],
    [-0.022, 0.080, 0.018, -0.42],
    [0.004, 0.082, -0.022, 0.55],
    [-0.024, 0.076, -0.016, 0.15],
    // Lower layer
    [0.024, 0.056, -0.008, -0.25],
    [-0.018, 0.054, 0.002, 0.48],
    [0.006, 0.055, 0.024, -0.62],
    [-0.002, 0.052, -0.026, 0.12],
  ];

  const jarCubes = cubeSlots.map(([cx, cy, cz, ry], idx) => {
    const m = new T.Mesh(cubeGeo, cubeMat);
    m.position.set(cx, cy, cz);
    m.rotation.set((idx % 3 - 1) * 0.08, ry, ((idx + 1) % 3 - 1) * 0.07);
    m.castShadow = true;
    m.userData.action = 'grabCube';
    m.userData.cubeIndex = idx;
    m.userData.homePos = m.position.clone();
    m.userData.homeRot = m.rotation.clone();
    m.userData.available = true;
    sugarJarGroup.add(m);
    return m;
  });

  // Soft tabletop contact shadow under sugar jar
  if (shadow) shadow(sugarJarGroup, 0, 0.002, 0, 0.26, 0.26);

  return {
    sugarJarGroup,
    lidGroup,
    jarCubes,
    cubeGeo,
    cubeMat,
    guideHaloMat,
    jarBodyMat,
  };
}

function buildCrystalDishAndTongs(parent, { software, shadow, cubeGeo, cubeMat }) {
  const glassDishGroup = new T.Group();
  glassDishGroup.name = 'glassDishGroup';
  parent.add(glassDishGroup);

  const starColorTex = makeCrystalStarburstTex(false);
  const starBumpTex = makeCrystalStarburstTex(true);
  const engraveTex = makeSilverEngraveTex();

  // Crystal cut-glass material (full physical refraction on real GPU, crystal-clear glass on software WebGL)
  const crystalMat = software
    ? new T.MeshPhysicalMaterial({
        color: '#f5faff',
        bumpMap: starBumpTex,
        bumpScale: 0.016,
        roughness: 0.05,
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        transparent: true,
        opacity: 0.24,
        emissive: '#d8e8f8',
        emissiveIntensity: 0.10,
        side: T.DoubleSide,
        depthWrite: false,
      })
    : new T.MeshPhysicalMaterial({
        color: '#f7fbff',
        bumpMap: starBumpTex,
        bumpScale: 0.014,
        transmission: 0.94,
        ior: 1.5,
        thickness: 0.055,
        roughness: 0.04,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        transparent: true,
        opacity: 0.96,
        envMapIntensity: 1.75,
      });
  crystalMat.userData.keepMetal = true;

  // Bright gleaming antique sterling silver (rim, filigree side handle, sugar tongs — NEVER dull matte grey!)
  const sterlingSilverMat = new T.MeshPhysicalMaterial({
    color: '#f2f5fa',
    metalness: software ? 0.62 : 0.94,
    roughness: 0.14,
    clearcoat: 0.72,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.65,
    emissive: software ? '#788496' : '#1b2028',
    emissiveIntensity: software ? 0.42 : 0.14,
  });
  sterlingSilverMat.userData.keepMetal = true;

  const engravedSilverMat = sterlingSilverMat.clone();
  engravedSilverMat.bumpMap = engraveTex;
  engravedSilverMat.bumpScale = 0.008;
  engravedSilverMat.userData.keepMetal = true;

  // A. Oval-Round Shallow Cut-Crystal Glass Dish (LatheGeometry with thick rounded rim)
  const dishProfile = [
    [0.002, 0.003],
    [0.068, 0.003], // flat cut-star bottom base
    [0.075, 0.008],
    [0.092, 0.026], // flaring crystal wall
    [0.100, 0.039], // thick rounded rim outer
    [0.095, 0.043],
    [0.088, 0.039], // inner wall lip
    [0.072, 0.016],
    [0.060, 0.010],
    [0.002, 0.009],
  ].map(([r, y]) => new T.Vector2(r, y));

  const dishGeo = new T.LatheGeometry(dishProfile, 56);
  const dPos = dishGeo.attributes.position;
  const dUv = dishGeo.attributes.uv;
  for (let i = 0; i < dPos.count; i++) {
    const x = dPos.getX(i);
    const z = dPos.getZ(i);
    dUv.setXY(i, 0.5 + x / 0.21, 0.5 + z / 0.21);
  }
  dishGeo.computeVertexNormals();
  const dishMesh = new T.Mesh(dishGeo, crystalMat);
  dishMesh.scale.set(1.07, 1.0, 0.95);
  dishMesh.castShadow = false;
  dishMesh.receiveShadow = true;
  glassDishGroup.add(dishMesh);

  // Crisp etched 12-point cut-crystal starburst medallion floor inside the dish (transparent background + bright cut-crystal facets!)
  const starAlphaTex = makeTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.clearRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.65)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, w * 0.44, 0, PI * 2);
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(a);
      g.beginPath();
      g.moveTo(6, 0);
      g.lineTo(w * 0.28, -14);
      g.lineTo(w * 0.43, 0);
      g.lineTo(w * 0.28, 14);
      g.closePath();
      const gr = g.createLinearGradient(0, -14, 0, 14);
      gr.addColorStop(0, 'rgba(255,255,255,0.72)');
      gr.addColorStop(0.45, 'rgba(220,238,255,0.12)');
      gr.addColorStop(0.55, 'rgba(255,255,255,0.88)');
      gr.addColorStop(1, 'rgba(210,230,248,0.15)');
      g.fillStyle = gr;
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.92)';
      g.lineWidth = 2.0;
      g.stroke();
      g.restore();
    }
    const cgr = g.createRadialGradient(cx, cy, 2, cx, cy, 22);
    cgr.addColorStop(0, 'rgba(255,255,255,0.95)');
    cgr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = cgr;
    g.beginPath();
    g.arc(cx, cy, 22, 0, PI * 2);
    g.fill();
  });
  const starDiskMat = new T.MeshBasicMaterial({
    color: '#ffffff',
    map: starAlphaTex,
    transparent: true,
    opacity: software ? 0.82 : 0.65,
    depthWrite: false,
  });
  const starDisk = new T.Mesh(new T.CircleGeometry(0.072, 36), starDiskMat);
  starDisk.rotation.x = -PI / 2;
  starDisk.position.y = 0.0115;
  starDisk.scale.set(1.06, 0.94, 1);
  glassDishGroup.add(starDisk);

  // B. Gleaming Silver Rim Collar Encircling the Dish Lip
  const silverRim = new T.Mesh(new T.TorusGeometry(0.0975, 0.0068, 12, 56), sterlingSilverMat);
  silverRim.rotation.x = PI / 2;
  silverRim.scale.set(1.07, 0.95, 1.0);
  silverRim.position.y = 0.041;
  silverRim.castShadow = true;
  glassDishGroup.add(silverRim);

  // C. Vintage Silver Filigree Shell Handle on Left End (-X, exact match to Photo 4 & 5!)
  const handleGrp = new T.Group();
  handleGrp.position.set(-0.104, 0.041, 0);
  glassDishGroup.add(handleGrp);

  const filigreeCurve = new T.CatmullRomCurve3([
    new T.Vector3(0.006, 0.000, -0.046),
    new T.Vector3(-0.018, 0.005, -0.040),
    new T.Vector3(-0.036, 0.010, -0.018),
    new T.Vector3(-0.040, 0.012, 0.000),
    new T.Vector3(-0.036, 0.010, 0.018),
    new T.Vector3(-0.018, 0.005, 0.040),
    new T.Vector3(0.006, 0.000, 0.046),
  ]);
  const filigreeArch = new T.Mesh(new T.TubeGeometry(filigreeCurve, 28, 0.0052, 8, false), sterlingSilverMat);
  filigreeArch.castShadow = true;
  handleGrp.add(filigreeArch);

  // Central Rococo shell fan & filigree beads on handle crest
  for (let k = -2; k <= 2; k++) {
    const rib = new T.Mesh(new T.SphereGeometry(1, 8, 8), sterlingSilverMat);
    rib.position.set(-0.031 - cos(k * 0.35) * 0.005, 0.011, k * 0.0085);
    rib.scale.set(0.0095, 0.0055, 0.0048);
    rib.rotation.y = k * 0.25;
    handleGrp.add(rib);
  }
  for (const sz of [-1, 1]) {
    const curl = new T.Mesh(new T.SphereGeometry(0.0072, 8, 8), sterlingSilverMat);
    curl.position.set(-0.018, 0.006, sz * 0.037);
    handleGrp.add(curl);
  }

  // D. 3 Decorative Spare White Sugar Cubes tucked inside the left side of the crystal dish
  for (const [sx, sy, sz, ry] of [
    [-0.038, 0.023, -0.016, 0.32],
    [-0.018, 0.023, -0.036, -0.45],
    [-0.042, 0.023, 0.016, 0.78],
  ]) {
    const spare = new T.Mesh(cubeGeo, cubeMat);
    spare.position.set(sx, sy, sz);
    spare.rotation.y = ry;
    spare.scale.setScalar(0.86);
    spare.castShadow = true;
    glassDishGroup.add(spare);
  }

  // E. Interactive Vintage Silver U-Shaped Sugar Tongs (`sugarTongs`, separate articulated group!)
  const sugarTongs = new T.Group();
  sugarTongs.name = 'sugarTongs';
  // Origin of `sugarTongs` is at the center of the gripping tips so positioning over a cube is effortless & exact!
  // U-bow sits at +X (~0.155m back), gripping tips sit at X = 0 (open width ±0.024m along Z).
  const tongsLen = 0.155;

  // Curved spring U-bow loop at back (+X) connecting the two hinged arms
  const uBowCurve = new T.CatmullRomCurve3([
    new T.Vector3(tongsLen - 0.020, 0, -0.013),
    new T.Vector3(tongsLen + 0.004, 0, -0.012),
    new T.Vector3(tongsLen + 0.016, 0, 0.000),
    new T.Vector3(tongsLen + 0.004, 0, 0.012),
    new T.Vector3(tongsLen - 0.020, 0, 0.013),
  ]);
  const uBowGeo = new T.TubeGeometry(uBowCurve, 20, 0.0046, 8, false);
  const uPos = uBowGeo.attributes.position;
  for (let i = 0; i < uPos.count; i++) {
    uPos.setY(i, uPos.getY(i) * 1.85); // graceful flat-ribbon spring steel profile
  }
  uBowGeo.computeVertexNormals();
  const uBowMesh = new T.Mesh(uBowGeo, engravedSilverMat);
  uBowMesh.castShadow = true;
  uBowMesh.userData.action = 'pickTongs';
  sugarTongs.add(uBowMesh);

  // Two articulated arms pivoted at the spring U-bow so they genuinely pinch inward & open wide!
  const armPivots = [];
  for (const sz of [-1, 1]) {
    const pivot = new T.Group();
    pivot.position.set(tongsLen - 0.016, 0, sz * 0.0125);
    sugarTongs.add(pivot);

    // Slender engraved silver arm shaft running from pivot (x=0) to tip (x=-(tongsLen-0.016))
    const shaftLen = tongsLen - 0.024;
    const shaft = new T.Mesh(
      new RoundedBoxGeometry(shaftLen, 0.012, 0.0036, 2, 0.0012),
      engravedSilverMat
    );
    shaft.position.set(-shaftLen * 0.5, 0, sz * 0.0045);
    shaft.rotation.y = sz * -0.065;
    shaft.castShadow = true;
    shaft.userData.action = 'pickTongs';
    pivot.add(shaft);

    // Flared spoon/paddle gripping tip with fine serrated inner ridges (matches Photo 4 & 5!)
    const paddle = new T.Mesh(
      new RoundedBoxGeometry(0.028, 0.017, 0.0038, 2, 0.0015),
      sterlingSilverMat
    );
    paddle.position.set(-shaftLen - 0.008, 0, sz * 0.0085);
    paddle.rotation.y = sz * 0.14; // slightly cupped inward to cradle sugar cube cleanly
    paddle.castShadow = true;
    paddle.userData.action = 'pickTongs';
    pivot.add(paddle);

    // Inner subtle anti-slip ribs on each gripping pad
    for (let r = -1; r <= 1; r++) {
      const rib = new T.Mesh(new T.BoxGeometry(0.0022, 0.012, 0.0016), sterlingSilverMat);
      rib.position.set(-shaftLen - 0.008 + r * 0.006, 0, sz * 0.0062);
      rib.userData.action = 'pickTongs';
      pivot.add(rib);
    }

    armPivots.push({ pivot, sign: sz });
  }

  // Anchor point directly between the two gripping tips (held sugar cube attaches here!)
  const tongsTipAnchor = new T.Group();
  tongsTipAnchor.position.set(-0.002, 0, 0);
  sugarTongs.add(tongsTipAnchor);

  // Generous invisible touch/mouse hitbox around the tongs so clicking is always effortless
  const tongsHit = new T.Mesh(
    new T.BoxGeometry(0.19, 0.045, 0.075),
    new T.MeshBasicMaterial({ visible: false })
  );
  tongsHit.position.set(0.075, 0, 0);
  tongsHit.userData.action = 'pickTongs';
  sugarTongs.add(tongsHit);

  // Soft hover glow halo on dish when hovering tongs
  const tongsHoverMat = new T.MeshBasicMaterial({
    color: '#e8f5ff',
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const tongsHoverRing = new T.Mesh(new T.RingGeometry(0.108, 0.135, 36), tongsHoverMat);
  tongsHoverRing.rotation.x = -PI / 2;
  tongsHoverRing.position.y = 0.005;
  glassDishGroup.add(tongsHoverRing);

  // Contact shadow under crystal dish
  if (shadow) shadow(glassDishGroup, 0, 0.002, 0, 0.24, 0.22);

  return {
    glassDishGroup,
    sugarTongs,
    armPivots,
    tongsTipAnchor,
    tongsHoverMat,
    sterlingSilverMat,
  };
}

// ── 3. Main Export: Complete Models + State Machine + Audio + VFX + UI ───────

export function buildSugarRitual({
  table,
  camera,
  canvas,
  cocoaMugGroup,
  getCocoaLiquidY,
  isCocoaHeld,
  travel,
  wakeScene,
  audio,
  shadow,
  software,
  onHint,
}) {
  // Subtle warm local specular light over the tea-service triangle (dish + jar + cocoa mug)
  const teaGlintLight = new T.PointLight('#fff1d6', software ? 0.55 : 0.85, 1.75, 1.6);
  teaGlintLight.position.set(0.22, 1.24, -0.26);
  table.add(teaGlintLight);

  // 1. Place Mint-Green Gilded Sugar Jar (replaces old white jar at table local (0.36, 0.715, -0.45))
  const {
    sugarJarGroup,
    lidGroup,
    jarCubes,
    cubeGeo,
    cubeMat,
    guideHaloMat,
  } = buildMintSugarJar(table, { software, shadow });
  sugarJarGroup.position.set(0.36, 0.715, -0.45);
  sugarJarGroup.rotation.y = -0.18;

  // 2. Place Crystal Cut-Glass Dish & Silver Sugar Tongs (replaces old mini wicker basket at (-0.34, 0.715, -0.44))
  const {
    glassDishGroup,
    sugarTongs,
    armPivots,
    tongsTipAnchor,
    tongsHoverMat,
  } = buildCrystalDishAndTongs(table, { software, shadow, cubeGeo, cubeMat });
  glassDishGroup.position.set(-0.34, 0.715, -0.44);
  glassDishGroup.rotation.y = 0.24;

  // Attach `sugarTongs` to `table` so it can glide smoothly across dish, sugar jar & cocoa mug in unified table space!
  table.add(sugarTongs);
  const tongsRestPos = new T.Vector3(-0.325, 0.757, -0.435); // tips resting inside crystal dish, bow over right rim
  const tongsRestQuat = new T.Quaternion().setFromEuler(new T.Euler(0.08, 0.42, 0.14, 'YXZ'));
  sugarTongs.position.copy(tongsRestPos);
  sugarTongs.quaternion.copy(tongsRestQuat);

  // 3. Tag existing Hot Cocoa Mug (`cocoaMugGroup`) with a warm golden hover halo ring!
  if (cocoaMugGroup) {
    cocoaMugGroup.name = 'cocoaMugGroup';
    cocoaMugGroup.userData.action = 'dropCocoa';
  }
  const cocoaHaloMat = new T.MeshBasicMaterial({
    color: '#ffd98a',
    transparent: true,
    opacity: 0,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const cocoaHalo = new T.Mesh(new T.RingGeometry(0.138, 0.172, 42), cocoaHaloMat);
  cocoaHalo.rotation.x = -PI / 2;
  cocoaHalo.position.y = 0.228;
  if (cocoaMugGroup) cocoaMugGroup.add(cocoaHalo);

  // Extra sweet-cocoa steam particles (unlocked after adding 3 sugar cubes!)
  const sweetSteamTex = makeTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,248,236,0.72)');
    gr.addColorStop(0.55, 'rgba(255,238,215,0.28)');
    gr.addColorStop(1, 'rgba(255,238,215,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const sweetSteam = [];
  for (let i = 0; i < 10; i++) {
    const sp = new T.Sprite(new T.SpriteMaterial({
      map: sweetSteamTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }));
    sp.visible = false;
    if (cocoaMugGroup) cocoaMugGroup.add(sp);
    sweetSteam.push({
      sprite: sp,
      phase: i / 10,
      angle: (i * 2.39996) % (PI * 2),
      radius: 0.018 + (i % 4) * 0.014,
    });
  }

  // ── 4. Web Audio Synthesis (Zero external files!) ──────────────────────────
  function playPorcelainClink(opening = true) {
    const pair = audio?.();
    if (!pair) return;
    const [ac, master] = pair;
    const now = ac.currentTime;
    const freqs = opening ? [2380, 3560, 5180] : [2060, 3080, 4420];
    freqs.forEach((f, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, now + i * 0.012);
      o.frequency.exponentialRampToValueAtTime(f * 0.985, now + 0.24);
      g.gain.setValueAtTime(0.0001, now + i * 0.012);
      g.gain.linearRampToValueAtTime(0.032 / (i + 1), now + i * 0.012 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26 + i * 0.04);
      o.connect(g).connect(master);
      o.start(now + i * 0.012);
      o.stop(now + 0.34);
    });
  }

  function playSilverClick() {
    const pair = audio?.();
    if (!pair) return;
    const [ac, master] = pair;
    const now = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(4200, now);
    o.frequency.exponentialRampToValueAtTime(2800, now + 0.09);
    g.gain.setValueAtTime(0.022, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    o.connect(g).connect(master);
    o.start(now);
    o.stop(now + 0.12);
  }

  function playCocoaPlop() {
    const pair = audio?.();
    if (!pair) return;
    const [ac, master] = pair;
    const now = ac.currentTime;
    // Soft liquid bubble "plop" sweep (low→mid upward resonant pop!)
    const plop = ac.createOscillator();
    const pg = ac.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(260, now);
    plop.frequency.exponentialRampToValueAtTime(640, now + 0.085);
    plop.frequency.exponentialRampToValueAtTime(340, now + 0.16);
    pg.gain.setValueAtTime(0.001, now);
    pg.gain.linearRampToValueAtTime(0.075, now + 0.015);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    plop.connect(pg).connect(master);
    plop.start(now);
    plop.stop(now + 0.2);

    // Subtle porcelain cup harmonic shimmer after splash
    const ring = ac.createOscillator();
    const rg = ac.createGain();
    ring.type = 'sine';
    ring.frequency.setValueAtTime(2640, now + 0.03);
    rg.gain.setValueAtTime(0.0001, now + 0.03);
    rg.gain.linearRampToValueAtTime(0.018, now + 0.04);
    rg.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    ring.connect(rg).connect(master);
    ring.start(now + 0.03);
    ring.stop(now + 0.35);
  }

  // ── 5. Splash VFX Pool (Ripples + Cocoa Droplets + Dissolving Cubes) ──────
  const activeRipples = [];
  const activeDroplets = [];
  const activeDissolves = [];

  const dropletGeo = new T.SphereGeometry(0.0046, 8, 8);
  const dropletMat = new T.MeshStandardMaterial({
    color: '#4e2716',
    roughness: 0.22,
    metalness: 0.05,
  });

  function spawnCocoaSplash(liquidLocalY) {
    if (!cocoaMugGroup) return;
    // 3 expanding translucent cocoa ripples
    for (let i = 0; i < 3; i++) {
      const mat = new T.MeshBasicMaterial({
        color: '#e8c4a0',
        transparent: true,
        opacity: 0.72,
        side: T.DoubleSide,
        depthWrite: false,
      });
      const ring = new T.Mesh(new T.RingGeometry(0.012, 0.020, 32), mat);
      ring.rotation.x = -PI / 2;
      ring.position.set(0, liquidLocalY + 0.003 + i * 0.0005, 0);
      cocoaMugGroup.add(ring);
      activeRipples.push({ mesh: ring, mat, age: -i * 0.14, life: 0.92 });
    }

    // 7 tiny parabolic cocoa droplets splashing upward & falling back in
    const rRand = makeRand((performance.now() | 0) + 19);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2 + (rRand() - 0.5) * 0.4;
      const spd = 0.12 + rRand() * 0.14;
      const drop = new T.Mesh(dropletGeo, dropletMat);
      drop.position.set(cos(a) * 0.012, liquidLocalY + 0.005, sin(a) * 0.012);
      cocoaMugGroup.add(drop);
      activeDroplets.push({
        mesh: drop,
        vel: new T.Vector3(cos(a) * spd, 0.46 + rRand() * 0.26, sin(a) * spd),
        baseY: liquidLocalY,
        age: 0,
      });
    }
  }

  function clearVfx() {
    while (activeRipples.length) {
      const r = activeRipples.pop();
      r.mesh.parent?.remove(r.mesh);
      r.mesh.geometry.dispose();
      r.mat.dispose();
    }
    while (activeDroplets.length) {
      const d = activeDroplets.pop();
      d.mesh.parent?.remove(d.mesh);
    }
    while (activeDissolves.length) {
      const s = activeDissolves.pop();
      s.mesh.parent?.remove(s.mesh);
    }
  }

  // ── 6. Floating Mini-Controls & Contextual Hint UI ────────────────────────
  const sugarBar = document.createElement('nav');
  sugarBar.id = 'sugarbar';
  sugarBar.setAttribute('aria-label', '茶几方糖互动');
  sugarBar.hidden = true;
  sugarBar.innerHTML =
    '<button id="autoSugarBtn" type="button">✨ 自动放一颗方糖</button>' +
    '<button id="resetSugarBtn" type="button">重置糖罐</button>';
  document.body.appendChild(sugarBar);

  const hintEl = document.createElement('div');
  hintEl.id = 'sugarHint';
  hintEl.setAttribute('role', 'status');
  hintEl.hidden = true;
  document.body.appendChild(hintEl);

  let hintTimer = 0;
  function showHint(text, duration = 3.2) {
    if (!text) {
      hintEl.hidden = true;
      return;
    }
    hintEl.textContent = text;
    hintEl.hidden = false;
    hintTimer = duration;
    onHint?.(text);
  }

  function setControlsVisible(show) {
    sugarBar.hidden = !show;
  }

  // ── 7. Explicit DeltaTime State Machine ───────────────────────────────────
  // States:
  // 'idle' | 'lidOpening' | 'lidOpen' | 'lidClosing' |
  // 'tongsPicking' | 'tongsPicked' | 'grabbingCube' |
  // 'cubeGrabbed' | 'dropping' | 'tongsReturning'
  let state = 'idle';
  let lidOpen = false;
  let autoMode = false;
  let cubesAdded = 0;
  let sweetBonusActive = false;
  let jarFlashTimer = 0;
  let hoveredAction = null;
  let anim = null; // current deltaTime tween/sequence object
  let heldCube = null;
  let tongsArmAngle = 0; // 0 = natural resting open, >0 = squeezed closed, <0 = wide open

  // Lid poses (local to sugarJarGroup)
  const lidClosedPos = new T.Vector3(0, 0.125, 0);
  const lidClosedEuler = new T.Euler(0, 0, 0);
  // Rests cleanly on the open tabletop behind-right of the jar (table local ~(0.51, 0.727, -0.59))
  const lidOpenPos = new T.Vector3(0.158, 0.015, -0.145);
  const lidOpenEuler = new T.Euler(0, 0.18, 0);

  // Reusable math vectors & drag plane
  const raycaster = new T.Raycaster();
  const pointerNDC = new T.Vector2();
  const dragPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const planeHitWorld = new T.Vector3();
  const desiredTongsPos = new T.Vector3().copy(tongsRestPos);
  const carryTongsQuat = new T.Quaternion().setFromEuler(new T.Euler(0.10, 0.35, -0.52, 'YXZ'));

  function setArmPinch(angle) {
    tongsArmAngle = angle;
    for (const { pivot, sign } of armPivots) {
      pivot.rotation.y = sign * angle;
    }
  }

  function getAvailableCubes() {
    return jarCubes.filter((c) => c.userData.available && c.visible);
  }

  function isBusyAnimating() {
    return (
      state === 'lidOpening' ||
      state === 'lidClosing' ||
      state === 'tongsPicking' ||
      state === 'grabbingCube' ||
      state === 'dropping' ||
      state === 'tongsReturning'
    );
  }

  function isHoldingTongs() {
    return state === 'tongsPicked' || state === 'cubeGrabbed';
  }

  function getTableTopWorldY() {
    const v = new T.Vector3(0, 0.715, 0);
    table.localToWorld(v);
    return v.y;
  }

  function getCocoaTargetTablePos() {
    if (!cocoaMugGroup) return new T.Vector3(0.63, 0.92, -0.22);
    return cocoaMugGroup.position.clone();
  }

  function startLidOpen(onComplete) {
    if (isBusyAnimating() || lidOpen) return;
    wakeScene?.();
    setControlsVisible(true);
    state = 'lidOpening';
    playPorcelainClink(true);
    anim = {
      type: 'lidOpen',
      t: 0,
      dur: 0.78,
      onComplete,
    };
  }

  function startLidClose(onComplete) {
    if (isBusyAnimating() || !lidOpen) return;
    wakeScene?.();
    state = 'lidClosing';
    anim = {
      type: 'lidClose',
      t: 0,
      dur: 0.72,
      clinkPlayed: false,
      onComplete,
    };
  }

  function startPickTongs(onComplete) {
    if (isBusyAnimating()) return;
    if (!lidOpen) {
      jarFlashTimer = 1.65;
      playPorcelainClink(false);
      showHint('先打开糖罐盖子，再夹方糖吧', 3.4);
      return;
    }
    if (!getAvailableCubes().length) {
      showHint('糖罐里的方糖用完啦，可以点「重置糖罐」补满', 3.5);
      return;
    }
    wakeScene?.();
    setControlsVisible(true);
    playSilverClick();
    state = 'tongsPicking';
    const targetHover = new T.Vector3(0.02, 0.99, -0.42);
    desiredTongsPos.copy(targetHover);
    anim = {
      type: 'tongsPick',
      t: 0,
      dur: 0.45,
      fromPos: sugarTongs.position.clone(),
      fromQuat: sugarTongs.quaternion.clone(),
      toPos: targetHover,
      toQuat: carryTongsQuat.clone(),
      onComplete,
    };
  }

  function startGrabCube(cube, onComplete) {
    const targetCube = cube && cube.userData.available ? cube : getAvailableCubes()[0];
    if (!targetCube) {
      showHint('糖罐里的方糖用完啦', 3.2);
      autoMode = false;
      startReturnTongs();
      return;
    }
    wakeScene?.();
    state = 'grabbingCube';

    // Exact cube position in `table` local space
    const cubeWorld = new T.Vector3();
    targetCube.getWorldPosition(cubeWorld);
    const cubeTable = table.worldToLocal(cubeWorld.clone());
    const abovePos = new T.Vector3(cubeTable.x, 0.99, cubeTable.z);
    const downPos = new T.Vector3(cubeTable.x, cubeTable.y + 0.008, cubeTable.z);
    const grabQuat = new T.Quaternion().setFromEuler(new T.Euler(0.06, 0.25, -0.88, 'YXZ'));

    anim = {
      type: 'grabCube',
      phase: 0, // 0: fly above, 1: descend, 2: pinch, 3: lift
      t: 0,
      cube: targetCube,
      fromPos: sugarTongs.position.clone(),
      fromQuat: sugarTongs.quaternion.clone(),
      abovePos,
      downPos,
      grabQuat,
      onComplete,
    };
  }

  function startDropIntoCocoa() {
    if (!heldCube) return;
    if (isCocoaHeld?.()) {
      showHint('先把热可可杯放回桌面，再放方糖吧', 3.0);
      autoMode = false;
      return;
    }
    wakeScene?.();
    state = 'dropping';

    const mugPos = getCocoaTargetTablePos();
    const dropHoverPos = new T.Vector3(mugPos.x, mugPos.y + 0.30, mugPos.z);
    const dropQuat = new T.Quaternion().setFromEuler(new T.Euler(0.08, 0.32, -0.72, 'YXZ'));

    anim = {
      type: 'dropCocoa',
      phase: 0, // 0: fly over mug, 1: open arms, 2: freefall into cocoa, 3: return tongs
      t: 0,
      fromPos: sugarTongs.position.clone(),
      fromQuat: sugarTongs.quaternion.clone(),
      dropHoverPos,
      dropQuat,
      fallingCube: null,
      fallVelY: 0,
      liquidY: getCocoaLiquidY ? getCocoaLiquidY() : 0.193,
      splashed: false,
    };
  }

  function startReturnTongs(onComplete) {
    if (heldCube) {
      // Put held cube cleanly back in jar if canceled mid-hold
      sugarJarGroup.add(heldCube);
      heldCube.position.copy(heldCube.userData.homePos);
      heldCube.rotation.copy(heldCube.userData.homeRot);
      heldCube.scale.setScalar(1);
      heldCube.userData.available = true;
      heldCube = null;
    }
    state = 'tongsReturning';
    anim = {
      type: 'returnTongs',
      t: 0,
      dur: 0.56,
      fromPos: sugarTongs.position.clone(),
      fromQuat: sugarTongs.quaternion.clone(),
      fromArm: tongsArmAngle,
      onComplete,
    };
  }

  function triggerAutoDrop() {
    if (isBusyAnimating()) return;
    if (isCocoaHeld?.()) {
      showHint('先把热可可杯放回桌面，再放方糖吧', 3.0);
      return;
    }
    if (!getAvailableCubes().length) {
      showHint('糖罐里的方糖用完啦，先点「重置糖罐」吧', 3.4);
      return;
    }
    wakeScene?.();
    autoMode = true;
    setControlsVisible(true);
    travel?.('sugar');

    const runFromPicked = () => {
      const nextCube = getAvailableCubes()[0];
      if (!nextCube) {
        autoMode = false;
        showHint('糖罐里的方糖用完啦', 3.2);
        startReturnTongs();
        return;
      }
      startGrabCube(nextCube, () => {
        startDropIntoCocoa();
      });
    };

    const runFromOpen = () => {
      if (state === 'cubeGrabbed' && heldCube) {
        startDropIntoCocoa();
      } else if (state === 'tongsPicked') {
        runFromPicked();
      } else {
        startPickTongs(() => {
          runFromPicked();
        });
      }
    };

    if (!lidOpen) {
      startLidOpen(() => {
        runFromOpen();
      });
    } else {
      runFromOpen();
    }
  }

  function resetSugarJar(silent = false) {
    autoMode = false;
    anim = null;
    clearVfx();
    if (heldCube) {
      sugarJarGroup.add(heldCube);
      heldCube = null;
    }
    for (const c of jarCubes) {
      sugarJarGroup.add(c);
      c.position.copy(c.userData.homePos);
      c.rotation.copy(c.userData.homeRot);
      c.scale.setScalar(1);
      c.visible = true;
      c.userData.available = true;
    }
    lidOpen = false;
    lidGroup.position.copy(lidClosedPos);
    lidGroup.rotation.copy(lidClosedEuler);
    sugarTongs.position.copy(tongsRestPos);
    sugarTongs.quaternion.copy(tongsRestQuat);
    setArmPinch(0);
    state = 'idle';
    cubesAdded = 0;
    sweetBonusActive = false;
    for (const s of sweetSteam) s.sprite.visible = false;
    guideHaloMat.opacity = 0;
    tongsHoverMat.opacity = 0;
    cocoaHaloMat.opacity = 0;
    if (!silent) {
      playPorcelainClink(false);
      showHint('糖罐已重新装满 8 颗方糖 ✨', 2.8);
    }
  }

  sugarBar.querySelector('#autoSugarBtn').onclick = triggerAutoDrop;
  sugarBar.querySelector('#resetSugarBtn').onclick = () => resetSugarJar(false);

  // ── 8. Raycasting, Hover Cursor & Pointer/Touch Plane Dragging ────────────
  const interactiveRoots = [sugarJarGroup, sugarTongs, glassDishGroup];
  if (cocoaMugGroup) interactiveRoots.push(cocoaMugGroup);

  function updatePointerNDC(e) {
    const rect = canvas.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function findActionHit(e) {
    updatePointerNDC(e);
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(interactiveRoots, true);
    for (const h of hits) {
      let cur = h.object;
      let vis = true;
      for (let p = cur; p; p = p.parent) {
        if (!p.visible) {
          vis = false;
          break;
        }
      }
      if (!vis || cur.isSprite) continue;
      while (cur && !cur.userData?.action) cur = cur.parent;
      if (cur?.userData?.action) {
        return { action: cur.userData.action, object: cur, point: h.point };
      }
    }
    return null;
  }

  function moveTongsToPointer(e) {
    updatePointerNDC(e);
    raycaster.setFromCamera(pointerNDC, camera);
    const planeY = getTableTopWorldY() + 0.255;
    dragPlane.set(new T.Vector3(0, 1, 0), -planeY);
    if (raycaster.ray.intersectPlane(dragPlane, planeHitWorld)) {
      const local = table.worldToLocal(planeHitWorld.clone());
      // Clamp cleanly over the coffee tabletop area so tongs never fly off-screen
      desiredTongsPos.set(
        max(-0.62, min(0.84, local.x)),
        0.97,
        max(-0.66, min(0.18, local.z))
      );
    }
  }

  // Hover handler (updates pointer cursor & gentle hover tooltips)
  canvas.addEventListener('pointermove', (e) => {
    if (isHoldingTongs() && !autoMode) {
      moveTongsToPointer(e);
    }
    const hit = findActionHit(e);
    hoveredAction = hit ? hit.action : null;

    if (hit) {
      const relevant =
        hit.action === 'toggleLid' ||
        hit.action === 'pickTongs' ||
        (hit.action === 'grabCube' && lidOpen) ||
        (hit.action === 'dropCocoa' && state === 'cubeGrabbed');
      canvas.style.cursor = relevant || isHoldingTongs() ? 'pointer' : '';
    } else {
      canvas.style.cursor = isHoldingTongs() ? 'grabbing' : '';
    }
  });

  // Intercept pointer interaction for the sugar ritual (returns true if consumed!)
  function handleTap(e) {
    if (isBusyAnimating()) return true; // lock clicks during active animations
    const hit = findActionHit(e);

    // State: holding tongs with a sugar cube → click cocoa mug to drop!
    if (state === 'cubeGrabbed') {
      if (hit && hit.action === 'dropCocoa') {
        startDropIntoCocoa();
        return true;
      }
      // Also allow clicking generously close to the cocoa mug center
      updatePointerNDC(e);
      raycaster.setFromCamera(pointerNDC, camera);
      const mugWorld = new T.Vector3();
      if (cocoaMugGroup) {
        cocoaMugGroup.getWorldPosition(mugWorld);
        mugWorld.y += 0.14;
        if (raycaster.ray.distanceToPoint(mugWorld) < 0.22) {
          startDropIntoCocoa();
          return true;
        }
      }
      showHint('点击热可可杯，把方糖放进去', 2.8);
      return true;
    }

    // State: holding empty tongs → click sugar jar or cube inside to clamp!
    if (state === 'tongsPicked') {
      if (hit && (hit.action === 'grabCube' || hit.action === 'toggleLid')) {
        const chosen = hit.action === 'grabCube' ? hit.object : getAvailableCubes()[0];
        startGrabCube(chosen);
        return true;
      }
      // Generous proximity check to sugar jar opening for touch users
      const jarWorld = new T.Vector3();
      sugarJarGroup.getWorldPosition(jarWorld);
      jarWorld.y += 0.10;
      updatePointerNDC(e);
      raycaster.setFromCamera(pointerNDC, camera);
      if (raycaster.ray.distanceToPoint(jarWorld) < 0.19) {
        startGrabCube(getAvailableCubes()[0]);
        return true;
      }
      // Clicking glass dish or outside returns the tongs gracefully
      if (hit && hit.action === 'pickTongs') {
        startReturnTongs();
        showHint('已将银糖夹放回水晶小碟', 2.2);
        return true;
      }
      showHint('移动银糖夹点击糖罐里的方糖，或点击水晶碟放回', 2.6);
      return true;
    }

    // Idle or lidOpen states:
    if (!hit) return false;

    if (hit.action === 'toggleLid' || (hit.action === 'grabCube' && lidOpen)) {
      travel?.('sugar');
      setControlsVisible(true);
      if (!lidOpen) {
        startLidOpen(() => {
          showHint('糖罐已打开，点击左侧银糖夹来夹一颗方糖吧 ✨', 4.0);
        });
      } else if (hit.action === 'grabCube') {
        // Gentle reminder to pick up the silver tongs first
        showHint('先点击左侧水晶碟里的银糖夹，再夹取方糖哦', 3.4);
        playSilverClick();
      } else {
        startLidClose(() => {
          showHint('糖罐盖子已轻轻盖好', 2.2);
        });
      }
      return true;
    }

    if (hit.action === 'pickTongs') {
      travel?.('sugar');
      setControlsVisible(true);
      startPickTongs(() => {
        showHint('点击糖罐里的方糖，夹起一颗', 4.0);
      });
      return true;
    }

    // If not holding a cube, let clicking `cocoaMugGroup` pass through to the original drink-cocoa interaction!
    return false;
  }

  // Handle Escape / 返回全景 gracefully
  function onExitToPanorama() {
    setControlsVisible(false);
    const wasActive = lidOpen || isHoldingTongs() || isBusyAnimating();
    if (wasActive) {
      const msg = lidOpen ? '糖罐还开着，已帮你收好糖夹并盖好盖子 ✨' : '已将银糖夹放回水晶碟';
      autoMode = false;
      if (isHoldingTongs() || isBusyAnimating()) {
        resetSugarJar(true);
      } else if (lidOpen) {
        startLidClose();
      }
      showHint(msg, 3.0);
    }
  }

  // ── 9. Frame Tick (All Animations + VFX + Hover Glows) ───────────────────
  function tick(dt, t) {
    const stepDt = Math.min(0.06, Math.max(0.001, dt || 0.016));

    // Hint fade-out timer
    if (hintTimer > 0) {
      hintTimer -= stepDt;
      if (hintTimer <= 0 && !isHoldingTongs()) {
        hintEl.hidden = true;
      }
    }

    // Smooth tongs pointer follow while held by user
    if (isHoldingTongs() && !autoMode) {
      const followK = 1 - Math.exp(-stepDt * 14);
      sugarTongs.position.lerp(desiredTongsPos, followK);
      sugarTongs.quaternion.slerp(carryTongsQuat, followK);
    }

    // Flash sugar jar guide halo if user clicked tongs before opening lid
    if (jarFlashTimer > 0) {
      jarFlashTimer = max(0, jarFlashTimer - stepDt);
      guideHaloMat.opacity = (0.35 + 0.50 * abs(sin(t * 10))) * min(1, jarFlashTimer * 1.4);
    } else if (state === 'tongsPicked' && lidOpen) {
      guideHaloMat.opacity = 0.25 + 0.22 * sin(t * 5);
    } else {
      guideHaloMat.opacity += (0 - guideHaloMat.opacity) * min(1, stepDt * 8);
    }

    // Tongs dish hover halo
    const wantTongsHalo =
      (hoveredAction === 'pickTongs' && lidOpen && state === 'lidOpen') ? 0.58 :
      (state === 'lidOpen' && !autoMode) ? (0.14 + 0.12 * sin(t * 4)) : 0;
    tongsHoverMat.opacity += (wantTongsHalo - tongsHoverMat.opacity) * min(1, stepDt * 8);

    // Cocoa mug warm hover halo when carrying a sugar cube
    const wantCocoaHalo =
      state === 'cubeGrabbed'
        ? (hoveredAction === 'dropCocoa' ? 0.85 : 0.36 + 0.22 * sin(t * 5.2))
        : 0;
    cocoaHaloMat.opacity += (wantCocoaHalo - cocoaHaloMat.opacity) * min(1, stepDt * 9);

    // Drive active deltaTime animation sequence
    if (anim) {
      if (anim.type === 'lidOpen') {
        anim.t += stepDt;
        const u = min(1, anim.t / anim.dur);
        if (u < 0.42) {
          // Lift up ~0.17 units with graceful 16° tilt
          const k = easeOutCubic(u / 0.42);
          lidGroup.position.set(0, lidClosedPos.y + 0.168 * k, 0);
          lidGroup.rotation.set(0, 0.08 * k, -0.28 * k);
        } else {
          // Smooth arc down onto tabletop beside the jar
          const k = easeInOutCubic((u - 0.42) / 0.58);
          const liftPos = new T.Vector3(0, lidClosedPos.y + 0.168, 0);
          lidGroup.position.lerpVectors(liftPos, lidOpenPos, k);
          lidGroup.position.y += sin(k * PI) * 0.045;
          lidGroup.rotation.set(0, 0.08 + (lidOpenEuler.y - 0.08) * k, -0.28 * (1 - k));
        }
        if (u >= 1) {
          lidGroup.position.copy(lidOpenPos);
          lidGroup.rotation.copy(lidOpenEuler);
          lidOpen = true;
          state = 'lidOpen';
          const cb = anim.onComplete;
          anim = null;
          cb?.();
        }
      } else if (anim.type === 'lidClose') {
        anim.t += stepDt;
        const u = min(1, anim.t / anim.dur);
        if (u < 0.62) {
          const k = easeInOutCubic(u / 0.62);
          const liftPos = new T.Vector3(0, lidClosedPos.y + 0.165, 0);
          lidGroup.position.lerpVectors(lidOpenPos, liftPos, k);
          lidGroup.position.y += sin(k * PI) * 0.04;
          lidGroup.rotation.set(0, lidOpenEuler.y * (1 - k), -0.24 * k);
        } else {
          const k = easeOutCubic((u - 0.62) / 0.38);
          lidGroup.position.set(0, lidClosedPos.y + 0.165 * (1 - k), 0);
          lidGroup.rotation.set(0, 0, -0.24 * (1 - k));
        }
        if (u > 0.88 && !anim.clinkPlayed) {
          anim.clinkPlayed = true;
          playPorcelainClink(false);
        }
        if (u >= 1) {
          lidGroup.position.copy(lidClosedPos);
          lidGroup.rotation.copy(lidClosedEuler);
          lidOpen = false;
          state = 'idle';
          const cb = anim.onComplete;
          anim = null;
          cb?.();
        }
      } else if (anim.type === 'tongsPick') {
        anim.t += stepDt;
        const k = easeInOutCubic(min(1, anim.t / anim.dur));
        sugarTongs.position.lerpVectors(anim.fromPos, anim.toPos, k);
        sugarTongs.position.y += sin(k * PI) * 0.08;
        sugarTongs.quaternion.slerpQuaternions(anim.fromQuat, anim.toQuat, k);
        setArmPinch(-0.04 * k);
        if (anim.t >= anim.dur) {
          state = 'tongsPicked';
          const cb = anim.onComplete;
          anim = null;
          cb?.();
        }
      } else if (anim.type === 'grabCube') {
        anim.t += stepDt;
        if (anim.phase === 0) {
          const k = easeInOutCubic(min(1, anim.t / 0.34));
          sugarTongs.position.lerpVectors(anim.fromPos, anim.abovePos, k);
          sugarTongs.position.y += sin(k * PI) * 0.05;
          sugarTongs.quaternion.slerpQuaternions(anim.fromQuat, anim.grabQuat, k);
          setArmPinch(-0.065 * k); // open arms slightly to straddle cube
          if (anim.t >= 0.34) {
            anim.phase = 1;
            anim.t = 0;
          }
        } else if (anim.phase === 1) {
          const k = easeOutCubic(min(1, anim.t / 0.28));
          sugarTongs.position.lerpVectors(anim.abovePos, anim.downPos, k);
          if (anim.t >= 0.28) {
            anim.phase = 2;
            anim.t = 0;
            playSilverClick();
          }
        } else if (anim.phase === 2) {
          const k = easeInOutCubic(min(1, anim.t / 0.20));
          setArmPinch(-0.065 + 0.135 * k); // pinch inward to grip cube!
          if (anim.t >= 0.20) {
            // Attach sugar cube as child of tongsTipAnchor so zero slip or clipping!
            heldCube = anim.cube;
            heldCube.userData.available = false;
            tongsTipAnchor.add(heldCube);
            heldCube.position.set(0, 0, 0);
            heldCube.rotation.set(0, 0.15, 0);
            anim.phase = 3;
            anim.t = 0;
          }
        } else if (anim.phase === 3) {
          const k = easeOutCubic(min(1, anim.t / 0.34));
          sugarTongs.position.lerpVectors(anim.downPos, anim.abovePos, k);
          sugarTongs.quaternion.slerpQuaternions(anim.grabQuat, carryTongsQuat, k);
          if (anim.t >= 0.34) {
            desiredTongsPos.copy(sugarTongs.position);
            state = 'cubeGrabbed';
            const cb = anim.onComplete;
            anim = null;
            if (!cb) {
              showHint('点击热可可杯，把方糖放进去', 5.0);
            } else {
              cb();
            }
          }
        }
      } else if (anim.type === 'dropCocoa') {
        anim.t += stepDt;
        if (anim.phase === 0) {
          const k = easeInOutCubic(min(1, anim.t / 0.44));
          sugarTongs.position.lerpVectors(anim.fromPos, anim.dropHoverPos, k);
          sugarTongs.position.y += sin(k * PI) * 0.06;
          sugarTongs.quaternion.slerpQuaternions(anim.fromQuat, anim.dropQuat, k);
          if (anim.t >= 0.44) {
            anim.phase = 1;
            anim.t = 0;
            playSilverClick();
          }
        } else if (anim.phase === 1) {
          const k = easeOutCubic(min(1, anim.t / 0.18));
          setArmPinch(0.07 - 0.15 * k); // open arms to release sugar cube!
          if (anim.t >= 0.18) {
            // Detach heldCube into cocoaMugGroup at exact tip world coordinates for physical freefall!
            const cWorld = new T.Vector3();
            heldCube.getWorldPosition(cWorld);
            if (cocoaMugGroup) {
              cocoaMugGroup.add(heldCube);
              cocoaMugGroup.worldToLocal(cWorld);
              heldCube.position.copy(cWorld);
            }
            anim.fallingCube = heldCube;
            anim.fallVelY = -0.12;
            heldCube = null;
            anim.phase = 2;
            anim.t = 0;
          }
        } else if (anim.phase === 2) {
          // Physical freefall into hot cocoa meniscus!
          anim.fallVelY -= 4.2 * stepDt;
          if (anim.fallingCube) {
            anim.fallingCube.position.y += anim.fallVelY * stepDt;
            anim.fallingCube.rotation.x += stepDt * 3.8;
            anim.fallingCube.rotation.z += stepDt * 2.4;
            if (anim.fallingCube.position.y <= anim.liquidY + 0.008) {
              // Impact with cocoa liquid!
              playCocoaPlop();
              spawnCocoaSplash(anim.liquidY);
              activeDissolves.push({
                mesh: anim.fallingCube,
                age: 0,
                life: 0.72,
                startY: anim.fallingCube.position.y,
              });
              anim.fallingCube = null;
              cubesAdded += 1;
              if (cubesAdded >= 3) {
                sweetBonusActive = true;
                showHint('热可可变得更甜啦 ☕', 4.5);
              } else {
                const left = getAvailableCubes().length;
                showHint(
                  left > 0
                    ? `方糖融进热可可啦（已放 ${cubesAdded} 颗）✨`
                    : '最后一颗方糖也放进热可可啦 ☕',
                  3.2
                );
              }
              anim.phase = 3;
              anim.t = 0;
              anim.retFromPos = sugarTongs.position.clone();
              anim.retFromQuat = sugarTongs.quaternion.clone();
            }
          }
        } else if (anim.phase === 3) {
          // Smooth curved return of silver tongs back to resting pose on crystal dish!
          const k = easeInOutCubic(min(1, anim.t / 0.58));
          sugarTongs.position.lerpVectors(anim.retFromPos, tongsRestPos, k);
          sugarTongs.position.y += sin(k * PI) * 0.14;
          sugarTongs.quaternion.slerpQuaternions(anim.retFromQuat, tongsRestQuat, k);
          setArmPinch(-0.08 * (1 - k));
          if (anim.t >= 0.58) {
            sugarTongs.position.copy(tongsRestPos);
            sugarTongs.quaternion.copy(tongsRestQuat);
            setArmPinch(0);
            state = lidOpen ? 'lidOpen' : 'idle';
            autoMode = false;
            anim = null;
          }
        }
      } else if (anim.type === 'returnTongs') {
        anim.t += stepDt;
        const k = easeInOutCubic(min(1, anim.t / anim.dur));
        sugarTongs.position.lerpVectors(anim.fromPos, tongsRestPos, k);
        sugarTongs.position.y += sin(k * PI) * 0.10;
        sugarTongs.quaternion.slerpQuaternions(anim.fromQuat, tongsRestQuat, k);
        setArmPinch(anim.fromArm * (1 - k));
        if (anim.t >= anim.dur) {
          sugarTongs.position.copy(tongsRestPos);
          sugarTongs.quaternion.copy(tongsRestQuat);
          setArmPinch(0);
          state = lidOpen ? 'lidOpen' : 'idle';
          autoMode = false;
          const cb = anim.onComplete;
          anim = null;
          cb?.();
        }
      }
    }

    // Update cocoa ripple rings
    for (let i = activeRipples.length - 1; i >= 0; i--) {
      const r = activeRipples[i];
      r.age += stepDt;
      if (r.age < 0) {
        r.mesh.visible = false;
        continue;
      }
      r.mesh.visible = true;
      const u = r.age / r.life;
      if (u >= 1) {
        r.mesh.parent?.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mat.dispose();
        activeRipples.splice(i, 1);
      } else {
        const sc = 0.6 + easeOutCubic(u) * 5.2;
        r.mesh.scale.setScalar(sc);
        r.mat.opacity = 0.72 * (1 - u) * (1 - u);
      }
    }

    // Update cocoa splash droplets
    for (let i = activeDroplets.length - 1; i >= 0; i--) {
      const d = activeDroplets[i];
      d.age += stepDt;
      d.vel.y -= 3.6 * stepDt;
      d.mesh.position.addScaledVector(d.vel, stepDt);
      if (d.mesh.position.y < d.baseY || d.age > 0.75) {
        d.mesh.parent?.remove(d.mesh);
        activeDroplets.splice(i, 1);
      }
    }

    // Update sinking & dissolving sugar cubes
    for (let i = activeDissolves.length - 1; i >= 0; i--) {
      const s = activeDissolves[i];
      s.age += stepDt;
      const u = min(1, s.age / s.life);
      s.mesh.position.y = s.startY - u * 0.042;
      s.mesh.scale.setScalar(max(0.01, 1 - easeInOutCubic(u)));
      if (u >= 1) {
        s.mesh.visible = false;
        // Keep mesh cleanly parked back in jar pool (invisible & unavailable until reset!)
        sugarJarGroup.add(s.mesh);
        s.mesh.position.copy(s.mesh.userData.homePos);
        s.mesh.scale.setScalar(1);
        activeDissolves.splice(i, 1);
      }
    }

    // Extra warm rising steam reward after 3 sugar cubes!
    if (sweetBonusActive && cocoaMugGroup) {
      const liqY = getCocoaLiquidY ? getCocoaLiquidY() : 0.193;
      for (const s of sweetSteam) {
        s.sprite.visible = true;
        const u = (t * 0.42 + s.phase) % 1;
        s.sprite.position.set(
          cos(s.angle + t * 0.7) * (s.radius + u * 0.028),
          liqY + 0.02 + u * 0.24,
          sin(s.angle + t * 0.7) * (s.radius + u * 0.028)
        );
        const sc = 0.042 + u * 0.068;
        s.sprite.scale.set(sc, sc * 1.25, 1);
        s.sprite.material.opacity = 0.36 * sin(u * PI);
      }
    }
  }

  return {
    sugarJarGroup,
    lidGroup,
    glassDishGroup,
    sugarTongs,
    cocoaMugGroup,
    handleTap,
    tick,
    triggerAutoDrop,
    resetSugarJar,
    onExitToPanorama,
    setControlsVisible,
    isHoldingTongs,
    isBusyAnimating,
    isLidOpen: () => lidOpen,
    getState: () => ({
      state,
      lidOpen,
      cubesAdded,
      remainingCubes: getAvailableCubes().length,
      sweetBonusActive,
    }),
  };
}
