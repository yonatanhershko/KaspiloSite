// Developers page: the open wallet with the stack labelled around it.
import { setup, seg, easeOutBack, easeInOut, pick, tooltip, shadowGround, textSprite, leaves } from './core.js';
import * as THREE from 'three';
import { WP, logoWallet } from './wallet3d.js';

const RTL = document.documentElement.dir === 'rtl';
const MX = RTL ? 1 : -1; // English mirrors the stage: text on the left, scene on the right
const TEXT = {
  he: {
    cards: ['עסק', 'אישי', 'משפחה'], wallet: 'הארנק של כספילו', spin: 'לחצו כדי לסובב',
  },
  en: {
    cards: ['Business', 'Personal', 'Family'], wallet: 'The Kaspilo wallet', spin: 'Click to spin',
  },
}[RTL ? 'he' : 'en'];

const INK = {
  light: { card: 'rgba(255,255,255,.96)', ink: '#2E3D38', sub: '#485751' },
  dark: { card: 'rgba(34,51,44,.96)', ink: '#EDE8DC', sub: '#B4C2BA' },
};
let ink = INK[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];

// in English the fan is mirrored so each card's label (top-left) stays uncovered
const CARDS = [
  { color: WP.secondary, label: TEXT.cards[0], x: -0.1, z: -0.24, rz: -0.06, peek: 0.45, up: 2.05, dx: 0.4, out: -0.05 },
  { color: WP.cardGreen, label: TEXT.cards[1], ink: '#1F3A31', x: 0.05, z: -0.04, rz: -0.07, peek: 0.38, up: 1.62, dx: -0.3, out: 0.07 },
  { color: WP.cardPeach, label: TEXT.cards[2], ink: '#4A2A12', x: 0.15, z: 0.15, rz: 0.035, peek: 0.24, up: 1.2, dx: 0.15, out: -0.02 },
].map((c) => ({ ...c, x: c.x * MX, dx: c.dx * MX, rz: c.rz * MX, out: c.out * MX }));

const { renderer, scene, camera, sun, hemi, fill, rim, state, loop, view, reduce } = await setup({ fov: 30, shadowSize: 10 });
let overUI = false; // pointer over a text panel / nav: no 3D hover underneath
addEventListener('pointermove', (e) => { overUI = !!e.target.closest('.panel, nav, footer, a'); });

const tip = tooltip(state);
const ground = shadowGround(scene, -1.9, 80, 0.12);
const leafTick = leaves(scene, { count: 16, spread: 26, height: 12, center: new THREE.Vector3(0, -2, -5) });

const W = new THREE.Group(); scene.add(W);
const spin = new THREE.Group(); W.add(spin);
const wallet = logoWallet({ cards: CARDS });
spin.add(wallet.group);
const walletHits = [];
wallet.group.traverse((o) => { if (o.isMesh) walletHits.push(o); });

const redraws = [];
const labels = new THREE.Group(); scene.add(labels);
// same five entries as the bubbles phones get, so the copy lives in one place (the page)
const STACK = [...document.querySelectorAll('.stack li')].map((li) => [li.querySelector('b').textContent, li.querySelector('span').textContent]);
const phone = matchMedia('(max-width: 800px)'); // there the sprites are too small to read: HTML bubbles replace them
const devLabels = STACK.map(([title, sub], i) => {
  const s = textSprite(null, { w: 720, h: 190, scale: 0.8 });
  const draw = () => s.userData.draw((g, w, h) => {
    g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 46); g.fillStyle = ink.card; g.fill();
    g.direction = RTL ? 'rtl' : 'ltr'; g.textAlign = 'center';
    g.font = '700 50px Rubik'; g.fillStyle = ink.ink; g.fillText(title, w / 2, 86);
    g.font = '400 38px Rubik'; g.fillStyle = ink.sub; g.fillText(sub, w / 2, 146);
  });
  draw(); redraws.push(draw);
  const [x, y] = [[-0.9, 5.4], [-4.4, 3.5], [-4.9, 1.6], [-4.9, -0.3], [-4.4, -2.2]][i];
  s.position.set(x * MX, y, 0.5); labels.add(s); return s;
});

function applyTheme(dark) {
  ink = INK[dark ? 'dark' : 'light'];
  hemi.intensity = dark ? 0.55 : 1.15;
  hemi.color.set(dark ? '#BFD6CB' : '#FFFFFF'); hemi.groundColor.set(dark ? '#1C2B25' : '#E6DCC4');
  sun.intensity = dark ? 1.25 : 2.0; sun.color.set(dark ? '#D6E4F0' : '#FFF1DC');
  fill.intensity = dark ? 0.35 : 0.7;
  rim.intensity = dark ? 1.4 : 0.9; rim.color.set(dark ? '#F2C49E' : '#FFE2C8');
  scene.environmentIntensity = dark ? 0.22 : 0.35;
  renderer.toneMappingExposure = dark ? 0.9 : 0.95;
  ground.material.opacity = dark ? 0.32 : 0.12;
  redraws.forEach((f) => f());
}
applyTheme(document.documentElement.dataset.theme === 'dark');
addEventListener('kp-theme', (e) => applyTheme(e.detail.dark));

// phones: how far each HTML bubble travels as the page scrolls: [x px, y px, tilt deg]
const bubbles = [...document.querySelectorAll('.stack li')];
const DRIFT = [[0, -26, 0], [9, -54, 4], [-9, -34, -4], [8, -86, -3], [-8, -68, 3]];
let move = 0;

let wHover = 0, wSpin = 0;
loop((t0, dt, s) => {
  // less motion (system setting or the accessibility menu): no intro, no floating
  const still = reduce || document.documentElement.classList.contains('kp-calm');
  const t = still ? 50 : t0;
  const down = seg(scrollY / innerHeight, 0.25, 0.6); // labels leave as the diagram scrolls in
  view.sx = -0.15 * MX; view.sy = innerWidth < 800 ? 0.055 : 0;
  camera.position.set(s.mx * 0.6, 1.2 + s.my * 0.4, 15 * Math.max(1, 1.25 / camera.aspect));
  camera.lookAt(0, 0.3, 0);

  const small = phone.matches, size = small ? 0.9 : 0.74; // phones: centred, the HTML bubbles sit around it
  W.position.set(small ? 0 : 0.6 * MX, -0.9 + Math.sin(t * 1.1) * 0.07, -1.5);
  W.scale.setScalar(size * (1 + wHover * 0.03) * Math.max(easeOutBack(seg(t, 0.1, 0.7)), 0.001));
  W.rotation.set(0.12 - s.my * 0.2, -0.5 * MX + s.mx * 0.4, Math.sin(t * 0.7) * 0.025);
  wSpin = Math.max(0, wSpin - dt * 1.1);
  spin.rotation.y = wSpin > 0 ? easeInOut(1 - wSpin) * Math.PI * 2 : 0;
  wallet.update(easeInOut(seg(t, 0.5, 1.3)), t, 0);

  // on phones the text scrolls over the wallet: dim it so the words stay easy to read
  renderer.domElement.style.opacity = small ? 1 - 0.8 * seg(scrollY / innerHeight, 0.05, 0.3) : 1;
  labels.visible = !small;
  // the bubbles leave sooner than the 3D labels: they scroll up into the top bar
  document.querySelector('.stack').style.opacity = 1 - seg(scrollY / innerHeight, 0.07, 0.24);
  const goal = small && !still ? seg(scrollY / innerHeight, 0, 0.45) : 0;
  move += (goal - move) * (1 - Math.exp(-dt * 8));
  bubbles.forEach((b, i) => {
    const [x, y, r] = DRIFT[i];
    b.style.translate = `${x * move}px ${y * move}px`; // not `transform`: the entrance animation owns that
    b.style.rotate = `${r * move}deg`;
  });
  labels.position.copy(W.position); labels.scale.setScalar(size);
  devLabels.forEach((l, i) => { l.material.opacity = seg(t, 0.9 + i * 0.1, 1.2 + i * 0.1) * (1 - down); l.visible = l.material.opacity > 0.01; });

  const onWallet = !overUI && scrollY < 40 && !!pick(camera, s.ndc, walletHits);
  wHover += ((onWallet ? 1 : 0) - wHover) * (1 - Math.exp(-dt * 8));
  if (onWallet) {
    tip.show(`<b>${TEXT.wallet}</b><div class="row"><span>${TEXT.spin}</span></div>`);
    if (s.clicked && wSpin === 0) wSpin = 1;
  } else tip.hide();

  leafTick(t);
});
