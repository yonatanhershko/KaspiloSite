// Page UI that works without the 3D scene: theme, language, menu, store links, reveals, loader.

/* ---------- store links ---------- */
// TODO: replace with the real store pages once the app is listed
export const STORE = { ios: 'https://apps.apple.com/', android: 'https://play.google.com/store/apps' };
const ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);
document.querySelectorAll('[data-store]').forEach((a) => { if (isIOS) a.href = STORE.ios; else if (isAndroid) a.href = STORE.android; });
document.querySelectorAll('.sbtn.apple').forEach((a) => { a.href = STORE.ios; });
document.querySelectorAll('.sbtn.google').forEach((a) => { a.href = STORE.android; });

/* ---------- buttons that fill from the cursor (+ magnetic pull on store buttons) ---------- */
const fine = matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.sbtn, .soc').forEach((b) => {
  const set = (e) => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--fx', `${e.clientX - r.left}px`);
    b.style.setProperty('--fy', `${e.clientY - r.top}px`);
    return r;
  };
  b.addEventListener('pointerenter', set);
  b.addEventListener('pointerleave', (e) => { set(e); b.style.transform = ''; });
  if (fine && b.classList.contains('sbtn')) b.addEventListener('pointermove', (e) => {
    const r = set(e);
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    b.style.transform = `translate(${dx * 12}px, ${dy * 10}px)`;
  });
});

/* ---------- theme: day / night ---------- */
const root = document.documentElement;
const themeBtn = document.querySelector('.theme');
const syncTheme = () => {
  const dark = root.dataset.theme === 'dark';
  if (themeBtn) {
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', themeBtn.dataset[dark ? 'labelLight' : 'labelDark']);
    themeBtn.title = themeBtn.getAttribute('aria-label');
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#14201B' : '#F5F1E8');
  dispatchEvent(new CustomEvent('kp-theme', { detail: { dark } }));
};
const setTheme = (t, save) => { root.dataset.theme = t; if (save) localStorage.setItem('kp-theme', t); syncTheme(); };
themeBtn?.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { if (!localStorage.getItem('kp-theme')) setTheme(e.matches ? 'dark' : 'light'); });
syncTheme();

/* ---------- language: remember the choice ---------- */
document.querySelectorAll('[data-lang]').forEach((a) => a.addEventListener('click', () => {
  try { localStorage.setItem('kp-lang', a.dataset.lang); } catch { /* private mode */ }
  a.href = a.href.split('#')[0] + location.hash;
}));

/* ---------- nav: burger menu ---------- */
const nav = document.querySelector('nav');
const burger = document.querySelector('.burger');
const setMenu = (open) => { nav.classList.toggle('open', open); burger?.setAttribute('aria-expanded', String(open)); };
burger?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('.navlinks a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger?.focus(); } });

/* ---------- logo: drop the white background so it sits on any theme ---------- */
const logo = new Image();
logo.onload = () => {
  const c = document.createElement('canvas'); c.width = logo.naturalWidth; c.height = logo.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(logo, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const dist = Math.hypot(255 - a[i], 255 - a[i + 1], 255 - a[i + 2]);
    a[i + 3] *= 1 - Math.min(1, Math.max(0, (52 - dist) / 30));
  }
  g.putImageData(d, 0, 0);
  const url = c.toDataURL('image/png');
  document.querySelectorAll('img[data-logo]').forEach((el) => { el.src = url; el.classList.add('keyed'); });
};
logo.src = new URL('../assets/logo-kaspilo.jpg', import.meta.url).href;

/* ---------- text reveals ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), { threshold: 0.3 });
document.querySelectorAll('section').forEach((s) => io.observe(s));

/* ---------- loader: hide once the 3D scene draws, or after a few seconds anyway ---------- */
let loaded = false;
window.kpReady = () => {
  if (loaded) return; loaded = true;
  document.getElementById('loader')?.classList.add('done');
  document.body.classList.remove('loading');
};
setTimeout(window.kpReady, 4000);

/* ---------- accessibility menu: larger text, high contrast, stop animations, highlight links ---------- */
const a11yBtn = document.querySelector('.a11y-btn');
const a11yPanel = document.getElementById('a11y-panel');
if (a11yBtn && a11yPanel) {
  const KEYS = ['text', 'contrast', 'calm', 'links'];
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem('kp-a11y') || '{}'); } catch { /* ignore */ }
  const apply = () => {
    KEYS.forEach((k) => {
      root.classList.toggle(`kp-${k}`, !!prefs[k]);
      a11yPanel.querySelector(`[data-a11y="${k}"]`)?.setAttribute('aria-pressed', String(!!prefs[k]));
    });
    try { localStorage.setItem('kp-a11y', JSON.stringify(prefs)); } catch { /* private mode */ }
    dispatchEvent(new Event('resize')); // text size changes section heights
  };
  const setOpen = (open) => {
    a11yPanel.hidden = !open;
    a11yBtn.setAttribute('aria-expanded', String(open));
    if (open) a11yPanel.querySelector('button')?.focus();
  };
  a11yBtn.addEventListener('click', () => setOpen(a11yPanel.hidden));
  a11yPanel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a11y]');
    if (!b) return;
    const k = b.dataset.a11y;
    if (k === 'reset') prefs = {}; else prefs[k] = !prefs[k];
    apply();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !a11yPanel.hidden) { setOpen(false); a11yBtn.focus(); } });
  document.addEventListener('click', (e) => { if (!a11yPanel.hidden && !e.target.closest('.a11y')) setOpen(false); });
  apply();
}
