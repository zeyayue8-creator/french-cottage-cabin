import * as T from './vendor/three.module.js';
import { RoundedBoxGeometry } from './vendor/round.js';

const { PI, sin, cos, abs, min, max } = Math;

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
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.00, '#e3be68');
    grad.addColorStop(0.03, '#f7f4ec');
    grad.addColorStop(0.06, '#74b3a6');
    grad.addColorStop(0.24, '#84c2b5');
    grad.addColorStop(0.36, '#a3d4c8');
    grad.addColorStop(0.45, '#e8f3ee');
    grad.addColorStop(0.53, '#fbf9f4');
    grad.addColorStop(0.90, '#f5f1e8');
    grad.addColorStop(0.95, '#d9b45e');
    grad.addColorStop(1.00, '#ebe7dd');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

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

    for (let i = 0; i < 16; i++) {
      const x = (i / 16) * w;
      const irid = g.createRadialGradient(x, h * 0.64, 6, x, h * 0.64, 98);
      irid.addColorStop(0, i % 2 === 0 ? 'rgba(255,218,234,0.18)' : 'rgba(188,238,236,0.18)');
      irid.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = irid;
      g.fillRect(0, h * 0.42, w, h * 0.50);
    }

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

    for (let i = 0; i < 8; i++) {
      const x = (i + 0.5) * (w / 8);
      drawGoldSprig(x - 10, h * 0.48, -1, 1.12);
      drawGoldSprig(x + 10, h * 0.50, 1, 1.12);
      drawGoldChrysanthemum(x, h * 0.44, 30, 16, 'rgba(226,182,76,0.94)', 'rgba(114,76,18,0.85)');
      drawGoldChrysanthemum(x + 38, h * 0.57, 20, 13, 'rgba(232,190,88,0.88)', 'rgba(136,94,26,0.72)');
      drawGoldChrysanthemum(x - 34, h * 0.62, 16, 12, 'rgba(234,196,98,0.84)', 'rgba(136,94,26,0.65)');
      g.fillStyle = 'rgba(212,162,58,0.88)';
      for (const [dx, dy] of [[-48, 0.46], [50, 0.44], [-18, 0.68], [20, 0.70], [0, 0.74]]) {
        g.beginPath();
        g.arc(x + dx, h * dy, 2.5, 0, PI * 2);
        g.fill();
      }
    }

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
    grad.addColorStop(0.89, '#e0bc66');
    grad.addColorStop(0.95, '#c89d42');
    grad.addColorStop(1.00, '#f3efe6');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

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

    for (const [r, alpha] of [[w * 0.44, 0.25], [w * 0.36, 0.38], [w * 0.29, 0.22]]) {
      g.beginPath();
      g.arc(cx, cy, r, 0, PI * 2);
      g.strokeStyle = forBump ? `rgba(245,245,245,${alpha * 2})` : `rgba(255,255,255,${alpha * 2})`;
      g.lineWidth = 6;
      g.stroke();
    }

    const rays = 12;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * PI * 2;
      g.save();
      g.translate(cx, cy);
      g.rotate(a);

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
  return makeTex(64, 256, (g, w, h) => {
    g.fillStyle = '#c8ced6';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.2;
    g.strokeRect(7, 4, w - 14, h - 8);
    g.strokeStyle = '#6c7480';
    g.lineWidth = 1.6;
    // Vertical vintage rococo vine engraving along the -Y arms
    for (let y = 14; y < h - 46; y += 26) {
      g.beginPath();
      g.moveTo(w * 0.5, y);
      g.bezierCurveTo(w * 0.18, y + 6, w * 0.18, y + 18, w * 0.5, y + 22);
      g.bezierCurveTo(w * 0.82, y + 18, w * 0.82, y + 6, w * 0.5, y + 12);
      g.stroke();
    }
    // Fine horizontal anti-slip grip grooves near tip end
    for (let y = h - 42; y < h - 8; y += 5) {
      g.beginPath();
      g.moveTo(12, y);
      g.lineTo(w - 12, y);
      g.stroke();
    }
  }, 1, 1);
}

// ── 2. Mint-Green Gilded Sugar Jar Builder ───────────────────────────────────

function buildMintSugarJar(parent, { software, shadow }) {
  const sugarJarGroup = new T.Group();
  sugarJarGroup.name = 'sugarJarGroup';
  parent.add(sugarJarGroup);

  const mintTex = makeMintPearlGlazeTex();
  const lidTex = makeLidMintGlazeTex();
  const sugarTex = makeSugarCubeTex();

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

  const outerProfile = [
    [0.002, 0.000],
    [0.054, 0.000],
    [0.066, 0.007],
    [0.064, 0.015],
    [0.078, 0.028],
    [0.095, 0.054],
    [0.092, 0.078],
    [0.077, 0.104],
    [0.081, 0.118],
    [0.091, 0.129],
    [0.087, 0.133],
    [0.074, 0.124],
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
    const fluteAmp = (y > 0.012 && y < 0.132) ? 0.036 * sin(min(1, y / 0.133) * PI) : 0.025;
    const lobe = 1 + fluteAmp * cos(a * 8);
    const rimWave = y > 0.114 ? 0.0042 * cos(a * 8) * ((y - 0.114) / 0.019) : 0;
    const footWave = y < 0.018 && r > 0.05 ? 0.0022 * cos(a * 8) : 0;
    bPos.setXYZ(i, x * lobe, y + rimWave + footWave, z * lobe);
    bUv.setY(i, max(0, min(1, y / 0.134)));
  }
  bodyGeo.computeVertexNormals();
  const bodyMesh = new T.Mesh(bodyGeo, jarBodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  bodyMesh.userData.action = 'toggleLid';
  sugarJarGroup.add(bodyMesh);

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

  const footPts = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * PI * 2;
    const r = 0.065 * (1 + 0.024 * cos(a * 8));
    footPts.push(new T.Vector3(cos(a) * r, 0.006 + 0.0014 * cos(a * 8), sin(a) * r));
  }
  sugarJarGroup.add(new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(footPts, true), 48, 0.0024, 6, true),
    giltGoldMat
  ));

  // Ornate Vintage Gold Double Ear Handles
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
    const ePos = earGeo.attributes.position;
    for (let i = 0; i < ePos.count; i++) ePos.setZ(i, ePos.getZ(i) * 1.12);
    earGeo.computeVertexNormals();
    const earMesh = new T.Mesh(earGeo, giltGoldMat);
    earMesh.castShadow = true;
    earMesh.userData.action = 'toggleLid';
    earGrp.add(earMesh);

    for (const [hx, hy, rx, ry, rz] of [
      [0.095, 0.112, 0.011, 0.014, 0.011],
      [0.125, 0.114, 0.010, 0.009, 0.010],
      [0.133, 0.096, 0.009, 0.012, 0.011],
      [0.092, 0.033, 0.010, 0.012, 0.011],
    ]) {
      const vol = new T.Mesh(new T.SphereGeometry(1, 10, 10), giltGoldMat);
      vol.position.set(sx * hx, hy, 0);
      vol.scale.set(rx, ry, rz);
      vol.userData.action = 'toggleLid';
      earGrp.add(vol);
    }
    sugarJarGroup.add(earGrp);
  }

  // Separate Removable Domed Lid (`lidGroup`)
  const lidGroup = new T.Group();
  lidGroup.name = 'lidGroup';
  lidGroup.position.set(0, 0.125, 0);
  sugarJarGroup.add(lidGroup);

  const flangeMat = new T.MeshStandardMaterial({ color: '#f3f0e8', roughness: 0.26, metalness: 0.02 });
  const flange = new T.Mesh(new T.CylinderGeometry(0.066, 0.063, 0.016, 36), flangeMat);
  flange.position.y = -0.007;
  flange.userData.action = 'toggleLid';
  lidGroup.add(flange);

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

  const lidRim = new T.Mesh(new T.TorusGeometry(0.0785, 0.0032, 8, 48), giltGoldMat);
  lidRim.rotation.x = PI / 2;
  lidRim.position.y = 0.003;
  lidRim.userData.action = 'toggleLid';
  lidGroup.add(lidRim);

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

  const crestTip = new T.Mesh(new T.SphereGeometry(1, 10, 10), giltGoldMat);
  crestTip.position.set(0, 0.125, 0);
  crestTip.scale.set(0.0055, 0.0095, 0.0055);
  crestTip.userData.action = 'toggleLid';
  lidGroup.add(crestTip);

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

  // 8 Crystalline White Sugar Cubes (width = 0.025, height = 0.022, depth = 0.025)
  const CUBE_WIDTH = 0.025;
  const cubeGeo = new RoundedBoxGeometry(CUBE_WIDTH, 0.022, CUBE_WIDTH, 3, 0.0032);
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

  const cubeSlots = [
    // Top layer (highest cubes picked first!)
    [0.015, 0.084, 0.014, 0.28],
    [-0.022, 0.082, 0.018, -0.42],
    [0.004, 0.083, -0.022, 0.55],
    [-0.024, 0.079, -0.016, 0.15],
    // Bottom layer
    [0.024, 0.056, -0.008, -0.25],
    [-0.018, 0.055, 0.002, 0.48],
    [0.006, 0.054, 0.024, -0.62],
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

  if (shadow) shadow(sugarJarGroup, 0, 0.002, 0, 0.26, 0.26);

  return {
    sugarJarGroup,
    lidGroup,
    jarCubes,
    cubeGeo,
    cubeMat,
    cubeWidth: CUBE_WIDTH,
    guideHaloMat,
  };
}

// ── 3. Cut-Crystal Glass Dish + Clean Local-Axis Articulated Silver Tongs ────

function buildCrystalDishAndTongs(parent, { software, shadow, cubeGeo, cubeMat }) {
  const glassDishGroup = new T.Group();
  glassDishGroup.name = 'glassDishGroup';
  parent.add(glassDishGroup);

  const starBumpTex = makeCrystalStarburstTex(true);
  const engraveTex = makeSilverEngraveTex();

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

  // Oval-Round Shallow Cut-Crystal Glass Dish
  const dishProfile = [
    [0.002, 0.003],
    [0.068, 0.003],
    [0.075, 0.008],
    [0.092, 0.026],
    [0.100, 0.039],
    [0.095, 0.043],
    [0.088, 0.039],
    [0.072, 0.016],
    [0.060, 0.010],
    [0.002, 0.009],
  ].map(([r, y]) => new T.Vector2(r, y));

  const dishGeo = new T.LatheGeometry(dishProfile, 56);
  const dPos = dishGeo.attributes.position;
  const dUv = dishGeo.attributes.uv;
  for (let i = 0; i < dPos.count; i++) {
    dUv.setXY(i, 0.5 + dPos.getX(i) / 0.21, 0.5 + dPos.getZ(i) / 0.21);
  }
  dishGeo.computeVertexNormals();
  const dishMesh = new T.Mesh(dishGeo, crystalMat);
  dishMesh.scale.set(1.07, 1.0, 0.95);
  dishMesh.receiveShadow = true;
  glassDishGroup.add(dishMesh);

  // Etched 12-point starburst medallion floor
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
  const starDisk = new T.Mesh(
    new T.CircleGeometry(0.072, 36),
    new T.MeshBasicMaterial({
      color: '#ffffff',
      map: starAlphaTex,
      transparent: true,
      opacity: software ? 0.82 : 0.65,
      depthWrite: false,
    })
  );
  starDisk.rotation.x = -PI / 2;
  starDisk.position.y = 0.0115;
  starDisk.scale.set(1.06, 0.94, 1);
  glassDishGroup.add(starDisk);

  // Polished Silver Rim Collar + Vintage Silver Filigree Shell Handle on Left (-X)
  const silverRim = new T.Mesh(new T.TorusGeometry(0.0975, 0.0068, 12, 56), sterlingSilverMat);
  silverRim.rotation.x = PI / 2;
  silverRim.scale.set(1.07, 0.95, 1.0);
  silverRim.position.y = 0.041;
  silverRim.castShadow = true;
  glassDishGroup.add(silverRim);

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

  // 3 Decorative Spare White Sugar Cubes tucked inside the left side of the dish
  for (const [sx, sy, sz, ry] of [
    [-0.042, 0.023, -0.016, 0.32],
    [-0.020, 0.023, -0.038, -0.45],
    [-0.046, 0.023, 0.018, 0.78],
  ]) {
    const spare = new T.Mesh(cubeGeo, cubeMat);
    spare.position.set(sx, sy, sz);
    spare.rotation.y = ry;
    spare.scale.setScalar(0.84);
    spare.castShadow = true;
    glassDishGroup.add(spare);
  }

  // ── Articulated Silver Sugar Tongs (`tongsRoot`) ──────────────────────────
  // UNIFIED LOCAL COORDINATE CONVENTION (NEVER GUESS EULERS!):
  //   • tongsRoot origin (0, 0, 0) : U-shaped spring handle bow (tail)
  //   • Local -Y axis (0, -1, 0)   : Tongs tip direction (y = 0 at U-bow → y = -TONGS_LEN at tips)
  //   • Local ±X axis              : Left (-X) & Right (+X) articulated arms
  //   • Local Z rotation           : Arm open/close pinch axis (left +Z closes, right -Z closes → pivot.rotation.z = sx * spread)
  //   • gripPoint (0, -0.153, 0)   : Exact midpoint between the two flared gripping pads (lowest tip edge at y = -0.167)
  //   • holdPoint (0, -0.058, 0)   : Upper-middle grip section where fingers pinch the tongs
  const TONGS_LEN = 0.165;
  const GRIP_Y = -0.153;
  const HOLD_Y = -0.058;

  const tongsRoot = new T.Group();
  tongsRoot.name = 'sugarTongs';

  const tongsMeshHolder = new T.Group();
  tongsMeshHolder.name = 'tongsMeshHolder';
  tongsRoot.add(tongsMeshHolder);

  // Invisible reference anchors inside tongsRoot
  const gripPoint = new T.Object3D();
  gripPoint.name = 'gripPoint';
  gripPoint.position.set(0, GRIP_Y, 0);
  tongsRoot.add(gripPoint);

  const holdPoint = new T.Object3D();
  holdPoint.name = 'holdPoint';
  holdPoint.position.set(0, HOLD_Y, 0);
  tongsRoot.add(holdPoint);

  // Spring U-bow tail centered at y = 0, arching upward slightly to y = +0.012 and connecting ±X arm hinges at y = -0.016
  const uBowCurve = new T.CatmullRomCurve3([
    new T.Vector3(-0.013, -0.018, 0),
    new T.Vector3(-0.012, 0.002, 0),
    new T.Vector3(0.000, 0.012, 0),
    new T.Vector3(0.012, 0.002, 0),
    new T.Vector3(0.013, -0.018, 0),
  ]);
  const uBowGeo = new T.TubeGeometry(uBowCurve, 22, 0.0044, 8, false);
  const uPos = uBowGeo.attributes.position;
  for (let i = 0; i < uPos.count; i++) {
    uPos.setZ(i, uPos.getZ(i) * 1.85); // flat vintage spring-ribbon profile along Z
  }
  uBowGeo.computeVertexNormals();
  const uBowMesh = new T.Mesh(uBowGeo, engravedSilverMat);
  uBowMesh.castShadow = true;
  uBowMesh.userData.action = 'pickTongs';
  tongsMeshHolder.add(uBowMesh);

  // Two articulated arms along -Y, separated along ±X, hinged at y = -0.016 to rotate around local Z!
  const armPivots = [];
  const armHingeY = -0.016;
  const shaftLen = TONGS_LEN - 0.036; // 0.129m slender engraved shaft
  for (const sx of [-1, 1]) {
    const pivot = new T.Group();
    pivot.name = sx < 0 ? 'leftArmPivot' : 'rightArmPivot';
    pivot.position.set(sx * 0.013, armHingeY, 0);
    tongsMeshHolder.add(pivot);

    // Slender engraved arm shaft descending along -Y with slight natural outward flare
    const shaft = new T.Mesh(
      new RoundedBoxGeometry(0.0036, shaftLen, 0.012, 2, 0.0012),
      engravedSilverMat
    );
    shaft.position.set(sx * 0.0045, -shaftLen * 0.5, 0);
    shaft.rotation.z = sx * 0.048;
    shaft.castShadow = true;
    shaft.userData.action = 'pickTongs';
    pivot.add(shaft);

    // Flared spoon/paddle gripping pad centered around local y = -0.137 (tongsRoot y = -0.153 = GRIP_Y)
    // Inner face at rest sits at x ≈ sx * (0.013 + 0.0072 - 0.0019) = sx * 0.0183 (total rest gap ≈ 0.0366m)
    const paddle = new T.Mesh(
      new RoundedBoxGeometry(0.0038, 0.028, 0.017, 2, 0.0014),
      sterlingSilverMat
    );
    paddle.position.set(sx * 0.0072, -(shaftLen + 0.008), 0);
    paddle.rotation.z = sx * -0.08; // cupped slightly inward to cradle sugar cube cleanly
    paddle.castShadow = true;
    paddle.userData.action = 'pickTongs';
    pivot.add(paddle);

    // Subtle inner anti-slip grip ribs facing the sugar cube
    for (let r = -1; r <= 1; r++) {
      const rib = new T.Mesh(new T.BoxGeometry(0.0014, 0.0022, 0.012), sterlingSilverMat);
      rib.position.set(sx * 0.0052, -(shaftLen + 0.008) + r * 0.006, 0);
      rib.userData.action = 'pickTongs';
      pivot.add(rib);
    }

    armPivots.push({ pivot, sign: sx });
  }

  // Generous invisible hitbox covering the full tongs silhouette for easy desktop/touch clicks
  const tongsHit = new T.Mesh(
    new T.BoxGeometry(0.072, TONGS_LEN + 0.03, 0.042),
    new T.MeshBasicMaterial({ visible: false })
  );
  tongsHit.position.set(0, -TONGS_LEN * 0.5, 0);
  tongsHit.userData.action = 'pickTongs';
  tongsMeshHolder.add(tongsHit);

  // Soft hover glow halo on dish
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

  if (shadow) shadow(glassDishGroup, 0, 0.002, 0, 0.24, 0.22);

  return {
    glassDishGroup,
    tongsRoot,
    gripPoint,
    holdPoint,
    armPivots,
    tongsHoverMat,
    tongsLen: TONGS_LEN,
  };
}

// ── 4. Main Export: Models + Quaternion-Exact 6-Phase Trajectory & State Machine ─

export function buildSugarRitual({
  table,
  camera,
  canvas,
  cocoaMugGroup,
  cocoaLiquidMesh,
  cocoaInnerRadius = 0.12,
  getCocoaLiquidY,
  isCocoaHeld,
  travel,
  wakeScene,
  audio,
  shadow,
  software,
  onHint,
}) {
  // Subtle warm local specular glint over dish + jar + cocoa mug
  const teaGlintLight = new T.PointLight('#fff1d6', software ? 0.55 : 0.85, 1.75, 1.6);
  teaGlintLight.position.set(0.22, 1.24, -0.26);
  table.add(teaGlintLight);

  // 1. Mint-Green Gilded Sugar Jar
  const {
    sugarJarGroup,
    lidGroup,
    jarCubes,
    cubeGeo,
    cubeMat,
    cubeWidth,
    guideHaloMat,
  } = buildMintSugarJar(table, { software, shadow });
  sugarJarGroup.position.set(0.36, 0.715, -0.45);
  sugarJarGroup.rotation.y = -0.18;

  // 2. Cut-Crystal Glass Dish & Articulated Silver Tongs (`tongsRoot`)
  const {
    glassDishGroup,
    tongsRoot,
    gripPoint,
    holdPoint,
    armPivots,
    tongsHoverMat,
  } = buildCrystalDishAndTongs(table, { software, shadow, cubeGeo, cubeMat });
  glassDishGroup.position.set(-0.34, 0.715, -0.44);
  glassDishGroup.rotation.y = 0.24;

  // Attach tongsRoot directly to `table` (world-aligned parent with identity rotation!)
  table.add(tongsRoot);

  // ── Standard Pose Constants & Exact Quaternion Constructors ───────────────
  // Local convention: localTipDir = (0, -1, 0), arms along ±X, pinch around local Z.
  const LOCAL_TIP_DIR = new T.Vector3(0, -1, 0);
  const WORLD_DOWN = new T.Vector3(0, -1, 0);
  const WORLD_UP = new T.Vector3(0, 1, 0);
  const GRIP_LOCAL = gripPoint.position.clone(); // (0, -0.153, 0)

  // Arm spread angles (pivot.rotation.z = sx * spreadAngle):
  //   • REST_SPREAD     =  0.000 rad → natural ~36.6mm gap resting on dish
  //   • APPROACH_SPREAD = +0.022 rad → slightly wider (~43mm) while descending over cube
  //   • CLAMP_SPREAD    = -0.044 rad → inner pad gap ≈ 0.95 × 25mm = 23.75mm (snug kiss on cube sides!)
  //   • RELEASE_SPREAD  = +0.042 rad → wide open (~49mm, ~1.9× cube width) releasing cube cleanly
  const REST_SPREAD = 0.0;
  const APPROACH_SPREAD = 0.022;
  const CLAMP_SPREAD = -0.044;
  const RELEASE_SPREAD = 0.042;
  let currentSpread = REST_SPREAD;

  function setArmSpread(angle) {
    currentSpread = angle;
    for (const { pivot, sign } of armPivots) {
      pivot.rotation.z = sign * angle;
    }
  }

  // Pose 1: Dish Resting Pose (`restPos`, `restQuat`)
  // Tips sit gently inside the crystal dish at (-0.335, 0.735, -0.435);
  // U-bow tail rests gently over the right silver rim at (-0.194, 0.788, -0.495) → ~19° natural lean!
  const restTailPos = new T.Vector3(-0.194, 0.788, -0.495);
  const restTipsPos = new T.Vector3(-0.335, 0.735, -0.435);
  const restTipDir = restTipsPos.clone().sub(restTailPos).normalize();
  const restUpAxis = restTipDir.clone().negate(); // local +Y points opposite tip direction
  const restSideX = new T.Vector3().crossVectors(WORLD_UP, restUpAxis).normalize(); // arms sit side-by-side horizontally!
  const restFwdZ = new T.Vector3().crossVectors(restSideX, restUpAxis).normalize();
  const restBasis = new T.Matrix4().makeBasis(restSideX, restUpAxis, restFwdZ);
  const restQuat = new T.Quaternion().setFromRotationMatrix(restBasis);
  const restPos = restTailPos.clone();

  tongsRoot.position.copy(restPos);
  tongsRoot.quaternion.copy(restQuat);
  setArmSpread(REST_SPREAD);

  // Base vertical tip-down quaternion via setFromUnitVectors (NEVER accumulates Euler angles!)
  const qDownBase = new T.Quaternion().setFromUnitVectors(LOCAL_TIP_DIR, WORLD_DOWN);
  const qFaceCamYaw = new T.Quaternion().setFromAxisAngle(WORLD_UP, 0.16);
  const qVerticalBase = new T.Quaternion().multiplyQuaternions(qFaceCamYaw, qDownBase);

  // Pose 2: Carry / Grab Pose (`carryQuat`) — tips strictly downward with gentle 10°–16° natural tilt (NEVER sideways!)
  function makeCarryQuat(tiltRad = 0.21, travelDirWorld = null) {
    const clampedTilt = max(0, min(0.28, tiltRad)); // hard cap ≤ 16° (strictly < 18°)
    let tiltAxis = new T.Vector3(0.25, 0, 1).normalize(); // gentle natural hand-held lean
    if (travelDirWorld && travelDirWorld.lengthSq() > 1e-5) {
      const horiz = new T.Vector3(travelDirWorld.x, 0, travelDirWorld.z);
      if (horiz.lengthSq() > 1e-5) {
        horiz.normalize();
        // Tilt slightly forward toward travel direction (cross(WORLD_UP, horiz) tilts -Y backward or forward gently)
        tiltAxis = new T.Vector3().crossVectors(horiz, WORLD_UP).normalize();
      }
    }
    const qTilt = new T.Quaternion().setFromAxisAngle(tiltAxis, clampedTilt);
    return new T.Quaternion().multiplyQuaternions(qTilt, qVerticalBase);
  }

  // Pose 3: Cocoa Drop Pose (`dropQuat`) — virtually pure vertical tip-down (~5° poise) cleanly suspended above cocoa!
  function makeDropQuat() {
    const qTinyTilt = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 0.085); // ~4.9°
    return new T.Quaternion().multiplyQuaternions(qTinyTilt, qVerticalBase);
  }

  const defaultCarryQuat = makeCarryQuat(0.20);
  const dropPoseQuat = makeDropQuat();

  // Exact world-space root solver: places `gripPoint` at `targetWorld` given `rootWorldQuat`!
  // tongsRoot.position = targetWorld - (GRIP_LOCAL rotated by rootWorldQuat)
  const _tmpGripOffset = new T.Vector3();
  const _tmpRootWorld = new T.Vector3();
  function computeRootLocalForGripWorld(targetWorld, rootWorldQuat, outLocal = new T.Vector3()) {
    _tmpGripOffset.copy(GRIP_LOCAL).applyQuaternion(rootWorldQuat);
    _tmpRootWorld.copy(targetWorld).sub(_tmpGripOffset);
    outLocal.copy(_tmpRootWorld);
    table.worldToLocal(outLocal);
    return outLocal;
  }

  function getGripWorldPos(out = new T.Vector3()) {
    tongsRoot.updateMatrixWorld(true);
    return gripPoint.getWorldPosition(out);
  }

  // Compute exact world-space cocoa liquid center & surface Y from `cocoaLiquidMesh` / `cocoaMugGroup`!
  function getCocoaLiquidWorldInfo() {
    const liquidLocalY = getCocoaLiquidY ? getCocoaLiquidY() : 0.193;
    const liquidCenterWorld = new T.Vector3(0, liquidLocalY, 0);
    if (cocoaMugGroup) {
      cocoaMugGroup.updateMatrixWorld(true);
      cocoaMugGroup.localToWorld(liquidCenterWorld);
      if (cocoaLiquidMesh) {
        cocoaLiquidMesh.updateMatrixWorld(true);
        const box = new T.Box3().setFromObject(cocoaLiquidMesh);
        if (Number.isFinite(box.max.y) && box.max.y > 0.2) {
          liquidCenterWorld.y = box.max.y;
        }
      }
    } else {
      table.updateMatrixWorld(true);
      liquidCenterWorld.set(0.63, 0.715 + liquidLocalY, -0.22);
      table.localToWorld(liquidCenterWorld);
    }
    return {
      liquidCenterWorld,
      liquidSurfaceY: liquidCenterWorld.y,
      liquidLocalY,
      innerRadius: cocoaInnerRadius,
    };
  }

  // 3. Tag Hot Cocoa Mug (`cocoaMugGroup`) + Warm Hover Halo + 3-Cube Sweet Steam Reward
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

  // ── 5. Web Audio Synthesis ────────────────────────────────────────────────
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

  // ── 6. Splash VFX Pool (Ripples + Cocoa Droplets + Dissolving Cubes) ──────
  const activeRipples = [];
  const activeDroplets = [];
  const activeDissolves = [];

  const dropletGeo = new T.SphereGeometry(0.0046, 8, 8);
  const dropletMat = new T.MeshStandardMaterial({
    color: '#4e2716',
    roughness: 0.22,
    metalness: 0.05,
  });

  function spawnCocoaSplash(liquidLocalY, impactX = 0, impactZ = 0) {
    if (!cocoaMugGroup) return;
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
      ring.position.set(impactX, liquidLocalY + 0.003 + i * 0.0005, impactZ);
      cocoaMugGroup.add(ring);
      activeRipples.push({ mesh: ring, mat, age: -i * 0.14, life: 0.92 });
    }

    const rRand = makeRand((performance.now() | 0) + 19);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2 + (rRand() - 0.5) * 0.4;
      const spd = 0.12 + rRand() * 0.14;
      const drop = new T.Mesh(dropletGeo, dropletMat);
      drop.position.set(impactX + cos(a) * 0.012, liquidLocalY + 0.005, impactZ + sin(a) * 0.012);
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

  // ── 7. Floating Mini-Controls & Contextual Hint UI ────────────────────────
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

  // ── 8. Token-Guarded 6-Phase State Machine ────────────────────────────────
  // States:
  //   'idle' | 'lidOpening' | 'lidOpen' | 'lidClosing' |
  //   'tongsPicking' | 'tongsPicked' |
  //   'flying' | 'descending' | 'clamping' | 'lifting' |
  //   'cubeGrabbed' | 'carrying' | 'dropping' | 'returning'
  let state = 'idle';
  let lidOpen = false;
  let autoMode = false;
  let cubesAdded = 0;
  let sweetBonusActive = false;
  let jarFlashTimer = 0;
  let hoveredAction = null;
  let animToken = 0; // incremented on every reset / override so stale callbacks NEVER fire!
  let activeTween = null;
  let heldCube = null;
  let fallingCube = null;

  const lidClosedPos = new T.Vector3(0, 0.125, 0);
  const lidClosedEuler = new T.Euler(0, 0, 0);
  const lidOpenPos = new T.Vector3(0.158, 0.015, -0.145);
  const lidOpenEuler = new T.Euler(0, 0.18, 0);

  const raycaster = new T.Raycaster();
  const pointerNDC = new T.Vector2();
  const dragPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const planeHitWorld = new T.Vector3();
  const desiredGripWorld = new T.Vector3();

  function getAvailableCubes() {
    // Always prioritize highest remaining cubes inside jar so tongs never clip lower layer first!
    return jarCubes
      .filter((c) => c.userData.available && c.visible)
      .sort((a, b) => b.position.y - a.position.y);
  }

  function isBusyAnimating() {
    return (
      state === 'lidOpening' ||
      state === 'lidClosing' ||
      state === 'tongsPicking' ||
      state === 'flying' ||
      state === 'descending' ||
      state === 'clamping' ||
      state === 'lifting' ||
      state === 'carrying' ||
      state === 'dropping' ||
      state === 'returning'
    );
  }

  function isHoldingTongs() {
    return state === 'tongsPicked' || state === 'cubeGrabbed';
  }

  function getTableTopWorldY() {
    const v = new T.Vector3(0, 0.715, 0);
    table.updateMatrixWorld(true);
    table.localToWorld(v);
    return v.y;
  }

  // Clean single-tween runner with token safety!
  function runTween(token, cfg) {
    if (token !== animToken) return;
    activeTween = { token, t: 0, ...cfg };
  }

  // Lid open / close
  function startLidOpen(onComplete) {
    if (isBusyAnimating() || lidOpen) return;
    wakeScene?.();
    setControlsVisible(true);
    const token = ++animToken;
    state = 'lidOpening';
    playPorcelainClink(true);
    runTween(token, {
      type: 'lidOpen',
      dur: 0.76,
      onComplete,
    });
  }

  function startLidClose(onComplete) {
    if (isBusyAnimating() || !lidOpen) return;
    wakeScene?.();
    const token = ++animToken;
    state = 'lidClosing';
    runTween(token, {
      type: 'lidClose',
      dur: 0.70,
      clinkPlayed: false,
      onComplete,
    });
  }

  // Pick up tongs from crystal dish into vertical tip-down `carryPose`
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
    const token = ++animToken;
    state = 'tongsPicking';

    const startGripWorld = getGripWorldPos();
    const hoverWorld = new T.Vector3(-0.02, 0.715 + 0.25, -0.42);
    table.updateMatrixWorld(true);
    table.localToWorld(hoverWorld);
    desiredGripWorld.copy(hoverWorld);

    runTween(token, {
      type: 'tongsGripLerp',
      dur: 0.48,
      arcY: 0.11,
      fromGrip: startGripWorld,
      toGrip: hoverWorld.clone(),
      fromQuat: tongsRoot.quaternion.clone(),
      toQuat: defaultCarryQuat.clone(),
      fromSpread: currentSpread,
      toSpread: APPROACH_SPREAD,
      onComplete: () => {
        if (token !== animToken) return;
        state = 'tongsPicked';
        onComplete?.();
      },
    });
  }

  // Phases 1 → 2 → 3: FLY_ABOVE_JAR → DESCEND_AND_CLAMP → LIFT_UP
  function startGrabCubeSequence(cube, onComplete) {
    const targetCube = cube && cube.userData.available ? cube : getAvailableCubes()[0];
    if (!targetCube) {
      showHint('糖罐里的方糖用完啦', 3.2);
      autoMode = false;
      startRetreatAndReturn();
      return;
    }
    wakeScene?.();
    const token = ++animToken;

    targetCube.updateMatrixWorld(true);
    const cubeWorld = new T.Vector3();
    targetCube.getWorldPosition(cubeWorld);

    // Phase 1 target: gripPoint vertically 0.18 units directly above targetCube, tip-down!
    const aboveJarWorld = new T.Vector3(cubeWorld.x, cubeWorld.y + 0.18, cubeWorld.z);
    // Phase 3 target: vertical lift 0.23 units straight up above cube (clear of jar rim!)
    const liftedWorld = new T.Vector3(cubeWorld.x, cubeWorld.y + 0.23, cubeWorld.z);

    const startGrip = getGripWorldPos();
    const travelToJar = aboveJarWorld.clone().sub(startGrip);
    const flyQuat = makeCarryQuat(0.18, travelToJar);
    const verticalJarQuat = makeCarryQuat(0.05); // nearly pure vertical when entering jar mouth!

    // Phase 1: FLY_ABOVE_JAR
    state = 'flying';
    runTween(token, {
      type: 'tongsGripLerp',
      dur: 0.42,
      arcY: 0.08,
      fromGrip: startGrip,
      toGrip: aboveJarWorld,
      fromQuat: tongsRoot.quaternion.clone(),
      toQuat: flyQuat,
      fromSpread: currentSpread,
      toSpread: APPROACH_SPREAD,
      onComplete: () => {
        if (token !== animToken) return;
        // Phase 2a: DESCEND straight vertically down onto targetCube center
        state = 'descending';
        runTween(token, {
          type: 'tongsGripLerp',
          dur: 0.30,
          arcY: 0,
          fromGrip: aboveJarWorld.clone(),
          toGrip: cubeWorld.clone(),
          fromQuat: tongsRoot.quaternion.clone(),
          toQuat: verticalJarQuat,
          fromSpread: currentSpread,
          toSpread: APPROACH_SPREAD,
          onComplete: () => {
            if (token !== animToken) return;
            // Phase 2b: CLAMP arms smoothly inward until inner gap = 0.95 × cubeWidth
            state = 'clamping';
            playSilverClick();
            runTween(token, {
              type: 'tongsGripLerp',
              dur: 0.22,
              arcY: 0,
              fromGrip: cubeWorld.clone(),
              toGrip: cubeWorld.clone(),
              fromQuat: verticalJarQuat.clone(),
              toQuat: verticalJarQuat.clone(),
              fromSpread: currentSpread,
              toSpread: CLAMP_SPREAD,
              onComplete: () => {
                if (token !== animToken) return;
                // Attach cube squarely to `gripPoint` dead-center between the two pads!
                heldCube = targetCube;
                heldCube.userData.available = false;
                gripPoint.attach(heldCube);
                heldCube.position.set(0, 0, 0);
                heldCube.rotation.set(0, 0, 0);

                // Phase 3: LIFT_UP straight vertically 0.23 units clear of jar mouth before any horizontal move!
                state = 'lifting';
                runTween(token, {
                  type: 'tongsGripLerp',
                  dur: 0.34,
                  arcY: 0,
                  fromGrip: cubeWorld.clone(),
                  toGrip: liftedWorld.clone(),
                  fromQuat: verticalJarQuat.clone(),
                  toQuat: defaultCarryQuat.clone(),
                  fromSpread: CLAMP_SPREAD,
                  toSpread: CLAMP_SPREAD,
                  onComplete: () => {
                    if (token !== animToken) return;
                    desiredGripWorld.copy(liftedWorld);
                    state = 'cubeGrabbed';
                    if (onComplete) {
                      onComplete();
                    } else {
                      showHint('点击热可可杯，把方糖放进去', 5.0);
                    }
                  },
                });
              },
            });
          },
        });
      },
    });
  }

  // Phases 4 → 5 → 6: CARRY_TO_CUP → RELEASE_SUGAR → RETREAT_AND_RETURN
  function startCarryAndDropSequence(clickedWorldPoint = null) {
    if (!heldCube) return;
    if (isCocoaHeld?.()) {
      showHint('先把热可可杯放回桌面，再放方糖吧', 3.0);
      autoMode = false;
      return;
    }
    wakeScene?.();
    const token = ++animToken;

    const { liquidCenterWorld, liquidSurfaceY, liquidLocalY, innerRadius } = getCocoaLiquidWorldInfo();

    // Clamp horizontal drop target strictly within 40% of cup inner radius around center so cube NEVER hits rim!
    let dropX = liquidCenterWorld.x;
    let dropZ = liquidCenterWorld.z;
    if (clickedWorldPoint) {
      const dx = clickedWorldPoint.x - liquidCenterWorld.x;
      const dz = clickedWorldPoint.z - liquidCenterWorld.z;
      const d = Math.hypot(dx, dz);
      const maxOffset = innerRadius * 0.40;
      if (d > 1e-4) {
        const clamped = min(d, maxOffset);
        dropX = liquidCenterWorld.x + (dx / d) * clamped;
        dropZ = liquidCenterWorld.z + (dz / d) * clamped;
      }
    }

    // Drop height: gripPoint = liquidSurfaceY + 0.125 → lowest tip edge sits ~0.111 above cocoa & ~0.078 above mug rim!
    const dropGripWorld = new T.Vector3(dropX, liquidSurfaceY + 0.125, dropZ);
    const startGrip = getGripWorldPos();
    const travelDir = dropGripWorld.clone().sub(startGrip);
    const carryTiltQuat = makeCarryQuat(0.22, travelDir); // ~12.6° gentle forward lean, tips strictly downward!

    // Phase 4: CARRY_TO_CUP along gentle upward arc, blending smoothly into vertical dropPoseQuat
    state = 'carrying';
    runTween(token, {
      type: 'tongsCarryArc',
      dur: 0.58,
      arcY: 0.10,
      fromGrip: startGrip,
      toGrip: dropGripWorld.clone(),
      fromQuat: tongsRoot.quaternion.clone(),
      midQuat: carryTiltQuat,
      toQuat: dropPoseQuat.clone(),
      fromSpread: CLAMP_SPREAD,
      toSpread: CLAMP_SPREAD,
      onComplete: () => {
        if (token !== animToken) return;
        // Phase 5: RELEASE_SUGAR — hold steady at dropPose, open arms wide, vertical freefall into cocoa!
        state = 'dropping';
        playSilverClick();

        // Detach cube cleanly from gripPoint into cocoaMugGroup at its exact world position (zero jump!)
        const cubeToDrop = heldCube;
        heldCube = null;
        if (cubeToDrop && cocoaMugGroup) {
          cocoaMugGroup.attach(cubeToDrop);
        }
        fallingCube = cubeToDrop;

        runTween(token, {
          type: 'releaseAndWatch',
          holdPos: tongsRoot.position.clone(),
          holdQuat: dropPoseQuat.clone(),
          openDur: 0.16,
          watchAfterImpact: 0.25, // linger calmly at safe height ~0.25s so user sees cube splash clearly!
          impactTimer: -1,
          fallVelY: -0.06,
          liquidLocalY,
          onComplete: () => {
            if (token !== animToken) return;
            // Phase 6: RETREAT_AND_RETURN — lift straight UP +0.28 first, then arc cleanly back to restPos/restQuat!
            startRetreatAndReturn(token);
          },
        });
      },
    });
  }

  // Phase 6: RETREAT_AND_RETURN (vertical lift first, then smooth arc back to exact calibrated restPos/restQuat!)
  function startRetreatAndReturn(existingToken = null, onComplete = null) {
    const token = existingToken ?? ++animToken;
    if (heldCube) {
      // Return held cube cleanly to jar if user canceled mid-carry
      sugarJarGroup.add(heldCube);
      heldCube.position.copy(heldCube.userData.homePos);
      heldCube.rotation.copy(heldCube.userData.homeRot);
      heldCube.scale.setScalar(1);
      heldCube.userData.available = true;
      heldCube = null;
    }

    state = 'returning';
    const curGrip = getGripWorldPos();
    // Sub-phase 6a: Lift empty tongs STRAIGHT UP +0.28 units away from cup / jar!
    const retreatGripWorld = new T.Vector3(curGrip.x, curGrip.y + 0.28, curGrip.z);
    const retreatQuat = makeCarryQuat(0.12);

    runTween(token, {
      type: 'tongsGripLerp',
      dur: 0.34,
      arcY: 0,
      fromGrip: curGrip,
      toGrip: retreatGripWorld,
      fromQuat: tongsRoot.quaternion.clone(),
      toQuat: retreatQuat,
      fromSpread: currentSpread,
      toSpread: APPROACH_SPREAD,
      onComplete: () => {
        if (token !== animToken) return;
        // Sub-phase 6b: Smooth arched flight back to exact `restPos` & `restQuat` on the crystal dish!
        runTween(token, {
          type: 'tongsReturnToRest',
          dur: 0.62,
          arcY: 0.14,
          fromPos: tongsRoot.position.clone(),
          fromQuat: tongsRoot.quaternion.clone(),
          fromSpread: currentSpread,
          onComplete: () => {
            if (token !== animToken) return;
            // Final exact calibration: zero drift even after 100 consecutive drops!
            tongsRoot.position.copy(restPos);
            tongsRoot.quaternion.copy(restQuat);
            setArmSpread(REST_SPREAD);
            state = lidOpen ? 'lidOpen' : 'idle';
            autoMode = false;
            activeTween = null;
            onComplete?.();
          },
        });
      },
    });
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
        startRetreatAndReturn();
        return;
      }
      startGrabCubeSequence(nextCube, () => {
        startCarryAndDropSequence();
      });
    };

    const runFromOpen = () => {
      if (state === 'cubeGrabbed' && heldCube) {
        startCarryAndDropSequence();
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
    animToken++; // Immediately cancel every running tween & stale callback!
    autoMode = false;
    activeTween = null;
    clearVfx();

    if (heldCube) {
      sugarJarGroup.add(heldCube);
      heldCube = null;
    }
    if (fallingCube) {
      sugarJarGroup.add(fallingCube);
      fallingCube = null;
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

    // Exact resting pose calibration on crystal dish!
    tongsRoot.position.copy(restPos);
    tongsRoot.quaternion.copy(restQuat);
    setArmSpread(REST_SPREAD);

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

  // ── 9. Raycasting, Hover Cursor & Pointer/Touch Plane Dragging ────────────
  const interactiveRoots = [sugarJarGroup, tongsRoot, glassDishGroup];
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

  function moveTongsGripToPointer(e) {
    updatePointerNDC(e);
    raycaster.setFromCamera(pointerNDC, camera);
    // Keep gripPoint cleanly ~0.27m above tabletop (well above jar mouth AND cocoa mug rim!)
    const planeY = getTableTopWorldY() + 0.27;
    dragPlane.set(WORLD_UP, -planeY);
    if (raycaster.ray.intersectPlane(dragPlane, planeHitWorld)) {
      const local = table.worldToLocal(planeHitWorld.clone());
      local.x = max(-0.62, min(0.84, local.x));
      local.y = 0.715 + 0.27;
      local.z = max(-0.66, min(0.18, local.z));
      table.localToWorld(local);
      desiredGripWorld.copy(local);
    }
  }

  canvas.addEventListener('pointermove', (e) => {
    if (isHoldingTongs() && !autoMode) {
      moveTongsGripToPointer(e);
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

  function handleTap(e) {
    if (isBusyAnimating()) return true;
    const hit = findActionHit(e);

    if (state === 'cubeGrabbed') {
      if (hit && hit.action === 'dropCocoa') {
        startCarryAndDropSequence(hit.point);
        return true;
      }
      updatePointerNDC(e);
      raycaster.setFromCamera(pointerNDC, camera);
      const { liquidCenterWorld } = getCocoaLiquidWorldInfo();
      if (raycaster.ray.distanceToPoint(liquidCenterWorld) < 0.24) {
        startCarryAndDropSequence();
        return true;
      }
      showHint('点击热可可杯，把方糖放进去', 2.8);
      return true;
    }

    if (state === 'tongsPicked') {
      if (hit && (hit.action === 'grabCube' || hit.action === 'toggleLid')) {
        const chosen = hit.action === 'grabCube' ? hit.object : getAvailableCubes()[0];
        startGrabCubeSequence(chosen);
        return true;
      }
      const jarWorld = new T.Vector3();
      sugarJarGroup.getWorldPosition(jarWorld);
      jarWorld.y += 0.10;
      updatePointerNDC(e);
      raycaster.setFromCamera(pointerNDC, camera);
      if (raycaster.ray.distanceToPoint(jarWorld) < 0.19) {
        startGrabCubeSequence(getAvailableCubes()[0]);
        return true;
      }
      if (hit && hit.action === 'pickTongs') {
        startRetreatAndReturn();
        showHint('已将银糖夹放回水晶小碟', 2.2);
        return true;
      }
      showHint('移动银糖夹点击糖罐里的方糖，或点击水晶碟放回', 2.6);
      return true;
    }

    if (!hit) return false;

    if (hit.action === 'toggleLid' || (hit.action === 'grabCube' && lidOpen)) {
      travel?.('sugar');
      setControlsVisible(true);
      if (!lidOpen) {
        startLidOpen(() => {
          showHint('糖罐已打开，点击左侧银糖夹来夹一颗方糖吧 ✨', 4.0);
        });
      } else if (hit.action === 'grabCube') {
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

    return false;
  }

  function onExitToPanorama() {
    setControlsVisible(false);
    const wasActive = lidOpen || isHoldingTongs() || isBusyAnimating();
    if (wasActive) {
      const msg = lidOpen ? '糖罐还开着，已帮你收好糖夹并盖好盖子 ✨' : '已将银糖夹放回水晶碟';
      if (isHoldingTongs() || isBusyAnimating()) {
        resetSugarJar(true);
      } else if (lidOpen) {
        startLidClose();
      }
      showHint(msg, 3.0);
    }
  }

  // ── 10. Frame Tick (Unified Single Animation Loop + VFX) ──────────────────
  const _interpGrip = new T.Vector3();
  const _interpQuat = new T.Quaternion();
  const _targetRootLocal = new T.Vector3();

  function tick(dt, t) {
    const stepDt = Math.min(0.06, Math.max(0.001, dt || 0.016));

    if (hintTimer > 0) {
      hintTimer -= stepDt;
      if (hintTimer <= 0 && !isHoldingTongs()) {
        hintEl.hidden = true;
      }
    }

    // Smooth vertical tip-down pointer follow while user carries tongs (derived from clean defaultCarryQuat!)
    if (isHoldingTongs() && !autoMode) {
      const followK = 1 - Math.exp(-stepDt * 14);
      const curGrip = getGripWorldPos();
      const moveDelta = desiredGripWorld.clone().sub(curGrip);
      const tiltRad = min(0.24, 0.14 + moveDelta.length() * 0.45);
      const targetQuat = makeCarryQuat(tiltRad, moveDelta);
      tongsRoot.quaternion.slerp(targetQuat, followK);
      computeRootLocalForGripWorld(desiredGripWorld, tongsRoot.quaternion, _targetRootLocal);
      tongsRoot.position.lerp(_targetRootLocal, followK);
    }

    // Guide / Hover Halos
    if (jarFlashTimer > 0) {
      jarFlashTimer = max(0, jarFlashTimer - stepDt);
      guideHaloMat.opacity = (0.35 + 0.50 * abs(sin(t * 10))) * min(1, jarFlashTimer * 1.4);
    } else if (state === 'tongsPicked' && lidOpen) {
      guideHaloMat.opacity = 0.25 + 0.22 * sin(t * 5);
    } else {
      guideHaloMat.opacity += (0 - guideHaloMat.opacity) * min(1, stepDt * 8);
    }

    const wantTongsHalo =
      (hoveredAction === 'pickTongs' && lidOpen && state === 'lidOpen') ? 0.58 :
      (state === 'lidOpen' && !autoMode) ? (0.14 + 0.12 * sin(t * 4)) : 0;
    tongsHoverMat.opacity += (wantTongsHalo - tongsHoverMat.opacity) * min(1, stepDt * 8);

    const wantCocoaHalo =
      state === 'cubeGrabbed'
        ? (hoveredAction === 'dropCocoa' ? 0.85 : 0.36 + 0.22 * sin(t * 5.2))
        : 0;
    cocoaHaloMat.opacity += (wantCocoaHalo - cocoaHaloMat.opacity) * min(1, stepDt * 9);

    // Step active token-guarded tween
    if (activeTween) {
      const tw = activeTween;
      if (tw.token !== animToken) {
        activeTween = null;
      } else if (tw.type === 'lidOpen') {
        tw.t += stepDt;
        const u = min(1, tw.t / tw.dur);
        if (u < 0.42) {
          const k = easeOutCubic(u / 0.42);
          lidGroup.position.set(0, lidClosedPos.y + 0.168 * k, 0);
          lidGroup.rotation.set(0, 0.08 * k, -0.28 * k);
        } else {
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
          activeTween = null;
          tw.onComplete?.();
        }
      } else if (tw.type === 'lidClose') {
        tw.t += stepDt;
        const u = min(1, tw.t / tw.dur);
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
        if (u > 0.88 && !tw.clinkPlayed) {
          tw.clinkPlayed = true;
          playPorcelainClink(false);
        }
        if (u >= 1) {
          lidGroup.position.copy(lidClosedPos);
          lidGroup.rotation.copy(lidClosedEuler);
          lidOpen = false;
          state = 'idle';
          activeTween = null;
          tw.onComplete?.();
        }
      } else if (tw.type === 'tongsGripLerp') {
        tw.t += stepDt;
        const k = easeInOutCubic(min(1, tw.t / tw.dur));
        _interpGrip.lerpVectors(tw.fromGrip, tw.toGrip, k);
        if (tw.arcY) _interpGrip.y += sin(k * PI) * tw.arcY;
        _interpQuat.slerpQuaternions(tw.fromQuat, tw.toQuat, k);
        tongsRoot.quaternion.copy(_interpQuat);
        computeRootLocalForGripWorld(_interpGrip, _interpQuat, _targetRootLocal);
        tongsRoot.position.copy(_targetRootLocal);
        setArmSpread(tw.fromSpread + (tw.toSpread - tw.fromSpread) * k);
        if (tw.t >= tw.dur) {
          activeTween = null;
          tw.onComplete?.();
        }
      } else if (tw.type === 'tongsCarryArc') {
        tw.t += stepDt;
        const k = easeInOutCubic(min(1, tw.t / tw.dur));
        _interpGrip.lerpVectors(tw.fromGrip, tw.toGrip, k);
        _interpGrip.y += sin(k * PI) * tw.arcY;
        // Blend smoothly: start → gentle travel-tilted carryQuat → near-vertical dropPoseQuat!
        if (k < 0.55) {
          _interpQuat.slerpQuaternions(tw.fromQuat, tw.midQuat, k / 0.55);
        } else {
          _interpQuat.slerpQuaternions(tw.midQuat, tw.toQuat, (k - 0.55) / 0.45);
        }
        tongsRoot.quaternion.copy(_interpQuat);
        computeRootLocalForGripWorld(_interpGrip, _interpQuat, _targetRootLocal);
        tongsRoot.position.copy(_targetRootLocal);
        setArmSpread(tw.fromSpread + (tw.toSpread - tw.fromSpread) * k);
        if (tw.t >= tw.dur) {
          activeTween = null;
          tw.onComplete?.();
        }
      } else if (tw.type === 'releaseAndWatch') {
        tw.t += stepDt;
        // Keep tongsRoot rock-steady at dropPose above the cup mouth!
        tongsRoot.position.copy(tw.holdPos);
        tongsRoot.quaternion.copy(tw.holdQuat);
        const openK = easeOutCubic(min(1, tw.t / tw.openDur));
        setArmSpread(CLAMP_SPREAD + (RELEASE_SPREAD - CLAMP_SPREAD) * openK);

        // Straight vertical freefall of cube from gripPoint into cocoa center!
        if (fallingCube) {
          tw.fallVelY -= 4.2 * stepDt;
          fallingCube.position.y += tw.fallVelY * stepDt;
          fallingCube.rotation.x += stepDt * 3.2;
          fallingCube.rotation.z += stepDt * 2.1;
          if (fallingCube.position.y <= tw.liquidLocalY + 0.008) {
            playCocoaPlop();
            spawnCocoaSplash(tw.liquidLocalY, fallingCube.position.x, fallingCube.position.z);
            activeDissolves.push({
              mesh: fallingCube,
              age: 0,
              life: 0.72,
              startY: fallingCube.position.y,
            });
            fallingCube = null;
            tw.impactTimer = 0;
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
          }
        } else if (tw.impactTimer >= 0) {
          tw.impactTimer += stepDt;
          if (tw.impactTimer >= tw.watchAfterImpact) {
            activeTween = null;
            tw.onComplete?.();
          }
        }
      } else if (tw.type === 'tongsReturnToRest') {
        tw.t += stepDt;
        const k = easeInOutCubic(min(1, tw.t / tw.dur));
        tongsRoot.position.lerpVectors(tw.fromPos, restPos, k);
        tongsRoot.position.y += sin(k * PI) * tw.arcY;
        tongsRoot.quaternion.slerpQuaternions(tw.fromQuat, restQuat, k);
        setArmSpread(tw.fromSpread + (REST_SPREAD - tw.fromSpread) * k);
        if (tw.t >= tw.dur) {
          activeTween = null;
          tw.onComplete?.();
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

    // Update parabolic cocoa splash droplets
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
        sugarJarGroup.add(s.mesh);
        s.mesh.position.copy(s.mesh.userData.homePos);
        s.mesh.rotation.copy(s.mesh.userData.homeRot);
        s.mesh.scale.setScalar(1);
        activeDissolves.splice(i, 1);
      }
    }

    // Extra warm sweet-cocoa steam particles after 3 cubes!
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
    sugarTongs: tongsRoot,
    tongsRoot,
    gripPoint,
    holdPoint,
    cocoaMugGroup,
    restPos,
    restQuat,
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
      tongsPos: tongsRoot.position.toArray(),
      gripWorldY: getGripWorldPos().y,
    }),
  };
}
