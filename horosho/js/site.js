/* Гостевой дом «Хорошо и точка» — общий скрипт: меню, день/вечер, появление, просмотр фото, слайдеры, фильтры, отзывы, заявка. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* год */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* шапка и меню */
  var top = $('.top'), burger = $('.burger'), drawer = $('#drawer');
  function onScroll() { if (top) top.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function setMenu(open) {
    if (!burger || !drawer) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.classList.toggle('open', open);
    top.classList.toggle('menu-open', open);
    document.body.classList.toggle('lock', open);
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1180) setMenu(false); });
  }

  /* первый экран: двор днём или вечером */
  var hv = $('.hero-v');
  if (hv) {
    var dnB = $$('.dn button', hv);
    var setMode = function (m) {
      hv.setAttribute('data-mode', m);
      dnB.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === m ? 'true' : 'false'); });
      if (m === 'night') { var ni = $('.ph-night', hv); if (ni) ni.loading = 'eager'; }
    };
    dnB.forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-m')); }); });
    /* вечером (с 19:00 до 6:00) двор сразу показываем в огнях */
    var hr = new Date().getHours();
    if (hr >= 19 || hr < 6) setMode('night');
  }

  /* появление блоков */
  var rv = $$('.rv');
  function showAll() { rv.forEach(function (e) { e.classList.add('in'); }); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rv.forEach(function (e) { io.observe(e); });
    /* страховка: всё, что уже на экране, показываем без ожидания наблюдателя */
    var sweep = function () {
      var h = window.innerHeight;
      rv.forEach(function (e) { if (!e.classList.contains('in')) { var r = e.getBoundingClientRect(); if (r.top < h && r.bottom > 0) e.classList.add('in'); } });
    };
    window.addEventListener('load', sweep); setTimeout(sweep, 600);
    window.addEventListener('scroll', sweep, { passive: true });
  } else showAll();

  /* всплывающее сообщение */
  var toastEl = $('.toast'), toastT;
  function toast(t) {
    if (!toastEl) return;
    toastEl.textContent = t; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
    document.body.removeChild(ta); return ok;
  }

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
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock');
    lbShow(i); $('.lb-x', lb).focus();
  }
  function lbClose() {
    if (!lb || !lb.classList.contains('open')) return;
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock');
    lbImg.removeAttribute('src');
    if (lbFrom && lbFrom.focus) lbFrom.focus();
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
      else if (e.key === 'Tab') { /* фокус остаётся внутри окна */
        var f = $$('button', lb).filter(function (b) { return b.offsetParent !== null; });
        var a = document.activeElement, first = f[0], last = f[f.length - 1];
        if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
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
  /* любая кнопка с data-lb открывает фото; набор — соседи с тем же data-g или в том же контейнере */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lb]');
    if (!b) return;
    e.preventDefault();
    var group = b.getAttribute('data-g');
    var scope = group ? $$('[data-lb][data-g="' + group + '"]') : $$('[data-lb]', b.parentNode);
    scope = scope.filter(function (x) { return !x.hidden; });
    var set = scope.map(function (x) { var im = $('img', x); return { src: x.getAttribute('data-lb'), alt: x.getAttribute('data-alt') || (im && im.alt) || '' }; });
    lbOpen(set, Math.max(0, scope.indexOf(b)), b);
  });

  /* слайдеры номеров */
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

  /* фильтр номеров по числу гостей */
  var rf = $('#room-filter');
  if (rf) {
    var rooms = $$('.room'), empty = $('#rooms-empty');
    rf.addEventListener('click', function (e) {
      var c = e.target.closest('.chip'); if (!c) return;
      $$('.chip', rf).forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      var g = +c.getAttribute('data-g') || 0, shown = 0;
      rooms.forEach(function (r) {
        var ok = !g || g <= +r.getAttribute('data-max');
        r.hidden = !ok; if (ok) { shown++; r.classList.add('in'); }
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

  /* отзывы: показываем порциями */
  var rl = $('#rev-list'), rm = $('#rev-more'), rf2 = $('#rev-filter');
  if (rl && rm) {
    var all = $$('.rcard', rl), step = 9, shown = step, src = '';
    var list = function () { return all.filter(function (c) { return !src || c.getAttribute('data-src') === src; }); };
    var paint = function () {
      var cards = list();
      all.forEach(function (c) { c.hidden = true; });
      cards.forEach(function (c, i) { c.hidden = i >= shown; if (i < shown) c.classList.add('in'); });
      rm.parentNode.hidden = shown >= cards.length;
      if (shown < cards.length) rm.textContent = 'Показать ещё ' + Math.min(step, cards.length - shown) + ' из ' + (cards.length - shown);
    };
    rm.addEventListener('click', function () { var first = list()[shown]; shown += step; paint(); if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); } });
    if (rf2) rf2.addEventListener('click', function (e) {
      var c = e.target.closest('.chip'); if (!c) return;
      $$('.chip', rf2).forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      src = c.getAttribute('data-src') || ''; shown = step; paint();
    });
    paint();
  }

  /* копирование по кнопке: data-copy="текст" */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      copy(b.getAttribute('data-copy')).then(function (ok) { toast(ok ? (b.getAttribute('data-done') || 'Скопировано') : 'Не получилось скопировать'); });
    });
  });

  /* вопросы: ссылка с якорем открывает нужный ответ */
  function openHash() {
    var id = location.hash.slice(1); if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  window.addEventListener('hashchange', openHash); openHash();

  /* заявка на бронирование */
  var form = $('#book');
  if (form) {
    var CFG = window.EL || {};
    var dIn = $('#date-in'), dOut = $('#date-out'), dErr = $('#d-err'), room = $('#b-room'), gHint = $('#g-hint');
    var st = { adults: 2, kids: 0 };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var parse = function (v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return null; var d = new Date(+m[1], +m[2] - 1, +m[3]); return (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) ? d : null; };
    var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var human = function (d) { return d.getDate() + ' ' + MON[d.getMonth()]; };
    var plural = function (n, a, b, c) { var m = n % 100, k = n % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k > 1 && k < 5) ? b : c; };
    var money = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; };
    var nightsW = function (n) { return n + ' ' + plural(n, 'ночь', 'ночи', 'ночей'); };
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var addDays = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
    var maxDay = addDays(today, 730);
    dIn.min = iso(today); dIn.max = iso(maxDay);
    dOut.min = iso(addDays(today, 1)); dOut.max = iso(addDays(maxDay, 60));

    /* номер из адреса: bronirovanie.html?room=l4 */
    var q = /[?&]room=([a-z0-9]+)/.exec(location.search);
    if (q && $('option[value="' + q[1] + '"]', room)) room.value = q[1];

    $$('.step', form).forEach(function (s) {
      var k = s.getAttribute('data-k'), min = +s.getAttribute('data-min'), max = +s.getAttribute('data-max'), out = $('output', s), bs = $$('button', s);
      var paintS = function () { out.textContent = st[k]; bs[0].disabled = st[k] <= min; bs[1].disabled = st[k] >= max; };
      bs.forEach(function (b) { b.addEventListener('click', function () { st[k] = Math.min(max, Math.max(min, st[k] + (+b.getAttribute('data-d')))); paintS(); update(); }); });
      paintS();
    });

    function nights() {
      var a = parse(dIn.value), b = parse(dOut.value);
      if (dIn.value && !a) return { a: null, b: b, n: 0, err: 'Проверьте дату заезда' };
      if (a && a < today) return { a: a, b: b, n: 0, err: 'Дата заезда уже прошла' };
      if (a && a > maxDay) return { a: a, b: b, n: 0, err: 'Дата заезда слишком далеко — проверьте год' };
      if (!a || !b) return { a: a, b: b, n: 0, err: '' };
      var n = Math.round((b - a) / 86400000);
      if (n < 1) return { a: a, b: b, n: 0, err: 'Выезд должен быть позже заезда' };
      if (n > 90) return { a: a, b: b, n: 0, err: 'Выезд слишком далеко от заезда — проверьте даты' };
      return { a: a, b: b, n: n, err: '' };
    }

    function build() {
      var d = nights(), rid = room.value, r = (CFG.rooms || {})[rid];
      var g = st.adults + st.kids;
      var guests = st.adults + ' ' + plural(st.adults, 'взрослый', 'взрослых', 'взрослых') + (st.kids ? ' и ' + st.kids + ' ' + plural(st.kids, 'ребёнок', 'ребёнка', 'детей') : '');
      var name = $('#b-name').value.replace(/\s+/g, ' ').trim(), com = $('#b-com').value.trim();
      var park = $('#b-park').checked, late = $('#b-late').checked, tr = $('#b-tr').checked;
      var extra = [];
      if (park) extra.push('парковка');
      if (late) extra.push('поздний заезд');
      if (tr) extra.push('встреча с вокзала');
      var lines = ['Здравствуйте, Андрей!' + (name ? ' Меня зовут ' + name + '.' : ''), 'Хочу забронировать комнату в гостевом доме «Хорошо и точка».'];
      if (d.n) lines.push('Даты: ' + human(d.a) + ' — ' + human(d.b) + ' ' + d.b.getFullYear() + ' (' + nightsW(d.n) + ').');
      else if (d.a && !d.err) lines.push('Заезд: ' + human(d.a) + ' ' + d.a.getFullYear() + ', дату выезда уточню.');
      else lines.push('Даты пока уточняю.');
      lines.push('Гости: ' + guests + '.');
      lines.push('Комната: ' + (r ? r.t : 'на ваш выбор, подскажите подходящую') + '.');
      if (park) lines.push('Приедем на машине — нужно место во дворе.');
      if (late) lines.push('Приедем поздно вечером.');
      if (tr) lines.push('Нужна встреча с вокзала — подскажите, пожалуйста, условия.');
      if (com) lines.push('Пожелания: ' + com);
      lines.push('Подскажите, пожалуйста, есть ли свободные комнаты и какая будет цена.');
      return { d: d, r: r, g: g, guests: guests, extra: extra, text: lines.join('\n') };
    }

    function update() {
      var a = parse(dIn.value);
      dOut.min = iso(addDays(a && a >= today && a <= maxDay ? a : today, 1));
      var b = build(), d = b.d;
      dErr.hidden = !d.err; dErr.textContent = d.err || '';
      dOut.classList.toggle('bad', !!d.err && d.err.indexOf('Выезд') === 0);
      dIn.classList.toggle('bad', !!d.err && d.err.indexOf('Выезд') !== 0);
      $('#s-dates').textContent = d.n ? human(d.a) + ' — ' + human(d.b) : (d.a && !d.err ? 'с ' + human(d.a) : 'не выбраны');
      $('#s-n').textContent = d.n ? nightsW(d.n) : '—';
      $('#s-g').textContent = b.guests;
      $('#s-r').textContent = b.r ? b.r.t : 'на ваш выбор';
      $('#s-x').textContent = b.extra.length ? b.extra.join(', ') : 'нет';
      var tot = $('#s-total'), tb = $('b', tot), ts = $('small', tot);
      var per = b.r ? b.r.p + (b.r.x && b.g > 2 ? b.r.x * (b.g - 2) : 0) : 0;
      var perTxt = b.r ? money(b.r.p) + ' + ' + money(per - b.r.p) + ' за третьего гостя' : '';
      if (b.r && b.g > b.r.max) { tb.textContent = money(b.r.p) + ' / сутки за комнату'; ts.textContent = 'Вас больше, чем вмещает эта комната, — понадобится другая или две комнаты. Сумму назовёт Андрей.'; }
      else if (b.r && d.n) { tb.textContent = '≈ ' + money(per * d.n); ts.textContent = nightsW(d.n) + ' × ' + (per > b.r.p ? money(per) + ' (' + perTxt + ')' : money(per)) + ' по ценам из объявлений. В сезон цена может отличаться — точную сумму на ваши даты назовёт Андрей.'; }
      else if (b.r) { tb.textContent = money(per) + ' / сутки'; ts.textContent = (per > b.r.p ? perTxt + '. ' : '') + 'Выберите даты — посчитаем ориентир за весь отдых.'; }
      else { tb.textContent = 'от ' + money(CFG.from || 1390) + ' / сутки'; ts.textContent = 'Выберите комнату и даты — посчитаем ориентир за весь отдых.'; }
      var gh = '';
      if (b.r && b.g > b.r.max) gh = 'В этой комнате до ' + b.r.max + ' ' + plural(b.r.max, 'гостя', 'гостей', 'гостей') + '. Для компании из ' + b.g + ' подойдёт семейный номер или две комнаты — Андрей подскажет.';
      else if (!b.r && b.g > 4) gh = 'Самая большая комната — семейная, до 4 гостей. Для компании из ' + b.g + ' понадобятся две комнаты — Андрей подберёт.';
      gHint.hidden = !gh; gHint.textContent = gh;
      $('#s-msg').textContent = b.text;
      var enc = encodeURIComponent(b.text);
      $('#b-wa').href = 'https://wa.me/' + CFG.wa + '?text=' + enc;
      $('#b-sms').href = 'sms:' + CFG.phone + '?&body=' + enc;
    }
    form.addEventListener('input', update); form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('#b-copy').addEventListener('click', function () { copy(build().text).then(function (ok) { toast(ok ? 'Текст заявки скопирован' : 'Не получилось скопировать — выделите текст вручную'); }); });
    /* Max не принимает готовый текст в ссылке: копируем его, ссылка открывается сама (обычный переход) */
    $('#b-max').addEventListener('click', function () { copy(build().text).then(function (ok) { if (ok) toast('Текст скопирован — вставьте его в чат с Андреем'); }); });
    window.addEventListener('pageshow', update);
    update();
  }
})();
