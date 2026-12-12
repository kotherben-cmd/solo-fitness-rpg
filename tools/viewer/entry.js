import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { buildModel, makeCtx } from './models.js';
const TILT = { weapon: [0, 0, -0.32], armor: [0.08, 0, 0], helmet: [0.1, 0, 0], boots: [0, 0, 0], ring: [0, 0, 0] };
const b64 = (s) => { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };

const post = (m) => window.ReactNativeWebView && window.ReactNativeWebView.postMessage(m);
const BG = 0x070a24;

function dotTex() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#fff0'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

window.startViewer = async function (key, slot, hex, tier, glb) {
  try {
    const W = () => window.innerWidth, H = () => window.innerHeight;
    const canvas = document.getElementById('c');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W(), H());
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
    scene.environmentIntensity = 0.42;
    const cam = new THREE.PerspectiveCamera(30, W() / H(), 1, 1000);
    const ctx = makeCtx(hex);
    const accent = ctx.accent;

    scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x1a1040, 0.6));
    const keyL = new THREE.DirectionalLight(0xffffff, 1.5); keyL.position.set(50, 90, 110); scene.add(keyL);
    const rim = new THREE.PointLight(accent, 3000, 500); rim.position.set(-80, 30, -70); scene.add(rim);
    const under = new THREE.PointLight(accent, 1400, 300); under.position.set(0, -50, 40); scene.add(under);

    // model, normalised to ~70 units
    let model = null;
    if (glb) {
      try {
        let buf = b64(glb);
        const u8 = new Uint8Array(buf);
        if (u8[0] === 0x1f && u8[1] === 0x8b) buf = await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const gl = await new GLTFLoader().parseAsync(buf, '');
        model = new THREE.Group(); model.add(gl.scene);
        gl.scene.traverse((o) => { if (o.isMesh) { const n = o.material && o.material.name; if (n === 'glow') o.material = ctx.glow; else if (n === 'gem') o.material = ctx.glass; else if (o.material) { o.material.envMapIntensity = 1.0; } } });
        model.rotation.set(...(TILT[slot] || [0, 0, 0]));
        const wrap = new THREE.Group(); wrap.add(model); model = wrap;
      } catch (err) { model = null; }
    }
    if (!model) model = buildModel(key, slot, ctx);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
    const tall = size.y > size.x * 1.8 && size.y > size.z * 1.8; const k = (tall ? 94 : 68) / Math.max(size.x, size.y, size.z);
    const fit = new THREE.Group(); model.position.sub(ctr); fit.add(model); fit.scale.setScalar(k);
    const holder = new THREE.Group(); holder.add(fit); scene.add(holder);
    const half = (size.y * k) / 2;

    // display plinth
    const base = new THREE.Group(); base.position.y = -half - 9;
    base.add(new THREE.Mesh(new THREE.CylinderGeometry(24, 28, 3, 64), new THREE.MeshStandardMaterial({ color: 0x0d1238, metalness: 0.9, roughness: 0.35 })));
    const edge = new THREE.Mesh(new THREE.TorusGeometry(26.2, 0.7, 10, 80), ctx.glow); edge.rotation.x = PI2(); edge.position.y = 1.6; base.add(edge);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(22, 64), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.y = 1.7; base.add(disc);
    scene.add(base);
    let runeRing = null;
    if (tier >= 3) { runeRing = new THREE.Mesh(new THREE.TorusGeometry(33, 0.35, 6, 120), ctx.glow); runeRing.rotation.x = Math.PI / 2; runeRing.position.y = 3; base.add(runeRing); }
    if (tier >= 2) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(20, 28, 120, 40, 1, true), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.006 + tier * 0.003, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      beam.position.y = 58; base.add(beam);
    }

    cam.position.set(0, 4, 205); cam.lookAt(0, -4, 0);

    // particles
    const n = [0, 0, 14, 30, 50, 80][tier] || 0; let pts = null; const seeds = [];
    if (n) {
      for (let i = 0; i < n; i++) seeds.push({ a: Math.random() * 6.28, r: 24 + Math.random() * 28, y: Math.random() * 100, s: 0.15 + Math.random() * 0.5, v: 4 + Math.random() * 10 });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      pts = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex(), color: tier >= 5 ? 0xffffff : accent, size: 4.5, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
      scene.add(pts);
    }

    // post: bloom grows with rarity
    const composer = new EffectComposer(renderer);
    composer.setSize(W(), H());
    composer.addPass(new RenderPass(scene, cam));
    const bloom = new UnrealBloomPass(new THREE.Vector2(W(), H()), 0.18 + tier * 0.06, 0.45, 1.25);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    let rotY = 0.6, rotX = 0, velY = 0, dragging = false, lx = 0, ly = 0, idle = 0;
    const down = (x, y) => { dragging = true; lx = x; ly = y; idle = 0; };
    const move = (x, y) => { if (!dragging) return; velY = (x - lx) * 0.012; rotY += velY; rotX = Math.max(-0.6, Math.min(0.6, rotX + (y - ly) * 0.007)); lx = x; ly = y; };
    const up = () => { dragging = false; };
    canvas.addEventListener('touchstart', (e) => down(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    canvas.addEventListener('touchmove', (e) => move(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    canvas.addEventListener('touchend', up);
    canvas.addEventListener('mousedown', (e) => down(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => move(e.clientX, e.clientY)); window.addEventListener('mouseup', up);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock(); let first = true;
    const hsl = new THREE.Color();
    renderer.setAnimationLoop(() => {
      const t = clock.getElapsedTime();
      if (!dragging) { idle += 1; if (!reduce && idle > 50) { velY *= 0.95; rotY += 0.009 + velY; } rotX *= 0.96; }
      holder.rotation.y = rotY; holder.rotation.x = rotX; holder.position.y = Math.sin(t * 1.5) * 2.2;
      const pulse = 1 + Math.sin(t * (1.4 + tier * 0.4)) * 0.18;
      ctx.glow.emissiveIntensity = 1.9 * pulse;
      if (tier >= 5) { hsl.setHSL(0.82 + Math.sin(t * 0.5) * 0.12, 0.9, 0.55); ctx.glow.emissive.copy(hsl); ctx.glow.color.copy(hsl).multiplyScalar(0.8); under.color.copy(hsl); }
      rim.intensity = 3000 * (0.85 + 0.3 * Math.sin(t * 2));
      if (runeRing) runeRing.rotation.z = t * 0.5;
      if (!reduce) model.traverse((o) => { if (o.userData.spin) o.rotation.z += o.userData.spin * 0.016; if (o.userData.pulse) o.scale.setScalar(1 + Math.sin(t * 3) * 0.12); });
      edge.material.emissiveIntensity = 1.4 * pulse;
      if (pts) {
        const a = pts.geometry.attributes.position;
        for (let i = 0; i < seeds.length; i++) { const s = seeds[i]; const ang = s.a + t * s.s * (reduce ? 0 : 1); const y = ((s.y + t * s.v * (reduce ? 0 : 1)) % 110) - 40; a.setXYZ(i, Math.cos(ang) * s.r, y, Math.sin(ang) * s.r * 0.7); }
        a.needsUpdate = true;
      }
      composer.render();
      if (first) { first = false; post('ok'); }
    });
    window.addEventListener('resize', () => { renderer.setSize(W(), H()); composer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); });
  } catch (e) { post('fail:' + (e && e.message)); }
};
function PI2() { return Math.PI / 2; }
