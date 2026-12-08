// Builds every case study page in work/ from work/cases.cjs.
// Run: node work/build.cjs   (no dependencies; writes work/<slug>/index.html and work/cases.json)
const fs = require('fs');
const path = require('path');
const CASES = require('./cases.cjs');

const GROUNDS = { sky: 'ink', rose: 'ink', print: 'ink', paper: 'ink', yellow: 'ink', lilac: 'ink', mint: 'ink',
  night: 'paper', glass: 'paper', ink: 'paper', cobalt: 'paper', purple: 'paper', red: 'paper', forest: 'paper', orange: 'ink' };
const TAPES = ['rgba(255,199,46,.85)', 'rgba(255,92,158,.75)', 'rgba(23,178,164,.75)', 'rgba(107,59,214,.6)', 'rgba(255,119,51,.75)'];

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const md = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const rot = (i, k = 1) => (((i * 37 + 11) % 9) - 4) * 0.45 * k;
const two = n => (n < 10 ? '0' : '') + n;

function media(m, i, extra = '') {
  if (!m) return '';
  if (m.vid) return `<video src="media/${esc(m.vid)}" ${m.poster ? `poster="media/${esc(m.poster)}"` : ''} muted loop playsinline preload="none" data-inview aria-label="${esc(m.alt || m.cap || '')}" ${extra}></video>`;
  return `<img src="media/${esc(m.img)}" alt="${esc(m.alt || '')}" loading="lazy" ${extra}>`;
}

const block = {
  story(b) {
    return `<div class="cs-story-in">
      <p class="fig" data-reveal>${esc(b.fig)}</p>
      <h2 class="cs-big" data-words>${md(b.head)}</h2>
      ${b.paras && b.paras.length ? `<div class="cs-cols${b.paras.length === 1 ? ' one' : ''}">${b.paras.map((p, i) => `<p data-reveal style="--rd:${i * 0.1}s">${md(p)}</p>`).join('')}</div>` : ''}
      ${b.aside ? `<p class="serif cs-aside" data-reveal>${esc(b.aside)}</p>` : ''}
    </div>
    ${b.bands ? `<div class="bands cs-bands" aria-hidden="true">${b.bands.map((t, i) => {
      const run = (t + ' ').repeat(6);
      return `<div class="band ${i % 2 ? 'b4' : 'b2'}"><div class="track${i % 2 ? ' rev' : ''}"><span>${esc(run)}</span><span>${esc(run)}</span></div></div>`;
    }).join('')}</div>` : ''}`;
  },
  plates(b) {
    return `<div class="reg r1" aria-hidden="true"></div><div class="reg r2" aria-hidden="true"></div>
    <div class="cs-details-head">
      <p class="fig" data-reveal>${esc(b.fig)}</p>
      <h2 class="misprint" data-text="${esc(b.head)}">${esc(b.head)}</h2>
      ${b.aside ? `<p class="serif cs-aside ink" data-reveal>${esc(b.aside)}</p>` : ''}
      ${b.text ? `<p class="cs-lede" data-reveal>${md(b.text)}</p>` : ''}
    </div>
    ${b.items.map((it, i) => `<article class="plate${i % 2 ? ' flip' : ''}" data-reveal style="--rot:${rot(i + 1)}deg;--tape:${TAPES[i % 5]};--trot:${rot(i + 3, 2)}deg">
      <span class="plate-num" aria-hidden="true">${two(i + 1)}</span>
      <figure class="plate-media" data-cursor="closer">${media(it, i)}</figure>
      <div class="plate-copy">
        <p class="fig">${esc(it.fig || '')}</p>
        ${it.h ? `<h3>${md(it.h)}</h3>` : ''}
        ${it.p ? `<p>${md(it.p)}</p>` : ''}
      </div>
    </article>`).join('')}`;
  },
  pinboard(b) {
    return `<div class="cs-pin-head">
      <p class="fig" data-reveal>${esc(b.fig)}</p>
      <h2 class="cs-big" data-words>${md(b.head)}</h2>
      ${b.text ? `<p class="cs-lede" data-reveal>${md(b.text)}</p>` : ''}
    </div>
    <div class="pinboard${b.dense ? ' dense' : ''}">
      ${b.items.map((it, i) => `<figure class="pin${it.size ? ' ' + it.size : ''}" data-speed="${(((i * 7) % 5) - 2) * 0.03}" style="--rot:${rot(i, 1.6)}deg;--tape:${TAPES[i % 5]};--trot:${rot(i + 2, 3)}deg;--pd:${(i % 6) * 0.06}s">
        <div class="pin-in"${it.film ? ` data-film="media/${esc(it.film)}" data-cursor="play"` : ''}>${media(it, i)}</div>
        ${it.cap ? `<figcaption><span class="fig">${esc(it.tag || two(i + 1))}</span><span class="serif">${md(it.cap)}</span></figcaption>` : ''}
      </figure>`).join('')}
    </div>`;
  },
  wide(b) {
    return `<div class="cs-wide-head">
      <p class="fig" data-reveal>${esc(b.fig)}</p>
      <h2 class="cs-big" data-words>${md(b.head)}</h2>
      ${b.text ? `<p class="cs-lede" data-reveal>${md(b.text)}</p>` : ''}
    </div>
    <figure class="cs-wide-fig${b.tall ? ' tall' : ''}" data-reveal>
      <div class="cs-wide-in">${media(b)}</div>
      ${b.cap ? `<figcaption class="serif">(${esc(b.cap)})</figcaption>` : ''}
    </figure>`;
  },
  strip(b, c) {
    const frames = fs.readdirSync(path.join(__dirname, c.slug, 'media', 'strip')).filter(f => f.endsWith('.webp')).length;
    return `<div class="cs-seq-pin">
      <div class="cs-seq-head">
        <p class="fig">${esc(b.fig)}</p>
        <h2 class="cs-big on-dark" data-words>${md(b.head)}</h2>
        <p class="cs-tc serif"><b>00:00</b> <span class="cs-tc-of">/ ${esc(b.total)}</span></p>
      </div>
      <div class="strip-wrap"><div class="strip"></div></div>
      <ol class="beats" style="--n:${b.beats.length}">
        ${b.beats.map(x => `<li data-at="${x.at}"><span class="fig">${esc(x.t)}</span><b>${esc(x.label)}</b><span class="serif">(${esc(x.text)})</span></li>`).join('')}
      </ol>
    </div>` + `\n<!--frames:${frames}-->`;
  },
  pull(b) {
    return `<div class="cs-pull-pin">
      <div class="cs-pull-frame">${media(b)}</div>
      <p class="cs-pull-cap"><span class="fig">${esc(b.fig || 'Closing frame')}</span><span class="serif">(${esc(b.cap)})</span></p>
    </div>`;
  },
  log(b, c, i) {
    return `<div class="cs-log-in${i % 2 ? ' flip' : ''}">
      <div class="cs-log-copy">
        <p class="fig" data-reveal>${esc(b.fig)}</p>
        <h2 class="cs-big" data-words>${md(b.head)}</h2>
        ${(b.paras || []).map(p => `<p data-reveal>${md(p)}</p>`).join('')}
        ${b.steps ? `<ol class="steps">${b.steps.map((s, k) => `<li data-reveal style="--rd:${k * 0.06}s"><b class="fig">${esc(s[0])}</b><span>${md(s[1])}</span></li>`).join('')}</ol>` : ''}
      </div>
      ${b.film ? `<figure class="cs-log-film" data-tilt data-reveal><div class="cs-log-film-in" data-film="media/${esc(b.film)}" ${b.poster ? `data-poster="media/${esc(b.poster)}"` : ''} data-cursor="play">
        <div class="cs-log-media">${b.loop ? `<video src="media/${esc(b.loop)}" ${b.poster ? `poster="media/${esc(b.poster)}"` : ''} muted loop playsinline preload="none" data-inview></video>` : `<img src="media/${esc(b.poster)}" alt="" loading="lazy"><span class="cs-playdot" aria-hidden="true">▶</span>`}</div>
        <figcaption><span class="fig">${esc(b.filmTag || 'Film')}</span><span class="serif">(${esc(b.filmCap || 'play with sound')})</span></figcaption></div></figure>` : ''}
      ${b.img ? `<figure class="cs-log-film" data-tilt data-reveal><div class="cs-log-film-in"><div class="cs-log-media">${media(b.img)}</div>${b.img.cap ? `<figcaption><span class="fig">${esc(b.img.tag || 'fig.')}</span><span class="serif">(${esc(b.img.cap)})</span></figcaption>` : ''}</div></figure>` : ''}
    </div>
    ${b.thumbs ? `<div class="pinboard small">${b.thumbs.map((it, k) => `<figure class="pin" data-speed="${(((k * 7) % 5) - 2) * 0.025}" style="--rot:${rot(k + i, 1.4)}deg;--tape:${TAPES[(k + i) % 5]};--trot:${rot(k + 2, 3)}deg;--pd:${k * 0.07}s"><div class="pin-in">${media(it)}</div>${it.cap ? `<figcaption><span class="serif">${md(it.cap)}</span></figcaption>` : ''}</figure>`).join('')}</div>` : ''}`;
  },
  wall(b) {
    return `<div class="cs-pin-head">
      <p class="fig" data-reveal>${esc(b.fig)}</p>
      <h2 class="cs-big" data-words>${md(b.head)}</h2>
      ${b.text ? `<p class="cs-lede" data-reveal>${md(b.text)}</p>` : ''}
    </div>
    <div class="wall">${b.items.map(([f, n]) => `<figure class="wall-card" title="${esc(n)}"><img src="media/${esc(f)}" alt="${esc(n)}" loading="lazy"></figure>`).join('')}</div>
    ${b.foot ? `<p class="serif cs-aside" data-reveal>${esc(b.foot)}</p>` : ''}`;
  },
  shout(b) {
    return `<div class="cs-shout-in">
      ${b.fig ? `<p class="fig" data-reveal>${esc(b.fig)}</p>` : ''}
      ${b.lines.map(l => `<p class="cs-shout-line">${esc(l)}</p>`).join('')}
      ${b.cap ? `<p class="serif cs-aside" data-reveal>(${esc(b.cap)})</p>` : ''}
    </div>`;
  },
  method(b, c) {
    return `<div class="rays" aria-hidden="true"></div>
    <div class="cs-method-in">
      ${b.img ? `<figure class="cs-dir" data-reveal>
        <div class="cs-dir-in">${media(b.img)}</div>
        ${b.img.cap ? `<figcaption class="serif">(${esc(b.img.cap)})</figcaption>` : ''}
      </figure>` : ''}
      <div class="cs-method-copy">
        <p class="fig" data-reveal>${esc(b.fig)}</p>
        <h2 class="glass-title" data-words>${md(b.head)}</h2>
        ${(b.paras || []).map(p => `<p data-reveal>${md(p)}</p>`).join('')}
        ${b.credit ? `<p class="cs-credit fig" data-reveal>${esc(b.credit)}</p>` : ''}
        ${c.note ? `<p class="cs-note serif" data-reveal>(${esc(c.note)})</p>` : ''}
        ${c.film ? `<button class="slip cs-play" type="button" data-film="media/${esc(c.film)}" data-poster="media/${esc(c.poster)}" data-cursor="play"><span class="serif">(watch it with sound.)</span></button>` : ''}
      </div>
    </div>`;
  }
};

const CLASS = { story: 'cs-story', plates: 'cs-details', pinboard: 'cs-pinsec', wide: 'cs-wide', strip: 'cs-seq', pull: 'cs-pull', log: 'cs-log', wall: 'cs-wallsec', shout: 'cs-shout', method: 'cs-method' };
const DEFAULT_GROUND = { story: 'rose', plates: 'print', pinboard: 'paper', wide: 'print', strip: 'night', pull: 'night', log: 'paper', wall: 'ink', shout: 'yellow', method: 'glass' };

function page(c, i) {
  const next = CASES[(i + 1) % CASES.length];
  let chapterNo = 1;
  // the scroll-scrubbed filmstrip ("strip") is switched off site-wide: it took too long to scroll through.
  // Its blocks stay in cases.cjs; the figure numbers after it are renumbered so there is no gap.
  const blocks = c.blocks.filter(b => b.type !== 'strip');
  let figNo = 1;
  blocks.forEach(b => { if (/^fig\. \d+/.test(b.fig || '')) b.fig = b.fig.replace(/^fig\. \d+/, 'fig. ' + (++figNo)); });
  const sections = blocks.map((b, k) => {
    if (b.type !== 'pull') chapterNo++;
    const g = b.ground || DEFAULT_GROUND[b.type];
    const chapter = `${two(b.type === 'pull' ? chapterNo : chapterNo)}, ${b.chapter}`;
    let inner = block[b.type](b, c, k);
    let attrs = '';
    if (b.type === 'strip') {
      const frames = +inner.match(/<!--frames:(\d+)-->/)[1];
      inner = inner.replace(/\n<!--frames:\d+-->/, '');
      attrs = ` data-frames="${frames}" data-dur="${b.dur}" data-base="media/strip/"`;
    }
    const edge = (b.type === 'story' || b.edge) ? `<svg class="edge" viewBox="0 0 1600 40" preserveAspectRatio="none" aria-hidden="true"><path data-scallop/></svg>` : '';
    return `  <section class="${CLASS[b.type]} g-${g}" id="${b.id || b.type + k}" data-chapter="${esc(chapter)}" data-tone="${GROUNDS[g]}"${attrs}>
    ${edge}${inner}
  </section>`;
  }).join('\n\n');

  const h = c.hero;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.name)} — Dream City Studio</title>
<meta name="description" content="${esc(c.description)}">
<meta name="theme-color" content="${esc(h.ground)}">
<meta property="og:title" content="${esc(c.name)} — Dream City Studio">
<meta property="og:description" content="${esc(c.description)}">
<meta property="og:image" content="media/${esc(c.poster)}">
<link rel="icon" href="../../logo/app-icon-night.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,400..800&family=Fraunces:ital,opsz,wght@1,9..144,400..600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../css/site.css">
<link rel="stylesheet" href="../../css/case.css">
</head>
<body class="case is-loading" style="--hg:${h.ground};--ht:${h.title || 'var(--paper)'};--hk:${h.ink || 'var(--ink)'};--sun1:${h.sun || 'var(--yellow)'};--sun2:${h.rays || 'rgba(255,119,51,.9)'};--curb:${h.curb || '#3B3150'};--curb2:${h.curbEdge || '#E9E2D0'}">

<div class="grain" aria-hidden="true"></div>
<div class="drop" id="drop" aria-hidden="true"><i></i><span></span></div>

<header class="run" id="run" data-tone="${h.tone || 'ink'}">
  <a class="run-brand" href="../../index.html" aria-label="Dream City Studio — home">
    <span class="run-mark" id="runMark"></span><b>Dream City Studio</b>
  </a>
  <span class="run-chapter serif" aria-hidden="true"><span id="runChapter">— 01, ${esc(h.chapter)}</span></span>
  <nav class="run-nav" aria-label="Case study">
    <a href="#film">Film</a><a href="#method">Making</a><a href="../${next.slug}/">Next</a><a href="../../index.html#work">All work</a>
  </nav>
  <span class="run-page serif" aria-hidden="true">p. <span id="runPage">1</span></span>
</header>

<main>

  <section class="cs-hero hero-${h.deco || 'sun'}" id="film" data-chapter="01, ${esc(h.chapter)}" data-tone="${h.tone || 'ink'}">
    <div class="cs-sun" aria-hidden="true"></div>
    <div class="cs-hero-head">
      <p class="fig cs-kicker">Case ${two(i + 1)} — ${esc(c.kicker)}</p>
      <h1 class="cs-title${h.small ? ' small' : ''}" id="csTitle" aria-label="${esc(c.name)}">${c.titleLines.map(esc).join('<br>')}</h1>
      <p class="serif cs-sub">(${esc(c.sub)})</p>
    </div>
    <figure class="cs-film" data-tilt ${c.film ? `data-film="media/${esc(c.film)}" data-poster="media/${esc(c.poster)}" data-cursor="sound on"` : ''}>
      <div class="cs-film-in">
        <div class="cs-film-media">
          ${c.loop ? `<video id="heroLoop" src="media/${esc(c.loop)}" poster="media/${esc(c.poster)}" muted loop playsinline autoplay preload="metadata"></video>` : `<img src="media/${esc(c.poster)}" alt="${esc(c.posterAlt || '')}">`}
        </div>
        <figcaption class="cs-film-cap"><span class="fig">fig. 1 — ${esc(c.filmTag || 'the film')}</span><span class="serif">(${esc(c.filmCap)})</span></figcaption>
      </div>
    </figure>
    <dl class="cs-facts">
      ${c.facts.map(([k, v]) => `<div><dt class="fig">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
    </dl>
    <svg class="cs-curb" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70 L1600 34 L1600 120 L0 120Z" fill="var(--curb)"/><path d="M0 62 L1600 26 L1600 40 L0 76Z" fill="var(--curb2)"/></svg>
  </section>

${sections}

  <section class="cs-next-sec g-glass" id="next" data-chapter="${two(chapterNo + 1)}, in which there is more" data-tone="paper">
    <footer class="foot cs-foot">
      <a class="cs-next" href="../${next.slug}/" data-cursor="next">
        <span class="fig">Next up — case ${two(((i + 1) % CASES.length) + 1)}</span>
        <span class="cs-next-word">${esc(next.name)} <em>→</em></span>
        <span class="cs-next-thumb" aria-hidden="true"><img src="../${next.slug}/media/${esc(next.poster)}" alt="" loading="lazy"></span>
      </a>
      <div class="foot-row">
        <span>© 2026 Dream City Studio</span>
        <span>Portland, Oregon — AI &amp; 3D</span>
        <span><a href="../../index.html#work">All work</a><a href="mailto:dreamer@dream-city-studios.com">dreamer@dream-city-studios.com</a></span>
        <a href="#film" class="serif">(back to the top.)</a>
      </div>
    </footer>
  </section>
</main>

<div class="cs-lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="${esc(c.name)}, film" hidden>
  <button class="cs-close fig" id="lbClose" type="button">Close ✕</button>
  <video id="lbVideo" controls playsinline preload="none"></video>
</div>

<script src="../../js/brand.js"></script>
<script src="../../js/scenes.js"></script>
<script src="../../js/case.js"></script>
</body>
</html>
`;
}

CASES.forEach((c, i) => {
  fs.mkdirSync(path.join(__dirname, c.slug), { recursive: true });
  fs.writeFileSync(path.join(__dirname, c.slug, 'index.html'), page(c, i));
  console.log('built', c.slug);
});
// the home page reel reads this list
const list = CASES.map(c => ({ slug: c.slug, title: c.name, note: c.reelNote, poster: c.poster, loop: c.loop || null }));
fs.writeFileSync(path.join(__dirname, '..', 'js', 'cases-data.js'), '/* generated by work/build.cjs */\nwindow.DC_CASES = ' + JSON.stringify(list, null, 1) + ';\n');
console.log('wrote js/cases-data.js');
