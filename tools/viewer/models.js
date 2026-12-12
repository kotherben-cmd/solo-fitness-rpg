import * as THREE from 'three';

const PI = Math.PI;
export function makeCtx(accentHex) {
  const accent = new THREE.Color(accentHex);
  const M = (o) => new THREE.MeshStandardMaterial(o);
  return {
    accent,
    steel: M({ color: 0xa3afcc, metalness: 1, roughness: 0.24 }),
    steel2: M({ color: 0x8c96b4, metalness: 1, roughness: 0.32 }),
    dark: M({ color: 0x151a3f, metalness: 0.9, roughness: 0.34 }),
    gold: M({ color: 0xe0b85c, metalness: 1, roughness: 0.26 }),
    leather: M({ color: 0x5a3f2c, metalness: 0.05, roughness: 0.82 }),
    cloth: M({ color: 0x1a2064, metalness: 0.1, roughness: 0.72 }),
    fur: M({ color: 0x77809c, metalness: 0, roughness: 0.95 }),
    bone: M({ color: 0xb4bbcf, metalness: 0.05, roughness: 0.6 }),
    stone: M({ color: 0x6d7388, metalness: 0.3, roughness: 0.8 }),
    glow: M({ color: accent.clone().multiplyScalar(0.8), emissive: accent, emissiveIntensity: 1.9, metalness: 0.2, roughness: 0.25 }),
    glass: M({ color: accent, emissive: accent, emissiveIntensity: 0.9, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.72 }),
  };
}

const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const ext = (shape, depth, bevel = 0.7) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 18 });
  g.translate(0, 0, -depth / 2); return g;
};
const mesh = (geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); return m; };
const cyl = (r1, r2, h, seg = 20) => new THREE.CylinderGeometry(r2, r1, h, seg);
const sph = (r) => new THREE.SphereGeometry(r, 28, 20);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cone = (r, h, seg = 12) => new THREE.ConeGeometry(r, h, seg);
const tor = (r, t, arc = PI * 2) => new THREE.TorusGeometry(r, t, 14, 56, arc);
const lathe = (pts, seg = 56) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const G = (...c) => { const g = new THREE.Group(); c.forEach((x) => x && g.add(x)); return g; };
const rings = (mat, r, ys, t = 0.55) => ys.map((y) => mesh(tor(r, t), mat, [0, y, 0], [PI / 2, 0, 0]));

function grip(c, y0, len) {
  return G(mesh(cyl(2.1, 2.1, len), c.leather, [0, y0 - len / 2, 0]), ...rings(c.gold, 2.3, [y0 - 1, y0 - len / 3, y0 - (2 * len) / 3, y0 - len + 1]));
}

// ---------------- weapons ----------------
function sword(c) {
  const blade = mesh(ext(poly([[-4.2, 0], [4.2, 0], [4.6, 54], [0, 74], [-4.6, 54]]), 2.2, 0.7), c.steel);
  const fuller = mesh(box(1.3, 46, 3.4), c.dark, [0, 28, 0]);
  const edge = mesh(box(0.5, 44, 3.9), c.glow, [0, 28, 0]);
  const guard = mesh(ext(poly([[-17, 1], [-12, 5.5], [-4, 4], [4, 4], [12, 5.5], [17, 1], [11, -3.5], [0, -2.5], [-11, -3.5]]), 4.5, 0.8), c.dark);
  const trim = mesh(ext(poly([[-12, 2], [-4, 2.6], [4, 2.6], [12, 2], [4, 0], [-4, 0]]), 5.4, 0.3), c.gold);
  return G(blade, fuller, edge, guard, trim, grip(c, -3, 15), mesh(sph(3.8), c.glow, [0, -20, 0]), mesh(cyl(3.2, 2.4, 2), c.gold, [0, -17.2, 0]));
}
function fang(c) {
  const s = new THREE.Shape(); s.moveTo(-4, 0); s.lineTo(4, 0); s.quadraticCurveTo(14, 30, -3, 70); s.quadraticCurveTo(3, 32, -4, 0);
  const inlay = new THREE.Shape(); inlay.moveTo(-1.2, 8); inlay.quadraticCurveTo(5.5, 28, -0.6, 54); inlay.quadraticCurveTo(1.6, 30, -1.2, 8);
  const serr = []; for (let i = 0; i < 6; i++) serr.push(mesh(cone(1.3, 4, 5), c.steel, [8 + i * 0.1 - i * 0.4, 14 + i * 7, 0], [0, 0, -PI / 2 - 0.2]));
  return G(mesh(ext(s, 2.4, 0.7), c.steel), mesh(ext(inlay, 2.9, 0.2), c.glow), ...serr,
    mesh(sph(4), c.gold, [0, -1, 0]), mesh(tor(5, 1.1, PI), c.dark, [0, 0, 0], [0, 0, PI]), grip(c, -3, 13), mesh(cone(3.2, 6), c.glow, [0, -20, 0], [PI, 0, 0]));
}
function mace(c) {
  const spikes = [];
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; spikes.push(mesh(cone(2.6, 9), c.steel2, [Math.cos(a) * 12, 66, Math.sin(a) * 12], [Math.sin(a) * PI / 2, 0, -Math.cos(a) * PI / 2])); }
  for (const s of [1, -1]) spikes.push(mesh(cone(2.8, 10), c.steel2, [0, 66 + s * 12, 0], [s < 0 ? PI : 0, 0, 0]));
  return G(mesh(cyl(2, 2, 78), c.dark, [0, 25, 0]), ...rings(c.gold, 2.4, [-8, 4, 20, 56], 0.7), mesh(sph(11), c.steel, [0, 66, 0]), mesh(tor(11.6, 1.3), c.glow, [0, 66, 0], [PI / 2, 0, 0]), mesh(tor(11.6, 1.1), c.glow, [0, 66, 0], [0, PI / 2, 0]), ...spikes, mesh(sph(3.5), c.glow, [0, -16, 0]));
}
function spear(c) {
  const head = new THREE.Shape(); head.moveTo(0, 0); head.quadraticCurveTo(10, 14, 0, 44); head.quadraticCurveTo(-10, 14, 0, 0);
  const core = new THREE.Shape(); core.moveTo(0, 6); core.quadraticCurveTo(4.5, 16, 0, 34); core.quadraticCurveTo(-4.5, 16, 0, 6);
  return G(mesh(cyl(1.7, 1.7, 100), c.leather, [0, 10, 0]), mesh(ext(head, 2.4, 0.6), c.steel, [0, 60, 0]), mesh(ext(core, 3, 0.2), c.glow, [0, 60, 0]),
    mesh(cyl(3.4, 2.2, 6), c.gold, [0, 58, 0]), mesh(ext(poly([[-9, 0], [-2, 2.5], [2, 2.5], [9, 0], [3, -3], [-3, -3]]), 2.4, 0.5), c.dark, [0, 60, 0]),
    ...rings(c.gold, 2, [20, 36, 48], 0.8), mesh(cone(2.4, 8), c.dark, [0, -42, 0], [PI, 0, 0]),
    ...[0, 1, 2, 3].map((i) => mesh(cone(1.3, 12), c.glow, [Math.cos(i * 1.57) * 2.8, 40, Math.sin(i * 1.57) * 2.8], [Math.sin(i * 1.57) * 0.5 + PI, 0, -Math.cos(i * 1.57) * 0.5])));
}
function scythe(c) {
  const b = new THREE.Shape(); b.moveTo(0, 0); b.quadraticCurveTo(34, 8, 46, -30); b.quadraticCurveTo(26, -6, 0, -9); b.closePath();
  const e = new THREE.Shape(); e.moveTo(6, -1); e.quadraticCurveTo(32, 6, 42, -26); e.quadraticCurveTo(30, -4, 6, -3); e.closePath();
  return G(mesh(cyl(1.9, 1.9, 100), c.dark, [0, 0, 0]), mesh(ext(b, 2.2, 0.6), c.steel, [-2, 48, 0]), mesh(ext(e, 2.8, 0.2), c.glow, [-2, 48, 0]),
    mesh(sph(3.4), c.gold, [0, 49, 0]), ...rings(c.gold, 2.2, [-30, -10, 30], 0.7), mesh(cone(2.2, 9), c.steel2, [0, -54, 0], [PI, 0, 0]));
}

// ---------------- armor ----------------
function chest(c, mat, o = {}) {
  const prof = o.profile || [[0.1, -30], [11, -30], [13.5, -18], [13, -6], [15.5, 10], [16, 22], [10, 30], [7, 33]];
  const body = mesh(lathe(prof), mat, [0, 0, 0], [0, 0, 0], [1.3, 1, 0.62]);
  const p = [1, -1].map((s) => mesh(sph(9), o.padMat || mat, [s * 25, 23, 0], [0, 0, 0.45 * s], [1.15, 0.6, 0.95]));
  const belt = mesh(tor(13.6, 2.2), c.dark, [0, -19, 0], [PI / 2, 0, 0], [1.3, 0.62, 1]);
  const buckle = mesh(box(6, 5, 3), c.gold, [0, -19, 8.8]);
  return G(body, ...p, belt, buckle);
}
function armorAsh(c) {
  const g = chest(c, c.steel2); [-8, 4, 16].forEach((y) => g.add(mesh(tor(14.2 + y * 0.08, 0.9), c.steel, [0, y, 0], [PI / 2, 0, 0], [1.3, 0.62, 1])));
  g.add(mesh(new THREE.OctahedronGeometry(5), c.glow, [0, 6, 10], [0, 0, 0], [1, 1.2, 0.6]));
  [1, -1].forEach((s) => g.add(mesh(cone(3, 9), c.dark, [s * 28, 33, 0], [0, 0, -s * 0.9])));
  return g;
}
function armorWolf(c) {
  const g = chest(c, c.steel2); g.add(mesh(ext(poly([[-10, -14], [10, -14], [13, 10], [0, 18], [-13, 10]]), 3, 1), c.steel, [0, 6, 8.2]));
  for (let i = 0; i < 22; i++) { const a = (i / 22) * PI * 2; g.add(mesh(cone(2.8, 11, 6), c.fur, [Math.cos(a) * 11, 32 + Math.sin(i * 2) * 2, Math.sin(a) * 7], [Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7])); }
  [1, -1].forEach((s) => { for (let k = 0; k < 5; k++) g.add(mesh(cone(2.8, 10, 6), c.fur, [s * (22 + k * 2.5), 29 - k * 0.5, (k - 2) * 3], [0, 0, -s * 1.1])); });
  g.add(mesh(sph(2.6), c.glow, [0, 8, 11]));
  return g;
}
function armorRune(c) {
  const g = chest(c, c.cloth, { profile: [[0.1, -38], [17, -38], [15, -22], [12.5, -10], [14, 4], [15.5, 14], [15, 26], [10, 30], [7, 33]], padMat: c.dark });
  const line = (x, y, w, h, r) => mesh(box(w, h, 1.2), c.glow, [x, y, 9.4], [0, 0, r]);
  g.add(line(0, 6, 1.6, 30, 0), line(-6, 12, 1.4, 14, 0.6), line(6, 12, 1.4, 14, -0.6), line(0, -26, 22, 1.4, 0), mesh(new THREE.OctahedronGeometry(3.4), c.glow, [0, 18, 9.6], [0, 0, 0], [1, 1.3, 0.5]));
  return g;
}
function armorIron(c) {
  const g = chest(c, c.steel2); [-14, -2, 10, 22].forEach((y, i) => g.add(mesh(box(24 - i * 1, 8.6, 4), c.steel, [0, y, 8.2])));
  for (const x of [-12, 12]) for (const y of [-14, -2, 10, 22]) g.add(mesh(sph(1.1), c.glow, [x, y, 10.4]));
  [1, -1].forEach((s) => { g.add(mesh(box(16, 3, 14), c.steel, [s * 25, 30, 0], [0, 0, s * 0.4])); g.add(mesh(cone(2.8, 9), c.dark, [s * 30, 36, 0])); });
  return g;
}
function armorMoon(c) {
  const g = chest(c, c.cloth, { profile: [[0.1, -36], [19, -36], [15, -22], [12, -8], [14, 6], [15.5, 14], [15, 26], [10, 30], [7, 33]], padMat: c.cloth });
  g.add(mesh(tor(7, 1.6, 4.4), c.glow, [0, 10, 9.4], [0, 0, 0.9], [1, 1, 0.6]), mesh(tor(21, 0.9), c.gold, [0, -34, 0], [PI / 2, 0, 0], [1, 0.62, 1]));
  [1, -1].forEach((s) => g.add(mesh(cone(5, 24), c.cloth, [s * 25, 12, 0], [0, 0, s * 0.35])));
  g.add(mesh(sph(2.2), c.glow, [0, 22, 9.2]));
  return g;
}

// ---------------- helmets ----------------
function dome(c, mat, h = 20) { return mesh(lathe([[0.1, -14], [10.5, -14], [15, -6], [16, 6], [12.5, h - 3], [0.1, h]]), mat); }
function helmFalcon(c) {
  const g = G(dome(c, c.steel), mesh(box(3, 16, 3), c.steel2, [0, -2, 15.2]), mesh(box(20, 3.2, 3), c.glow, [0, 3, 14.2]), mesh(ext(poly([[0, 0], [3, 8], [0, 18], [-3, 8]]), 2, 0.5), c.gold, [0, 20, 0], [0, 0, 0]));
  [1, -1].forEach((s) => g.add(mesh(ext(poly([[0, 0], [14, 6], [30, 16], [24, 8], [32, 4], [22, 0], [26, -6], [12, -3]]), 2.2, 0.6), c.steel2, [s * 14, 4, 0], [0, s > 0 ? 0 : PI, 0], [1, 1, 1]), mesh(ext(poly([[2, 1], [14, 4], [26, 10], [14, 1]]), 2.8, 0.2), c.glow, [s * 14, 4, 0], [0, s > 0 ? 0 : PI, 0])));
  return g;
}
function helmSkull(c) {
  const eyes = [1, -1].flatMap((s) => [mesh(sph(3.6), c.dark, [s * 5.6, 1, 11.5], [0, 0, 0], [1, 1.2, 0.8]), mesh(sph(1.5), c.glow, [s * 5.6, 1, 13])]);
  const teeth = [-4.5, -1.5, 1.5, 4.5].map((x) => mesh(box(2, 4, 2), c.bone, [x, -17, 9]));
  return G(mesh(sph(14), c.bone, [0, 4, 0], [0, 0, 0], [1, 1.04, 1]), mesh(cyl(7, 9, 9, 12), c.bone, [0, -11, 3]), ...eyes, ...teeth, mesh(cone(2.2, 5, 4), c.dark, [0, -4, 13], [PI, 0, 0]), mesh(tor(14.4, 1.5), c.gold, [0, 12, 0], [PI / 2, 0, 0]), mesh(new THREE.OctahedronGeometry(2.8), c.glow, [0, 12, 14.4]));
}
function helmCrown(c) {
  const band = mesh(new THREE.CylinderGeometry(15, 13.5, 10, 40, 1, true), c.steel, [0, 0, 0]); band.material = c.steel.clone(); band.material.side = THREE.DoubleSide;
  const sp = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2, big = i % 2 === 0; sp.push(mesh(cone(2.8, big ? 17 : 11, 6), c.gold, [Math.cos(a) * 14, 5 + (big ? 8 : 5), Math.sin(a) * 14]), mesh(sph(big ? 2.5 : 1.8), c.glow, [Math.cos(a) * 14, 5 + (big ? 17 : 11), Math.sin(a) * 14])); }
  return G(band, mesh(tor(14.2, 1.3), c.gold, [0, -5, 0], [PI / 2, 0, 0]), mesh(tor(14.2, 1.3), c.gold, [0, 5, 0], [PI / 2, 0, 0]), ...sp, mesh(new THREE.OctahedronGeometry(3.6), c.glow, [0, 0, 14.6], [0, 0, 0], [1, 1.4, 0.7]));
}
function helmStorm(c) {
  const hood = mesh(lathe([[0.1, -16], [13.5, -16], [16, -4], [15.5, 8], [11, 20], [0.1, 24]]), c.steel2);
  const visor = mesh(box(24, 5, 10), c.dark, [0, 0, 11], [0.0, 0, 0]);
  const fin = mesh(ext(poly([[0, 0], [-16, 6], [-24, 20], [-6, 12], [4, 24], [6, 10], [14, 4]]), 2.2, 0.5), c.steel, [0, 18, 0], [0, PI / 2, 0], [1, 1, 1]);
  const wing = (s) => mesh(ext(poly([[0, 0], [-4, 10], [-12, 20], [-6, 6], [-14, 4], [-4, -4]]), 2, 0.4), c.steel, [s * 16, -2, 0], [0, s * PI / 2 * 0.2, s * 0.2], [s, 1, 1]);
  return G(hood, mesh(box(21, 2.2, 3), c.glow, [0, 0.4, 16.2]), visor, fin, wing(1), wing(-1), ...rings(c.gold, 15.6, [-14], 1));
}
function helmMask(c) {
  const face = ext(poly([[-17, 18], [0, 24], [17, 18], [15, -4], [9, -16], [0, -20], [-9, -16], [-15, -4]]), 5, 1);
  const eye = (s) => mesh(ext(poly([[s * 3, 4], [s * 13, 8], [s * 12, 1], [s * 5, -1]]), 2, 0.2), c.glow, [0, 0, 3.4]);
  return G(mesh(face, c.steel, [0, 0, 0]), eye(1), eye(-1), mesh(box(3, 30, 2), c.dark, [0, 2, 3.5]), mesh(box(14, 2, 2), c.dark, [0, -12, 3.5]), mesh(cone(2.5, 8, 4), c.gold, [0, 27, 0]), ...[1, -1].map((s) => mesh(box(2, 14, 2), c.gold, [s * 14, 6, 3.5], [0, 0, s * 0.15])));
}

// ---------------- boots ----------------
function bootBase(c, mat) {
  const shaft = mesh(lathe([[0.1, 2], [8.6, 2], [9.6, 14], [8.6, 30], [9.8, 41], [7.6, 41.5], [7.4, 40], [0.1, 40]]), mat, [0, 0, -4], [0, 0, 0], [1, 1, 1.12]);
  const foot = mesh(sph(10), mat, [0, 7.5, 4], [0, 0, 0], [1.02, 0.66, 1.85]);
  const sole = mesh(sph(10), c.dark, [0, -1.5, 6], [0, 0, 0], [1.08, 0.2, 2.0]);
  const heel = mesh(box(17, 5, 9), c.dark, [0, -2, -8]);
  const cuff = mesh(tor(9.1, 1.5), c.dark, [0, 41, -4], [PI / 2, 0, 0], [1, 1.12, 1]);
  return G(shaft, foot, sole, heel, cuff);
}
function bootWind(c) { const g = bootBase(c, c.steel); [1, -1].forEach((s) => g.add(mesh(ext(poly([[0, 0], [-12, 10], [-26, 22], [-16, 16], [-22, 8], [-10, 5]]), 2, 0.5), c.steel2, [s * 10, 22, -4], [0, s > 0 ? PI / 2 : -PI / 2, 0]), mesh(ext(poly([[-2, 1], [-12, 9], [-22, 18], [-10, 8]]), 2.6, 0.2), c.glow, [s * 10, 22, -4], [0, s > 0 ? PI / 2 : -PI / 2, 0]))); g.add(mesh(tor(9.5, 1.2), c.gold, [0, 32, 0], [PI / 2, 0, 0])); return g; }
function bootDust(c) { const g = bootBase(c, c.leather); [14, 24, 34].forEach((y) => g.add(mesh(tor(9.6, 1.1), c.gold, [0, y, -4], [PI / 2, 0, 0], [1, 1.12, 1]))); g.add(mesh(box(4, 5, 1), c.gold, [0, 24, 6.8]), mesh(sph(1.8), c.glow, [0, 24, 8])); return g; }
function bootShadow(c) { const g = bootBase(c, c.dark); for (let i = 0; i < 9; i++) g.add(mesh(sph(1.6 + (i % 3) * 0.5), c.glow, [Math.sin(i * 2.3) * 5, 2 + i * 2.2, -13 - i * 2.4])); g.add(mesh(tor(9.6, 0.9), c.glow, [0, 38, 0], [PI / 2, 0, 0]), mesh(tor(9.6, 0.9), c.glow, [0, 18, 0], [PI / 2, 0, 0])); return g; }
function bootRock(c) { const g = bootBase(c, c.steel2); [[0, 2, 24], [6, 2, 20], [-6, 2, 20]].forEach(([x, y, z]) => g.add(mesh(new THREE.DodecahedronGeometry(6), c.stone, [x, y, z - 6], [0.3, 0.5, 0.2]))); [0, 1].forEach((i) => g.add(mesh(new THREE.DodecahedronGeometry(4.6), c.stone, [i ? 8 : -8, 34, 0], [0.5, 0.2, 0.1]))); g.add(mesh(sph(2.4), c.glow, [0, 24, 10.2])); return g; }
function bootMist(c) { const g = bootBase(c, c.bone); g.add(mesh(tor(14, 1.8), c.glass, [0, -8, 4], [PI / 2, 0, 0], [1.2, 1.3, 1]), mesh(tor(18, 1.2), c.glass, [0, -10, 4], [PI / 2, 0, 0], [1.2, 1.3, 1]), mesh(tor(9.4, 1), c.glow, [0, 40, 0], [PI / 2, 0, 0])); return g; }

// ---------------- rings ----------------
function band(c, t = 2.8, mat) { return mesh(tor(14, t), mat || c.gold); }
function ringGlut(c) { const cl = [0, 1, 2, 3].map((i) => mesh(cone(1.3, 7, 5), c.gold, [Math.cos(i * 1.57 + 0.78) * 5.6, 14 + 4, Math.sin(i * 1.57 + 0.78) * 5.6], [Math.sin(i * 1.57 + 0.78) * 0.45, 0, -Math.cos(i * 1.57 + 0.78) * 0.45])); return G(band(c), mesh(cyl(7, 5, 4), c.gold, [0, 15, 0]), ...cl, mesh(new THREE.OctahedronGeometry(7), c.glow, [0, 22, 0], [0, 0.5, 0], [1, 1.35, 1])); }
function ringEndure(c) { const notch = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; notch.push(mesh(box(2.2, 2, 7), c.dark, [Math.cos(a) * 14, Math.sin(a) * 14, 0], [0, 0, a])); } return G(band(c, 3.6, c.steel), ...notch, mesh(sph(4.6), c.glow, [0, 17.5, 0]), mesh(tor(5.8, 0.8), c.gold, [0, 17.5, 0])); }
function ringGuard(c) { return G(band(c, 2.8, c.steel2), mesh(cyl(9, 9, 4, 6), c.dark, [0, 18, 0], [PI / 2, 0, 0]), mesh(sph(6.4), c.bone, [0, 18, 2.2], [0, 0, 0], [1, 0.8, 0.5]), mesh(sph(3.2), c.glow, [0, 18, 4.4], [0, 0, 0], [1, 1, 0.5])); }
function ringMoon(c) { const pr = [0, 1, 2, 3].map((i) => mesh(cone(1, 7, 4), c.gold, [Math.cos(i * 1.57 + 0.78) * 7, 19, Math.sin(i * 1.57 + 0.78) * 7], [0, 0, 0])); return G(band(c, 2.4, c.gold), mesh(sph(7), c.bone, [0, 21, 0]), mesh(tor(3.6, 0.9, 4.2), c.glow, [0, 21, 6.4], [0, 0, 0.6]), ...pr); }
function ringRune(c) { const ticks = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; ticks.push(mesh(box(1.4, 4.6, 1.2), c.glow, [Math.cos(a) * 14, Math.sin(a) * 14, 5.2], [0, 0, a + PI / 2])); } return G(mesh(tor(14, 5.4), c.dark), mesh(tor(14, 5.6), c.steel2, [0, 0, 0], [0, 0, 0], [1, 1, 0.3]), ...ticks, mesh(tor(14, 1), c.glow, [0, 0, 5.4])); }

// ---------------- market ----------------
function crate(c, lvl) {
  const g = G(mesh(box(36, 24, 26), c.leather, [0, 0, 0]), mesh(box(38, 5, 28), c.dark, [0, 14, 0]), mesh(box(38, 3, 28), c.gold, [0, -11, 0]), mesh(box(8, 3, 28.4), c.gold, [-11, 3, 0]), mesh(box(8, 3, 28.4), c.gold, [11, 3, 0]), mesh(box(8, 26, 28.4), c.gold, [-11, 0, 0]), mesh(box(8, 26, 28.4), c.gold, [11, 0, 0]), mesh(box(7, 9, 2), c.glow, [0, 8, 13.6]));
  g.children[2].scale.set(1, 0.4, 1);
  for (let i = 0; i < lvl; i++) g.add(mesh(cone(2.4, 9, 5), c.glow, [-12 + i * 12, 22, 0]));
  return g;
}
function scroll(c) { return G(mesh(cyl(7, 7, 34), c.bone, [0, 0, 0], [0, 0, PI / 2]), mesh(cyl(8.5, 8.5, 3), c.gold, [-18, 0, 0], [0, 0, PI / 2]), mesh(cyl(8.5, 8.5, 3), c.gold, [18, 0, 0], [0, 0, PI / 2]), mesh(sph(5), c.glow, [0, 0, 7.5]), mesh(box(2, 10, 1), c.dark, [0, 0, 12], [0, 0, 0]), mesh(box(10, 2, 1), c.dark, [0, 0, 12])); }


// ---------------- rank emblem and portal ----------------
function letterTex(ch, hex) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d');
  x.font = '900 190px Orbitron, Rajdhani, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = hex; x.shadowBlur = 26; x.fillStyle = '#ffffff'; x.fillText(ch, 128, 138);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function emblem(c, letter) {
  const hexa = []; for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + PI / 6; hexa.push([Math.cos(a) * 28, Math.sin(a) * 28]); }
  const inner = []; for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + PI / 6; inner.push([Math.cos(a) * 21, Math.sin(a) * 21]); }
  const wing = (s) => mesh(ext(poly([[0, 0], [14, 6], [30, 22], [24, 6], [38, 8], [26, -4], [34, -14], [14, -8]]), 2.4, 0.6), c.steel, [s * 26, 0, -2], [0, 0, 0], [s, 1, 1]);
  const tex = letterTex(letter, '#' + c.accent.getHexString());
  const face = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: c.accent.clone().lerp(new THREE.Color(0xffffff), 0.55), depthWrite: false, toneMapped: false }));
  face.position.z = 7.1;
  return G(
    mesh(ext(poly(hexa), 6, 2.2), c.gold), mesh(ext(poly(inner), 3, 1), c.dark, [0, 0, 4.6]),
    mesh(tor(26, 1.3), c.glow, [0, 0, 7.4], [0, 0, 0]), wing(1), wing(-1), face,
    mesh(new THREE.OctahedronGeometry(3.4), c.glow, [0, 33, 2], [0, 0, 0], [1, 1.5, 0.6]),
  );
}
function portal(c) {
  const ticks = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; ticks.push(mesh(box(2.6, 5, 3), c.glow, [Math.cos(a) * 34, Math.sin(a) * 34, 0], [0, 0, a + PI / 2])); }
  const disc = (r, op, spin, z) => { const m = mesh(new THREE.RingGeometry(r * 0.35, r, 48, 1), new THREE.MeshBasicMaterial({ color: c.accent, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), [0, 0, z]); m.userData.spin = spin; return m; };
  const swirl = []; for (let k = 0; k < 5; k++) { const arm = mesh(new THREE.TorusGeometry(10 + k * 4.5, 1.1, 8, 40, PI * 1.25), c.glass, [0, 0, -0.5 - k * 0.4], [0, 0, k * 1.3]); arm.userData.spin = (k % 2 ? 1 : -1) * (0.5 + k * 0.25); swirl.push(arm); }
  const core = mesh(sph(6), c.glow, [0, 0, 0], [0, 0, 0], [1, 1, 0.6]); core.userData.pulse = 1;
  return G(
    mesh(tor(34, 5.2), c.steel2), mesh(tor(34, 5.4, PI * 2), c.dark, [0, 0, 0], [0, 0, 0], [1, 1, 0.45]), ...ticks,
    mesh(tor(28, 0.9), c.glow, [0, 0, 1]), mesh(box(14, 10, 8), c.dark, [0, -40, 0]), mesh(box(10, 3, 9), c.gold, [0, -36.5, 0]),
    mesh(cone(4, 14, 4), c.steel, [-26, 40, 0]), mesh(cone(4, 14, 4), c.steel, [26, 40, 0]),
    disc(30, 0.28, 0.4, -1), ...swirl, core,
  );
}

const BUILD = {
  Schattenklinge: sword, Frostzahn: fang, Donnerfaust: mace, Glutspeer: spear, Nachtsichel: scythe,
  Aschenpanzer: armorAsh, 'Wolfsfell-Harnisch': armorWolf, Runenwams: armorRune, Eisenhaut: armorIron, Mondgewand: armorMoon,
  Falkenhelm: helmFalcon, Schaedelreif: helmSkull, Dunkelkrone: helmCrown, Sturmhaube: helmStorm, Waechtermaske: helmMask,
  Windlaeufer: bootWind, Staubtreter: bootDust, Schattenschritt: bootShadow, Felsstampfer: bootRock, Nebelsohlen: bootMist,
  'Siegel der Glut': ringGlut, 'Band der Ausdauer': ringEndure, 'Ring des Waechters': ringGuard, 'Mondstein-Reif': ringMoon, Runenband: ringRune,
  crate_e: (c) => crate(c, 1), crate_d: (c) => crate(c, 2), crate_c: (c) => crate(c, 3), point: scroll, portal, rank_E: (c) => emblem(c, 'E'), rank_D: (c) => emblem(c, 'D'), rank_C: (c) => emblem(c, 'C'), rank_B: (c) => emblem(c, 'B'), rank_A: (c) => emblem(c, 'A'), rank_S: (c) => emblem(c, 'S'),
};
const FALLBACK = { weapon: 'Schattenklinge', armor: 'Eisenhaut', helmet: 'Dunkelkrone', boots: 'Staubtreter', ring: 'Mondstein-Reif' };
const TILT = { weapon: [0, 0, -0.32], armor: [0.08, 0, 0], helmet: [0.1, 0, 0], boots: [0, 0, 0], ring: [0, 0, 0] };

export function buildModel(key, slot, ctx) {
  const fn = BUILD[key] || BUILD[FALLBACK[slot] || 'Schattenklinge'];
  const g = fn(ctx);
  const tilt = TILT[slot] || [0, 0, 0];
  g.rotation.set(...tilt);
  return g;
}
export const HAS_MODEL = (k) => !!BUILD[k];
