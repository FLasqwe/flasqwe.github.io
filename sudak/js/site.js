/* Sudak Resort — общий скрипт: меню, появление, просмотр фото, слайдеры, фильтр галереи, отзывы, карта, калькулятор отдыха. */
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
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
    drawer.classList.toggle('open', open);
    top.classList.toggle('menu-open', open);
    document.body.classList.toggle('lock', open);
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1239) setMenu(false); });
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
  /* якорь в адресе (nomera.html#family): блок показываем сразу, без «всплытия» —
     иначе прокрутка считается по сдвинутому блоку и он уезжает под шапку */
  function hashTarget() { try { return location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return null; } }
  function showNow(el) {
    var list = $$('.rv', el); if (el.classList.contains('rv')) list.push(el);
    var up = el.parentNode && el.parentNode.closest && el.parentNode.closest('.rv'); if (up) list.push(up);
    list.forEach(function (x) { x.style.transition = 'none'; x.classList.add('in'); });
  }
  function fixAnchor() {
    var el = hashTarget(); if (!el) return;
    var hb = top ? top.getBoundingClientRect().bottom : 0, d = el.getBoundingClientRect().top - hb - 16; /* 16 — запас из scroll-padding-top */
    if (Math.abs(d) > 2 && Math.abs(d) < 200) el.scrollIntoView({ block: 'start' });
  }
  var hashEl = hashTarget();
  if (hashEl) { showNow(hashEl); fixAnchor(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(fixAnchor, 30); });
  window.addEventListener('load', fixAnchor);
  window.addEventListener('hashchange', function () { var el = hashTarget(); if (el) showNow(el); });

  /* всплывающее сообщение */
  var toastEl = $('.toast'), toastT;
  function toast(t) {
    if (!toastEl) return;
    toastEl.textContent = t; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }
  function legacyCopy(text) {
    var keep = document.activeElement;
    var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
    document.body.removeChild(ta);
    if (keep && keep.focus) keep.focus({ preventScroll: true });
    return ok;
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    return Promise.resolve(legacyCopy(text));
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
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    if (!(drawer && drawer.classList.contains('open'))) document.body.classList.remove('lock');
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
      if (e.key === 'Escape') { e.stopPropagation(); lbClose(); }
      else if (e.key === 'ArrowLeft' && lbSet.length > 1) lbShow(lbI - 1);
      else if (e.key === 'ArrowRight' && lbSet.length > 1) lbShow(lbI + 1);
      else if (e.key === 'Tab') { /* фокус остаётся внутри окна */
        var f = $$('button', lb).filter(function (b) { return b.offsetParent !== null; });
        var a = document.activeElement, first = f[0], last = f[f.length - 1];
        if (f.indexOf(a) < 0) { e.preventDefault(); first.focus(); }
        else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
      }
    }, true);
    var sx = null, sy = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4 && lbSet.length > 1) lbShow(lbI + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
  /* любая кнопка с data-lb открывает фото; набор — кнопки с тем же data-g или соседи в том же контейнере */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lb]');
    if (!b) return;
    e.preventDefault();
    var group = b.getAttribute('data-g');
    var scope = group ? $$('[data-lb][data-g="' + group + '"]') : $$('[data-lb]', b.parentNode);
    scope = scope.filter(function (x) { return !x.hidden && x.offsetParent !== null; });
    if (scope.indexOf(b) < 0) scope = [b];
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

  /* фильтр галереи */
  var gf = $('#gal-filter'), gal = $('.gal');
  if (gf && gal) {
    gf.addEventListener('click', function (e) {
      var c = e.target.closest('.chip'); if (!c) return;
      $$('.chip', gf).forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      var cat = c.getAttribute('data-cat');
      gal.classList.toggle('filtered', !!cat);
      $$('button', gal).forEach(function (b) { b.hidden = !!cat && b.getAttribute('data-cat') !== cat; });
    });
  }

  /* отзывы: показываем порциями */
  var rl = $('#rev-list'), rm = $('#rev-more');
  if (rl && rm) {
    var cards = $$('.rcard', rl), step = 9, shown = step;
    var paint = function () {
      cards.forEach(function (c, i) { c.hidden = i >= shown; if (i < shown) c.classList.add('in'); });
      if (shown >= cards.length) rm.parentNode.hidden = true;
      else rm.textContent = 'Показать ещё ' + Math.min(step, cards.length - shown) + ' из ' + (cards.length - shown);
    };
    rm.addEventListener('click', function () { var first = cards[shown]; shown += step; paint(); if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); } });
    paint();
  }

  /* кнопки «скопировать» */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () { copy(b.getAttribute('data-copy')).then(function (ok) { toast(ok ? (b.getAttribute('data-done') || 'Скопировано') : 'Не получилось скопировать'); }); });
  });

  /* карта загружается только по кнопке */
  var mapBtn = $('#map-load'), map = $('#map');
  if (mapBtn && map) {
    mapBtn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://yandex.ru/map-widget/v1/?ll=34.989785%2C44.844992&z=16&pt=34.989785%2C44.844992%2Cpm2rdl';
      f.title = 'Sudak Resort на Яндекс Картах'; f.loading = 'lazy'; f.allowFullscreen = true;
      map.appendChild(f);
      var ph = $('.map-ph', map); if (ph) ph.remove();
      f.focus();
    });
  }

  /* калькулятор и заявка */
  var form = $('#book');
  if (form) {
    var CFG = window.SR || { rooms: {} };
    var dIn = $('#date-in'), dOut = $('#date-out'), dErr = $('#d-err'), nHint = $('#n-hint'), room = $('#b-room'), gHint = $('#g-hint');
    var opts = $$('.opts input', form);
    var st = { adults: 2, kids: 0 };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var parse = function (v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return null; var d = new Date(+m[1], +m[2] - 1, +m[3]); return (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) ? d : null; };
    var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var human = function (d) { return d.getDate() + ' ' + MON[d.getMonth()]; };
    var plural = function (n, a, b, c) { var m = n % 100, k = n % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k > 1 && k < 5) ? b : c; };
    var nn = function (n) { return n + ' ' + plural(n, 'ночь', 'ночи', 'ночей'); };
    var money = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; };
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var addDays = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
    var SEASON = { 5: 'jun', 6: 'peak', 7: 'peak', 8: 'sep' };
    var SNAME = { jun: 'июнь', peak: 'июль — август', sep: 'сентябрь' };
    dIn.min = iso(today);
    dOut.min = iso(addDays(today, 1));

    /* параметры из адреса: bronirovanie.html?room=family, ?ai=1 */
    var q = /[?&]room=([a-z0-9]+)/.exec(location.search);
    if (q && $('option[value="' + q[1] + '"]', room)) room.value = q[1];
    if (/[?&]ai=1/.test(location.search)) $('#f-ai').checked = true;

    $$('.step', form).forEach(function (s) {
      var k = s.getAttribute('data-k'), min = +s.getAttribute('data-min'), max = +s.getAttribute('data-max'), out = $('output', s), bs = $$('button', s);
      var paintS = function () { out.textContent = st[k]; bs[0].disabled = st[k] <= min; bs[1].disabled = st[k] >= max; };
      bs.forEach(function (b) {
        b.addEventListener('click', function () {
          st[k] = Math.min(max, Math.max(min, st[k] + (+b.getAttribute('data-d'))));
          paintS(); update();
          if (b.disabled) (bs[0] === b ? bs[1] : bs[0]).focus(); /* фокус не теряется на выключенной кнопке */
        });
      });
      paintS();
    });

    function nights() {
      var a = parse(dIn.value), b = parse(dOut.value);
      if (a && a < today) return { a: a, b: b, n: 0, err: 'Дата заезда уже прошла — выберите другую' };
      if (!a || !b) return { a: a, b: b, n: 0, err: '' };
      var n = Math.round((b - a) / 86400000);
      if (n < 1) return { a: a, b: b, n: 0, err: 'Выезд должен быть позже заезда' };
      if (n > 60) return { a: a, b: b, n: 0, err: 'Больше 60 ночей — напишите хозяевам, обсудим длительное проживание' };
      return { a: a, b: b, n: n, err: '' };
    }
    /* номер: выбранный или подобранный по числу гостей */
    function pickRoom(g) {
      if (room.value) return { id: room.value, auto: false };
      if (g <= 2) return { id: 'standard', auto: true };
      if (g === 3) return { id: 'comfort', auto: true };
      if (g <= 5) return { id: 'family', auto: true };
      return { id: '', auto: true };
    }
    function nightPrice(r, g, key) {
      if (r.flat) return r.flat;
      var ks = Object.keys(r.p).map(Number).sort(function (x, y) { return x - y; });
      var k = ks.filter(function (x) { return x >= g; })[0] || ks[ks.length - 1];
      return r.p[k] ? r.p[k][key] : 0;
    }

    function calc() {
      var d = nights(), g = st.adults + st.kids, pr = pickRoom(g), r = CFG.rooms[pr.id];
      var food = $('input[name="food"]:checked', form).value;
      var res = { d: d, g: g, pr: pr, r: r, food: food, lines: [], total: 0, off: 0, over: !!(r && g > r.max), many: !r && g > 5 };
      if (!d.n || !r || res.over) return res;
      var groups = {}, order = [];
      for (var i = 0; i < d.n; i++) {
        var day = addDays(d.a, i), key = r.flat ? 'flat' : SEASON[day.getMonth()];
        if (!key) { res.off++; continue; }
        if (!groups[key]) { groups[key] = { n: 0, p: nightPrice(r, g, key) }; order.push(key); }
        groups[key].n++;
      }
      order.forEach(function (k) {
        var gr = groups[k];
        res.lines.push([(k === 'flat' ? 'Номер' : 'Номер, ' + SNAME[k]) + ': ' + nn(gr.n) + ' × ' + money(gr.p), gr.n * gr.p]);
        res.total += gr.n * gr.p;
      });
      var paid = d.n - res.off;
      if (paid && food === 'ai') { var ai = (CFG.lunch + CFG.dinner) * g * paid; res.lines.push(['Обеды и ужины: ' + g + ' ' + plural(g, 'гость', 'гостя', 'гостей') + ' × ' + nn(paid) + ' × ' + money(CFG.lunch + CFG.dinner), ai]); res.total += ai; }
      if (paid && $('#o-pet').checked) { var pet = CFG.pet * paid; res.lines.push(['Собака: ' + nn(paid) + ' × ' + money(CFG.pet), pet]); res.total += pet; }
      if (paid && $('#o-sauna').checked) { res.lines.push(['Сауна и травяной чан, 2 часа', 2000]); res.total += 2000; }
      return res;
    }

    function build() {
      var c = calc(), d = c.d;
      var guests = st.adults + ' ' + plural(st.adults, 'взрослый', 'взрослых', 'взрослых') + (st.kids ? ' и ' + st.kids + ' ' + plural(st.kids, 'ребёнок', 'ребёнка', 'детей') : '');
      var name = $('#b-name').value.trim(), com = $('#b-com').value.trim();
      var picked = opts.filter(function (o) { return o.checked; });
      var plain = function (s) { return s.replace(/ /g, ' '); };
      var lines = ['Здравствуйте, Евгения!' + (name ? ' Меня зовут ' + name + '.' : ''), 'Хочу забронировать номер в Sudak Resort.'];
      if (d.n) lines.push('Даты: ' + human(d.a) + ' — ' + human(d.b) + ' ' + d.b.getFullYear() + ' (' + nn(d.n) + ').');
      else if (d.a && !d.err) lines.push('Заезд: ' + human(d.a) + ' ' + d.a.getFullYear() + ', дату выезда уточню.');
      else lines.push('Даты пока уточняю.');
      lines.push('Гости: ' + guests + '.');
      lines.push('Номер: ' + (c.r && !c.pr.auto ? c.r.t : 'подскажите подходящий' + (c.r ? ' (думаю о номере ' + c.r.t + ')' : '')) + '.');
      lines.push('Питание: ' + (c.food === 'ai' ? 'всё включено — завтраки, обеды и ужины' : 'завтраки') + '.');
      if (picked.length) lines.push('Дополнительно: ' + picked.map(function (o) { return o.getAttribute('data-t').toLowerCase(); }).join('; ') + '.');
      if (com) lines.push('Пожелания: ' + com);
      if (c.total && !c.off) lines.push('По калькулятору на сайте вышло около ' + money(c.total) + '.');
      lines.push('Подскажите, пожалуйста, свободны ли эти даты и какая будет цена.');
      c.guests = guests; c.picked = picked; c.text = plain(lines.join('\n'));
      return c;
    }

    function update() {
      var a = parse(dIn.value);
      dOut.min = iso(addDays(a && a >= today ? a : today, 1));
      var b = build(), d = b.d;
      dErr.hidden = !d.err; dErr.textContent = d.err || '';
      dIn.classList.toggle('bad', !!d.err && d.err.indexOf('Дата') === 0);
      dOut.classList.toggle('bad', !!d.err && d.err.indexOf('Выезд') === 0);
      dIn.setAttribute('aria-invalid', dIn.classList.contains('bad') ? 'true' : 'false');
      dOut.setAttribute('aria-invalid', dOut.classList.contains('bad') ? 'true' : 'false');
      var nh = d.n && d.n < CFG.minN ? 'Минимальный срок бронирования — ' + nn(CFG.minN) + '. На более короткий отдых уточните у хозяев.' : '';
      nHint.hidden = !nh; nHint.textContent = nh;

      $('#s-dates').textContent = d.n ? human(d.a) + ' — ' + human(d.b) : (d.a && !d.err ? 'с ' + human(d.a) : 'не выбраны');
      $('#s-n').textContent = d.n ? nn(d.n) : '—';
      $('#s-g').textContent = b.guests;
      $('#s-r').textContent = b.r ? b.r.t + (b.pr.auto ? ' — подобрали по числу гостей' : '') : (b.many ? 'понадобится два номера' : '—');
      $('#s-f').textContent = b.food === 'ai' ? 'всё включено' : 'завтраки';
      $('#s-o').textContent = b.picked.length ? b.picked.map(function (o) { return $('span', o.parentNode).firstChild.nextSibling.textContent.trim().toLowerCase(); }).join(', ') : '—';

      var gh = '';
      if (b.over) gh = 'Этот номер рассчитан максимум на ' + b.r.max + ' ' + plural(b.r.max, 'гостя', 'гостей', 'гостей') + '. Для ' + b.g + ' ' + plural(b.g, 'гостя', 'гостей', 'гостей') + ' выберите семейный люкс или два номера — хозяева подскажут.';
      else if (b.many) gh = 'Для компании из ' + b.g + ' ' + plural(b.g, 'человека', 'человек', 'человек') + ' понадобится два номера — например, семейный люкс и «Стандарт». Хозяева подберут соседние.';
      else if (st.kids) gh = 'Детская кроватка для малыша — бесплатно. Цена номера зависит от числа гостей, точную сумму с детьми подтвердят хозяева.';
      gHint.hidden = !gh; gHint.textContent = gh;

      var tot = $('#s-total'), tb = $('b', tot), ts = $('.t-s', tot), brk = $('#s-brk');
      brk.innerHTML = '';
      if (!d.n) { tb.textContent = '—'; ts.textContent = d.err ? 'Проверьте даты — и мы посчитаем стоимость.' : 'Выберите даты — посчитаем стоимость.'; }
      else if (b.over || b.many) { tb.textContent = 'Подберём вариант'; ts.textContent = 'Для вашей компании нужен другой номер или два — хозяева назовут цену.'; }
      else if (!b.total) { tb.textContent = 'По запросу'; ts.textContent = 'Цены опубликованы на сезон с июня по сентябрь. Стоимость на эти даты назовут хозяева.'; }
      else {
        tb.textContent = (b.r.flat ? 'около ' : '') + money(b.total);
        ts.textContent = (b.off ? nn(b.off) + ' вне сезона не вошли в расчёт — их цену уточните. ' : '') + 'Завтраки уже включены. Ориентир по ценам лета 2026 — точную сумму на ваши даты подтвердят хозяева.';
        b.lines.forEach(function (l) { var li = document.createElement('li'); li.innerHTML = '<span></span><b></b>'; li.firstChild.textContent = l[0]; li.lastChild.textContent = money(l[1]); brk.appendChild(li); });
      }
      brk.hidden = !brk.children.length;
      $('#s-msg').textContent = b.text;
      $('#b-sms').href = 'sms:' + CFG.phone + '?&body=' + encodeURIComponent(b.text);
    }
    form.addEventListener('input', update); form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('#b-copy').addEventListener('click', function () { copy(build().text).then(function (ok) { toast(ok ? 'Текст заявки скопирован' : 'Не получилось скопировать — откройте «Текст заявки» и выделите вручную'); }); });
    /* ВКонтакте и Max не принимают текст в ссылке: копируем его и открываем чат */
    $$('[data-open]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var text = build().text, ok = legacyCopy(text);
        if (!ok && navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).catch(function () { });
        window.open(btn.getAttribute('data-open') === 'vk' ? CFG.vk : CFG.max, '_blank', 'noopener');
        toast('Текст заявки скопирован — вставьте его в сообщение');
      });
    });
    window.addEventListener('pageshow', update);
    update();
  }
})();
