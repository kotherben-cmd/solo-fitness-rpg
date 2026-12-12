import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const post = (m) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(m);

function halo(color) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, color + 'aa'); gr.addColorStop(0.5, color + '33'); gr.addColorStop(1, color + '00');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

window.startViewer = function (svgText, hex, tier) {
  try {
    const canvas = document.getElementById('c');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const cam = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 1, 1000);
    const accent = new THREE.Color(hex);
    scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x1a1040, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(60, 80, 120); scene.add(key);
    const rim = new THREE.PointLight(accent, 2800, 400); rim.position.set(-70, 20, -60); scene.add(rim);
    const front = new THREE.PointLight(accent, 1400, 400); front.position.set(0, -40, 90); scene.add(front);

    const clean = svgText.replace(/url\(#mt[0-9A-Fa-f]*\)/g, '#aeb9d8').replace(/url\(#pr\)/g, 'none');
    const data = new SVGLoader().parse(clean);
    const group = new THREE.Group();
    let z = 0;
    const glowMats = [];
    for (const path of data.paths) {
      const st = path.userData.style || {};
      const fill = st.fill, stroke = st.stroke;
      const hasFill = fill && fill !== 'none' && fill !== 'transparent';
      const op = (st.fillOpacity ?? 1) * (st.opacity ?? 1);
      if (hasFill && op < 0.2) continue;
      if (hasFill) {
        const col = new THREE.Color(fill);
        const isGlow = col.getHex() === accent.getHex();
        const lum = col.r * 0.3 + col.g * 0.59 + col.b * 0.11;
        const mat = new THREE.MeshStandardMaterial({
          color: isGlow ? accent.clone().multiplyScalar(0.8) : col, metalness: isGlow ? 0.2 : lum < 0.12 ? 0.75 : 0.92, roughness: isGlow ? 0.35 : lum < 0.12 ? 0.45 : 0.28,
          emissive: isGlow ? accent : new THREE.Color(0x000000), emissiveIntensity: isGlow ? 0.9 : 0, transparent: op < 1, opacity: op,
        });
        if (isGlow) glowMats.push(mat);
        const depth = isGlow ? 7 : 5;
        for (const shape of SVGLoader.createShapes(path)) {
          const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 1.4, bevelSize: 0.9, bevelSegments: 4, curveSegments: 14 });
          const m = new THREE.Mesh(geo, mat); m.position.z = z; group.add(m);
        }
        if (stroke && stroke !== 'none' && (st.strokeWidth || 0) > 0) {
          const smat = new THREE.MeshBasicMaterial({ color: new THREE.Color(stroke), transparent: true, opacity: 0.95, side: THREE.DoubleSide, toneMapped: false });
          for (const sp of path.subPaths) {
            const geo = SVGLoader.pointsToStroke(sp.getPoints(20), { strokeWidth: Math.max(1.1, st.strokeWidth * 0.8), strokeLineJoin: 'round', strokeLineCap: 'round', strokeMiterLimit: 4 });
            if (geo) { const m = new THREE.Mesh(geo, smat); m.position.z = z + depth + 1.7; group.add(m); }
          }
        }
        z += 0.9;
      } else if (stroke && stroke !== 'none') {
        const w = st.strokeWidth || 1;
        const col = new THREE.Color(stroke);
        const sop = (st.strokeOpacity ?? 1) * (st.opacity ?? 1);
        if (w >= 6) {
          // thick stroke-only ellipse (ring band) -> torus
          const pts = path.subPaths[0].getPoints(24);
          const bb = new THREE.Box2().setFromPoints(pts); const c = bb.getCenter(new THREE.Vector2()); const sz = bb.getSize(new THREE.Vector2());
          const tor = new THREE.Mesh(new THREE.TorusGeometry(Math.max(sz.x, sz.y) / 2, w / 2.2, 24, 64), new THREE.MeshStandardMaterial({ color: stroke === '#10163F' ? 0x10163f : 0xaeb9d8, metalness: 0.95, roughness: 0.25 }));
          tor.scale.set(sz.x / Math.max(sz.x, sz.y), sz.y / Math.max(sz.x, sz.y), 1); tor.position.set(c.x, c.y, z + 3); group.add(tor);
        } else if (sop > 0.25) {
          const mat = new THREE.MeshBasicMaterial({ color: col, transparent: sop < 1, opacity: sop, side: THREE.DoubleSide, toneMapped: false });
          for (const sp of path.subPaths) {
            const geo = SVGLoader.pointsToStroke(sp.getPoints(20), { strokeWidth: w, strokeLineJoin: 'round', strokeLineCap: 'round', strokeMiterLimit: 4 });
            if (geo) { const m = new THREE.Mesh(geo, mat); m.position.z = z + 6.2; group.add(m); }
          }
        }
      }
    }
    // center + flip y (svg is y-down)
    const box = new THREE.Box3().setFromObject(group); const ctr = box.getCenter(new THREE.Vector3()); const size = box.getSize(new THREE.Vector3());
    group.children.forEach((c) => c.position.sub(new THREE.Vector3(ctr.x, ctr.y, ctr.z)));
    const holder = new THREE.Group(); holder.add(group); group.scale.y = -1; scene.add(holder);
    const R = Math.max(size.x, size.y);
    cam.position.set(0, 0, R * 2.25);

    // rarity effects
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(hex), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: tier >= 2 ? 0.55 + tier * 0.08 : 0 }));
    sprite.scale.set(R * 1.9, R * 1.9, 1); sprite.position.z = -R * 0.4; scene.add(sprite);
    let pts = null;
    const n = tier >= 3 ? 30 + (tier - 3) * 45 : 0;
    if (n) {
      const arr = new Float32Array(n * 3); const seeds = [];
      for (let i = 0; i < n; i++) seeds.push({ a: Math.random() * 6.28, r: R * (0.65 + Math.random() * 0.5), y: (Math.random() - 0.5) * R * 1.2, s: 0.2 + Math.random() * 0.6 });
      const dot = document.createElement('canvas'); dot.width = dot.height = 32; const dg = dot.getContext('2d'); const dgr = dg.createRadialGradient(16, 16, 0, 16, 16, 16); dgr.addColorStop(0, '#fff'); dgr.addColorStop(1, '#fff0'); dg.fillStyle = dgr; dg.fillRect(0, 0, 32, 32);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      pts = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), color: tier >= 5 ? 0xffffff : accent, size: R * 0.06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      pts.userData.seeds = seeds; scene.add(pts);
    }

    let rotY = 0.5, rotX = 0, velY = 0, dragging = false, lx = 0, ly = 0, idle = 0;
    const down = (x, y) => { dragging = true; lx = x; ly = y; idle = 0; };
    const move = (x, y) => { if (!dragging) return; velY = (x - lx) * 0.012; rotY += velY; rotX = Math.max(-0.7, Math.min(0.7, rotX + (y - ly) * 0.008)); lx = x; ly = y; };
    const up = () => { dragging = false; };
    canvas.addEventListener('touchstart', (e) => down(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    canvas.addEventListener('touchmove', (e) => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    canvas.addEventListener('touchend', up); canvas.addEventListener('mousedown', (e) => down(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => move(e.clientX, e.clientY)); window.addEventListener('mouseup', up);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock(); let first = true;
    const hsl = {};
    renderer.setAnimationLoop(() => {
      const t = clock.getElapsedTime();
      if (!dragging) { idle += 1; if (!reduce && idle > 60) { velY *= 0.95; rotY += 0.008 + velY; } rotX *= 0.96; }
      holder.rotation.y = rotY; holder.rotation.x = rotX; holder.position.y = Math.sin(t * 1.6) * R * 0.012;
      const pulse = 1 + Math.sin(t * (1.5 + tier * 0.4)) * 0.2;
      glowMats.forEach((m) => { m.emissiveIntensity = 0.8 * pulse; if (tier >= 5) { m.emissive.setHSL((t * 0.12) % 1, 0.9, 0.55); } });
      rim.intensity = 2800 * (0.8 + 0.4 * Math.sin(t * 2));
      sprite.material.opacity = (tier >= 2 ? 0.5 + tier * 0.07 : 0) * (0.85 + 0.15 * Math.sin(t * 2.2));
      if (pts) {
        const a = pts.geometry.attributes.position; const s = pts.userData.seeds;
        for (let i = 0; i < s.length; i++) { const k = s[i]; const ang = k.a + t * k.s * (reduce ? 0 : 1); a.setXYZ(i, Math.cos(ang) * k.r, k.y + Math.sin(t * k.s * 2 + i) * R * 0.05, Math.sin(ang) * k.r * 0.6 - R * 0.2); }
        a.needsUpdate = true;
      }
      renderer.render(scene, cam);
      if (first) { first = false; post('ok'); }
    });
    window.addEventListener('resize', () => { renderer.setSize(window.innerWidth, window.innerHeight); cam.aspect = window.innerWidth / window.innerHeight; cam.updateProjectionMatrix(); });
  } catch (e) { post('fail:' + (e && e.message)); }
};
