import * as T from '../vendor/three.module.js';
import {
  TAU,
  v,
  random,
  mesh,
  sphere,
  group,
  tube,
  orb,
  metal,
  luminous,
  canvasMap,
  instances,
  up,
} from './geometry.js';
import { sparkle } from './tree.js';

const brass = metal('#c49f5c', 0.28, 0.78);
const barkTex = canvasMap(256, 256, (c, w, h) => {
  c.fillStyle = '#796857';
  c.fillRect(0, 0, w, h);
  const rnd = random(515);
  for (let i = 0; i < 480; i++) {
    c.strokeStyle = i % 2 ? 'rgba(54,42,32,0.34)' : 'rgba(176,162,144,0.28)';
    c.lineWidth = 1 + rnd() * 2.5;
    const x = rnd() * w;
    c.beginPath();
    c.moveTo(x, 0);
    c.bezierCurveTo(x + (rnd() - 0.5) * 18, h * 0.35, x + (rnd() - 0.5) * 18, h * 0.7, x + (rnd() - 0.5) * 10, h);
    c.stroke();
  }
});
barkTex.wrapS = barkTex.wrapT = T.RepeatWrapping;
barkTex.repeat.set(2, 4);
const oliveBark = metal('#837260', 0.9, 0.0, { map: barkTex, bumpMap: barkTex, bumpScale: 0.025 });
const leafMat = metal('#ffffff', 0.62, 0.02, { side: T.DoubleSide, vertexColors: true });
const tipAxis = v(0, 0, 1);

let oliveClusterGeo;
function buildOliveClusterGeo() {
  if (oliveClusterGeo) return oliveClusterGeo;
  const rand = random(407);
  const vertices = [];
  const colors = [];
  const leafPairs = 5;
  function pushLeaf(origin, dir, sideVec, len, width, shade) {
    const tip = origin.clone().addScaledVector(dir, len);
    const mid1 = origin.clone().addScaledVector(dir, len * 0.38);
    const mid2 = origin.clone().addScaledVector(dir, len * 0.72);
    const w1 = sideVec.clone().multiplyScalar(width);
    const w2 = sideVec.clone().multiplyScalar(width * 0.62);
    const p0 = origin;
    const p1 = mid1.clone().add(w1);
    const p2 = mid1.clone().sub(w1);
    const p3 = mid2.clone().add(w2);
    const p4 = mid2.clone().sub(w2);
    const tris = [
      [p0, p1, p2],
      [p1, p3, p2],
      [p2, p3, p4],
      [p3, tip, p4],
    ];
    for (const tri of tris) {
      for (let k = 0; k < 3; k++) {
        vertices.push(...tri[k].toArray());
        const tipGlow = tri[k] === tip ? 1.12 : 1.0;
        colors.push(shade * 0.92 * tipGlow, shade * 1.02 * tipGlow, shade * 0.87 * tipGlow);
      }
    }
  }
  for (let i = 0; i < leafPairs; i++) {
    const u = (i + 0.6) / (leafPairs + 0.8);
    const base = v(0, 0.02 * Math.sin(u * 3.1), u * 0.95);
    for (const s of [-1, 1]) {
      const yaw = s * (0.68 + rand() * 0.25) + (rand() - 0.5) * 0.14;
      const pitch = (rand() - 0.35) * 0.38;
      const dir = v(Math.sin(yaw), pitch, Math.cos(yaw)).normalize();
      const side = v(-dir.z, 0.25 * s, dir.x).normalize();
      const len = (0.21 + 0.12 * Math.sin(u * Math.PI)) * (0.82 + rand() * 0.34);
      const width = len * (0.21 + rand() * 0.05);
      pushLeaf(base, dir, side, len, width, 0.70 + rand() * 0.34);
    }
  }
  pushLeaf(v(0, 0.01, 0.9), v(0, 0.08, 1).normalize(), v(1, 0.1, 0).normalize(), 0.24, 0.05, 0.95);

  oliveClusterGeo = new T.BufferGeometry();
  oliveClusterGeo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  oliveClusterGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  oliveClusterGeo.computeVertexNormals();
  return oliveClusterGeo;
}

function makePlanterPot(parent) {
  // Woven braided seagrass coaster mat (512px)
  const matTex = canvasMap(256, 256, (c, w, h) => {
    c.fillStyle = '#c1996a';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      c.fillStyle = y % 16 ? '#9e7549' : '#d5b282';
      c.fillRect(0, y, w, 4);
    }
    const rnd = random(88);
    for (let i = 0; i < 2000; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,236,204,0.16)' : 'rgba(90,62,36,0.14)';
      c.fillRect(rnd() * w, rnd() * h, 4, 2);
    }
  });
  matTex.wrapS = matTex.wrapT = T.RepeatWrapping;
  matTex.repeat.set(3, 3);
  mesh(
    parent,
    new T.CylinderGeometry(0.62, 0.65, 0.036, 36),
    metal('#d8bc93', 0.9, 0, { map: matTex, bumpMap: matTex, bumpScale: 0.016 }),
    [0, 0.018, 0],
  );

  // Hand-thrown 512px French Provence limewashed terracotta urn with porous stone patina
  const potTex = canvasMap(512, 512, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#eae0d0');
    grad.addColorStop(0.42, '#d8c3a8');
    grad.addColorStop(0.82, '#c0a081');
    grad.addColorStop(1, '#a98667');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);
    const rnd = random(77);
    for (let i = 0; i < 2200; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,250,242,0.13)' : 'rgba(136,98,68,0.11)';
      c.beginPath();
      c.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 34, 3 + rnd() * 18, rnd() * Math.PI, 0, TAU);
      c.fill();
    }
    for (let i = 0; i < 6500; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,252,246,0.09)' : 'rgba(92,66,46,0.08)';
      c.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    // Aged wheel-thrown horizontal bands near urn collar
    c.strokeStyle = 'rgba(128,98,74,0.42)';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, 92);
    c.lineTo(w, 92);
    c.moveTo(0, 112);
    c.lineTo(w, 112);
    c.stroke();
  });
  const profile = [
    [0.01, 0.03],
    [0.29, 0.03],
    [0.33, 0.14],
    [0.42, 0.36],
    [0.44, 0.54],
    [0.41, 0.66],
    [0.455, 0.72],
    [0.455, 0.78],
    [0.40, 0.79],
    [0.36, 0.71],
  ].map(([x, y]) => new T.Vector2(x, y));
  const potMat = metal('#f0e5d5', 0.8, 0.0, { map: potTex, bumpMap: potTex, bumpScale: 0.024 });
  const urn = mesh(parent, new T.LatheGeometry(profile, 36), potMat, [0, 0, 0]);
  urn.castShadow = urn.receiveShadow = true;

  // Rich soil & light river pebbles
  const soilMat = metal('#5a4637', 0.96, 0);
  mesh(parent, new T.CylinderGeometry(0.37, 0.35, 0.06, 20), soilMat, [0, 0.69, 0]);
  const pebbleMat = metal('#d6cbb8', 0.85, 0);
  const rnd = random(99);
  for (let i = 0; i < 16; i++) {
    const a = rnd() * TAU;
    const r = 0.08 + rnd() * 0.25;
    sphere(
      parent,
      pebbleMat,
      [Math.cos(a) * r, 0.725, Math.sin(a) * r],
      [0.035 + rnd() * 0.025, 0.018, 0.028 + rnd() * 0.02],
    );
  }
}

function makeCrownCharm(parent, y) {
  // Subtle antique brass French starburst lantern charm at the olive crown (keeps kindle.js target alive!)
  const charm = group(parent, [0, y, 0]);
  const ringMat = metal('#cfa862', 0.32, 0.62, { emissive: '#ffcf86', emissiveIntensity: 0.55 });
  mesh(charm, new T.TorusGeometry(0.11, 0.012, 8, 24), ringMat);
  mesh(charm, new T.OctahedronGeometry(0.055, 0), luminous('#ffe3ad', 1.45));
  sparkle(charm, [0, 0, 0.08], 0.55, 0.45, '#ffe0a3');
  return charm;
}

export function makeOliveTree(parent, position, scale = 1, small = false) {
  const tree = group(parent, position);
  tree.scale.setScalar(scale);
  makePlanterPot(tree);

  const rand = random(small ? 311 : 179);

  // Gently curving main Mediterranean olive trunk
  const trunkPts = [
    [0.0, 0.68, 0.0],
    [-0.04, 1.05, 0.03],
    [0.03, 1.42, -0.02],
    [0.01, 1.78, 0.02],
  ];
  tube(tree, trunkPts, 0.068, oliveBark, false, 18);
  // Subtle lower root flare
  mesh(tree, new T.CylinderGeometry(0.068, 0.098, 0.24, 10), oliveBark, [0, 0.79, 0]);

  // 7 graceful primary upward-arching boughs with organic canopy clusters
  const boughSpecs = [
    { a: 0.2, r: 0.92, y0: 1.45, y1: 2.88 },
    { a: 1.15, r: 0.88, y0: 1.56, y1: 3.12 },
    { a: 2.1, r: 0.96, y0: 1.50, y1: 2.75 },
    { a: 3.1, r: 0.82, y0: 1.62, y1: 3.05 },
    { a: 4.05, r: 0.94, y0: 1.48, y1: 2.84 },
    { a: 5.05, r: 0.86, y0: 1.66, y1: 3.22 },
    { a: 5.85, r: 0.55, y0: 1.74, y1: 3.48 }, // central crown leader
  ];

  // Olive leaf palette: silvery sage, muted Mediterranean olive, soft dusty green
  const leafColors = [
    '#7d8f6e',
    '#8fa181',
    '#6b7e5c',
    '#9eb092',
    '#748766',
    '#aebca2',
  ].map((c) => new T.Color(c));

  const clusters = [];
  const olives = [];
  const lightPositions = [];

  for (let bIdx = 0; bIdx < boughSpecs.length; bIdx++) {
    const b = boughSpecs[bIdx];
    const dirX = Math.cos(b.a);
    const dirZ = Math.sin(b.a);
    const p0 = v(0.01, b.y0, 0.01);
    const p1 = v(dirX * b.r * 0.45, (b.y0 + b.y1) * 0.5 + 0.14, dirZ * b.r * 0.45);
    const p2 = v(dirX * b.r, b.y1, dirZ * b.r);
    tube(tree, [p0, p1, p2], 0.028, oliveBark, false, 12);

    // Sub-branches radiating out from each primary bough
    const subCount = small ? 3 : 4;
    for (let s = 0; s < subCount; s++) {
      const f = 0.36 + (s / subCount) * 0.58;
      const base = new T.Vector3().lerpVectors(p1, p2, f);
      const subAngle = b.a + (s % 2 ? 1 : -1) * (0.48 + rand() * 0.45);
      const subLen = 0.34 + rand() * 0.32;
      const tip = base.clone().add(
        v(Math.cos(subAngle) * subLen, 0.12 + rand() * 0.28, Math.sin(subAngle) * subLen),
      );
      tube(tree, [base, base.clone().lerp(tip, 0.55).add(v(0, 0.06, 0)), tip], 0.012, oliveBark, false, 7);

      // Foliage clusters along and at tip of each sub-branch
      const clusterCount = small ? 5 : 9;
      for (let k = 0; k < clusterCount; k++) {
        const t = 0.25 + (k / clusterCount) * 0.85;
        const pos = base.clone().lerp(tip, Math.min(1.08, t));
        pos.x += (rand() - 0.5) * 0.24;
        pos.y += (rand() - 0.38) * 0.22;
        pos.z += (rand() - 0.5) * 0.24;
        const dir = v(
          pos.x + (rand() - 0.5) * 0.6,
          0.18 + (rand() - 0.45) * 0.65,
          pos.z + (rand() - 0.5) * 0.6,
        ).normalize();
        const sc = 0.42 + rand() * 0.28;
        clusters.push({
          p: pos,
          s: v(sc, sc, sc * (0.9 + rand() * 0.3)),
          q: new T.Quaternion().setFromUnitVectors(tipAxis, dir),
          c: leafColors[Math.floor(rand() * leafColors.length)],
        });
        if (k % 3 === 0) lightPositions.push(pos.clone());
        if (k % 4 === 1 && rand() > 0.35) {
          olives.push({
            p: pos.clone().add(v((rand() - 0.5) * 0.1, -0.05, (rand() - 0.5) * 0.1)),
            s: v(0.022, 0.032, 0.022),
            q: new T.Quaternion().setFromEuler(new T.Euler(rand() * 0.5, rand() * TAU, rand() * 0.5)),
            c: new T.Color(rand() > 0.3 ? '#879859' : '#585345'),
          });
        }
      }
    }
  }

  // Soft airy interior crown fill so tree feels full yet light-permeable
  const fillCount = small ? 45 : 95;
  for (let i = 0; i < fillCount; i++) {
    const y = 1.85 + rand() * 1.65;
    const maxR = Math.sin(T.MathUtils.clamp((y - 1.65) / 2.0, 0.1, 0.95) * Math.PI) * 1.08;
    const r = (0.18 + rand() * 0.82) * maxR;
    const a = rand() * TAU;
    const pos = v(Math.cos(a) * r, y, Math.sin(a) * r);
    const dir = v(Math.cos(a) + (rand() - 0.5) * 0.5, (rand() - 0.35) * 0.6, Math.sin(a) + (rand() - 0.5) * 0.5).normalize();
    const sc = 0.38 + rand() * 0.30;
    clusters.push({
      p: pos,
      s: v(sc, sc, sc),
      q: new T.Quaternion().setFromUnitVectors(tipAxis, dir),
      c: leafColors[i % leafColors.length],
    });
  }

  const foliage = instances(tree, buildOliveClusterGeo(), leafMat, clusters);
  foliage.name = 'Olive foliage';
  foliage.castShadow = !small;

  if (olives.length) {
    const oliveMat = metal('#ffffff', 0.42, 0.05);
    instances(tree, orb, oliveMat, olives);
  }

  // Subtle brass crown charm at top (used as kindle.js star position!)
  const star = makeCrownCharm(tree, 3.55);

  // Delicate warm micro fairy lights draped gently through the olive canopy
  const lampCount = Math.min(small ? 28 : 72, lightPositions.length);
  const dots = new T.InstancedMesh(orb, luminous('#ffffff'), lampCount);
  const dummy = new T.Object3D();
  const co = new T.Color();
  const bulbs = [];
  const sparks = [];
  const lampTints = ['#ffe3ad', '#ffd796', '#fff0ca', '#ffdba0'];
  for (let i = 0; i < lampCount; i++) {
    const pt = lightPositions[Math.floor((i * lightPositions.length) / lampCount)];
    dummy.position.copy(pt);
    dummy.scale.setScalar(0.015 + rand() * 0.008);
    dummy.updateMatrix();
    dots.setMatrixAt(i, dummy.matrix);
    bulbs.push({
      height: pt.y,
      phase: rand() * TAU,
      tint: new T.Color(lampTints[i % 4]),
      strength: 1.35 + rand() * 1.1,
    });
    co.copy(bulbs[i].tint).multiplyScalar(bulbs[i].strength);
    dots.setColorAt(i, co);
    if (i % (small ? 7 : 5) === 0) {
      const spr = sparkle(tree, pt.toArray(), 0.22 + rand() * 0.14, 0.42, '#ffe3ad');
      sparks.push({ spr, phase: rand() * TAU });
    }
  }
  dots.instanceColor.setUsage(T.DynamicDrawUsage);
  dots.computeBoundingSphere();
  tree.add(dots);

  const accent = small ? null : new T.PointLight('#ffe0ae', 3.4, 3.6, 2);
  if (accent) {
    accent.position.set(0.18, 2.35, 0.25);
    tree.add(accent);
  }

  let wave = -5;
  let last = -1;
  let rustleAt = -5;

  return {
    tree,
    star,
    trim: null,
    accent,
    hangings: [],
    bells: [],
    dropBells() {
      return false;
    },
    resetBells() {
      return false;
    },
    chime(_index, time) {
      wave = time;
      rustleAt = time;
    },
    update(t, _dt, _zero, _impact, lit = 1) {
      const rustle = t - rustleAt;
      if (!small) {
        // Gentle breeze sway + tap rustle
        const sway = Math.sin(t * 0.85) * 0.006;
        const burst = rustle < 1.6 ? Math.sin(rustle * 11) * Math.exp(-rustle * 3.1) * 0.032 : 0;
        tree.rotation.z = sway + burst;
      }
      if ((!small || lit < 1 || dots.userData.dim) && t - last > 1 / 30) {
        dots.userData.dim = lit < 1;
        last = t;
        bulbs.forEach((b, i) => {
          const scan = t - wave;
          const ping = scan < 1.6 ? Math.exp(-Math.pow((b.height - 1.5 - scan * 1.9) * 2.5, 2)) : 0;
          co.copy(b.tint).multiplyScalar(
            b.strength * (0.9 + 0.12 * Math.sin(t * 1.9 + b.phase)) + ping * 2.8,
          );
          co.multiplyScalar(T.MathUtils.clamp((lit * 4.2 + b.height - 3.4) * 2.0, 0, 1));
          dots.setColorAt(i, co);
        });
        dots.instanceColor.needsUpdate = true;
        for (const { spr, phase } of sparks) {
          spr.visible = lit > 0.15;
          spr.material.opacity = lit * (0.36 + 0.11 * Math.sin(phase + t * 2.1));
        }
        if (accent) accent.intensity = lit * (3.2 + Math.sin(t * 0.8) * 0.18);
      }
    },
  };
}
