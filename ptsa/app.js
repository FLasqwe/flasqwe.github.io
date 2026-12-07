(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var desktop = function () { return innerWidth > 1200; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ========== intro ========== */
  var intro = $('#intro');
  var seen = false;
  try { seen = sessionStorage.getItem('ptsa-intro') === '1'; } catch (_) {}
  function finishIntro() {
    intro.classList.add('done');
    document.body.classList.add('ready');
    try { sessionStorage.setItem('ptsa-intro', '1'); } catch (_) {}
    startHero();
  }
  if (!intro) { document.body.classList.add('ready'); startHero(); }
  else if (seen || reduce) { intro.style.display = 'none'; document.body.classList.add('ready'); startHero(); }
  else {
    var pct = $('#introPct'), line = $('#introLine'), t0 = performance.now(), lines = ['ЗАГРУЗКА ПРОЕКТА', 'ПРОВЕРКА КОНТУРОВ', 'ЗАПУСК SCADA', 'СИСТЕМА ГОТОВА'];
    (function tick() {
      var p = clamp((performance.now() - t0) / 1500, 0, 1), e = ease(p);
      pct.textContent = String(Math.round(e * 100)).padStart(2, '0');
      line.textContent = lines[Math.min(lines.length - 1, Math.floor(p * lines.length))];
      if (p < 1) requestAnimationFrame(tick); else setTimeout(finishIntro, 250);
    })();
  }

  /* ========== hero title words ========== */
  var heroStarted = false;
  function startHero() {
    if (heroStarted) return; heroStarted = true;
    var h1 = $('#heroTitle');
    if (h1 && !reduce) {
      var i = 0;
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
              var s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = part; frag.appendChild(s);
            });
            node.replaceChild(frag, n);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
        });
      })(h1);
    }
    var cta = $('.hero .btn--accent'); if (cta && !reduce) setTimeout(function () { cta.classList.add('pulse'); }, 3000);
  }

  /* ========== split headings ========== */
  $$('.split').forEach(function (h) {
    if (reduce) return;
    var i = 0, words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map(function (w) {
      return '<span style="white-space:nowrap">' + w.split('').map(function (c) { return '<span class="ch" style="--i:' + (i++) + '">' + c + '</span>'; }).join('') + '</span>';
    }).join(' ');
  });

  /* ========== menu ========== */
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });

  /* ========== cursor ========== */
  var cursor = $('#cursor'), cLabel = $('#cursorLabel'), mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  var customCursor = false; // обычный системный указатель (по просьбе заказчика)
  if (customCursor && cursor && fine && !reduce) {
    document.body.classList.add('has-cursor');
    addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; });
    addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });
    document.addEventListener('mouseleave', function () { cursor.style.opacity = 0; });
    document.addEventListener('mouseenter', function () { cursor.style.opacity = 1; });
    $$('a, button, label, [data-cursor], .industry, .gallery img, .zone').forEach(function (el) {
      el.addEventListener('pointerenter', function () {
        cursor.classList.add('is-hover');
        cLabel.textContent = el.getAttribute('data-cursor') || (el.classList.contains('zone') ? el.getAttribute('data-zone') : '') || '';
      });
      el.addEventListener('pointerleave', function () { cursor.classList.remove('is-hover'); });
    });
    $$('input[type=text],input[type=tel],input[type=email],textarea').forEach(function (el) {
      el.addEventListener('pointerenter', function () { cursor.classList.add('is-text'); });
      el.addEventListener('pointerleave', function () { cursor.classList.remove('is-text'); });
    });
  }

  /* ========== magnetic ========== */
  if (fine && !reduce) $$('.magnetic').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = 'translate(' + x * .18 + 'px,' + y * .22 + 'px)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* ========== spotlight + tilt ========== */
  if (fine && !reduce) {
    $$('.spot').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    $$('.card, .case, .hero__stats li, .minicards > div, .doc').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 4) + 'deg) rotateY(' + (x * 5) + 'deg) translateY(-6px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ========== hero canvas (particles) ========== */
  var canvas = $('#heroCanvas'), hero = $('.hero'), pts = [], W = 0, H = 0, ctx, heroVisible = true;
  if (canvas && hero && !reduce) {
    ctx = canvas.getContext('2d');
    var dpr = Math.min(devicePixelRatio || 1, 2);
    var sizeCanvas = function () {
      W = hero.clientWidth; H = hero.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = fine ? Math.round(Math.min(70, W * H / 22000)) : 25; pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: .8 + Math.random() * 1.6, p: Math.random() * 6.28 });
    };
    sizeCanvas(); addEventListener('resize', sizeCanvas);
    new IntersectionObserver(function (en) { heroVisible = en[0].isIntersecting; }).observe(hero);
  }
  function drawParticles(t) {
    if (!ctx || !heroVisible) return;
    ctx.clearRect(0, 0, W, H);
    var maxD = 140;
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i]; p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      for (var j = i + 1; j < pts.length; j++) {
        var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
        if (d2 < maxD * maxD) { ctx.strokeStyle = 'rgba(120,170,255,' + ((1 - Math.sqrt(d2) / maxD) * .25) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
      }
    }
    for (var k = 0; k < pts.length; k++) {
      var s = pts[k], g = .5 + .5 * Math.sin(t * .002 + s.p);
      ctx.fillStyle = 'rgba(255,200,80,' + (.25 + g * .45) + ')'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r + g, 0, 6.28); ctx.fill();
    }
  }

  /* ========== scheme: signal pulse along pipes + parallax ========== */
  var scheme = $('#scheme'), flows = $$('.scheme .flow'), pulse = $('.scheme .pulse'), huds = $$('.scheme .hud');
  var flowLens = flows.map(function (p) { return p.getTotalLength(); }), flowTotal = flowLens.reduce(function (a, b) { return a + b; }, 0);
  var schemeTilt = { x: 0, y: 0 }, schemeTarget = { x: 0, y: 0 };
  if (scheme && hero && fine && !reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      schemeTarget.x = (e.clientX - r.left) / r.width - .5; schemeTarget.y = (e.clientY - r.top) / r.height - .5;
    });
    hero.addEventListener('pointerleave', function () { schemeTarget.x = schemeTarget.y = 0; });
  }
  function drawScheme(t) {
    if (!scheme || !heroVisible || reduce) return;
    if (pulse && flowTotal) {
      var d = (t * .12) % flowTotal, i = 0;
      while (i < flows.length - 1 && d > flowLens[i]) { d -= flowLens[i]; i++; }
      var pt = flows[i].getPointAtLength(d);
      pulse.setAttribute('cx', pt.x); pulse.setAttribute('cy', pt.y);
    }
    schemeTilt.x = lerp(schemeTilt.x, schemeTarget.x, .06); schemeTilt.y = lerp(schemeTilt.y, schemeTarget.y, .06);
    scheme.style.transform = 'perspective(1400px) rotateY(' + (schemeTilt.x * 10) + 'deg) rotateX(' + (-schemeTilt.y * 8) + 'deg)';
    huds.forEach(function (h) {
      var depth = +h.getAttribute('data-depth') || 15;
      h.style.transform = 'translate(' + (-schemeTilt.x * depth) + 'px,' + (-schemeTilt.y * depth) + 'px)';
    });
  }

  /* ========== reveal ========== */
  var revealEls = $$('[data-reveal],[data-stagger],[data-reveal-group]');
  var pending = revealEls.slice();
  function show(el) { if (el._q) return; el._q = true; setTimeout(function () { el.classList.add('in'); }, +el.getAttribute('data-delay') || 0); }
  if (reduce) revealEls.forEach(function (el) { el.classList.add('in'); });
  function checkReveal() {
    if (!pending.length) return;
    var vh = innerHeight;
    pending = pending.filter(function (el) { var r = el.getBoundingClientRect(); if (r.top < vh * .9 || r.bottom < 0) { show(el); return false; } return true; });
  }

  /* ========== scroll-driven tracks ========== */
  var header = $('#header'), progress = $('#progress'), totop = $('#totop'), heroImg = $('#heroImg');
  var sections = $$('main section[id]'), navLinks = $$('.nav a');
  var pin = $('#industriesPin'), track = $('#industriesTrack'), bar = $('#industriesBar');
  var cabinet = $('#cabinet'), door = $('#cabinetDoor');
  var rail = $('#rail'), railFill = $('#railFill'), railSig = $('#railSig'), stepEls = $$('#steps li');
  var ptk = $('#ptk'), chipsL = $$('.ptk__col:not(.ptk__col--rf) .ptk__group li'), chipsR = $$('.ptk__col--rf .ptk__group li');
  var sm = { door: 0, rail: 0, track: 0, ptk: 0 };
  function progressOf(el, startVh, endVh) {
    // 0 when el.top is at startVh*vh, 1 when el.top (or bottom) reaches endVh*vh
    var r = el.getBoundingClientRect(), vh = innerHeight;
    return clamp((startVh * vh - r.top) / (startVh * vh - endVh * vh), 0, 1);
  }
  var lastY = -1, curSec = '';
  function onFrame(t) {
    requestAnimationFrame(onFrame);
    var y = scrollY, vh = innerHeight;
    drawParticles(t); drawScheme(t);
    if (y !== lastY) {
      lastY = y;
      header.classList.toggle('scrolled', y > 10);
      var h = document.documentElement.scrollHeight - vh; progress.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
      totop.classList.toggle('show', y > 700);
      var cur = ''; sections.forEach(function (s) { if (y + 160 >= s.offsetTop) cur = s.id; });
      if (cur !== curSec) { curSec = cur; navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + cur); }); }
      if (heroImg && y < vh && !reduce) heroImg.style.transform = 'scale(1.08) translateY(' + y * .22 + 'px)';
      checkReveal();
    }
    if (reduce) return;
    // industries horizontal track (desktop only)
    if (pin && desktop()) {
      var pr = pin.getBoundingClientRect(), tp = clamp(-pr.top / (pr.height - vh), 0, 1);
      sm.track = lerp(sm.track, tp, .12);
      var max = track.scrollWidth - innerWidth + 24;
      track.style.transform = 'translate3d(' + (-sm.track * max) + 'px,0,0)';
      bar.style.transform = 'scaleX(' + sm.track + ')';
    }
    // cabinet door
    if (cabinet) {
      var dp = progressOf(cabinet, .85, .15);
      sm.door = lerp(sm.door, dp, .1);
      door.style.transform = 'rotateY(' + (-sm.door * 108) + 'deg)';
    }
    // steps rail
    if (rail) {
      var rp = progressOf(rail, .8, .25);
      sm.rail = lerp(sm.rail, rp, .1);
      railFill.style.transform = 'scaleX(' + sm.rail + ')';
      railSig.style.transform = 'translateX(' + (sm.rail * rail.clientWidth) + 'px)';
      stepEls.forEach(function (li, i) {
        var lit = sm.rail >= (i + .5) / stepEls.length - .02;
        li.classList.toggle('lit', lit); li.classList.toggle('todo', !lit);
      });
    }
    // ptk chips migrate
    if (ptk) {
      var pp = progressOf(ptk, .9, .3);
      sm.ptk = lerp(sm.ptk, pp, .1);
      chipsR.forEach(function (c, i) { c.classList.toggle('lit', sm.ptk > (i + 1) / (chipsR.length + 1)); });
      chipsL.forEach(function (c, i) { c.classList.toggle('dim', sm.ptk > (i + 1) / (chipsL.length + 1)); });
    }
    // cursor
    if (customCursor && cursor && fine) {
      cx = lerp(cx, mx, .22); cy = lerp(cy, my, .22);
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
    }
  }
  requestAnimationFrame(onFrame);
  addEventListener('resize', function () { lastY = -1; });
  checkReveal(); setTimeout(checkReveal, 400);
  if (reduce) { stepEls.forEach(function (li) { li.classList.add('lit'); }); if (door) door.style.transform = 'rotateY(-100deg)'; }

  /* ========== выпадающее меню «Услуги» ========== */
  var ddWrap = $('.nav__dd-wrap'), ddBtn = $('#ddBtn');
  if (ddWrap && ddBtn) {
    var setDD = function (open) { ddWrap.classList.toggle('open', open); ddBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    ddBtn.addEventListener('click', function (e) { e.stopPropagation(); setDD(!ddWrap.classList.contains('open')); });
    if (fine) {
      var ddTimer;
      ddWrap.addEventListener('pointerenter', function () { clearTimeout(ddTimer); if (desktop()) setDD(true); });
      ddWrap.addEventListener('pointerleave', function () { if (desktop()) ddTimer = setTimeout(function () { setDD(false); }, 180); });
    }
    document.addEventListener('click', function (e) { if (!ddWrap.contains(e.target)) setDD(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDD(false); });
  }

  /* ========== тема заявки из адреса ========== */
  try {
    var subj = new URLSearchParams(location.search).get('subject'), sel = $('#subject');
    if (subj && sel) { sel.value = subj; if (sel.value !== subj) { sel.value = 'Другое'; var ta = $('textarea[name=message]'); if (ta && !ta.value) ta.value = subj + ': '; } }
  } catch (_) {}

  /* ========== услуги-аккордеон ========== */
  $$('[data-svc]').forEach(function (item) {
    var head = $('.svc__head', item);
    head.addEventListener('click', function () {
      var open = item.classList.toggle('open');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) setTimeout(function () { var r = item.getBoundingClientRect(); if (r.top < 90) scrollTo({ top: scrollY + r.top - 96, behavior: 'smooth' }); }, 350);
    });
  });
  $$('[data-subject]').forEach(function (a) {
    a.addEventListener('click', function () { var sel = $('#subject'); if (sel) sel.value = a.getAttribute('data-subject'); });
  });

  /* ========== Max: окошко с номером, пока нет личной ссылки ========== */
  (function () {
    var trig = $$('[data-max-phone]'); if (!trig.length) return;
    var phone = trig[0].getAttribute('data-max-phone'), tel = 'tel:' + phone.replace(/[^\d+]/g, '');
    var pop = document.createElement('div'); pop.className = 'max-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true');
    pop.innerHTML = '<div class="max-pop__card">' +
      '<button class="max-pop__close" type="button" aria-label="Закрыть">×</button>' +
      '<div class="max-pop__head"><span class="ico ico--max"><svg class="ico-svg"><use href="#i-max"/></svg></span><b>Напишите нам в Max</b></div>' +
      '<p class="max-pop__text">Откройте Max и найдите нас по номеру телефона — или просто позвоните.</p>' +
      '<a class="max-pop__phone" href="' + tel + '">' + phone + '</a>' +
      '<div class="max-pop__actions"><button class="btn btn--accent" type="button" data-copy>Скопировать номер</button>' +
      '<a class="btn btn--ghost" href="https://max.ru/" target="_blank" rel="noopener">Открыть Max ↗</a></div>' +
      '<div class="max-pop__ok" aria-live="polite"></div></div>';
    document.body.appendChild(pop);
    var ok = pop.querySelector('.max-pop__ok');
    function open() { pop.classList.add('open'); ok.textContent = ''; }
    function close() { pop.classList.remove('open'); }
    trig.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); open(); }); });
    pop.querySelector('.max-pop__close').addEventListener('click', close);
    pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    pop.querySelector('[data-copy]').addEventListener('click', function () {
      var num = phone.replace(/[^\d+]/g, '');
      function done() { ok.textContent = 'Номер ' + num + ' скопирован'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(num).then(done, function () { fallback(); });
      else fallback();
      function fallback() { var t = document.createElement('textarea'); t.value = num; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (_) { ok.textContent = num; } document.body.removeChild(t); }
    });
  })();

  /* ========== lightbox: подпись, листание, свайп ========== */
  var lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button class="lightbox__close" type="button" aria-label="Закрыть">×</button>' +
    '<button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Предыдущее фото">‹</button>' +
    '<img alt=""><p class="lightbox__cap"></p>' +
    '<button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Следующее фото">›</button>';
  document.body.appendChild(lb);
  var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lightbox__cap'), lbSet = [], lbIdx = 0;
  function lbItem(el) {
    var img = el.tagName === 'IMG' ? el : el.querySelector('img');
    return { src: el.getAttribute('data-full') || (img && img.src), cap: el.getAttribute('data-caption') || (img && img.alt) || '' };
  }
  function lbShow(i) {
    lbIdx = (i + lbSet.length) % lbSet.length;
    var it = lbItem(lbSet[lbIdx]); lbImg.src = it.src; lbImg.alt = it.cap; lbCap.textContent = it.cap;
  }
  function lbOpen(set, i) { lbSet = set; lb.classList.toggle('has-nav', set.length > 1); lbShow(i); lb.classList.add('open'); }
  function lbClose() { lb.classList.remove('open'); }
  function visible(el) { return el.offsetParent !== null; }
  var LB_SEL = '.gallery img, .svc__media--col img, .feed__img img, .work__link, .dir__media';
  $$(LB_SEL).forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var scope = el.closest('.works, .gallery, .feed__img, .dirs') || document;
      var set = $$(LB_SEL, scope).filter(visible);
      if (scope.classList && scope.classList.contains('dirs')) set = [el];
      lbOpen(set, Math.max(0, set.indexOf(el)));
    });
  });
  lb.querySelector('.lightbox__nav--prev').addEventListener('click', function (e) { e.stopPropagation(); lbShow(lbIdx - 1); });
  lb.querySelector('.lightbox__nav--next').addEventListener('click', function (e) { e.stopPropagation(); lbShow(lbIdx + 1); });
  lb.querySelector('.lightbox__close').addEventListener('click', lbClose);
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbImg) lbClose(); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lbClose();
    else if (e.key === 'ArrowLeft' && lbSet.length > 1) lbShow(lbIdx - 1);
    else if (e.key === 'ArrowRight' && lbSet.length > 1) lbShow(lbIdx + 1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null || lbSet.length < 2) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 40) lbShow(lbIdx + (dx < 0 ? 1 : -1));
  });

  /* ========== «Наши работы»: фильтр по категориям (+ #montazh в адресе) ========== */
  (function () {
    var btns = $$('.wf__btn'); if (!btns.length) return;
    var works = $$('.work');
    function apply(f) {
      btns.forEach(function (b) { var on = b.getAttribute('data-f') === f; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
      works.forEach(function (w) {
        var hide = f !== 'all' && w.getAttribute('data-cat') !== f;
        w.classList.toggle('is-hidden', hide);
        if (!hide) { w.style.animation = 'none'; void w.offsetWidth; w.style.animation = ''; }
      });
    }
    btns.forEach(function (b) {
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f'); apply(f);
        try { history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f); } catch (_) {}
      });
    });
    var h = location.hash.slice(1);
    if (h && btns.some(function (b) { return b.getAttribute('data-f') === h; })) apply(h);
  })();

  /* ========== form ========== */
  var formEl = $('#form'); if (!formEl) return;
  var fileInput = $('input[name="tz"]'), fileName = $('#fileName'), fileBox = $('.file'), MAX = 20 * 1024 * 1024;
  function setFile(f) {
    if (!f) { fileName.textContent = 'Перетащите файл сюда или нажмите'; fileBox.classList.remove('has-file'); return; }
    if (f.size > MAX) { fileName.textContent = 'Файл больше 20 МБ — выберите другой'; fileInput.value = ''; fileBox.classList.remove('has-file'); return; }
    fileName.textContent = f.name + ' (' + Math.round(f.size / 1024) + ' КБ)'; fileBox.classList.add('has-file');
  }
  fileInput.addEventListener('change', function () { setFile(fileInput.files[0]); });
  ['dragenter', 'dragover'].forEach(function (ev) { fileBox.addEventListener(ev, function (e) { e.preventDefault(); fileBox.classList.add('drag'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { fileBox.addEventListener(ev, function (e) { e.preventDefault(); fileBox.classList.remove('drag'); }); });
  fileBox.addEventListener('drop', function (e) { if (e.dataTransfer.files.length) { try { fileInput.files = e.dataTransfer.files; } catch (_) {} setFile(e.dataTransfer.files[0]); } });

  var form = $('#form'), status = $('#formStatus');
  $$('input,textarea', form).forEach(function (el) { el.addEventListener('input', function () { el.classList.remove('invalid'); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true, first = null;
    $$('[required]', form).forEach(function (el) {
      var valid = el.type === 'checkbox' ? el.checked : el.value.trim() !== '';
      el.classList.remove('invalid'); void el.offsetWidth; el.classList.toggle('invalid', !valid);
      if (!valid) { ok = false; first = first || el; }
    });
    var email = form.querySelector('input[name="email"]');
    if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { email.classList.add('invalid'); ok = false; first = first || email; }
    if (!ok) {
      status.className = 'form__status err';
      status.textContent = $('#consent').checked ? 'Заполните обязательные поля.' : 'Заполните обязательные поля и подтвердите согласие на обработку персональных данных.';
      if (first && first.focus) first.focus(); return;
    }
    var btn = form.querySelector('button[type=submit]'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Отправляем…';
    function done(ok, text) {
      status.className = 'form__status ' + (ok ? 'ok' : 'err'); status.textContent = text;
      if (ok) { form.classList.add('sent'); btn.textContent = '✓ Заявка принята'; form.reset(); setFile(null); }
      setTimeout(function () { form.classList.remove('sent'); btn.disabled = false; btn.textContent = label; }, ok ? 4000 : 0);
    }
    var action = form.getAttribute('action');
    if (!action) {  /* демо-режим: бэкенд не подключён */
      setTimeout(function () { done(true, 'Демо: форма проверена, данные не отправлены (бэкенд не подключён).'); }, 900);
      return;
    }
    fetch(action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { return j; }, function () { return { ok: r.ok, message: r.ok ? 'Заявка отправлена.' : 'Ошибка отправки. Позвоните нам или напишите на почту.' }; }); })
      .then(function (j) { done(!!j.ok, j.message || (j.ok ? 'Заявка отправлена. Мы свяжемся с вами.' : 'Ошибка отправки. Позвоните нам или напишите на почту.')); })
      .catch(function () { done(false, 'Нет связи с сервером. Позвоните нам или напишите на почту.'); });
  });
})();
