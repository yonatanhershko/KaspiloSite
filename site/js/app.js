// The scroll story: one clay wallet that opens, spills coins into categories, pings, saves and syncs.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  setup, K, PALETTE, seg, easeOutBack, easeInOut, easeOutCubic, easeOutBounce, keyframes, pick, tagged, tooltip,
  shadowGround, textSprite, fmt, clay, leaves, coinGeometry, coinMaterials,
} from './core.js';
import { WP, logoWallet } from './wallet3d.js';

const RTL = document.documentElement.dir === 'rtl';
const MX = RTL ? 1 : -1; // English mirrors the stage: text on the left, scene on the right

/* ---------- copy ---------- */
const TEXT = {
  he: {
    cards: ['עסק', 'אישי', 'משפחה'],
    goal: 'יעד: טיסה ליפן', of: (v, g) => `${v} מתוך ${g}`,
    found: 'זיהינו רכישה חדשה', logged: 'נרשם בקטגוריית אוכל', line: 'מכולת · ₪84.90 · Apple Pay', add: 'הוספה לאוכל', later: 'לא עכשיו',
    cats: ['אוכל', 'בית', 'קניות', 'תחבורה', 'בילויים', 'קפה'],
    chips: ['קפה', 'סופר', 'חניה'], pending: 'ממתין',
    dev: [['אפליקציה', 'Expo · React Native · TypeScript'], ['שרת ונתונים', 'Supabase · Postgres · RLS'], ['התראות', 'Firebase Cloud Messaging'], ['בנייה ל-iOS', 'Xcode · App Store'], ['CI/CD', 'GitHub Actions: בדיקות ובנייה']],
    month: 'החודש', notif: 'התראה חכמה', undo: 'נרשם. לחצו שוב כדי לבטל', log: 'לחצו כדי לרשום את ההוצאה',
    synced: 'מסונכרן', offline: 'אין חיבור', allUp: 'כל הפעולות עלו לשרת', queued: (n) => `${n} פעולות ממתינות בתור`,
    wallet: 'הארנק של כספילו', open: 'גללו כדי לפתוח', spin: 'לחצו כדי לסובב',
  },
  en: {
    cards: ['Business', 'Personal', 'Family'],
    goal: 'Goal: Trip to Japan', of: (v, g) => `${v} of ${g}`,
    found: 'New purchase detected', logged: 'Logged under Food', line: 'Grocery · ₪84.90 · Apple Pay', add: 'Add to Food', later: 'Not now',
    cats: ['Food', 'Home', 'Shopping', 'Transport', 'Going out', 'Coffee'],
    chips: ['Coffee', 'Groceries', 'Parking'], pending: 'Pending',
    dev: [['App', 'Expo · React Native · TypeScript'], ['Backend & data', 'Supabase · Postgres · RLS'], ['Notifications', 'Firebase Cloud Messaging'], ['iOS builds', 'Xcode · App Store'], ['CI/CD', 'GitHub Actions: tests and builds']],
    month: 'this month', notif: 'Smart notification', undo: 'Logged. Click again to undo', log: 'Click to log the expense',
    synced: 'Synced', offline: 'No connection', allUp: 'Every action reached the server', queued: (n) => `${n} actions waiting in the queue`,
    wallet: 'The Kaspilo wallet', open: 'Scroll to open', spin: 'Click to spin',
  },
}[RTL ? 'he' : 'en'];

/* colors for flat labels drawn on canvas, per theme */
const INK = {
  light: { card: 'rgba(255,255,255,.96)', ink: '#2E3D38', sub: '#485751', track: '#EFEADF' },
  dark: { card: 'rgba(34,51,44,.96)', ink: '#EDE8DC', sub: '#B4C2BA', track: '#3A4E45' },
};
let ink = INK[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];
const redraws = [];

/* ---------- canvas text helpers (direction aware) ---------- */
// X(v, w): v px from the reading-start edge. box(s, bw, w): left x of a box s px from the start edge.
const X = (v, w) => (RTL ? w - v : v);
const box = (s, bw, w) => (RTL ? w - s - bw : s);
const txt = (g, font, color, align = 'start') => { g.direction = RTL ? 'rtl' : 'ltr'; g.font = font; g.fillStyle = color; g.textAlign = align; };
const rr = (g, x, y, w, h, r, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 4; g.stroke(); } };
function decal(w, h, px, draw) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.userData.redraw = (fn) => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); fn(g, c.width, c.height); tex.needsUpdate = true; };
  m.userData.redraw(draw);
  return m;
}
const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const basket = await loadImg(new URL('../assets/grocery.jpg', import.meta.url).href);

// in English the fan is mirrored so each card's label (top-left) stays uncovered
const CARDS = [
  { color: WP.secondary, label: TEXT.cards[0], x: -0.1, z: -0.24, rz: -0.06, peek: 0.45, up: 2.05, dx: 0.4, out: -0.05 },
  { color: WP.cardGreen, label: TEXT.cards[1], ink: '#1F3A31', x: 0.05, z: -0.04, rz: -0.07, peek: 0.38, up: 1.62, dx: -0.3, out: 0.07 },
  { color: WP.cardPeach, label: TEXT.cards[2], ink: '#4A2A12', x: 0.15, z: 0.15, rz: 0.035, peek: 0.24, up: 1.2, dx: 0.15, out: -0.02 },
].map((c) => ({ ...c, x: c.x * MX, dx: c.dx * MX, rz: c.rz * MX, out: c.out * MX }));

const { renderer, scene, camera, sun, hemi, fill, rim, state, loop, view, reduce } = await setup({ fov: 30, shadowSize: 10 });
// progress by section (not raw scroll), so a taller panel doesn't shift the story
const secs = [...document.querySelectorAll('section')];
const readP = () => {
  const y = scrollY, tops = secs.map((x) => x.offsetTop);
  let i = 0; while (i < tops.length - 2 && y >= tops[i + 1]) i++;
  const f = Math.min(1, Math.max(0, (y - tops[i]) / (tops[i + 1] - tops[i])));
  state.target = (i + f) / (secs.length - 1);
};
addEventListener('scroll', readP, { passive: true }); addEventListener('resize', readP); readP(); state.p = state.target;
if (location.search.includes('debug')) window.__kp = (p) => { state.target = state.p = p; };
let overUI = false; // pointer over a text panel / nav: no 3D hover underneath
addEventListener('pointermove', (e) => { overUI = !!e.target.closest('.panel, nav, footer'); });

const tip = tooltip(state);
const shade = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const GROUND = -1.9;
const ground = shadowGround(scene, GROUND, 80, 0.12);
const leafTick = leaves(scene, { count: 16, spread: 26, height: 12, center: new THREE.Vector3(0, -2, -5) });

/* ---------- wallet ---------- */
const W = new THREE.Group(); scene.add(W);
const spin = new THREE.Group(); W.add(spin);
const wallet = logoWallet({ cards: CARDS });
spin.add(wallet.group);

/* ---------- side pots (decor only) ---------- */
function pot() {
  const g = new THREE.Group();
  const body = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.38, 0.7, 40), clay(K.accent)));
  body.position.y = 0.35; g.add(body);
  const lip = shade(new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 16, 40), clay('#DF9A6C')));
  lip.rotation.x = Math.PI / 2; lip.position.y = 0.7; g.add(lip);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.04, 32), clay('#6B4F3A')); soil.position.y = 0.64; g.add(soil);
  const tilts = [];
  for (let i = 0; i < 5; i++) {
    const l = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.9, 8, 16), clay(i % 2 ? K.primary : '#6FA08F')));
    const piv = new THREE.Group(); piv.position.y = 0.65; piv.rotation.y = (i / 5) * Math.PI * 2;
    l.position.y = 0.55; l.scale.set(1, 1, 0.5);
    const tilt = new THREE.Group(); tilt.rotation.z = 0.35 + (i % 2) * 0.2; tilt.add(l); piv.add(tilt);
    g.add(piv); tilts.push(tilt);
  }
  scene.add(g);
  return { g, tilts };
}
const pots = [pot(), pot()];
const mirror = (list) => list.map((k) => ({ ...k, x: k.x * MX, ...(k.ry !== undefined && { ry: k.ry * MX }), ...(k.sx !== undefined && { sx: k.sx * MX }) }));
const POTS = [
  mirror([{ p: 0, x: -3.2, z: 0.9, s: 0.78 }, { p: 1.15, x: -3.2, z: 0.9, s: 0.78 }, { p: 1.4, x: -3.2, z: 0.9, s: 0 }, { p: 9.5, x: -3.1, z: 0.9, s: 0 }, { p: 9.9, x: -3.1, z: 0.9, s: 0.78 }]),
  mirror([{ p: 0, x: 3.0, z: -0.7, s: 0.6 }, { p: 1.15, x: 3.0, z: -0.7, s: 0.6 }, { p: 1.4, x: 3.0, z: -0.7, s: 0 }, { p: 9.5, x: 3.1, z: -0.6, s: 0 }, { p: 9.9, x: 3.1, z: -0.6, s: 0.6 }]),
];

/* ---------- savings: a coin tower that climbs toward the goal flag ---------- */
const coinG = coinGeometry(0.34, 0.085);
const GOAL = 12000, SAVED = 4820, TOWER = 16, COIN_H = 0.085;
const tower = new THREE.Group(); scene.add(tower);
const towerCoins = Array.from({ length: TOWER }, () => {
  const c = shade(new THREE.Mesh(coinG, coinMaterials()));
  c.userData = { jx: (Math.random() - 0.5) * 0.06, jz: (Math.random() - 0.5) * 0.06, ry: Math.random() * 6 };
  tower.add(c); return c;
});
const GOAL_H = COIN_H * TOWER * (GOAL / SAVED);
const pole = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, GOAL_H + 0.3, 4, 10), clay('#D9D0BE')));
pole.position.set(0.75 * MX, (GOAL_H + 0.3) / 2 + 0.05, 0); tower.add(pole);
const flagS = new THREE.Shape(); flagS.moveTo(0, 0); flagS.lineTo(-0.75, -0.22); flagS.lineTo(0, -0.44);
const flagGeo = new THREE.ExtrudeGeometry(flagS, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 });
if (!RTL) flagGeo.scale(-1, 1, 1);
const flag = shade(new THREE.Mesh(flagGeo, clay(K.accent)));
flag.position.set(0.72 * MX, GOAL_H + 0.42, 0); tower.add(flag);
const goalLine = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 1.3, 2, 6), clay(K.primary, { transparent: true, opacity: 0.5 }));
goalLine.rotation.z = Math.PI / 2; goalLine.position.set(0.15 * MX, GOAL_H, 0); tower.add(goalLine);
const goalTag = textSprite(null, { w: 640, h: 220, scale: 0.85 });
scene.add(goalTag);
let lastSaved = 0;
function drawGoal(v) {
  goalTag.userData.draw((g, w, h) => {
    rr(g, 8, 8, w - 16, h - 16, 40, ink.card);
    txt(g, '700 50px Rubik', ink.ink); g.fillText(TEXT.goal, X(44, w), 78);
    txt(g, '500 40px Rubik', ink.sub); g.fillText(TEXT.of(fmt(v), fmt(GOAL)), X(44, w), 132);
    const bw = Math.max(22, (w - 88) * (v / GOAL));
    rr(g, 44, 158, w - 88, 22, 11, ink.track);
    rr(g, box(44, bw, w), 158, bw, 22, 11, K.primary);
  });
}
drawGoal(0);
redraws.push(() => drawGoal(lastSaved));
const savedEl = document.getElementById('saved');

/* ---------- smart notification bubble ---------- */
const bubble = new THREE.Group(); scene.add(bubble);
const bubbleIn = new THREE.Group(); bubble.add(bubbleIn);
bubbleIn.add(shade(new THREE.Mesh(new RoundedBoxGeometry(3.8, 1.4, 0.3, 6, 0.15), clay('#FFFFFF'))));
const bTail = shade(new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), clay('#FFFFFF')));
bTail.position.set(-1.3 * MX, -0.77, 0); bTail.scale.set(1, 0.8, 0.8); bubbleIn.add(bTail);
let logged = false;
const drawBubble = (g, w) => {
  if (basket) { g.save(); g.beginPath(); g.roundRect(box(44, 206, w), 44, 206, 206, 52); g.clip(); g.drawImage(basket, box(34, 226, w), 34, 226, 226); g.restore(); }
  if (logged) { rr(g, box(32, 64, w), 196, 64, 64, 32, K.primary); txt(g, '700 42px Rubik', '#FFFFFF', 'center'); g.fillText('✓', X(64, w), 243); }
  txt(g, '700 58px Rubik', '#2E3D38'); g.fillText(logged ? TEXT.logged : TEXT.found, X(290, w), 110);
  txt(g, '400 42px Rubik', '#485751'); g.fillText(TEXT.line, X(290, w), 172);
  if (!logged) {
    rr(g, box(290, 300, w), 222, 300, 82, 41, K.primary);
    txt(g, '500 38px Rubik', '#FFFFFF', 'center'); g.fillText(TEXT.add, X(440, w), 276);
    rr(g, box(610, 240, w), 222, 240, 82, 41, null, '#A8C5B4');
    txt(g, '500 38px Rubik', '#485751', 'center'); g.fillText(TEXT.later, X(730, w), 276);
  }
};
const bFace = decal(3.8, 1.4, 1024, drawBubble);
bFace.position.z = 0.155; bubbleIn.add(bFace);
bubble.userData.bubble = 1;
let bHover = 0, bPop = 0;

/* ---------- coins → category columns ---------- */
const CATS = [1240, 980, 760, 540, 420, 310].map((amount, i) => ({
  name: TEXT.cats[i], amount, n: [11, 9, 7, 6, 5, 4][i], col: PALETTE[[0, 4, 5, 6, 2, 1][i]],
}));
const TOTAL = CATS.reduce((a, c) => a + c.amount, 0);
const coins = [], colGroups = [];
const COL_Z = 1.6, GAP = 1.3, STEP = 0.092;
CATS.forEach((cat, ci) => {
  const col = new THREE.Group();
  col.position.set((ci - (CATS.length - 1) / 2) * GAP, GROUND, COL_Z);
  scene.add(col);
  const plate = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.08, 40), clay(cat.col)));
  plate.position.y = 0.04; col.add(plate);
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hit.position.y = 1; col.add(hit);
  const label = textSprite(null, { scale: 0.55 });
  const draw = () => label.userData.draw((g, w) => {
    txt(g, '600 64px Rubik', ink.ink, 'center'); g.fillText(cat.name, w / 2, 100);
    txt(g, '400 54px Rubik', ink.sub, 'center'); g.fillText(fmt(cat.amount), w / 2, 180);
  });
  draw(); redraws.push(draw);
  label.position.set(0, 0.62 + cat.n * STEP, 0); col.add(label);
  col.userData = { col: ci, cat, plate, label, hover: 0 };
  colGroups.push(col);
  for (let k = 0; k < cat.n; k++) {
    const c = shade(new THREE.Mesh(coinG, coinMaterials()));
    c.visible = false;
    const a = Math.random() * Math.PI * 2, r = 2.2 + Math.random() * 1.8;
    c.userData = {
      ci, k,
      burst: new THREE.Vector3(Math.cos(a) * r, 0.6 + Math.random() * 1.8, 1.2 + Math.random() * 2.4),
      spin: new THREE.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9), d: Math.random(),
    };
    scene.add(c); coins.push(c);
  }
});

/* ---------- offline: cloud + queued receipts ---------- */
const cloud = new THREE.Group(); scene.add(cloud);
const cloudMat = clay('#C9CFCB');
[[0, 0, 0, 0.72], [0.75, -0.12, 0, 0.55], [-0.75, -0.16, 0, 0.5], [0.3, 0.38, 0, 0.55], [-0.32, 0.3, 0.1, 0.46]].forEach(([x, y, z, r]) => {
  const s = shade(new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), cloudMat)); s.position.set(x, y, z); s.scale.z = 0.7; cloud.add(s);
});
const slash = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 1.7, 6, 12), clay(K.danger)));
slash.rotation.z = Math.PI / 4; slash.position.z = 0.62; cloud.add(slash);
const check = new THREE.Group(); check.position.set(0.85 * MX, 0.55, 0.55); cloud.add(check);
const checkDisc = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 32), clay(K.primary)));
checkDisc.rotation.x = Math.PI / 2; check.add(checkDisc);
[[-0.07, -0.03, 0.12, 0.8], [0.06, 0.02, 0.24, -0.75]].forEach(([x, y, len, rz]) => {
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, len, 4, 8), clay('#FFFFFF')); b.position.set(x, y, 0.09); b.rotation.z = rz; check.add(b);
});
cloud.userData.cloud = 1;
const CHIP_W = 2.5;
const chips = [[TEXT.chips[0], '₪14'], [TEXT.chips[1], '₪84.90'], [TEXT.chips[2], '₪12']].map(([what, amt], i) => {
  const g = new THREE.Group(); scene.add(g);
  g.add(shade(new THREE.Mesh(new RoundedBoxGeometry(CHIP_W, 0.52, 0.16, 4, 0.08), clay('#FFFFFF'))));
  const f = decal(CHIP_W, 0.52, 800, (c, w) => {
    txt(c, '600 56px Rubik', '#2E3D38'); c.fillText(`${what} · ${amt}`, X(40, w), 106);
    rr(c, box(w - 220, 190, w), 48, 190, 70, 35, '#EFEADF'); txt(c, '500 36px Rubik', '#485751', 'center'); c.fillText(TEXT.pending, X(w - 125, w), 96);
  });
  f.position.z = 0.085; g.add(f);
  g.userData.chip = i;
  return g;
});

/* ---------- developer labels around the wallet ---------- */
const labels = new THREE.Group(); scene.add(labels);
const devLabels = TEXT.dev.map(([title, sub], i) => {
  const s = textSprite(null, { w: 720, h: 190, scale: 0.8 });
  const draw = () => s.userData.draw((g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 46, ink.card);
    txt(g, '700 50px Rubik', ink.ink, 'center'); g.fillText(title, w / 2, 86);
    txt(g, '400 38px Rubik', ink.sub, 'center'); g.fillText(sub, w / 2, 146);
  });
  draw(); redraws.push(draw);
  const [x, y] = [[-0.9, 5.4], [-4.4, 3.5], [-4.9, 1.6], [-4.9, -0.3], [-4.4, -2.2]][i];
  s.position.set(x * MX, y, 0.5); labels.add(s); return s;
});

/* ---------- day / night ---------- */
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

/* ---------- choreography ---------- */
// sections: 0 hero · 1 cards · 2 coins burst · 3 stats · 4 notification · 5 savings · 6 offline · 7 FAQ · 8 dev · 9 architecture · 10 download
const KF = mirror([ // p = section index
  { p: 0, x: 0, y: -0.4, z: 0, s: 1, rx: 0.14, ry: -0.5, sx: -0.17, sy: 0 },
  { p: 1, x: 0, y: -0.75, z: 0, s: 0.92, rx: 0.06, ry: 0.22, sx: -0.17, sy: -0.02 },
  { p: 2, x: 0, y: -0.3, z: 0, s: 0.95, rx: -0.05, ry: -0.15, sx: -0.17, sy: 0 },
  { p: 3, x: 0, y: 0.5, z: -9, s: 0.75, rx: 0.18, ry: 0, sx: 0, sy: -0.06 },
  { p: 4, x: -0.6, y: -0.55, z: 0, s: 0.92, rx: 0.1, ry: -0.35, sx: -0.17, sy: 0 },
  { p: 5, x: -1.6, y: -0.55, z: 0, s: 0.88, rx: 0.12, ry: 0.3, sx: -0.17, sy: 0 },
  { p: 6, x: -1.6, y: -0.4, z: 0, s: 0.88, rx: 0.12, ry: 0.35, sx: -0.15, sy: 0 },
  { p: 7, x: 0, y: -0.9, z: -3, s: 0.7, rx: 0.12, ry: -0.2, sx: 0, sy: 0 },
  { p: 8, x: 0.6, y: -0.9, z: -1.5, s: 0.74, rx: 0.12, ry: -0.5, sx: -0.15, sy: 0 },
  { p: 9, x: 0.6, y: -0.9, z: -1.5, s: 0.74, rx: 0.12, ry: -0.5, sx: -0.15, sy: 0 },
  { p: 10, x: 0, y: -0.75, z: 0, s: 0.8, rx: 0.12, ry: -0.35, sx: 0, sy: -0.12 },
]);

const tmp = new THREE.Vector3(), tgt = new THREE.Vector3(), c1 = new THREE.Vector3(), mouthW = new THREE.Vector3();
const bez = (out, a, b, c, t) => out.set(
  (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
  (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
  (1 - t) * (1 - t) * a.z + 2 * (1 - t) * t * b.z + t * t * c.z);
const grey = new THREE.Color('#C9CFCB'), white = new THREE.Color('#FFFFFF');
let wHover = 0, wSpin = 0;
const walletHits = [];
wallet.group.traverse((o) => { if (o.isMesh) walletHits.push(o); });

// hide the loader once the first frame is on screen
requestAnimationFrame(() => requestAnimationFrame(() => window.kpReady?.()));

const rootEl = document.documentElement;
loop((t0, dt, s) => {
  // less motion (system setting or the accessibility menu): freeze idle floating, skip the intro
  const still = reduce || rootEl.classList.contains('kp-calm');
  const t = still ? 50 : t0;
  const p = s.p * (secs.length - 1); // section units
  const ti = t;
  const k = keyframes(KF, p);
  view.sx = k.sx; view.sy = k.sy;
  const fitW = Math.max(1, 1.25 / camera.aspect);
  camera.position.set(s.mx * 0.6, 1.2 + s.my * 0.4, 15 * fitW);
  camera.lookAt(0, 0.3, 0);

  /* wallet: first-load intro drops it in with a bounce, cards peek, pots pop */
  const iDrop = seg(ti, 0.35, 1.45), iPop = easeOutBack(seg(ti, 0.25, 0.75));
  W.position.set(k.x, k.y + Math.sin(t * 1.1) * 0.07 + (1 - easeOutBounce(iDrop)) * 5, k.z);
  W.scale.setScalar(k.s * (1 + wHover * 0.03) * Math.max(iPop, 0.001));
  W.rotation.set(k.rx - s.my * 0.2, k.ry + s.mx * 0.4, Math.sin(t * 0.7) * 0.025);
  wSpin = Math.max(0, wSpin - dt * 1.1);
  spin.rotation.y = wSpin > 0 ? easeInOut(1 - wSpin) * Math.PI * 2 : 0;
  const open = Math.max(
    easeInOut(seg(p, 0.4, 1.08)) * (1 - easeInOut(seg(p, 2.55, 2.95))),
    easeInOut(seg(p, 7.5, 8.0)) * (1 - easeInOut(seg(p, 8.9, 9.4))),
  );
  wallet.update(open, t, wHover * (1 - open) + Math.sin(Math.PI * seg(ti, 1.35, 2.1)) * 1.6);
  W.updateMatrixWorld();
  mouthW.copy(wallet.mouth); wallet.group.localToWorld(mouthW);

  /* dev labels */
  labels.position.copy(W.position); labels.scale.setScalar(k.s);
  const devOn = 1 - seg(p, 8.6, 8.85);
  devLabels.forEach((l, i) => { l.material.opacity = seg(p, 7.55 + i * 0.08, 7.8 + i * 0.08) * devOn; l.visible = l.material.opacity > 0.01; });

  /* pots */
  pots.forEach((pt, i) => {
    const q = keyframes(POTS[i], p);
    pt.g.position.set(q.x, GROUND, q.z);
    pt.g.scale.setScalar(Math.max(q.s * easeOutBack(seg(ti, 1.2 + i * 0.2, 1.7 + i * 0.2)), 0.0001));
    pt.g.visible = q.s > 0.01;
    pt.g.rotation.y = 0.4 + i;
    pt.tilts.forEach((l, j) => { l.rotation.x = Math.sin(t * 1.2 + j + i) * 0.06; });
  });

  /* savings: coins pop onto the tower, one after another */
  const tIn = easeOutBack(seg(p, 4.4, 4.7)) * (1 - easeInOut(seg(p, 5.45, 5.7)));
  tower.visible = tIn > 0.01;
  tower.position.set(1.0 * MX, GROUND, 0.6);
  tower.scale.setScalar(Math.max(tIn, 0.001));
  tower.rotation.y = -0.25 * MX + s.mx * 0.2;
  flag.rotation.y = Math.sin(t * 3) * 0.25;
  let stacked = 0;
  towerCoins.forEach((c, i) => {
    const u = c.userData, f = seg(p, 4.55 + i * 0.035, 4.7 + i * 0.035);
    if (f >= 1) stacked++;
    c.visible = f > 0;
    c.position.set(u.jx, 0.05 + i * COIN_H + (1 - easeOutBounce(f)) * 1.1, u.jz);
    c.rotation.set(0, u.ry, 0);
  });
  const v = Math.round((stacked / TOWER) * SAVED / 10) * 10;
  if (v !== lastSaved) { lastSaved = v; drawGoal(v); if (savedEl) savedEl.textContent = fmt(v); }
  goalTag.material.opacity = tIn; goalTag.visible = tIn > 0.01;
  goalTag.position.set(tower.position.x + 2.75 * MX, GROUND + GOAL_H + 1.0 + Math.sin(t * 1.3) * 0.05, 0.6);

  /* notification bubble */
  const bIn = easeOutBack(seg(p, 3.55, 3.95)) * (1 - easeInOut(seg(p, 4.4, 4.7)));
  bPop = Math.max(0, bPop - dt * 3);
  bubble.visible = bIn > 0.01;
  if (bubble.visible) {
    tmp.set(1.8 * MX, 2.4, 0.9);
    bubble.position.lerpVectors(mouthW, tmp, Math.min(1, bIn));
    bubble.scale.setScalar(Math.max(bIn, 0.001) * (1 + bHover * 0.05 + Math.sin(bPop * Math.PI) * 0.08));
    bubbleIn.rotation.set(-s.my * 0.15 + Math.sin(t * 1.3) * 0.03, -0.15 * MX + s.mx * 0.25 + bHover * 0.1, Math.sin(t * 0.9) * 0.03);
    bubbleIn.position.y = Math.sin(t * 1.6) * 0.06;
  }

  /* hover */
  const chartOn = seg(p, 2.64, 2.96) * (1 - seg(p, 3.4, 3.7));
  const targets = [...walletHits, ...colGroups];
  if (bubble.visible) targets.push(bubble);
  if (cloud.visible) targets.push(cloud, ...chips);
  const hit = overUI ? null : pick(camera, s.ndc, targets);
  const hc = hit ? tagged(hit.object, 'col') : null;
  const hb = hit ? tagged(hit.object, 'bubble') : null;
  const hcl = hit ? (tagged(hit.object, 'cloud') || tagged(hit.object, 'chip')) : null;
  const onWallet = hit && !hc && !hb && !hcl;
  wHover += ((onWallet ? 1 : 0) - wHover) * (1 - Math.exp(-dt * 8));
  bHover += ((hb ? 1 : 0) - bHover) * (1 - Math.exp(-dt * 8));
  if (hc && chartOn > 0.5) {
    const c = hc.userData.cat, pct = Math.round((c.amount / TOTAL) * 100);
    tip.show(`<b><span class="dot" style="background:${c.col}"></span>${c.name}</b><div class="row"><span>${fmt(c.amount)} ${TEXT.month}</span><span>${pct}%</span></div><div class="bar"><i style="width:${pct * 2.5}%;background:${c.col}"></i></div>`);
  } else if (hb) {
    tip.show(`<b>${TEXT.notif}</b><div class="row"><span>${logged ? TEXT.undo : TEXT.log}</span></div>`);
    if (s.clicked) { logged = !logged; bFace.userData.redraw(drawBubble); bPop = 1; }
  } else if (hcl) {
    const online = seg(p, 6.15, 6.45) > 0.5;
    tip.show(`<b>${online ? TEXT.synced : TEXT.offline}</b><div class="row"><span>${online ? TEXT.allUp : TEXT.queued(chips.length)}</span></div>`);
  } else if (onWallet) {
    tip.show(`<b>${TEXT.wallet}</b><div class="row"><span>${p < 0.3 ? TEXT.open : TEXT.spin}</span></div>`);
    if (s.clicked && wSpin === 0) wSpin = 1;
  } else tip.hide();

  /* stats: coins burst from the wallet, then stack by category */
  colGroups.forEach((col) => {
    const u = col.userData;
    u.hover += (((hc === col && chartOn > 0.5) ? 1 : 0) - u.hover) * (1 - Math.exp(-dt * 10));
    const appear = easeOutBack(seg(p, 2.4 + u.col * 0.06, 2.8 + u.col * 0.06)) * (1 - seg(p, 3.5, 3.8));
    u.plate.scale.setScalar(Math.max(appear, 0.001) * (1 + u.hover * 0.12));
    col.visible = appear > 0.01;
    u.label.material.opacity = chartOn;
    u.label.position.y = 0.62 + u.cat.n * STEP + u.hover * 0.5;
  });
  const gone = easeInOut(seg(p, 3.5, 3.8));
  coins.forEach((c, i) => {
    const d = c.userData;
    const f1 = easeOutCubic(seg(p, 1.32 + d.d * 0.24, 1.92 + d.d * 0.16));
    const f2 = easeInOut(seg(p, 2.2 + d.k * 0.032 + d.ci * 0.04, 2.8 + d.k * 0.032 + d.ci * 0.04));
    c.visible = f1 > 0.001 && gone < 0.99;
    if (!c.visible) return;
    const col = colGroups[d.ci];
    const lift = col.userData.hover * (0.25 + Math.sin(t * 6 - d.k * 0.6) * 0.04 + d.k * 0.03);
    tgt.set(col.position.x, GROUND + 0.13 + d.k * STEP + lift, COL_Z);
    if (f2 <= 0) {
      c1.copy(mouthW).lerp(d.burst, 0.5); c1.y += 1.4;
      bez(c.position, mouthW, c1, d.burst, f1);
      c.position.y += Math.sin(t * 1.6 + i) * 0.12 * f1;
      c.rotation.set(d.spin.x * f1 + t * 0.6 * f1, d.spin.y * f1, d.spin.z * f1 + t * 0.4 * f1);
    } else {
      tmp.copy(d.burst); tmp.y += Math.sin(t * 1.6 + i) * 0.12;
      c1.copy(tmp).lerp(tgt, 0.5); c1.y += 1.4;
      bez(c.position, tmp, c1, tgt, f2);
      const sp = 1 - f2;
      c.rotation.set((d.spin.x + t * 0.6) * sp, d.spin.y * sp + d.k * 0.4 * f2, (d.spin.z + t * 0.4) * sp);
    }
    c.scale.setScalar(1 - gone);
  });

  /* offline */
  const cIn = easeOutBack(seg(p, 5.55, 5.85)) * (1 - easeInOut(seg(p, 6.6, 6.85)));
  const online = easeInOut(seg(p, 6.15, 6.45));
  cloud.visible = cIn > 0.01;
  cloud.position.set(2.2 * MX, 2.6 + Math.sin(t * 0.9) * 0.08, -0.6);
  cloud.scale.setScalar(Math.max(cIn, 0.001));
  cloudMat.color.copy(grey).lerp(white, online);
  slash.scale.setScalar(Math.max(1 - online, 0.001));
  check.scale.setScalar(Math.max(easeOutBack(seg(p, 6.35, 6.55)), 0.001));
  check.rotation.y = Math.sin(t * 2) * 0.2;
  chips.forEach((g, i) => {
    const a = easeOutBack(seg(p, 5.6 + i * 0.1, 5.85 + i * 0.1));
    const up = easeInOut(seg(p, 6.15 + i * 0.08, 6.4 + i * 0.08));
    g.visible = a > 0.01 && up < 0.98 && cIn > 0.01;
    if (!g.visible) return;
    tmp.set((2.0 + (i % 2) * 0.12) * MX, GROUND + 0.28 + i * 0.56, 1.0);
    g.position.lerpVectors(tmp, cloud.position, up);
    g.position.y += Math.sin(up * Math.PI) * 0.6;
    g.scale.setScalar(a * (1 - up * 0.7));
    g.rotation.set(0, -0.2 * MX + s.mx * 0.15, (i - 1) * 0.03 + Math.sin(t * 1.5 + i) * 0.015);
  });

  leafTick(t);
});
