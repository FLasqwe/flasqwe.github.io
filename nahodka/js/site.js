/* НаХодКа — общий скрипт: шапка и меню, появление блоков, просмотр фото, слайдеры, фильтры, отзывы, подбор домов, заявка. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NK = window.NK || null;

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* числа и слова */
  var money = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; };
  var plural = function (n, a, b, c) { var m = n % 100, k = n % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k > 1 && k < 5) ? b : c; };
  var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  /* шапка и меню */
  var top = $('.top'), burger = $('.burger'), drawer = $('#drawer');
  function onScroll() { if (top) top.classList.toggle('scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  /* пока открыто меню или просмотр фото, остальная страница недоступна с клавиатуры */
  function bgInert(on, keep) {
    var els = $$('#main, .foot, .mbar').concat($$('.top a, .top button').filter(function (x) { return x !== keep; }));
    els.forEach(function (x) { if (on) x.setAttribute('inert', ''); else x.removeAttribute('inert'); });
  }
  function setMenu(open) {
    if (!burger || !drawer) return;
    if (drawer.classList.contains('open') !== open) bgInert(open, burger);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    drawer.classList.toggle('open', open);
    if (open) drawer.removeAttribute('inert'); else drawer.setAttribute('inert', '');
    document.body.classList.toggle('lock', open);
    if (top) top.classList.toggle('scrolled', open || window.scrollY > 10);
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1180) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) { setMenu(false); burger.focus(); } });
  }

  /* появление блоков */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0.04 });
    rv.forEach(function (e) { io.observe(e); });
    var sweep = function () {
      var h = window.innerHeight;
      rv.forEach(function (e) { if (!e.classList.contains('in')) { var r = e.getBoundingClientRect(); if (r.top < h && r.bottom > 0) e.classList.add('in'); } });
    };
    window.addEventListener('load', sweep); setTimeout(sweep, 500);
    window.addEventListener('scroll', sweep, { passive: true });
    window.addEventListener('hashchange', function () { setTimeout(sweep, 50); });
  } else rv.forEach(function (e) { e.classList.add('in'); });

  /* всплывающее сообщение и копирование */
  var toastEl = $('.toast'), toastT;
  function toast(t) {
    if (!toastEl) return;
    toastEl.textContent = t; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
    document.body.removeChild(ta); return ok;
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    return Promise.resolve(legacyCopy(text));
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () { copy(b.getAttribute('data-copy')).then(function (ok) { toast(ok ? 'Адрес скопирован' : 'Не получилось скопировать'); }); });
  });

  /* сейчас на связи? (время Архыза = московское) */
  $$('.open-now').forEach(function (el) {
    var r = (el.getAttribute('data-open') || '7-22').split('-'), now = new Date();
    var h = (now.getUTCHours() + 3) % 24 + now.getUTCMinutes() / 60;
    var on = h >= +r[0] && h < +r[1];
    el.textContent = on ? 'сейчас на связи' : 'сейчас можно написать — ответят с ' + r[0] + ':00';
    el.classList.add(on ? 'on' : 'off');
  });

  /* просмотр фото */
  var lb = $('.lb'), lbImg = lb && $('img', lb), lbCap = lb && $('.lb-cap', lb), lbCount = lb && $('.lb-count', lb);
  var lbSet = [], lbI = 0, lbFrom = null;
  function lbShow(i) {
    lbI = (i + lbSet.length) % lbSet.length;
    var it = lbSet[lbI];
    lbImg.src = it.src; lbImg.alt = it.alt || '';
    lbCap.textContent = it.alt || '';
    lbCount.textContent = lbSet.length > 1 ? (lbI + 1) + ' / ' + lbSet.length : '';
    if (lbSet.length > 1) { var n = new Image(); n.src = lbSet[(lbI + 1) % lbSet.length].src; }
  }
  function lbOpen(set, i, from) {
    if (!lb || !set.length) return;
    lbSet = set; lbFrom = from || null;
    lb.classList.toggle('single', set.length < 2);
    lb.removeAttribute('inert'); bgInert(true);
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
    lbShow(i); $('.lb-x', lb).focus();
  }
  function lbClose() {
    if (!lb || !lb.classList.contains('open')) return;
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); lb.setAttribute('inert', '');
    document.body.classList.remove('lock'); bgInert(false);
    lbImg.removeAttribute('src');
    if (lbFrom && lbFrom.focus) lbFrom.focus({ preventScroll: true });
  }
  if (lb) {
    $('.lb-x', lb).addEventListener('click', lbClose);
    $('.lb-prev', lb).addEventListener('click', function () { lbShow(lbI - 1); });
    $('.lb-next', lb).addEventListener('click', function () { lbShow(lbI + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-stage')) lbClose(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowLeft') lbShow(lbI - 1);
      else if (e.key === 'ArrowRight') lbShow(lbI + 1);
      else if (e.key === 'Tab') {
        var f = $$('button', lb).filter(function (b) { return b.offsetParent !== null; });
        var a = document.activeElement, first = f[0], last = f[f.length - 1];
        if (f.indexOf(a) < 0) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
        else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
      }
    });
    var sx = null, sy = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && lbSet.length > 1) lbShow(lbI + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lb]');
    if (!b) return;
    e.preventDefault();
    var group = b.getAttribute('data-g');
    var scope = group ? $$('[data-lb][data-g="' + group + '"]') : $$('[data-lb]', b.parentNode);
    scope = scope.filter(function (x) { return !x.hidden; });
    var set = scope.map(function (x) { var im = $('img', x); return { src: x.getAttribute('data-lb'), alt: (im && im.alt) || '' }; });
    var start = scope.indexOf(b);
    if (e.target.closest('.more-badge')) { var m = $('.sp-more', b.parentNode); if (m && scope.indexOf(m) >= 0) start = scope.indexOf(m); }
    lbOpen(set, Math.max(0, start), b);
  });
  /* «+N фото» на последней видимой карточке блока */
  $$('.story-ph').forEach(function (p) {
    var more = $$('.sp-more', p).length; if (!more) return;
    var vis = $$('button:not(.sp-more)', p), last = vis[vis.length - 1];
    if (last) { var s = document.createElement('span'); s.className = 'more-badge'; s.textContent = '+' + more + ' фото'; last.appendChild(s); }
  });

  /* слайдеры */
  $$('.slider').forEach(function (s) {
    var tr = $('.track', s), n = tr.children.length, prev = $('.sl-prev', s), next = $('.sl-next', s), cnt = $('.sl-count', s);
    function idx() { return Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); }
    function upd() { var i = Math.min(n - 1, Math.max(0, idx())); if (cnt) cnt.textContent = (i + 1) + ' / ' + n; if (prev) prev.disabled = i <= 0; if (next) next.disabled = i >= n - 1; }
    function go(d) { tr.scrollTo({ left: (idx() + d) * tr.clientWidth, behavior: 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    var t; tr.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(upd, 60); }, { passive: true });
    window.addEventListener('resize', upd); upd();
  });

  /* фильтр домов по числу гостей */
  var uf = $('#unit-filter');
  if (uf) {
    var units = $$('.unit'), empty = $('#units-empty');
    uf.addEventListener('click', function (e) {
      var c = e.target.closest('.chip'); if (!c) return;
      $$('.chip', uf).forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      var g = +c.getAttribute('data-g') || 0, shown = 0;
      units.forEach(function (u) {
        var cap = +u.getAttribute('data-cap');
        var ok = !g || (g === 4 && cap <= 4) || (g === 8 && cap > 4 && cap <= 8) || (g === 19 && cap > 8);
        u.hidden = !ok; if (ok) { shown++; u.classList.add('in'); }
      });
      if (empty) empty.hidden = shown > 0;
      window.dispatchEvent(new Event('resize'));
    });
  }

  /* фильтр галереи */
  var gf = $('#gal-filter'), gal = $('.gal');
  if (gf && gal) {
    gf.addEventListener('click', function (e) {
      var c = e.target.closest('.chip'); if (!c) return;
      $$('.chip', gf).forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      var cat = c.getAttribute('data-cat');
      gal.classList.toggle('filtered', !!cat);
      $$('button', gal).forEach(function (b) { b.hidden = !!cat && b.getAttribute('data-cat') !== cat; if (!b.hidden) b.classList.add('in'); });
    });
  }

  /* отзывы порциями */
  var rl = $('#rev-list'), rm = $('#rev-more');
  if (rl && rm) {
    var cards = $$('.rcard', rl), step = 12, shown = step;
    var paint = function () {
      cards.forEach(function (c, i) { c.hidden = i >= shown; if (i < shown) c.classList.add('in'); });
      if (shown >= cards.length) rm.parentNode.hidden = true;
      else rm.textContent = 'Показать ещё ' + Math.min(step, cards.length - shown) + ' из ' + (cards.length - shown);
    };
    rm.addEventListener('click', function () { var first = cards[shown]; shown += step; paint(); if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); } });
    paint();
  }

  /* нижняя панель прячется над подвалом */
  var mbar = $('.mbar'), foot = $('.foot');
  if (mbar && foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { mbar.classList.toggle('hide', es[0].isIntersecting); }).observe(foot);
  }

  if (!NK) return;
  var U = NK.units, S = NK.seasons;
  var byId = {}; U.forEach(function (u) { byId[u.id] = u; });
  var sName = {}; S.forEach(function (s) { sName[s.id] = s; });

  /* лучший набор домов для n гостей в сезон s: дешевле, потом меньше домов, потом меньше лишних мест */
  function combos(n, s) {
    var out = [];
    for (var m = 1; m < (1 << U.length); m++) {
      var set = U.filter(function (u, i) { return m & (1 << i); });
      var base = 0, max = 0, cost = 0;
      set.forEach(function (u) { base += u.cap; max += u.cap + u.extra; cost += u.p[s]; });
      if (n <= max) out.push({ set: set, base: base, max: max, cost: cost, extra: n > base });
    }
    /* один дом удобнее двух: каждый лишний дом «стоит» +10 % при сравнении */
    var score = function (c) { return c.cost * (1 + 0.1 * (c.set.length - 1)); };
    out.sort(function (a, b) { return score(a) - score(b) || a.set.length - b.set.length || (a.max - n) - (b.max - n); });
    return out;
  }
  function names(set) { return set.map(function (u) { return u.short; }).join(' + '); }

  /* подбор на главной и странице домов */
  $$('[data-picker]').forEach(function (pk) {
    var rng = $('input[type=range]', pk), out = $('.pk-out', pk), season = 'dec';
    var title = $('.pk-title', pk), list = $('.pk-units', pk), sum = $('.pk-sum b', pk), note = $('.pk-note', pk), go = $('.pk-go', pk);
    function paint() {
      var n = +rng.value, all = combos(n, season), best = all[0];
      out.textContent = n;
      rng.style.setProperty('--p', ((n - +rng.min) / (+rng.max - +rng.min) * 100) + '%');
      rng.setAttribute('aria-valuetext', n + ' ' + plural(n, 'гость', 'гостя', 'гостей'));
      if (!best) { title.textContent = 'Столько гостей одновременно двор не вместит'; list.innerHTML = ''; sum.textContent = '—'; note.textContent = ''; return; }
      title.textContent = best.set.length === 1 ? 'Вам подойдёт: ' + best.set[0].t : 'Вам подойдут ' + best.set.length + ' ' + plural(best.set.length, 'дом', 'дома', 'домов') + ' в одном дворе';
      list.innerHTML = best.set.map(function (u) { return '<li><b>' + u.t + '</b><span>до ' + u.cap + (u.extra ? '+' + u.extra : '') + ' · ' + money(u.p[season]) + '</span></li>'; }).join('');
      sum.textContent = money(best.cost);
      var byCost = all.slice().sort(function (a, b) { return a.cost - b.cost; });
      var alt = byCost.filter(function (c) { return c.cost < best.cost; })[0], altKind = 'Или дешевле: ';
      if (!alt) { alt = byCost.filter(function (c) { return c.set.length < best.set.length && c.cost <= best.cost * 1.35; })[0]; altKind = alt && alt.set.length === 1 ? 'Или целиком: ' : 'Или меньше домов: '; }
      var t = sName[season].t + '. ';
      if (best.extra) t += 'Понадобятся дополнительные места в коттедже — уточните у хозяев. ';
      else t += 'Мест: ' + best.base + (best.base > n ? ', свободно ' + (best.base - n) : '') + '. ';
      if (alt) t += altKind + names(alt.set) + ' — ' + money(alt.cost) + '.';
      note.textContent = t;
      go.href = 'bronirovanie.html?u=' + best.set.map(function (u) { return u.id; }).join(',') + '&g=' + n;
    }
    rng.addEventListener('input', paint);
    $$('.pk-seasons .chip', pk).forEach(function (c) {
      c.addEventListener('click', function () {
        season = c.getAttribute('data-s');
        $$('.pk-seasons .chip', pk).forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        paint();
      });
    });
    /* по умолчанию — текущий сезон, если он сейчас идёт */
    var cur = seasonOf(new Date());
    if (cur) { var cc = $('.pk-seasons .chip[data-s="' + cur + '"]', pk); if (cc) cc.click(); }
    paint();
  });

  function seasonOf(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    for (var i = 0; i < S.length; i++) {
      var a = S[i].a, b = S[i].b, x = m * 100 + day, lo = a[0] * 100 + a[1], hi = b[0] * 100 + b[1];
      if (lo <= hi ? (x >= lo && x <= hi) : (x >= lo || x <= hi)) return S[i].id;
    }
    return null;
  }

  /* заявка */
  var form = $('#book');
  if (!form) return;
  var dIn = $('#date-in'), dOut = $('#date-out'), dErr = $('#d-err'), gHint = $('#g-hint');
  var boxes = $$('input[name=u]', form);
  var st = { adults: 2, kids: 0 };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return null; var d = new Date(+m[1], +m[2] - 1, +m[3]); return (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) ? d : null; };
  var human = function (d) { return d.getDate() + ' ' + MON[d.getMonth()]; };
  var addDays = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  var today;
  function refreshToday() { today = new Date(); today.setHours(0, 0, 0, 0); dIn.min = iso(today); dOut.min = iso(addDays(today, 1)); }
  refreshToday();

  /* из адреса: ?u=kottedzh,dom8&g=12 */
  var qu = /[?&]u=([a-z0-9,]+)/.exec(location.search), qg = /[?&]g=(\d+)/.exec(location.search);
  if (qu) qu[1].split(',').forEach(function (id) { var b = boxes.filter(function (x) { return x.value === id; })[0]; if (b) b.checked = true; });
  if (qg) st.adults = Math.min(35, Math.max(1, +qg[1]));

  var steps = $$('.step', form);
  function paintSteps() {
    steps.forEach(function (s) {
      var k = s.getAttribute('data-k'), min = +s.getAttribute('data-min'), max = +s.getAttribute('data-max'), bs = $$('button', s);
      $('output', s).textContent = st[k]; bs[0].disabled = st[k] <= min; bs[1].disabled = st[k] >= max;
    });
  }
  steps.forEach(function (s) {
    var k = s.getAttribute('data-k'), min = +s.getAttribute('data-min'), max = +s.getAttribute('data-max');
    $$('button', s).forEach(function (b) { b.addEventListener('click', function () { st[k] = Math.min(max, Math.max(min, st[k] + (+b.getAttribute('data-d')))); paintSteps(); update(); }); });
  });
  paintSteps();

  /* быстрые даты */
  $$('.quick .chip', form).forEach(function (c) {
    c.addEventListener('click', function () {
      var a, b; refreshToday();
      if (c.getAttribute('data-q') === 'ny') {
        var yy = today.getFullYear(); a = new Date(yy, 11, 30);
        if (a < today) a = new Date(yy + 1, 11, 30);
        b = addDays(a, 4);
      } else {
        var dw = today.getDay();
        if (dw === 6) { a = today; b = addDays(a, 1); } /* суббота: эти выходные */
        else { a = addDays(today, (5 - dw + 7) % 7); b = addDays(a, 2); } /* ближайшая пятница */
      }
      dIn.value = iso(a); dOut.value = iso(b); update();
    });
  });

  function nights() {
    var a = parse(dIn.value), b = parse(dOut.value);
    if (!a || !b) return { a: a, b: b, n: 0, err: '' };
    var n = Math.round((b - a) / 86400000);
    if (a < today) return { a: a, b: b, n: 0, err: 'Дата заезда уже прошла' };
    if (n < 1) return { a: a, b: b, n: 0, err: 'Выезд должен быть позже заезда' };
    if (n > 60) return { a: a, b: b, n: 0, err: 'Для проживания дольше двух месяцев свяжитесь с хозяевами напрямую' };
    return { a: a, b: b, n: n, err: '' };
  }
  function chosen() { return boxes.filter(function (x) { return x.checked; }).map(function (x) { return byId[x.value]; }); }

  function calc(d, set) {
    var per = {}, off = 0, total = 0;
    for (var i = 0; i < d.n; i++) {
      var s = seasonOf(addDays(d.a, i));
      if (!s) { off++; continue; }
      per[s] = (per[s] || 0) + 1;
    }
    var rows = [];
    S.forEach(function (s) {
      if (!per[s.id]) return;
      var night = set.reduce(function (t, u) { return t + u.p[s.id]; }, 0);
      total += night * per[s.id];
      rows.push({ t: s.short + ': ' + per[s.id] + ' ' + plural(per[s.id], 'ночь', 'ночи', 'ночей') + ' × ' + money(night), v: night * per[s.id] });
    });
    return { rows: rows, off: off, total: total, per: per };
  }

  function build() {
    var d = nights(), set = chosen(), g = st.adults + st.kids;
    var guests = st.adults + ' ' + plural(st.adults, 'взрослый', 'взрослых', 'взрослых') + (st.kids ? ' и ' + st.kids + ' ' + plural(st.kids, 'ребёнок', 'ребёнка', 'детей') : '');
    var name = $('#b-name').value.trim(), com = $('#b-com').value.trim(), ban = $('#b-banya').checked, tr = $('#b-tr').checked;
    var lines = ['Здравствуйте!' + (name ? ' Меня зовут ' + name + '.' : ''), 'Хочу забронировать отдых в «НаХодКе».'];
    if (d.n) lines.push('Даты: ' + human(d.a) + ' — ' + human(d.b) + ' ' + d.b.getFullYear() + ' (' + d.n + ' ' + plural(d.n, 'ночь', 'ночи', 'ночей') + ').');
    else if (d.a && !d.err) lines.push('Заезд: ' + human(d.a) + ' ' + d.a.getFullYear() + ', дату выезда уточню.');
    else lines.push('Даты пока уточняю.');
    lines.push('Гости: ' + guests + '.');
    lines.push(set.length ? (set.length > 1 ? 'Дома: ' : 'Дом: ') + set.map(function (u) { return u.t; }).join(', ') + '.' : 'Дом: подскажите, какой подойдёт.');
    var extra = []; if (ban) extra.push('баня'); if (tr) extra.push('трансфер');
    if (extra.length) lines.push('Ещё нужны: ' + extra.join(' и ') + '.');
    if (com) lines.push('Пожелания: ' + com);
    lines.push('Подскажите, пожалуйста, свободно ли на эти даты и какая будет стоимость.');
    return { d: d, set: set, g: g, guests: guests, text: lines.join('\n') };
  }

  function update() {
    refreshToday();
    var a = parse(dIn.value);
    dOut.min = iso(addDays(a && a >= today ? a : today, 1));
    var b = build(), d = b.d, set = b.set;
    dErr.hidden = !d.err; dErr.textContent = d.err || '';
    dOut.classList.toggle('bad', !!d.err && d.err.indexOf('Выезд') === 0);
    dIn.classList.toggle('bad', !!d.err && d.err.indexOf('Дата') === 0);
    $('#s-dates').textContent = d.n ? human(d.a) + ' — ' + human(d.b) + (d.b.getFullYear() !== today.getFullYear() || d.a.getFullYear() !== today.getFullYear() ? ' ' + d.b.getFullYear() : '') : (d.a && !d.err ? 'с ' + human(d.a) : 'не выбраны');
    $('#s-n').textContent = d.n ? d.n + ' ' + plural(d.n, 'ночь', 'ночи', 'ночей') : '—';
    $('#s-g').textContent = b.guests;
    $('#s-u').textContent = set.length ? set.map(function (u) { return u.short; }).join(' + ') : 'на выбор хозяев';
    var cap = set.reduce(function (t, u) { return t + u.cap; }, 0), capX = set.reduce(function (t, u) { return t + u.cap + u.extra; }, 0);
    var gh = '';
    if (set.length && b.g > capX) gh = 'В выбранных домах до ' + capX + ' ' + plural(capX, 'гостя', 'гостей', 'гостей') + ', а вас ' + b.g + ' — добавьте ещё дом или нажмите «Подобрать».';
    else if (set.length && b.g > cap) gh = 'Понадобятся дополнительные места в коттедже — их наличие уточните у хозяев.';
    gHint.hidden = !gh; gHint.textContent = gh;

    var br = $('#s-br'), tb = $('#s-total b'), ts = $('#s-total small');
    br.innerHTML = '';
    if (d.n && set.length) {
      var c = calc(d, set);
      c.rows.forEach(function (r) { var li = document.createElement('li'); li.innerHTML = '<span></span><b></b>'; li.firstChild.textContent = r.t; li.lastChild.textContent = money(r.v); br.appendChild(li); });
      if (c.off) { var li = document.createElement('li'); li.innerHTML = '<span></span><b>по запросу</b>'; li.firstChild.textContent = c.off + ' ' + plural(c.off, 'ночь', 'ночи', 'ночей') + ' вне зимнего прайса'; br.appendChild(li); }
      if (c.total && !c.off) { tb.textContent = '≈ ' + money(c.total); ts.textContent = 'По зимнему прайсу за ' + d.n + ' ' + plural(d.n, 'ночь', 'ночи', 'ночей') + '. Баня и трансфер — отдельно.'; }
      else if (c.total) { tb.textContent = '≈ ' + money(c.total) + ' +'; ts.textContent = 'Часть дат вне зимнего прайса — их цену назовут хозяева.'; }
      else { tb.textContent = 'По запросу'; ts.textContent = 'На сайте — прайс на 1 декабря – 28 февраля. Цену на ваши даты назовут хозяева.'; }
    } else if (set.length) {
      var lo = set.reduce(function (t, u) { return t + Math.min(u.p.dec, u.p.ny, u.p.jf); }, 0);
      tb.textContent = 'от ' + money(lo) + ' / сутки'; ts.textContent = 'Выберите даты — посчитаем ориентир за весь отдых.';
    } else { tb.textContent = '—'; ts.textContent = d.n ? 'Выберите дом или нажмите «Подобрать» — посчитаем ориентир.' : 'Выберите даты и дом — посчитаем ориентир.'; }

    $('#s-msg').textContent = b.text;
    $('#b-wa').href = 'https://wa.me/' + NK.wa + '?text=' + encodeURIComponent(b.text);
  }

  $('#b-auto').addEventListener('click', function () {
    var d = nights(), s = 'dec';
    if (d.n) { var c = calc(d, [U[0]]), best = 0; Object.keys(c.per).forEach(function (k) { if (c.per[k] > best) { best = c.per[k]; s = k; } }); }
    else { s = seasonOf(today) || 'dec'; }
    var g = st.adults + st.kids, all = combos(g, s);
    if (!all.length) { toast('Столько гостей двор не вместит — напишите хозяевам'); return; }
    var ids = all[0].set.map(function (u) { return u.id; });
    boxes.forEach(function (x) { x.checked = ids.indexOf(x.value) >= 0; });
    update(); toast('Выбрано: ' + names(all[0].set));
  });
  form.addEventListener('input', update); form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('#b-copy').addEventListener('click', function () { copy(build().text).then(function (ok) { toast(ok ? 'Текст заявки скопирован' : 'Не получилось скопировать — выделите текст вручную'); }); });
  /* Telegram по номеру не принимает готовый текст: копируем его, ссылка открывается как обычно */
  $('#b-tg').addEventListener('click', function () { copy(build().text).then(function (ok) { toast(ok ? 'Текст скопирован — вставьте его в чат Telegram' : 'Не получилось скопировать — нажмите «Копировать»'); }); });
  window.addEventListener('pageshow', update);
  update();
})();
