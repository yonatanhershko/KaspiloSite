// The Kaspilo clay wallet: green body, flap band, wrap-around clasp, cards rising from the top.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clay, seg, easeOutBack } from './core.js';

export const WP = {
  body: '#245C47', flap: '#2F7D5B', stitch: '#5FA57F', clasp: '#1D4D3B',
  coin: '#F2C14E', coinCenter: '#E5A92E', cardGreen: '#7DB892', cardPeach: '#F6B88A',
  primary: '#4A7C6F', secondary: '#A8C5B4', accent: '#E8A87C', cream: '#F5F1E8',
};
const RTL = document.documentElement.dir === 'rtl';
const shade = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
const V2 = (x, y) => new THREE.Vector2(x, y);
const arcPts = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

/** Rounded-rectangle clay card (bevelled extrude), centred, thickness along z. */
function clayCard(w, h, color, { chipY = h * 0.12 } = {}) {
  const r = 0.2, s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 10 });
  geo.translate(0, 0, -0.01);
  const g = new THREE.Group();
  g.add(shade(new THREE.Mesh(geo, clay(color))));
  const chip = shade(new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.32, 0.06, 3, 0.05), clay(WP.coin)));
  chip.position.set((RTL ? 1 : -1) * (w / 2 - 0.55), chipY, 0.04); g.add(chip);
  const st = new THREE.Mesh(new RoundedBoxGeometry(w * 0.5, 0.1, 0.04, 2, 0.02), clay('#FFFFFF', { transparent: true, opacity: 0.6 }));
  st.position.set((RTL ? -1 : 1) * w * 0.12, -h * 0.25, 0.04); g.add(st);
  return g;
}

/** Row of small clay stitches along x. */
function stitches(len, y, z, color, parent, gap = 0.16) {
  const n = Math.floor(len / gap);
  const mesh = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.018, 0.06, 3, 6), clay(color), n);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  for (let i = 0; i < n; i++) mesh.setMatrixAt(i, m4.compose(new THREE.Vector3(-len / 2 + gap / 2 + i * gap, y, z), q, new THREE.Vector3(1, 1, 1)));
  parent.add(mesh);
}

/** Small label printed on a card (transparent decal, text only), in the page direction. */
function cardLabel(text, color, w, h) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320;
  const g = c.getContext('2d');
  g.direction = RTL ? 'rtl' : 'ltr'; g.fillStyle = color; g.font = '700 64px Rubik, sans-serif'; g.textAlign = RTL ? 'right' : 'left';
  g.fillText(text, RTL ? 470 : 42, 96);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.85 }));
  m.position.z = 0.046;
  return m;
}

export function logoWallet({ cards: defs }) {
  const C = { body: WP.body, band: WP.flap, stitch: WP.stitch, clasp: WP.clasp, btn: WP.coin, btnC: WP.coinCenter, mouth: '#163B2E' };
  const g = new THREE.Group();
  const H = 3.0, W = 4.2, D = 1.0, R = 0.48;
  g.add(shade(new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 10, R), clay(C.body))));
  // flap band: same rounding as the body, a hair bigger, so it hugs instead of bulging
  const band = shade(new THREE.Mesh(new RoundedBoxGeometry(W + 0.03, 0.99, D + 0.03, 10, R), clay(C.band)));
  band.position.y = H / 2 - 0.48; g.add(band);
  // mouth: a dark lens sunk into the top
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, W - 1.5, 6, 12), clay(C.mouth));
  mouth.rotation.z = Math.PI / 2; mouth.scale.set(0.5, 1, 3.4); mouth.position.y = H / 2 + 0.01; g.add(mouth);
  stitches(W - 0.6, H / 2 - 1.12, D / 2 + 0.02, C.stitch, g);

  // clasp: a strap that wraps around the right edge (top view follows the body's rounded corner)
  const tabY = -0.38, tabH = 0.9;
  const fx = W / 2 - R;
  const wrap = (off) => [[1.25, 0.02 + off], ...arcPts(fx, 0.02, off, Math.PI / 2, 0, 14), ...arcPts(fx, -0.02, off, 0, -1.0, 10)];
  const outer = wrap(R + 0.14), inner = wrap(R + 0.06).reverse();
  const wrapGeo = new THREE.ExtrudeGeometry(new THREE.Shape([...outer, ...inner].map(([x, z]) => V2(x, z))), {
    depth: tabH, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 4, curveSegments: 12,
  });
  wrapGeo.rotateX(Math.PI / 2); wrapGeo.translate(0, tabH / 2, 0);
  const claspMat = clay(C.clasp);
  const strap = shade(new THREE.Mesh(wrapGeo, claspMat)); strap.position.y = tabY; g.add(strap);
  const hp = tabH / 2, xL = 0.62;
  const pill = new THREE.Shape([V2(fx + 0.05, -hp), V2(fx + 0.05, hp), ...arcPts(xL, 0, hp, Math.PI / 2, Math.PI * 1.5, 20).map(([x, y]) => V2(x, y))]);
  const pillGeo = new THREE.ExtrudeGeometry(pill, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 24 });
  const clasp = shade(new THREE.Mesh(pillGeo, claspMat)); clasp.position.set(0, tabY, D / 2 + 0.07); g.add(clasp);
  const front = D / 2 + 0.18;
  const btn = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.31, 0.12, 40), clay(C.btn, { clearcoat: 0.25 })));
  btn.rotation.x = Math.PI / 2; btn.position.set(1.08, tabY, front + 0.05); g.add(btn);
  const btnC = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 30), clay(C.btnC)));
  btnC.rotation.x = Math.PI / 2; btnC.position.set(1.08, tabY, front + 0.12); g.add(btnC);

  // cards: rise mostly straight up, fully out, slight fan
  const cards = defs.map((d) => {
    const c = clayCard(3.1, 1.95, d.color, { chipY: -1.95 * 0.1 });
    c.add(cardLabel(d.label, d.ink || '#2E3D38', 3.1, 1.95));
    g.add(c); return c;
  });

  return {
    group: g, cards,
    /** open: 0 closed .. 1 cards out; t: time; peek: hover nudge */
    update(open, t, peek = 0) {
      cards.forEach((c, i) => {
        const d = defs[i];
        const f = easeOutBack(seg(open, i * 0.12, 0.62 + i * 0.12));
        const rest = H / 2 - 0.975 + d.peek + peek * 0.22;
        c.position.set(d.x + f * d.dx, rest + f * d.up + Math.sin(t * 1.5 + i) * 0.03 * f, d.z);
        c.rotation.set(-0.03 * f, 0, d.rz * (1 - f) + d.out * f);
      });
      btn.rotation.y = Math.sin(t * 2) * 0.1 * open;
    },
    mouth: new THREE.Vector3(0, H / 2, 0),
  };
}
