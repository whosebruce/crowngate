/* Crowngate shared script. No libraries. Every effect is driven by scroll position,
   so nothing can be left hidden if a frame or an event is missed. */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const absTop = el => el.getBoundingClientRect().top + scrollY;

/* phone menu closes after a pick */
const menu = $('menu');
if (menu) menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.removeAttribute('open')));

/* contact form: preview only, sends nothing */
const form = $('form');
if (form) form.addEventListener('submit', e => {
  e.preventDefault();
  const out = $('sent');
  const name = $('fn').value.trim();
  out.textContent = `Thanks, ${name || 'friend'}. This is a preview, so nothing was sent. At launch this form goes straight to the Crowngate inbox.`;
  out.style.display = 'block';
});

/* strait.wavs waveform (decorative) */
const deck = $('deck');
if (deck) {
  let d = '';
  for (let i = 0; i < 150; i++) {
    const x = 4 + i * 8;
    const env = .35 + .65 * Math.abs(Math.sin(i * .055 + .4)) * (.7 + .3 * Math.sin(i * .31));
    const h = Math.max(4, Math.min(56, 56 * env * (.55 + .45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .53)))));
    d += `M${x} ${(60 - h).toFixed(1)}V${(60 + h).toFixed(1)}`;
  }
  deck.querySelectorAll('path').forEach(p => { p.setAttribute('d', d); p.setAttribute('stroke-width', '4.2'); p.setAttribute('stroke-linecap', 'round'); });
}

/* manifesto: words light up as it passes */
const mf = $('mf');
let words = [];
if (mf) {
  const gold = ['Sovereign', 'own', 'build,', 'scale.', 'yours.'];
  mf.innerHTML = mf.textContent.trim().split(/\s+/).map(x => `<span${gold.some(g => x.startsWith(g)) ? ' class="g"' : ''}>${x}</span>`).join(' ');
  words = [...mf.querySelectorAll('span')];
  if (!reduce) mf.classList.add('armed');
}

const flow = $('flow'), steps = flow ? [...flow.querySelectorAll('li')] : [];
const nav = $('nav');
// on the home page the next section waits, invisible, in the upper half of the screen and fades in as the veil lands
const gapsWrap = document.querySelector('.js #gaps > .wrap');

/* ---------- home hero: scroll-scrubbed gate ---------- */
const hero = $('hero');
const G = {on: false};
if (hero) {
  G.stage = $('stage'); G.cam = $('cam'); G.canvas = $('gcv'); G.poster = $('poster');
  G.ctx = G.canvas.getContext('2d', {alpha: false});
  G.frames = []; G.drawn = -1; G.live = false; G.set = '';
  G.N = 73;
  const saveData = navigator.connection && navigator.connection.saveData;
  G.on = !reduce;
  G.painted = false;
  G.load = set => {
    G.set = set; G.frames = new Array(G.N); G.live = false; G.drawn = -1; G.cam.classList.remove('live');
    const dims = set === 'tall' ? [720, 1280] : [1440, 810];
    G.canvas.width = dims[0]; G.canvas.height = dims[1];
    if (G.painted) G.fetch();
  };
  // the poster is the first paint; the sequence only starts loading after the page has loaded
  const start = () => { G.painted = true; G.fetch(); };
  if (document.readyState === 'complete') setTimeout(start, 150);
  else addEventListener('load', () => window.requestIdleCallback ? requestIdleCallback(start, {timeout: 600}) : setTimeout(start, 150));
  G.fetch = () => {
    const set = G.set;
    if (reduce || saveData || G.fetched === set) return;
    G.fetched = set;
    // coarse to fine, so scrubbing works early on slow connections
    const order = [], seen = new Set();
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < G.N; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
    if (!seen.has(G.N - 1)) order.splice(1, 0, G.N - 1);
    let coarse = 0;
    const need = order.filter((_, k) => k < 10).length;
    order.forEach((i, k) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (G.set !== set) return;
        const ready = () => {
          G.frames[i] = img;
          if (k < 10 && ++coarse >= need && !G.live) { G.live = true; G.drawn = -1; G.cam.classList.add('live'); }
          if (G.live) heroFrame(true);
        };
        img.decode ? img.decode().then(ready, ready) : ready();
      };
      img.src = `assets/gate/${set}/${String(i).padStart(3, '0')}.webp`;
    });
  };
}

function nearest(i) {
  const f = G.frames;
  for (let r = 0; r < G.N; r++) {
    if (f[i - r]) return f[i - r];
    if (f[i + r]) return f[i + r];
  }
  return null;
}

const M = {};
function measure() {
  const vh = innerHeight;
  M.vh = vh;
  if (hero) {
    const st = G.stage, vw = st.clientWidth, sh = st.clientHeight;
    const set = sh > vw ? 'tall' : 'wide';
    if (set !== G.set) G.load(set);
    const ar = set === 'tall' ? 720 / 1280 : 1440 / 810;
    let W = Math.max(vw, sh * ar), H = W / ar, left = (vw - W) / 2, top;
    G.off = 0; G.drop = 0;
    if (set === 'tall') {
      // push the arch down a little on tall phones so the headline sits in the dark band
      // a small drop keeps the crown clear of the headline on tall phones
      G.drop = (sh / vw > 1.6) ? 12 : 0;
      if (H < sh + G.drop) { H = sh + G.drop; W = H * ar; left = (vw - W) / 2; }
      top = G.drop;
      if (H - G.drop < sh) top = sh - H;
    } else {
      top = (sh - H) * .3;
      if (vw >= 640) G.off = vw * .17;   // arch starts right of centre, beside the headline
    }
    Object.assign(G.cam.style, {left: left + G.off + 'px', top: top + 'px', width: W + 'px', height: H + 'px'});
    G.W = W; G.H = H; G.top = top; G.left = left; G.sh = sh;
    G.ly = set === 'tall' ? .6 : .58;
    G.cam.style.transformOrigin = `${(W * .5).toFixed(1)}px ${(H * G.ly).toFixed(1)}px`;
    G.dy = sh / 2 - (top + H * G.ly);
    G.Z = 2.8;
    M.heroTop = absTop(hero); M.heroH = hero.offsetHeight; M.range = Math.max(1, M.heroH - vh);
  }
  if (mf) { M.mfTop = absTop(mf); M.mfH = mf.offsetHeight; }
  if (flow) { M.flTop = absTop(flow); M.flH = flow.offsetHeight; M.flWide = innerWidth >= 900; }
  if (deck) M.dkTop = absTop(deck);
  M.last = -1; M.lit = -1;
}

function heroFrame(force) {
  const t = clamp((scrollY - M.heroTop) / M.range);
  if (!force && t === M.last) return;
  M.last = t;
  const fi = Math.round(clamp(t / .48) * (G.N - 1));
  if (G.live && fi !== G.drawn) {
    const img = nearest(fi);
    if (img) { G.ctx.drawImage(img, 0, 0, G.canvas.width, G.canvas.height); G.drawn = G.frames[fi] ? fi : -1; }
  }
  const shift = ease(clamp(t / .38));
  const z = clamp((t - .33) / .29), ez = ease(z);
  const s = 1 + (G.Z - 1) * Math.pow(z, 1.6);
  G.cam.style.transform = `translate3d(${(-G.off * shift).toFixed(1)}px,${(G.dy * ez).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
  const st = G.stage.style;
  st.setProperty('--txt', clamp(t / .12).toFixed(4));
  st.setProperty('--fe', (1 - shift).toFixed(4));
  st.setProperty('--cue', clamp(1 - t * 10).toFixed(3));
  const flash = clamp((t - .34) / .11) * .92, veil = ease(clamp((t - .45) / .05));
  st.setProperty('--flash', flash.toFixed(4));
  st.setProperty('--veil', veil.toFixed(4));
  // the nav would sit as a muddy bar over the flash, so it steps aside until the veil has come down
  const navO = 1 - clamp(flash / .5) * (1 - clamp((veil - .5) / .5));
  if (nav) { nav.style.opacity = navO < .999 ? navO.toFixed(3) : ''; nav.classList.toggle('away', navO < .05); }
  if (gapsWrap) {
    const gv = Math.pow(veil, 1.5);   // tied to the veil: text only shows as the light goes down
    gapsWrap.style.opacity = gv < 1 ? gv.toFixed(3) : '';
    gapsWrap.style.visibility = gv < .01 ? 'hidden' : '';
  }
}

function frame() {
  const y = scrollY, vh = M.vh;
  // solid as soon as the veil is down and the next section is on screen
  if (nav) nav.classList.toggle('solid', hero ? (G.on ? (y - M.heroTop) / M.range >= .5 : y > M.heroTop + M.heroH - 90) : y > 40);
  if (hero && G.on) heroFrame(false);
  if (reduce) return;
  if (mf) {
    // every word is lit by the time the whole block is in view
    const lit = Math.round(clamp((y + vh * .85 - M.mfTop) / Math.max(1, M.mfH - vh * .15)) * words.length);
    if (lit !== M.lit) { M.lit = lit; words.forEach((w, i) => w.classList.toggle('on', i < lit)); }
  }
  if (flow) {
    const k = clamp((y + vh * .82 - M.flTop) / (M.flWide ? vh * .42 : M.flH + vh * .1));
    flow.style.setProperty('--k', k.toFixed(3));
    steps.forEach((s, i) => s.classList.toggle('on', k >= i / (steps.length - 1) - .02));
  }
  if (deck) deck.style.setProperty('--wp', clamp((y + vh - M.dkTop) / (vh * 1.6)).toFixed(4));
}
if (flow && reduce) steps.forEach(s => s.classList.add('on'));

let queued = false;
const tick = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; frame(); }); } };
const remeasure = () => { measure(); frame(); };
addEventListener('scroll', tick, {passive: true});
addEventListener('resize', remeasure);
if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
if (document.fonts) document.fonts.ready.then(remeasure);
addEventListener('load', remeasure);
remeasure();
})();
