/* Dream City Studio — case study choreography (shared by every page in work/).
   Running header, cut-paper title, tilting film print, plates that zoom out of macro, pinboards with
   parallax, filmstrips scrubbed by scroll, pullbacks, inline loops, card walls and a lightbox with sound. */
(function () {
  'use strict';
  var S = window.DCScenes;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var COLS = ['#FFC72E', '#FF5C9E', '#FF7733', '#2A4BE6', '#6B3BD6', '#2FA35A', '#17B2A4'];

  /* ---------- build ---------- */
  $('#runMark').innerHTML = DC.markSVG({ variant: 'flat' });
  S.buildEdges();

  // title: each letter is a cut-paper piece that drops in, hops and takes a colour on hover
  (function () {
    var el = $('#csTitle'); if (!el) return;
    var lines = el.innerHTML.split(/<br\s*\/?>/i), n = 0, seed = 11;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    el.innerHTML = lines.map(function (line) {
      var tmp = document.createElement('div'); tmp.innerHTML = line;
      return '<span class="ln" aria-hidden="true">' + tmp.textContent.trim().split(' ').map(function (w) {
        return '<span class="wd">' + w.split('').map(function (c) {
          return '<span class="ch" style="--i:' + (n++) + ';--r:' + ((rnd() - 0.5) * 30).toFixed(1) + 'deg;--c:' + COLS[n % COLS.length] + '">' + c + '</span>';
        }).join('') + '</span>';
      }).join(' ') + '</span>';
    }).join('');
    $$('.ch', el).forEach(function (c) {
      c.addEventListener('animationend', function () { c.style.opacity = 1; c.style.transform = 'none'; c.style.animation = 'none'; });
      c.addEventListener('pointerenter', function () { c.style.animation = ''; c.classList.remove('hop'); void c.offsetWidth; c.classList.add('hop'); });
    });
  })();

  // shout lines: big type whose letters hop in as they enter
  $$('.cs-shout-line').forEach(function (el) {
    var n = 0;
    el.innerHTML = el.textContent.split('').map(function (c) {
      return c === ' ' ? ' ' : '<span class="sc" style="--i:' + (n++) + ';--c:' + COLS[n % COLS.length] + '">' + c + '</span>';
    }).join('');
  });

  // plates: wrap each picture in a clipping window so it can zoom out of macro
  $$('.plate-media img, .plate-media video').forEach(function (m) {
    var clip = document.createElement('div'); clip.className = 'clip';
    m.parentNode.insertBefore(clip, m); clip.appendChild(m);
  });
  var ORIGINS = ['30% 70%', '70% 55%', '45% 40%', '60% 30%'];
  var plates = $$('.plate-media').map(function (m, i) { m.style.setProperty('--zo', ORIGINS[i % 4]); return m; });

  // filmstrips cut from each film
  var strips = $$('.cs-seq').map(function (sec) {
    var strip = $('.strip', sec), count = +sec.dataset.frames, dur = +sec.dataset.dur, base = sec.dataset.base, html = '';
    for (var f = 1; f <= count; f++) {
      var nn = (f < 10 ? '0' : '') + f, sec2 = (f - 0.5) / count * dur;
      html += '<div class="fr"><img src="' + base + 'f' + nn + '.webp" alt="" loading="lazy"><b>' + fmt(sec2) + '</b></div>';
    }
    strip.innerHTML = html;
    return { sec: sec, strip: strip, frames: $$('.fr', strip), beats: $$('.beats li', sec), tc: $('.cs-tc b', sec), dur: dur, x: 0, travel: 0 };
  });
  function fmt(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return ('0' + m).slice(-2) + ':' + ('0' + r).slice(-2); }

  /* ---------- words + reveals ---------- */
  $$('[data-words]').forEach(function (el) {
    var n = 0, out = '';
    Array.prototype.forEach.call(el.childNodes, function (node) {
      var em = node.nodeType === 1 && node.tagName === 'EM';
      (node.textContent || '').split(/\s+/).forEach(function (w) {
        if (!w) return;
        out += '<span class="w"><span style="--i:' + (n++) + '">' + (em ? '<em>' + w + '</em>' : w) + '</span></span> ';
      });
    });
    el.innerHTML = out;
  });
  $$('.wall').forEach(function (w) { $$('.wall-card', w).forEach(function (c, i) { c.style.setProperty('--wi', (i % 14) * 0.03 + 's'); }); });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal],[data-words],.cs-shout-line,.wall-card,.pin').forEach(function (el) { io.observe(el); });

  // inline loops play only while on screen
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting && !reduced) { if (!v.src && v.dataset.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { threshold: 0.25 });
  $$('video[data-inview]').forEach(function (v) { vio.observe(v); });

  setTimeout(function () { document.body.classList.remove('is-loading'); document.body.classList.add('is-ready'); }, 60);

  /* ---------- tilting prints ---------- */
  if (fine && !reduced) $$('[data-tilt]').forEach(function (el) {
    var inner = el.firstElementChild;
    el.addEventListener('pointermove', function (e) {
      var b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      inner.style.transform = 'rotateY(' + (x * 10).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg) translateZ(16px)';
    });
    el.addEventListener('pointerleave', function () { inner.style.transform = ''; });
  });

  /* ---------- lightbox: any [data-film] plays its film with sound ---------- */
  var lb = $('#lightbox'), lbv = $('#lbVideo'), lastFocus = null, heroLoop = $('#heroLoop');
  if (reduced && heroLoop) { heroLoop.removeAttribute('autoplay'); heroLoop.pause(); }
  function openFilm(src, poster) {
    lastFocus = document.activeElement;
    lbv.src = src; if (poster) lbv.poster = poster;
    lb.hidden = false; if (heroLoop) heroLoop.pause();
    var p = lbv.play(); if (p && p.catch) p.catch(function () {});
    $('#lbClose').focus();
  }
  function closeFilm() {
    lbv.pause(); lb.hidden = true; if (heroLoop && !reduced) heroLoop.play().catch(function () {});
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-film]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); openFilm(el.dataset.film, el.dataset.poster); });
  });
  $('#lbClose').addEventListener('click', closeFilm);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeFilm(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeFilm(); });

  /* ---------- running header ---------- */
  var run = $('#run'), chapEl = $('#runChapter'), chapWrap = chapEl.parentNode, pageEl = $('#runPage');
  var sections = $$('main > section'), current = -1, lastY = 0, peek = 0, lastChapter = '';
  function setChapter(i) {
    if (i === current) return; current = i;
    var s = sections[i]; run.dataset.tone = s.dataset.tone;
    if (s.dataset.chapter === lastChapter) return;
    lastChapter = s.dataset.chapter; peek = performance.now() + 2400;
    chapWrap.classList.add('swap');
    setTimeout(function () { chapEl.textContent = '— ' + s.dataset.chapter; pageEl.textContent = parseInt(s.dataset.chapter, 10); chapWrap.classList.remove('swap'); }, 300);
  }

  /* ---------- cursor drop ---------- */
  var drop = $('#drop'), dropLabel = $('span', drop), px = -100, py = -100, dx = -100, dy = -100;
  window.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (fine) drop.classList.add('on'); }, { passive: true });
  document.addEventListener('pointerover', function (e) {
    var t = e.target.closest && e.target.closest('[data-cursor],a,button');
    drop.classList.remove('big', 'link');
    if (!t) return;
    if (t.dataset.cursor) { dropLabel.textContent = t.dataset.cursor; drop.classList.add('big'); } else drop.classList.add('link');
  });

  /* ---------- scroll-driven scenes ---------- */
  var pulls = $$('.cs-pull').map(function (p) { return { sec: p, frame: $('.cs-pull-frame', p), cap: $('.cs-pull-cap', p) }; });
  var wides = $$('.cs-wide-fig');
  var floaters = $$('[data-speed]').map(function (el) { return { el: el, s: +el.dataset.speed }; });
  var vh = innerHeight, vw = innerWidth;
  function measure() {
    vh = innerHeight; vw = innerWidth;
    strips.forEach(function (st) {
      st.travel = Math.max(0, st.strip.scrollWidth - vw);
      st.sec.style.height = (vh + Math.max(st.travel, vh * 1.4)) + 'px';
    });
    pulls.forEach(function (p) { p.sec.style.height = (vh * 2.2) + 'px'; });
  }
  measure(); window.addEventListener('resize', measure); window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  function tick() {
    requestAnimationFrame(tick);
    var y = window.scrollY, now = performance.now();
    dx += (px - dx) * 0.2; dy += (py - dy) * 0.2;
    drop.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';

    var c = 0; for (var i = 0; i < sections.length; i++) if (sections[i].getBoundingClientRect().top <= 70) c = i;
    setChapter(c);
    if (y > lastY + 2 && y > 240 && now > peek) run.classList.add('hide');
    else if (y < lastY - 2 || y <= 240 || now < peek) run.classList.remove('hide');
    lastY = y;

    for (var k = 0; k < plates.length; k++) {
      var r = plates[k].getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      var t = clamp((vh - r.top) / (vh * 0.85), 0, 1);
      plates[k].style.setProperty('--zoom', reduced ? 1 : (1.45 - ease(t) * 0.45).toFixed(4));
      plates[k].style.setProperty('--dots', (0.5 - t * 0.5).toFixed(3));
    }
    for (var w = 0; w < wides.length; w++) {
      var wr = wides[w].getBoundingClientRect();
      if (wr.bottom < 0 || wr.top > vh) continue;
      var wt = clamp((vh - wr.top) / (vh + wr.height), 0, 1);
      wides[w].style.setProperty('--wz', reduced ? 1 : (1.18 - wt * 0.18).toFixed(4));
      wides[w].style.setProperty('--wc', reduced ? 0 : (clamp(1 - wt * 2.2, 0, 1) * 18).toFixed(2) + '%');
    }
    if (!reduced) for (var fl = 0; fl < floaters.length; fl++) {
      var fr = floaters[fl].el.getBoundingClientRect();
      if (fr.bottom < -200 || fr.top > vh + 200) continue;
      var off = (fr.top + fr.height / 2 - vh / 2) * floaters[fl].s;
      floaters[fl].el.style.setProperty('--py', off.toFixed(1) + 'px');
    }
    for (var s = 0; s < strips.length; s++) {
      var st = strips[s], sr = st.sec.getBoundingClientRect(), span = st.sec.offsetHeight - vh;
      if (sr.top > vh || sr.bottom < 0 || span <= 0) continue;
      var p = clamp(-sr.top / span, 0, 1);
      st.x += (-p * st.travel - st.x) * (reduced ? 1 : 0.14);
      st.strip.style.transform = 'translate3d(' + st.x.toFixed(1) + 'px,0,0)';
      var lit = Math.min(st.frames.length - 1, Math.floor(p * st.frames.length));
      for (var q = 0; q < st.frames.length; q++) st.frames[q].classList.toggle('lit', q === lit);
      if (st.tc) st.tc.textContent = fmt(p * st.dur);
      var on = 0; for (var b = 0; b < st.beats.length; b++) if (p >= +st.beats[b].dataset.at) on = b;
      for (var b2 = 0; b2 < st.beats.length; b2++) st.beats[b2].classList.toggle('on', b2 === on);
    }
    for (var pl = 0; pl < pulls.length; pl++) {
      var P = pulls[pl], pr = P.sec.getBoundingClientRect(), pspan = P.sec.offsetHeight - vh;
      if (pr.top > vh || pr.bottom < 0 || pspan <= 0) continue;
      var pp = reduced ? 1 : ease(clamp(-pr.top / pspan, 0, 1));
      P.frame.style.setProperty('--ps', (1.7 - pp * 0.7).toFixed(4));
      P.frame.style.setProperty('--pi', (1.6 - pp * 0.6).toFixed(4));
      P.frame.style.setProperty('--pr', ((1 - pp) * -2 + pp * 1.2).toFixed(3) + 'deg');
      P.cap.style.setProperty('--pc', clamp((pp - 0.7) / 0.3, 0, 1).toFixed(3));
    }
  }
  requestAnimationFrame(tick);
})();
