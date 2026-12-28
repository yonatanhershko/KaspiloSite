// Page UI that works without the 3D scene: theme, language, menu, store links, reveals, loader.

/* ---------- a screen height that holds still ---------- */
// In-app browsers (Instagram, Facebook...) resize the page when their toolbar shows or hides.
// Sections sized in vh then change height above the reader, who gets thrown down the page.
// So on touch screens --screen (100vh, frozen) follows only a new width (rotation) or a big jump in height.
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none';
document.body.append(probe);
const touch = matchMedia('(pointer: coarse)');
let screenW = 0, screenH = 0;
const holdScreen = () => {
  const w = innerWidth, h = probe.offsetHeight;
  if (touch.matches && w === screenW && Math.abs(h - screenH) < screenH * 0.25) return;
  screenW = w; screenH = h;
  document.documentElement.style.setProperty('--screen', `${h}px`);
};
holdScreen();
addEventListener('resize', holdScreen);

/* ---------- store links ---------- */
// App Store / Google Play pages. The nav "Download" button goes straight to a store:
// Apple devices (iPhone, iPad, Mac) -> App Store, everything else (Android, Windows, Linux) -> Google Play.
export const STORE = { ios: 'https://apps.apple.com/app/id6837977498', android: 'https://play.google.com/store/apps/details?id=com.kaspilo.app' };
const ua = navigator.userAgent;
const isAndroid = /Android/.test(ua);
const isApple = !isAndroid && (/iPhone|iPad|iPod|Macintosh|Mac OS X/.test(ua) || navigator.platform === 'MacIntel');
document.querySelectorAll('[data-store]').forEach((a) => {
  a.href = isApple ? STORE.ios : STORE.android;
  a.target = '_blank';
  a.rel = 'noopener';
  if (a.dataset.newTab) a.setAttribute('aria-label', `${a.getAttribute('aria-label')} ${a.dataset.newTab}`);
});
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

/* ---------- text reveals ---------- */
// shown when 30% of the block is on screen, or when it fills 30% of the screen
// (a block taller than ~3 screens, like the FAQ on a phone, never reaches 30% of itself)
const io = new IntersectionObserver((es) => es.forEach((e) => {
  const seen = e.intersectionRatio >= 0.3 || e.intersectionRect.height >= innerHeight * 0.3;
  e.target.classList.toggle('in', seen);
}), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
document.querySelectorAll('section, .mapwrap').forEach((s) => io.observe(s));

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
