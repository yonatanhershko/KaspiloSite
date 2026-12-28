// Shared 3D helpers: easing, keyframes, renderer setup, picking, clay materials.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const K = {
  primary: '#4A7C6F', secondary: '#A8C5B4', bg: '#F5F1E8', accent: '#E8A87C',
  text: '#2E3D38', danger: '#D64545', muted: '#EFEADF',
};
export const PALETTE = ['#5B9BD5', '#E8A87C', '#F2C94C', '#4A7C6F', '#9B8AD6', '#E07A8B', '#6FB7B0', '#B58A5A', '#8FBF6B'];

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export function easeOutBounce(x) {
  const n1 = 7.5625, d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
}
export const fmt = (n) => '₪' + Math.round(n).toLocaleString('en-US');

/** Interpolate keyframes {p, ...numbers} at progress p, eased between neighbours. */
export function keyframes(list, p) {
  if (p <= list[0].p) return { ...list[0] };
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i], b = list[i + 1];
    if (p <= b.p) {
      const t = easeInOut((p - a.p) / (b.p - a.p));
      const out = {};
      for (const k in a) out[k] = typeof a[k] === 'number' ? lerp(a[k], b[k], t) : a[k];
      return out;
    }
  }
  return { ...list[list.length - 1] };
}

export async function setup({ fov = 35, shadowSize = 12 } = {}) {
  await document.fonts.load('700 100px Rubik').catch(() => {});
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // drawn at the canvas's own (frozen) height, so a toolbar sliding in doesn't rescale the scene
  let H = canvas.clientHeight || innerHeight;
  const camera = new THREE.PerspectiveCamera(fov, innerWidth / H, 0.1, 200);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xe6dcc4, 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.0);
  sun.position.set(7, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -shadowSize, right: shadowSize, top: shadowSize, bottom: -shadowSize, near: 1, far: 60 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 9;
  sun.shadow.blurSamples = 16;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xdfeee6, 0.7); fill.position.set(-8, 4, 6); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffe2c8, 0.9); rim.position.set(-4, 6, -10); scene.add(rim);
  scene.environmentIntensity = 0.35;

  // view offset: sx < 0 pushes the scene to the left (text sits on the right in Hebrew)
  const view = { sx: 0, sy: 0 };
  function applyView() {
    const w = innerWidth, h = H;
    const mobile = w < 800;
    const sx = mobile ? 0 : view.sx, sy = mobile ? view.sy + 0.12 : view.sy;
    camera.setViewOffset(w, h, -sx * w, sy * h, w, h);
  }
  function resize() {
    H = canvas.clientHeight || innerHeight;
    renderer.setSize(innerWidth, H, false);
    camera.aspect = innerWidth / H;
    applyView();
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  const state = { p: 0, target: 0, mx: 0, my: 0, tmx: 0, tmy: 0, cx: 0, cy: 0, ndc: new THREE.Vector2(-9, -9), clicked: false };
  addEventListener('pointermove', (e) => {
    state.tmx = (e.clientX / innerWidth) * 2 - 1;
    state.tmy = -((e.clientY / H) * 2 - 1);
    state.cx = e.clientX; state.cy = e.clientY;
    state.ndc.set(state.tmx, state.tmy);
  });
  document.documentElement.addEventListener('pointerleave', () => state.ndc.set(-9, -9));
  addEventListener('click', (e) => { if (!e.target.closest('a, button, summary')) state.clicked = true; });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setupProgress(state);

  const clock = new THREE.Clock();
  function loop(cb) {
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      state.p += (state.target - state.p) * (1 - Math.exp(-dt * 5));
      state.mx += (state.tmx - state.mx) * (1 - Math.exp(-dt * 3.5));
      state.my += (state.tmy - state.my) * (1 - Math.exp(-dt * 3.5));
      cb(t, dt, state);
      state.clicked = false;
      applyView();
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });
  }
  return { renderer, scene, camera, sun, hemi, fill, rim, state, loop, reduce, view };
}

const raycaster = new THREE.Raycaster();
export function pick(camera, ndc, objects) {
  if (ndc.x < -2) return null;
  raycaster.setFromCamera(ndc, camera);
  return raycaster.intersectObjects(objects, true)[0] || null;
}
export function tagged(obj, key) {
  while (obj) { if (obj.userData && obj.userData[key] !== undefined) return obj; obj = obj.parent; }
  return null;
}

export function tooltip(state) {
  const el = document.getElementById('tip');
  let on = false;
  return {
    show(html) {
      if (el.innerHTML !== html) el.innerHTML = html;
      el.style.left = state.cx + 'px'; el.style.top = state.cy + 'px';
      if (!on) { el.classList.add('show'); on = true; }
      document.body.style.cursor = 'pointer';
    },
    hide() { if (on) { el.classList.remove('show'); on = false; document.body.style.cursor = ''; } },
  };
}

function setupProgress(state) {
  const box = document.querySelector('.progress');
  const hud = document.querySelector('.hud');
  const n = document.querySelectorAll('section').length;
  if (box) box.innerHTML = '<i></i>'.repeat(n);
  addEventListener('scroll', () => {
    if (hud) hud.style.opacity = scrollY > 40 ? 0 : 1;
    if (!box) return;
    const i = Math.round(state.target * (n - 1));
    [...box.children].forEach((d, j) => d.classList.toggle('on', j === i));
  }, { passive: true });
  dispatchEvent(new Event('scroll'));
}

/* ---------- shared 3D pieces ---------- */
let coinMats;
export function coinMaterials() {
  if (coinMats) return coinMats;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(100, 90, 10, 128, 128, 140);
  grad.addColorStop(0, '#FBE08A'); grad.addColorStop(1, '#E9B843');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#D29E2C'; g.lineWidth = 12;
  g.beginPath(); g.arc(128, 128, 104, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#C38C1F'; g.font = '700 128px Rubik, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('₪', 128, 136);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const cap = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.7, roughness: 0.3 });
  const side = new THREE.MeshStandardMaterial({ color: '#E3B13E', metalness: 0.8, roughness: 0.35 });
  coinMats = [side, cap, cap];
  return coinMats;
}
export const coinGeometry = (r = 0.3, h = 0.075) => new THREE.CylinderGeometry(r, r, h, 40);

export function shadowGround(scene, y = 0, size = 60, opacity = 0.13) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ opacity }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true;
  scene.add(m);
  return m;
}

/** Slowly drifting leaves around the scene. */
export function leaves(scene, { count = 36, spread = 18, height = 10, center = new THREE.Vector3() } = {}) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5); s.quadraticCurveTo(0.42, 0, 0, 0.5); s.quadraticCurveTo(-0.42, 0, 0, -0.5);
  const geo = new THREE.ShapeGeometry(s, 10);
  const mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const greens = ['#4A7C6F', '#A8C5B4', '#7FB39C', '#CFE0D3'].map((c) => new THREE.Color(c));
  const data = [];
  for (let i = 0; i < count; i++) {
    data.push({
      x: (Math.random() - 0.5) * spread, y: Math.random() * height, z: (Math.random() - 0.5) * spread * 0.6 - 2,
      s: 0.25 + Math.random() * 0.35, sp: 0.15 + Math.random() * 0.25, ph: Math.random() * 10, rs: 0.3 + Math.random() * 0.6,
    });
    mesh.setColorAt(i, greens[i % greens.length]);
  }
  scene.add(mesh);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  return (t) => {
    for (let i = 0; i < count; i++) {
      const d = data[i];
      const y = ((d.y - t * d.sp) % height + height) % height - height * 0.3;
      v.set(center.x + d.x + Math.sin(t * 0.5 + d.ph) * 0.8, center.y + y, center.z + d.z);
      e.set(Math.sin(t * d.rs + d.ph) * 1.2, t * d.rs * 0.6 + d.ph, Math.cos(t * d.rs + d.ph));
      q.setFromEuler(e); sc.setScalar(d.s);
      mesh.setMatrixAt(i, m4.compose(v, q, sc));
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
}

export function textSprite(lines, { w = 512, h = 256, scale = 1 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(scale * (w / h), scale, 1);
  sprite.userData.draw = (fn) => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); fn(g, w, h); tex.needsUpdate = true; };
  if (lines) sprite.userData.draw(lines);
  return sprite;
}

/* ---------- clay look ---------- */
export function clay(color, o = {}) {
  return new THREE.MeshPhysicalMaterial({
    color, roughness: 0.82, metalness: 0, sheen: 0.5, sheenRoughness: 0.8,
    sheenColor: new THREE.Color('#ffffff'), clearcoat: 0.08, clearcoatRoughness: 0.6, ...o,
  });
}
