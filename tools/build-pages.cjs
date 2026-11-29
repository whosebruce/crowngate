// Writes every page (index, division pages, about, contact, 404) plus sitemap.xml and robots.txt
// into the repo root. Shared header, footer and copy live here so all pages stay in step.
// Run from anywhere: node tools/build-pages.cjs   (Node 16+, no dependencies)
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..') + path.sep;
const SITE = 'https://crowngate.io/';
const CROWN = '<svg viewBox="0 0 26 20" aria-hidden="true"><path d="M2 18 0 4l7 5 6-9 6 9 7-5-2 14Z" fill="#e8b746"/></svg>';
const FONTS = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..600&family=Cinzel:wght@700&family=DM+Mono:wght@400;500&family=Schibsted+Grotesk:wght@400..700&display=swap';
const HERO_P = 'Crowngate is an AI-native company. We put AI and agentic workflows to work for small businesses, creators and artists, then build the software that keeps them independent.';

const NAV = [
  ['deploy.html', 'AI services'], ['creators.html', 'Creators'], ['strait-wavs.html', 'strait.wavs'], ['ledge.html', 'LEDGE'],
  ['real-players.html', 'Real Players'], ['nourish-net.html', 'Nourish Net'], ['about.html', 'About'], ['contact.html', 'Contact'],
];
const cur = (file, f) => file === f ? ' aria-current="page"' : '';

function head({file, title, desc, img = 'gate-closed-wide', root = ''}) {
  const url = file === 'index.html' ? SITE : SITE + file;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0b0706">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Crowngate">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}assets/img/${img}.jpg">
<meta property="og:image:width" content="1920">
<meta property="og:image:height" content="1085">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230b0706'/%3E%3Cpath d='M7 24 5 11l6.5 4.5L16 7l4.5 8.5L27 11l-2 13Z' fill='%23e8b746'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS}" rel="stylesheet">
<link rel="stylesheet" href="${root}assets/site.css">
<script>document.documentElement.classList.add('js')</script>
</head>`;
}

function header(file, root = '') {
  return `<a class="skip" href="#main">Skip to content</a>
<div class="grain" aria-hidden="true"></div>
<nav id="nav" aria-label="Main">
  <a class="mark" href="${root}index.html"${cur(file, 'index.html')}>${CROWN}Crowngate</a>
  <div class="links">
${NAV.map(([f, l]) => `    <a${f === 'contact.html' ? ' class="cta"' : ''} href="${root}${f}"${cur(file, f)}>${l}</a>`).join('\n')}
  </div>
  <details class="menu" id="menu">
    <summary><span class="o">Menu</span><span class="c">Close</span><b aria-hidden="true"></b></summary>
    <div class="sheet">
${[['index.html', 'Home'], ...NAV].map(([f, l], i) => `      <a href="${root}${f}"${cur(file, f)}><span>${String(i + 1).padStart(2, '0')}</span>${l}</a>`).join('\n')}
    </div>
  </details>
</nav>`;
}

function footer(file, root = '') {
  return `<footer>
  <div class="fgrid">
    <a class="mark" href="${root}index.html">${CROWN}Crowngate</a>
    <nav class="fnav" aria-label="All pages">
${[['index.html', 'Home'], ...NAV].map(([f, l]) => `      <a href="${root}${f}"${cur(file, f)}>${l}</a>`).join('\n')}
    </nav>
  </div>
  <div class="fbase"><span>crowngate.io · Atlanta, Georgia</span><span>© 2026 Crowngate</span></div>
</footer>
<script src="${root}assets/site.js" defer></script>
</body>
</html>
`;
}

const img = (name, alt, {eager = false, w = 1920, h = 1085, sizes = '100vw'} = {}) =>
  `<img src="assets/img/${name}.jpg" srcset="assets/img/${name}-960.jpg 960w, assets/img/${name}.jpg 1920w" sizes="${sizes}" width="${w}" height="${h}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

const openGate = (eager = false) => `<picture><source media="(orientation: portrait)" srcset="assets/img/gate-open-tall-960.jpg 542w, assets/img/gate-open-tall.jpg 1085w" sizes="100vw"><img src="assets/img/gate-open-wide.jpg" srcset="assets/img/gate-open-wide-960.jpg 960w, assets/img/gate-open-wide.jpg 1920w" sizes="100vw" width="1920" height="1085" alt=""${eager ? '' : ' loading="lazy"'} decoding="async"></picture>`;

const eb = (gn, gate, k, cls = '') => `<p class="eb${cls}">${gn ? `<span class="gn" aria-hidden="true">${gn}</span>` : ''}${gate ? `<span>${gate}</span>` : ''}<span class="k">${k}</span></p>`;

const CLOSER = (id = '') => `<section class="sec gatebg closer"${id ? ` id="${id}"` : ''} aria-labelledby="closer-h">
  ${openGate()}
  <div class="wrap">
    ${eb('', '', 'Start here')}
    <h2 id="closer-h" class="rv">Tell us what eats <em class="gt">your week.</em></h2>
    <p class="lede rv">Every engagement starts with an AI audit. Tell us where the hours go and we'll come back with what to automate first.</p>
    <div class="acts rv"><a class="btn gold" href="contact.html">Book an AI audit</a></div>
  </div>
</section>`;

const ICON = {
  owners: '<rect x="12" y="20" width="40" height="32" rx="4"/><path d="M24 20v-6h16v6M12 34h40"/>',
  creators: '<rect x="10" y="16" width="34" height="28" rx="5"/><path d="M44 26l12-7v26l-12-7Z"/>',
  artists: '<circle cx="22" cy="46" r="8"/><circle cx="46" cy="40" r="8"/><path d="M30 46V14l24-6v32"/>',
  traders: '<path d="M8 50l14-14 10 8 22-24"/><path d="M42 20h12v12"/>',
  community: '<path d="M32 54C16 44 8 34 8 24a12 12 0 0 1 24-4 12 12 0 0 1 24 4c0 10-8 20-24 30Z"/>',
};
const icon = k => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const GAPS = [
  ['owners', 'Business owners', 'AI know<span class="hy">-</span>how and working systems.', 'Audits, agentic workflows and automations that run while you sleep.', 'deploy.html', 'See how we deploy'],
  ['creators', 'Creators', 'Management and monetization.', 'Content systems, brand<span class="hy">-</span>deal operations and revenue setup.', 'creators.html', 'Creator management'],
  ['artists', 'Artists', 'The upfront cost of videos, production and rollout.', 'Production at cost, rollout plans and a platform to be heard.', 'strait-wavs.html', 'strait.wavs'],
  ['traders', 'New traders and investors', 'Education, process and tools.', 'Crown Academy, the Real Players community and LEDGE.', 'real-players.html', 'Real Players'],
  ['community', 'Communities', 'Food access and local resources.', 'Nourish Net, an independent nonprofit running on technology we build.', 'nourish-net.html', 'Nourish Net'],
];
const gapline = key => { const g = GAPS.find(x => x[0] === key); return `<div class="gapline rv">
      <div class="who"><div class="ic">${icon(g[0])}</div><h2>${g[1]}</h2></div>
      <dl><div><dt>The gap</dt><dd>${g[2]}</dd></div><div><dt>How we close it</dt><dd>${g[3]}</dd></div></dl>
    </div>`; };

const LEDGER = `<div class="ledger rv">
      <div class="lhd" aria-hidden="true"><span>Engagement</span><span>Scope</span><span>Price</span></div>
      <div class="lr"><h3>AI audit and roadmap</h3><p>A review of your workflows, the five highest-return automations, and a build plan. Credited toward a sprint if you start within 30 days.</p><span class="pr"><small>from</small> $1,000</span></div>
      <div class="lr"><h3>Implementation sprint</h3><p>Two to four weeks, fixed scope. We build, test and hand over working systems with training for your team.</p><span class="pr"><small>from</small> $3,000</span></div>
      <div class="lr"><h3>Monthly retainer</h3><p>Ongoing tuning, new workflows as you grow, and a direct line to the builders.</p><span class="pr"><small>from</small> $1,500<sub>/mo</sub></span></div>
    </div>`;
const FLOW = `<ol class="flow" id="flow">
      <li><span class="n">01</span><b>A lead comes in</b><span>From your site, DMs, email or a missed call.</span></li>
      <li><span class="n">02</span><b>An agent qualifies it</b><span>It answers questions in your voice and asks yours.</span></li>
      <li><span class="n">03</span><b>It books the meeting</b><span>On your calendar, with reminders sent.</span></li>
      <li><span class="n">04</span><b>Your records update</b><span>CRM, sheet or inbox, without anyone typing.</span></li>
      <li><span class="n">05</span><b>Follow<span class="hy">-</span>up runs itself</b><span>Until they buy, book or opt out. You review the wins.</span></li>
    </ol>`;
const CGRID = `<div class="c-grid">
      <div class="rv"><span class="n">01</span><h3>Content systems</h3><p>Planning, clipping, captions and posting run on a schedule across every platform.</p></div>
      <div class="rv"><span class="n">02</span><h3>Monetization setup</h3><p>Memberships, digital products, storefronts and affiliate stacks, set up and tracked.</p></div>
      <div class="rv"><span class="n">03</span><h3>Brand<span class="hy">-</span>deal ops</h3><p>Media kits, outreach, negotiation support and deliverable tracking.</p></div>
      <div class="rv"><span class="n">04</span><h3>Growth reporting</h3><p>One weekly view of what grew, what earned, and what to do next.</p></div>
    </div>`;
const TERMS = `<div class="terms rv"><div>10<span class="dash">–</span>20%<small>of the revenue we manage</small></div><div>$500<span class="dash">–</span>1,500<sub class="mo">/mo</sub><small>flat-fee option</small></div></div>`;
const SCREEN = (tilt = true) => `<figure class="shot rv">
        <div class="win${tilt ? ' tilt' : ''}" aria-label="Sample LEDGE screen">
          <div class="wbar" aria-hidden="true"><i></i><i></i><i></i><span>LEDGE</span></div>
          <div class="wbody">
            <div class="wside" aria-hidden="true"><b>LEDGE</b><span class="on">Journal</span><span>Budget</span><span>CSV import</span><span>Market news</span></div>
            <div class="wmain">
              <div class="stats"><div>Win rate<b>54%</b></div><div>Avg R<b class="up">+1.8</b></div><div>Month<b class="up">+6.2%</b></div></div>
              <div class="chart" aria-hidden="true"><svg viewBox="0 0 400 120" preserveAspectRatio="none"><defs><linearGradient id="eq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fe0a0" stop-opacity=".32"/><stop offset="1" stop-color="#5fe0a0" stop-opacity="0"/></linearGradient></defs><path d="M0 30H400M0 60H400M0 90H400" stroke="#1f2830" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M0 100 20 96 40 98 60 90 80 92 100 84 120 86 140 76 160 80 180 70 200 73 220 62 240 66 260 54 280 57 300 46 320 42 340 47 360 34 380 28 400 18V120H0Z" fill="url(#eq)"/><path d="M0 100 20 96 40 98 60 90 80 92 100 84 120 86 140 76 160 80 180 70 200 73 220 62 240 66 260 54 280 57 300 46 320 42 340 47 360 34 380 28 400 18" fill="none" stroke="#5fe0a0" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>
              <div class="srow"><span>Gold · long · plan followed</span><span class="up">+2.1R</span></div>
              <div class="srow"><span>NQ · short · early exit</span><span class="dn">−0.6R</span></div>
              <div class="srow"><span>Budget · trading capital</span><span>On track</span></div>
            </div>
          </div>
        </div>
        <div class="plinth" aria-hidden="true"></div>
        <figcaption class="note">Sample screen with illustrative data.</figcaption>
      </figure>`;
const MODS = `<ul class="mods">
        <li class="rv"><b>Foundations</b><span>Market structure, sessions and how price moves.</span></li>
        <li class="rv"><b>Risk</b><span>Position sizing, stops and protecting capital first.</span></li>
        <li class="rv"><b>The plan</b><span>Writing a trading plan and journaling it in LEDGE.</span></li>
        <li class="rv"><b>Psychology</b><span>Process over outcome, and how to sit through losses.</span></li>
        <li class="rv"><b>Review</b><span>Weekly reviews that turn data into better decisions.</span></li>
      </ul>`;
const DISCLAIM = '<p class="note disc-note">Crown Academy is education and process only. Nothing in it is investment advice.</p>';
const DIAL = `<svg class="dial" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="vd" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#3a2a22"/><stop offset="1" stop-color="#120a08"/></radialGradient><linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1bf"/><stop offset=".4" stop-color="#e8b746"/><stop offset=".75" stop-color="#a87a22"/><stop offset="1" stop-color="#6a4810"/></linearGradient></defs><circle cx="100" cy="100" r="96" fill="#0f0806" stroke="#e8b746" stroke-opacity=".35"/><g class="turn"><circle cx="100" cy="100" r="86" fill="none" stroke="#e8b746" stroke-opacity=".7" stroke-width="7" stroke-dasharray="1.2 7.8"/><circle cx="100" cy="100" r="74" fill="url(#vd)" stroke="#e8b746" stroke-opacity=".6"/><g stroke="#e8b746" stroke-width="4" stroke-linecap="round"><path d="M100 26v22M100 152v22M26 100h22M152 100h22"/></g><g fill="#e8b746"><circle cx="100" cy="24" r="5"/><circle cx="100" cy="176" r="5"/><circle cx="24" cy="100" r="5"/><circle cx="176" cy="100" r="5"/></g></g><circle cx="100" cy="100" r="34" fill="url(#au)"/><path d="M84 112 80 90l10 7 10-13 10 13 10-7-4 22Z" fill="#1b0a08"/></svg>`;
const VAULT = (here) => `<div class="vault rv" id="academy">
      ${DIAL}
      <h2>Crown Academy</h2>
      <p>Members-only. Sign in with Discord and your Real Players role unlocks the curriculum.</p>
      <a class="btn gold" href="${here}" id="gate">Members: sign in with Discord</a>
      <a class="btn" href="${here}">Join the Real Players Discord</a>
      <a class="btn" href="ledge.html">Open the LEDGE page</a>
      <p class="note">Preview: the Discord sign-in and invite link connect at launch.</p>
    </div>`;
const STRUCT = (hl = 'h2') => `<div class="root rv">${CROWN}<b>Crowngate</b><small>Parent company · holds the brands, code and IP</small></div>
    <ol class="branches">
      <li class="br rv"><span class="rn" aria-hidden="true">I</span><h3><a href="deploy.html">Build</a></h3><ul><li>AI deployment for small businesses</li><li>LEDGE</li><li>Agent workflows we deploy</li></ul></li>
      <li class="br rv"><span class="rn" aria-hidden="true">II</span><h3><a href="real-players.html">Learn</a></h3><ul><li>Real Players community</li><li>Crown Academy curriculum</li></ul></li>
      <li class="br rv"><span class="rn" aria-hidden="true">III</span><h3><a href="creators.html">Create</a></h3><ul><li>Creator management</li><li>strait.wavs</li><li>Artist production support</li></ul></li>
      <li class="br rv"><span class="rn" aria-hidden="true">IV</span><h3><a href="nourish-net.html">Give</a></h3><ul><li>Nourish Net, an independent nonprofit partner</li><li>Technology built by Crowngate</li></ul></li>
    </ol>`;
const MANI = (id) => `<section class="sec mani"${id ? ` id="${id}"` : ''} aria-label="The Crowngate standard">
  <svg class="mf-crown" viewBox="0 0 400 300" fill="none" stroke="#e8b746" stroke-width="1.2" aria-hidden="true"><path d="M40 280 10 60l100 70L200 10l90 120 100-70-30 220Z"/><path d="M52 250H348M58 270H342"/><circle cx="10" cy="60" r="10"/><circle cx="200" cy="10" r="10"/><circle cx="390" cy="60" r="10"/><circle cx="200" cy="200" r="22"/></svg>
  <div class="wrap">
    <p id="mf">Sovereign means owning your business, your craft and your time. We use AI to build, market, promote, sell and scale. We run every system in our own companies first, then we put it to work in yours.</p>
    <p class="sig">The Crowngate standard</p>
  </div>
</section>`;
const WAVS_VIS = `<div class="rec rv" aria-hidden="true">
        <div class="disc"></div><div class="sheen"></div>
        <div class="sleeve"><span>Crowngate · Create</span><b>strait<br>.wavs</b></div>
      </div>`;
const DECK = `<div class="deck rv" id="deck" aria-hidden="true">
      <svg class="base" viewBox="0 0 1200 120" preserveAspectRatio="none"><defs><linearGradient id="wvg" x1="0" x2="1"><stop offset="0" stop-color="#8ff0d2"/><stop offset="1" stop-color="#9b8cff"/></linearGradient></defs><path d="M0 60H1200" stroke-width="2"/></svg>
      <svg class="played" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0 60H1200" stroke-width="2"/></svg>
      <div class="ph"></div>
    </div>
    <div class="deck-meta" aria-hidden="true"><span>strait.wavs</span><span>A / B</span></div>`;
const TRACKS = `<ol class="tracks">
      <li class="rv"><span class="tn" aria-hidden="true">A1</span><b>STRAIT RADIO</b><p>Curated sets and shows that surface artists before everyone else finds them.</p></li>
      <li class="rv"><span class="tn" aria-hidden="true">A2</span><b>STRAIT TAPES</b><p>Mixtapes and compilations that put new voices next to each other.</p></li>
      <li class="rv"><span class="tn" aria-hidden="true">B1</span><b>The zine</b><p>Interviews, scenes and stories told by the people inside them.</p></li>
    </ol>`;
const FUND = `<div class="fund rv">
      <h2>Closing the upfront cost gap</h2>
      <div><p>Music videos, production and rollout cost money before a song earns any. We help artists get there with AI-assisted creative and rollout plans, production at cost, and select revenue-share projects funded by Crowngate.</p>
      <div class="acts"><a class="btn gold" href="contact.html">Ask about artist support</a></div></div>
    </div>`;

const page = (meta, body, bodyClass = '') => `${head(meta)}
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${header(meta.file, meta.root)}
<main id="main">
${body}
</main>
${footer(meta.file, meta.root)}`;

const P = {};

/* ---------------- HOME ---------------- */
P['index.html'] = page({file: 'index.html', title: 'Crowngate · AI that works for the business you own.', desc: HERO_P}, `<section id="hero" aria-labelledby="h1">
  <div class="stage" id="stage">
    <div class="cam" id="cam">
      <picture><source media="(orientation: portrait)" srcset="assets/gate/tall/000.webp" width="720" height="1280"><img id="poster" src="assets/gate/wide/000.webp" width="1440" height="810" alt="A carved stone arch with a gold crown above closed gold doors" fetchpriority="high"></picture>
      <canvas id="gcv" aria-hidden="true"></canvas>
      <div class="fe l" aria-hidden="true"></div><div class="fe t" aria-hidden="true"></div>
    </div>
    <div class="scrim" aria-hidden="true"></div>
    <div class="htext">
      <div class="ht">
        <p class="where">Crowngate · Atlanta, Georgia</p>
        <h1 id="h1">AI that works for the business <em class="gt">you own.</em></h1>
      </div>
      <div class="hb">
        <p>${HERO_P}</p>
        <div class="acts"><a class="btn gold" href="contact.html">Book an AI audit</a><a class="go" href="#gaps">Step through the gate <i></i></a></div>
      </div>
    </div>
    <div class="flash" aria-hidden="true"></div>
    <div class="veil" aria-hidden="true"></div>
    <span class="cue" aria-hidden="true">Scroll to open</span>
  </div>
</section>

<section id="gaps" class="sec" aria-labelledby="gaps-h">
  <div class="wrap gaps">
    <header class="gaps-head">
      ${eb('', '', 'Why Crowngate exists')}
      <h2 id="gaps-h">Talent is everywhere. <em class="gt">Access isn't.</em></h2>
      <p class="lede">Owners, creators, artists and new investors don't lack drive. They lack the systems, tools and capital big companies take for granted. We build the bridge, then teach you to cross it.</p>
    </header>
    <ol class="glist">
${GAPS.map((g, i) => `      <li class="gp rv"><div class="ic">${icon(g[0])}<span>0${i + 1}</span></div>
        <h3>${g[1]}</h3>
        <dl><div><dt>The gap</dt><dd>${g[2]}</dd></div><div><dt>How we close it</dt><dd>${g[3]}</dd></div></dl>
        <a class="go" href="${g[4]}">${g[5]} <i></i></a></li>`).join('\n')}
    </ol>
  </div>
</section>

${MANI('manifesto')}

<section id="deploy" class="sp" aria-labelledby="deploy-h" style="--pm:30% 50%;--pd:28% 50%">
  <figure>${img('deploy-inlay', 'Black stone with gold circuit lines inlaid across its surface', {sizes: '(min-width:960px) 50vw, 100vw'})}</figure>
  <div class="spt">
    ${eb('I', 'Build', 'Deploy', ' rv')}
    <h2 id="deploy-h" class="rv">AI in your operations in weeks, <em class="gt">not quarters.</em></h2>
    <p class="lede rv" style="margin-top:26px">We find where your time and money leak, then build agents and automations that handle the work, using the tools you already have.</p>
    <ul class="mini rv">
      <li>AI audit and roadmap<b><small>from</small> $1,000</b></li>
      <li>Implementation sprint<b><small>from</small> $3,000</b></li>
      <li>Monthly retainer<b><small>from</small> $1,500<sub class="mo">/mo</sub></b></li>
    </ul>
    <div class="acts rv"><a class="go" href="deploy.html">See AI services <i></i></a></div>
  </div>
</section>

<section id="creators" class="pp l" aria-labelledby="creators-h" style="--pm:72% 50%;--pd:60% 50%">
  ${img('creators-set', 'An empty studio set with a red armchair, a camera on a tripod and a softbox light')}
  <div class="wrap"><div class="ppi">
    ${eb('III', 'Create', 'Creator management', ' rv')}
    <h2 id="creators-h" class="rv">The same playbook, pointed at a channel.</h2>
    <p class="lede rv" style="margin-top:24px">We run the business side of a creator's brand with AI-assisted systems, so the creator can stay on camera.</p>
    ${TERMS}
    <div class="acts rv"><a class="go" href="creators.html">Creator management <i></i></a></div>
  </div></div>
</section>

<section id="wavs" class="pp r cool coolroom" aria-labelledby="wavs-h" style="--pm:28% 50%;--pd:30% 50%">
  ${img('wavs-room', 'Speaker stacks and a reel-to-reel tape machine lit in mint and blue')}
  <div class="wrap"><div class="ppi">
    ${eb('III', '', 'Create · strait.wavs', ' w rv')}
    <h2 id="wavs-h" class="rv">Underground sound, given a real stage.</h2>
    <p class="lede rv" style="margin-top:24px">strait.wavs is our music brand and artist discovery platform, and the proof that Crowngate builds culture as well as code.</p>
    <div class="acts rv"><a class="go" href="strait-wavs.html">Enter strait.wavs <i></i></a></div>
  </div></div>
</section>

<section id="inhouse" class="sec stone" aria-labelledby="inhouse-h">
  <div class="wrap">
    <div class="shead two">
      <div>
        ${eb('I', 'Build', 'Built in-house', ' rv')}
        <h2 id="inhouse-h" class="rv">We run on our own software.</h2>
      </div>
      <p class="lede rv">Crowngate holds the code and IP for everything here. LEDGE is the first product out the gate, and every workflow we deploy for clients runs in our own companies first.</p>
    </div>
    <div class="prod">
      <div class="rv">
        <h3 class="ledge-name">LEDGE</h3>
        <p>The trading journal and money system for traders building toward full-time: journal, budget, CSV import and market news in one place.</p>
        <div class="acts"><a class="btn" href="ledge.html">Explore LEDGE</a></div>
      </div>
      ${SCREEN()}
    </div>
  </div>
</section>

<section id="players" class="sp flip" aria-labelledby="players-h" style="--pm:35% 50%;--pd:30% 50%">
  <figure>${img('players-desk', 'An open ledger and a gold pen under a brass desk lamp, with charts glowing on screens behind', {sizes: '(min-width:960px) 50vw, 100vw'})}</figure>
  <div class="spt">
    ${eb('II', 'Learn', 'Real Players', ' rv')}
    <h2 id="players-h" class="rv">A community for building wealth <em class="gt">with discipline.</em></h2>
    <p class="lede rv" style="margin-top:26px">Real Players is where traders and investors learn the process, keep each other accountable and track the work. Members get Crown Academy, the full curriculum, and early access to LEDGE.</p>
    ${DISCLAIM}
    <div class="acts rv"><a class="go" href="real-players.html">Real Players <i></i></a></div>
  </div>
</section>

<section id="give" class="pp l mid give" aria-labelledby="give-h" style="--pm:62% 60%;--pd:62% 50%">
  ${img('give-table', 'An open arched door onto a garden, with a table of fresh produce and bread in morning light')}
  <div class="wrap"><div class="ppi">
    ${eb('IV', '', 'Give · Nourish Net', ' rv')}
    <h2 id="give-h" class="rv">Some gates should open <em class="gt">for free.</em></h2>
    <p class="lede rv" style="margin-top:24px">Nourish Net is an independent 501(c)(3) nonprofit working on community food access and resources. Crowngate builds and maintains the technology it runs on, so more of every dollar reaches people.</p>
    <div class="acts rv"><a class="go" href="nourish-net.html">Nourish Net <i></i></a></div>
  </div></div>
</section>

<section id="structure" class="sec" style="background:var(--bg2)" aria-labelledby="structure-h">
  <div class="wrap">
    <div class="shead c">
      ${eb('', '', 'How it fits together', ' rv')}
      <h2 id="structure-h" class="rv">One crown. Four gates.</h2>
    </div>
    <figure class="fourpic rv">${img('four-gates', 'Four stone arches with gold doors in a row beneath one gold crown', {h: 823})}</figure>
    ${STRUCT()}
    <div class="acts rv" style="justify-content:center;margin-top:56px"><a class="go" href="about.html">About Crowngate <i></i></a></div>
  </div>
</section>

${CLOSER('contact')}`);

/* ---------------- DEPLOY ---------------- */
P['deploy.html'] = page({file: 'deploy.html', title: 'AI services · Crowngate', desc: 'AI in your operations in weeks, not quarters. Crowngate finds where your time and money leak, then builds agents and automations that handle the work, using the tools you already have.', img: 'deploy-inlay'}, `<section class="pp r head" aria-labelledby="h1" style="--pm:30% 50%;--pd:20% 50%">
  ${img('deploy-inlay', 'Black stone with gold circuit lines inlaid across its surface', {eager: true})}
  <div class="wrap"><div class="ppi">
    ${eb('I', 'Build', 'Deploy')}
    <h1 id="h1">AI in your operations in weeks, <em class="gt">not quarters.</em></h1>
    <p class="lede" style="margin-top:28px">We find where your time and money leak, then build agents and automations that handle the work, using the tools you already have.</p>
    <div class="acts"><a class="btn gold" href="contact.html">Book an AI audit</a><a class="go" href="#engagements">How an engagement runs <i></i></a></div>
  </div></div>
</section>

<section class="sec" id="engagements" aria-labelledby="eng-h" style="background:var(--bg2)">
  <div class="wrap">
    ${gapline('owners')}
    <div class="shead two" style="margin-top:clamp(64px,7vw,110px)">
      <div>${eb('', '', 'How an engagement runs', ' rv')}<h2 id="eng-h" class="rv">Audit, then sprint, then retainer.</h2></div>
      <p class="lede rv">Every engagement starts with an AI audit. Tell us where the hours go and we'll come back with what to automate first.</p>
    </div>
    ${LEDGER}
  </div>
</section>

<section class="sec" aria-labelledby="flow-h">
  <div class="wrap">
    <div class="shead">${eb('', '', 'One example', ' rv')}<h2 id="flow-h" class="rv">What one agentic workflow looks like</h2></div>
    ${FLOW}
    <div class="shead two" style="margin-top:clamp(96px,11vw,170px)">
      <div>${eb('', '', 'What we automate', ' rv')}<h2 id="wf-h" class="rv">The work that eats your week.</h2></div>
      <p class="lede rv">Every workflow we deploy for clients runs in our own companies first.</p>
    </div>
    <ul class="wf">
      <li class="rv"><span>01</span>Lead intake</li><li class="rv"><span>02</span>Content engine</li><li class="rv"><span>03</span>Customer support desk</li><li class="rv"><span>04</span>Sales outreach</li><li class="rv"><span>05</span>Invoicing and bookkeeping prep</li><li class="rv"><span>06</span>Weekly reporting</li>
    </ul>
  </div>
</section>

<section class="sec" aria-labelledby="faq-h">
  <div class="wrap">
    <div class="shead">${eb('', '', 'Questions', ' rv')}<h2 id="faq-h" class="rv">Before you book.</h2></div>
    <dl class="faq">
      <div class="rv"><dt>Do we need new software?</dt><dd>No. We build agents and automations using the tools you already have.</dd></div>
      <div class="rv"><dt>What does the audit cover?</dt><dd>A review of your workflows, the five highest-return automations, and a build plan. It is credited toward a sprint if you start within 30 days.</dd></div>
      <div class="rv"><dt>How long does a build take?</dt><dd>An implementation sprint runs two to four weeks with a fixed scope, and ends with working systems and training for your team.</dd></div>
      <div class="rv"><dt>What happens after the sprint?</dt><dd>The monthly retainer covers ongoing tuning, new workflows as you grow, and a direct line to the builders.</dd></div>
    </dl>
  </div>
</section>

${CLOSER()}`);

/* ---------------- CREATORS ---------------- */
P['creators.html'] = page({file: 'creators.html', title: 'Creator management · Crowngate', desc: "The same playbook, pointed at a channel. Crowngate runs the business side of a creator's brand with AI-assisted systems, so the creator can stay on camera.", img: 'creators-set'}, `<section class="pp l head" aria-labelledby="h1" style="--pm:70% 50%;--pd:62% 50%">
  ${img('creators-set', 'An empty studio set with a red armchair, a camera on a tripod and a softbox light', {eager: true})}
  <div class="wrap"><div class="ppi">
    ${eb('III', 'Create', 'Creator management')}
    <h1 id="h1">The same playbook, pointed at a channel.</h1>
    <p class="lede" style="margin-top:28px">We run the business side of a creator's brand with AI-assisted systems, so the creator can stay on camera.</p>
    <div class="acts"><a class="btn gold" href="contact.html">Talk to us about your channel</a></div>
  </div></div>
</section>

<section class="sec redroom" aria-labelledby="run-h">
  <div class="wrap">
    ${gapline('creators')}
    <div class="shead two" style="margin-top:clamp(64px,7vw,110px)">
      <div>${eb('', '', 'What we run', ' rv')}<h2 id="run-h" class="rv">The business side, handled.</h2></div>
      <p class="lede rv">Content, money, deals and reporting, run on AI-assisted systems.</p>
    </div>
    ${CGRID}
    <div class="shead" style="margin:clamp(80px,9vw,140px) 0 0">${eb('', '', 'Pricing', ' rv')}<h2 id="terms-h" class="rv">Two ways to work together.</h2></div>
    ${TERMS}
  </div>
</section>

${CLOSER()}`);

/* ---------------- STRAIT.WAVS ---------------- */
P['strait-wavs.html'] = page({file: 'strait-wavs.html', title: 'strait.wavs · Crowngate', desc: 'Underground sound, given a real stage. strait.wavs is our music brand and artist discovery platform, and the proof that Crowngate builds culture as well as code.', img: 'wavs-room'}, `<section class="pp r head" aria-labelledby="h1" style="--pm:22% 50%;--pd:30% 50%">
  ${img('wavs-room', 'Speaker stacks and a reel-to-reel tape machine lit in mint and blue', {eager: true})}
  <div class="wrap"><div class="ppi">
    ${eb('III', '', 'Create · strait.wavs', ' w')}
    <h1 id="h1">Underground sound, given a real stage.</h1>
    <p class="lede" style="margin-top:28px">strait.wavs is our music brand and artist discovery platform, and the proof that Crowngate builds culture as well as code.</p>
  </div></div>
</section>

<section class="sec coolroom" aria-labelledby="ab-h">
  <div class="wrap">
    <div class="w-top">
      ${WAVS_VIS}
      <div>
        ${eb('', '', 'Side A, side B', ' rv')}
        <h2 id="ab-h" class="rv">Radio, tapes and a zine.</h2>
        <p class="lede rv" style="margin-top:24px">Three ways strait.wavs puts new artists in front of people.</p>
      </div>
    </div>
    ${DECK}
    ${TRACKS}
    <div style="margin-top:clamp(64px,7vw,110px)"></div>
    ${gapline('artists')}
    ${FUND}
  </div>
</section>`, 'cool');

/* ---------------- LEDGE ---------------- */
P['ledge.html'] = page({file: 'ledge.html', title: 'LEDGE · Crowngate', desc: 'LEDGE is the trading journal and money system for traders building toward full-time: journal, budget, CSV import and market news in one place.', img: 'players-desk'}, `<section class="ph0" aria-labelledby="h1">
  <div class="wrap prod">
    <div>
      ${eb('I', 'Build', 'Built in-house')}
      <h1 id="h1" class="ledge-name" style="font-size:clamp(64px,9vw,150px)">LEDGE</h1>
      <p class="lede">The trading journal and money system for traders building toward full-time: journal, budget, CSV import and market news in one place.</p>
      <div class="acts"><a class="btn gold" href="real-players.html">Early access comes with Real Players</a></div>
    </div>
    ${SCREEN()}
  </div>
</section>

<section class="sec" aria-labelledby="own-h" style="background:var(--bg2)">
  <div class="wrap">
    <div class="shead two">
      <div>${eb('', '', 'Built in-house', ' rv')}<h2 id="own-h" class="rv">We run on our own software.</h2></div>
      <p class="lede rv">Crowngate holds the code and IP for everything here. LEDGE is the first product out the gate, and every workflow we deploy for clients runs in our own companies first.</p>
    </div>
  </div>
</section>

<section class="sp" aria-labelledby="rp-h" style="--pm:35% 50%;--pd:30% 50%">
  <figure>${img('players-desk', 'An open ledger and a gold pen under a brass desk lamp, with charts glowing on screens behind', {sizes: '(min-width:960px) 50vw, 100vw'})}</figure>
  <div class="spt">
    ${eb('II', 'Learn', 'Real Players', ' rv')}
    <h2 id="rp-h" class="rv">Early access through Real Players.</h2>
    <p class="lede rv" style="margin-top:26px">Members get Crown Academy, the full curriculum, and early access to LEDGE.</p>
    <ul class="mods" style="counter-reset:m 2;margin-top:34px"><li class="rv"><b>The plan</b><span>Writing a trading plan and journaling it in LEDGE.</span></li></ul>
    ${DISCLAIM}
    <div class="acts rv"><a class="go" href="real-players.html">Real Players <i></i></a></div>
  </div>
</section>`);

/* ---------------- REAL PLAYERS ---------------- */
P['real-players.html'] = page({file: 'real-players.html', title: 'Real Players and Crown Academy · Crowngate', desc: 'Real Players is where traders and investors learn the process, keep each other accountable and track the work. Crown Academy is education and process only. Nothing in it is investment advice.', img: 'players-desk'}, `<section class="pp r head mid" aria-labelledby="h1" style="--pm:35% 50%;--pd:20% 50%">
  ${img('players-desk', 'An open ledger and a gold pen under a brass desk lamp, with charts glowing on screens behind', {eager: true})}
  <div class="wrap"><div class="ppi">
    ${eb('II', 'Learn', 'Real Players')}
    <h1 id="h1">A community for building wealth <em class="gt">with discipline.</em></h1>
    <p class="lede" style="margin-top:28px">Real Players is where traders and investors learn the process, keep each other accountable and track the work. Members get Crown Academy, the full curriculum, and early access to LEDGE.</p>
    ${DISCLAIM.replace(' disc-note', '')}
    <div class="acts"><a class="btn gold" href="#academy">Crown Academy</a></div>
  </div></div>
</section>

<section class="sec" aria-labelledby="cur-h">
  <div class="wrap" style="margin-bottom:clamp(64px,7vw,110px)">${gapline('traders')}</div>
  <div class="wrap pl">
    <div>
      ${eb('', '', 'The curriculum', ' rv')}
      <h2 id="cur-h" class="rv" style="margin-bottom:clamp(40px,5vw,64px)">Five modules, in order.</h2>
      ${MODS}
      ${DISCLAIM}
    </div>
    ${VAULT('#academy')}
  </div>
</section>`);

/* ---------------- NOURISH NET ---------------- */
P['nourish-net.html'] = page({file: 'nourish-net.html', title: 'Nourish Net · Crowngate', desc: 'Some gates should open for free. Nourish Net is an independent 501(c)(3) nonprofit working on community food access and resources. Crowngate builds and maintains the technology it runs on.', img: 'give-table'}, `<section class="pp l head give" aria-labelledby="h1" style="--pm:66% 55%;--pd:60% 50%">
  ${img('give-table', 'An open arched door onto a garden, with a table of fresh produce and bread in morning light', {eager: true})}
  <div class="wrap"><div class="ppi">
    ${eb('IV', '', 'Give · Nourish Net')}
    <h1 id="h1">Some gates should open <em class="gt">for free.</em></h1>
    <p class="lede" style="margin-top:28px">Nourish Net is an independent 501(c)(3) nonprofit working on community food access and resources. Crowngate builds and maintains the technology it runs on, so more of every dollar reaches people.</p>
  </div></div>
</section>

<section class="sec" aria-labelledby="ngap">
  <div class="wrap">
    ${gapline('community').replace('<h2>', '<h2 id="ngap">')}
    <div class="shead two" style="margin:clamp(48px,5vw,72px) 0 0">
      <div>${eb('IV', '', 'Give', ' rv')}<h2 class="rv">Where it sits.</h2></div>
      <ul class="mini rv" style="margin:0"><li>Nourish Net, an independent nonprofit partner</li><li>Technology built by Crowngate</li></ul>
    </div>
    <div class="acts rv" style="margin-top:28px"><a class="go" href="about.html">About Crowngate <i></i></a></div>
  </div>
</section>`);

/* ---------------- ABOUT ---------------- */
P['about.html'] = page({file: 'about.html', title: 'About Crowngate', desc: `${HERO_P} Atlanta, Georgia.`}, `<section class="pp l head shift" aria-labelledby="h1" style="--pm:50% 30%;--pd:50% 30%">
  <picture><source media="(orientation: portrait)" srcset="assets/img/gate-closed-tall.jpg" width="1085" height="1920"><img src="assets/img/gate-closed-wide.jpg" srcset="assets/img/gate-closed-wide-960.jpg 960w, assets/img/gate-closed-wide.jpg 1920w" sizes="100vw" width="1920" height="1085" alt="A carved stone arch with a gold crown above closed gold doors" fetchpriority="high"></picture>
  <div class="wrap"><div class="ppi">
    ${eb('', '', 'About Crowngate · Atlanta, Georgia')}
    <h1 id="h1">Talent is everywhere. <em class="gt">Access isn't.</em></h1>
    <p class="lede" style="margin-top:28px">${HERO_P}</p>
    <p class="lede">Owners, creators, artists and new investors don't lack drive. They lack the systems, tools and capital big companies take for granted. We build the bridge, then teach you to cross it.</p>
  </div></div>
</section>

${MANI()}

<section class="sec" aria-labelledby="structure-h" style="background:var(--bg2)">
  <div class="wrap">
    <div class="shead c">${eb('', '', 'How it fits together', ' rv')}<h2 id="structure-h" class="rv">One crown. Four gates.</h2></div>
    <figure class="fourpic rv">${img('four-gates', 'Four stone arches with gold doors in a row beneath one gold crown', {h: 823})}</figure>
    ${STRUCT()}
    <p class="note" style="text-align:center;margin-top:40px">Crown Academy is education and process only. Nothing in it is investment advice.</p>
  </div>
</section>

<section class="sec stone" aria-labelledby="own-h">
  <div class="wrap">
    <div class="shead two" style="margin:0">
      <div>${eb('I', 'Build', 'Built in-house', ' rv')}<h2 id="own-h" class="rv">We run on our own software.</h2></div>
      <div><p class="lede rv">Crowngate holds the code and IP for everything here. LEDGE is the first product out the gate, and every workflow we deploy for clients runs in our own companies first.</p>
      <div class="acts rv" style="margin-top:18px"><a class="btn" href="ledge.html">Explore LEDGE</a></div></div>
    </div>
  </div>
</section>

${CLOSER()}`);

/* ---------------- CONTACT ---------------- */
P['contact.html'] = page({file: 'contact.html', title: 'Contact · Crowngate', desc: "Tell us what eats your week. Every engagement starts with an AI audit. Tell us where the hours go and we'll come back with what to automate first.", img: 'gate-open-wide'}, `<section class="gatebg contact-page" aria-labelledby="h1">
  ${openGate(true)}
  <div class="final">
    <span class="key" aria-hidden="true">${CROWN}</span>
    ${eb('', '', 'Start here')}
    <h1 id="h1">Tell us what eats <em class="gt">your week.</em></h1>
    <p class="lede">Every engagement starts with an AI audit. Tell us where the hours go and we'll come back with what to automate first.</p>
    <form id="form">
      <div class="two">
        <label class="f">Your name<input id="fn" required autocomplete="name"></label>
        <label class="f">Business<input id="fb" autocomplete="organization"></label>
      </div>
      <div class="two">
        <label class="f">Email<input id="fe" type="email" required autocomplete="email"></label>
        <label class="f">I'm interested in<select id="fi"><option>AI audit and roadmap</option><option>Implementation sprint</option><option>Monthly retainer</option><option>Creator management</option><option>strait.wavs and artist support</option><option>Real Players</option></select></label>
      </div>
      <label class="f">What would you hand to an AI first?<textarea id="fm" placeholder="Follow-ups, scheduling, content, invoicing..."></textarea></label>
      <button class="btn gold" type="submit">Request my audit</button>
      <div id="sent" role="status"></div>
    </form>
  </div>
</section>`);

/* ---------------- 404 ---------------- */
P['404.html'] = page({file: '404.html', root: '/', title: 'Page not found · Crowngate', desc: 'This page could not be found.'}, `<section class="gatebg closer" aria-labelledby="h1" style="min-height:100svh;display:flex;align-items:center;justify-content:center;padding-top:calc(var(--nav) + 60px)">
  <picture><source media="(orientation: portrait)" srcset="/assets/img/gate-closed-tall.jpg"><img src="/assets/img/gate-closed-wide.jpg" srcset="/assets/img/gate-closed-wide-960.jpg 960w, /assets/img/gate-closed-wide.jpg 1920w" sizes="100vw" width="1920" height="1085" alt=""></picture>
  <div class="wrap">
    ${eb('', '', 'Error 404')}
    <h1 id="h1" style="max-width:11ch;margin:0 auto">This gate <em class="gt">stays shut.</em></h1>
    <p class="lede" style="margin:28px auto 0">The page you were looking for isn't here.</p>
    <div class="acts"><a class="btn gold" href="/index.html">Back to the home page</a><a class="btn" href="/contact.html">Contact</a></div>
  </div>
</section>`);

for (const [f, html] of Object.entries(P)) fs.writeFileSync(OUT + f, html);

fs.writeFileSync(OUT + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['', ...NAV.map(n => n[0])].map(f => `  <url><loc>${SITE}${f}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(OUT + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log('wrote', Object.keys(P).join(' '));
