/* Гостевой дом «Элина» — общий скрипт: меню, появление, просмотр фото, слайдеры, фильтры, отзывы, заявка. */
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
    var mainEl = $('main'), footEl = $('.foot'), mbarEl = $('.mbar');
    [mainEl, footEl, mbarEl].forEach(function (x) { if (x) { if (open) x.setAttribute('inert', ''); else x.removeAttribute('inert'); } });
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1180) setMenu(false); });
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
        var ok = !g || (g >= +r.getAttribute('data-min') && g <= +r.getAttribute('data-max'));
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
  var rl = $('#rev-list'), rm = $('#rev-more');
  if (rl && rm) {
    var cards = $$('.rcard', rl), step = 9, shown = step;
    var paint = function () {
      cards.forEach(function (c, i) { c.hidden = i >= shown; if (i < shown) c.classList.add('in'); });
      if (shown >= cards.length) rm.parentNode.hidden = true;
      else rm.textContent = 'Показать ещё ' + Math.min(step, cards.length - shown) + ' · осталось ' + (cards.length - shown);
    };
    rm.addEventListener('click', function () { var first = cards[shown]; shown += step; paint(); if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); } });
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

  /* заявка на бронирование: даты, гости, номер → ориентир по прайсу (июнь–сентябрь) и готовый текст */
  var form = $('#book');
  if (form) {
    var CFG = window.EL || {};
    var R = CFG.rooms || {};
    var dIn = $('#date-in'), dOut = $('#date-out'), dErr = $('#d-err'), room = $('#b-room'), gHint = $('#g-hint');
    var st = { adults: 2, kids: 0 };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var parse = function (v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return null; var d = new Date(+m[1], +m[2] - 1, +m[3]); return (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) ? d : null; };
    var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var human = function (d) { return d.getDate() + ' ' + MON[d.getMonth()]; };
    var plural = function (n, a, b, c) { var m = n % 100, k = n % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k > 1 && k < 5) ? b : c; };
    var money = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'; };
    var range = function (a, b) { return a === b ? money(a) : String(a).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + '–' + money(b); };
    var nightsW = function (n) { return n + ' ' + plural(n, 'ночь', 'ночи', 'ночей'); };
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var addDays = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
    var maxDay = addDays(today, 730);
    dIn.min = iso(today); dIn.max = iso(maxDay);
    dOut.min = iso(addDays(today, 1)); dOut.max = iso(addDays(maxDay, 60));

    /* номер из адреса: bronirovanie.html?room=s4 */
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
      if (dOut.value && !b) return { a: a, b: null, n: 0, err: 'Проверьте дату выезда' };
      if (!a || !b) return { a: a, b: b, n: 0, err: '' };
      var n = Math.round((b - a) / 86400000);
      if (n < 1) return { a: a, b: b, n: 0, err: 'Выезд должен быть позже заезда' };
      if (n > 90) return { a: a, b: b, n: 0, err: 'Выезд слишком далеко от заезда — проверьте даты' };
      return { a: a, b: b, n: n, err: '' };
    }

    /* варианты из прайса, подходящие по числу гостей */
    function variants(rid, g) {
      var out = [];
      if (rid) { (R[rid] ? R[rid].v : []).forEach(function (v) { if (v.g >= g) out.push(v); }); return out; }
      Object.keys(R).forEach(function (id) { R[id].v.forEach(function (v) { if (v.g >= g && v.g <= g + 1) out.push(v); }); });
      return out;
    }

    /* сумма по ночам: месяц ночи = месяц даты, с которой она начинается; в прайсе — только июнь–сентябрь */
    function estimate(d, vs) {
      var lo = 0, hi = 0, off = 0;
      for (var i = 0; i < d.n; i++) {
        var m = addDays(d.a, i).getMonth();
        if (m < 5 || m > 8) { off++; continue; }
        var ps = vs.map(function (v) { return v.p[m - 5]; });
        lo += Math.min.apply(null, ps); hi += Math.max.apply(null, ps);
      }
      return { lo: lo, hi: hi, off: off, inN: d.n - off };
    }

    function build() {
      var d = nights(), rid = room.value, r = R[rid];
      var g = st.adults + st.kids;
      var guests = st.adults + ' ' + plural(st.adults, 'взрослый', 'взрослых', 'взрослых') + (st.kids ? ' и ' + st.kids + ' ' + plural(st.kids, 'ребёнок', 'ребёнка', 'детей') : '');
      var name = $('#b-name').value.replace(/\s+/g, ' ').trim(), com = $('#b-com').value.trim();
      var park = $('#b-park').checked, meet = $('#b-meet').checked;
      var extra = [];
      if (park) extra.push('парковка');
      if (meet) extra.push('трансфер от Новороссийска');
      var lines = ['Здравствуйте, Христофор!' + (name ? ' Меня зовут ' + name + '.' : ''), 'Хочу забронировать номер в гостевом доме «Элина» в Кабардинке.'];
      if (d.n) lines.push('Даты: ' + human(d.a) + ' — ' + human(d.b) + ' ' + d.b.getFullYear() + ' (' + nightsW(d.n) + ').');
      else if (d.a && !d.err) lines.push('Заезд: ' + human(d.a) + ' ' + d.a.getFullYear() + ', дату выезда уточню.');
      else lines.push('Даты пока уточняю.');
      lines.push('Гости: ' + guests + '.');
      lines.push('Номер: ' + (r ? r.t : 'подскажите, какой подойдёт') + '.');
      if (park) lines.push('Будем на машине — нужно место для парковки.');
      if (meet) lines.push('Приедем поездом в Новороссийск — подскажите, можно ли договориться о трансфере?');
      if (com) lines.push('Пожелания: ' + com);
      lines.push('Подскажите, пожалуйста, есть ли свободные номера и какая будет цена.');
      return { d: d, r: r, rid: rid, g: g, guests: guests, extra: extra, text: lines.join('\n') };
    }

    function update() {
      var a = parse(dIn.value);
      dOut.min = iso(addDays(a && a >= today && a <= maxDay ? a : today, 1));
      var b = build(), d = b.d;
      dErr.hidden = !d.err; dErr.textContent = d.err || '';
      var outErr = !!d.err && /^(Выезд|Проверьте дату выезда)/.test(d.err);
      dOut.classList.toggle('bad', outErr);
      dIn.classList.toggle('bad', !!d.err && !outErr);
      $('#s-dates').textContent = d.n ? human(d.a) + ' — ' + human(d.b) : (d.a && !d.err ? 'с ' + human(d.a) : 'не выбраны');
      $('#s-n').textContent = d.n ? nightsW(d.n) : '—';
      $('#s-g').textContent = b.guests;
      $('#s-r').textContent = b.r ? b.r.t : 'подобрать';
      $('#s-x').textContent = b.extra.length ? b.extra.join(', ') : 'нет';

      var tot = $('#s-total'), tb = $('b', tot), ts = $('small', tot), gh = '';
      var vs = variants(b.rid, b.g);
      if (b.r && !vs.length) {
        tb.textContent = 'Нужен другой номер';
        ts.textContent = 'В этом номере до ' + b.r.max + ' ' + plural(b.r.max, 'гостя', 'гостей', 'гостей') + '. Выберите номер побольше или напишите хозяевам — подскажут, как разместиться.';
        gh = 'Вас ' + b.g + ', а в номере «' + b.r.t + '» — до ' + b.r.max + ' ' + plural(b.r.max, 'гостя', 'гостей', 'гостей') + '.';
      } else if (!vs.length) {
        tb.textContent = 'Понадобится два номера';
        ts.textContent = 'Самый большой номер в прайсе — на 6 гостей. Для компании из ' + b.g + ' человек спросите про два номера.';
        gh = 'Для компании из ' + b.g + ' человек понадобится два номера.';
      } else if (d.n) {
        var e = estimate(d, vs);
        if (!e.inN) {
          tb.textContent = 'Цена по запросу';
          ts.textContent = 'В прайсе — цены на июнь–\u2060сентябрь 2026 года. Стоимость на ваши даты уточняйте у хозяев.';
        } else {
          tb.textContent = '≈ ' + range(e.lo, e.hi) + (e.off ? ' + ' + nightsW(e.off) + ' по запросу' : '');
          ts.textContent = (e.off ? nightsW(e.inN) + ' по прайсу на июнь–\u2060сентябрь 2026 года; ещё ' + nightsW(e.off) + ' — в месяцы без опубликованных цен. ' : nightsW(d.n) + ' по прайсу хозяев 2026 года, за номер. ') +
            (e.lo !== e.hi ? 'Разброс — потому что цена зависит от конкретного номера. ' : '') + 'Свободные номера и точную сумму подтверждают хозяева.';
        }
      } else {
        var lo = Infinity, hi = 0;
        vs.forEach(function (v) { v.p.forEach(function (p) { lo = Math.min(lo, p); hi = Math.max(hi, p); }); });
        tb.textContent = range(lo, hi) + ' / сутки';
        ts.textContent = (b.r ? 'За номер в сутки, июнь–\u2060сентябрь 2026 года.' : 'Номера на ' + b.g + '–\u2060' + (b.g + 1) + ' гостей, за номер в сутки, июнь–\u2060сентябрь 2026 года.') + ' Выберите даты — посчитаем ориентир за весь отдых.';
      }
      gHint.hidden = !gh; gHint.textContent = gh;
      $('#s-msg').textContent = b.text;
      var enc = encodeURIComponent(b.text);
      $('#b-wa').href = 'https://wa.me/' + CFG.wa + '?text=' + enc;
      $('#b-sms').href = 'sms:' + CFG.phone + '?&body=' + enc;
    }
    form.addEventListener('input', update); form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('#b-copy').addEventListener('click', function () { copy(build().text).then(function (ok) { toast(ok ? 'Текст заявки скопирован' : 'Не получилось скопировать — выделите текст вручную'); }); });
    /* Telegram и Max не принимают готовый текст в ссылке на профиль: копируем его, ссылка открывается сама (обычный переход) */
    [['#b-tg', 'Telegram'], ['#b-max', 'Max']].forEach(function (x) {
      var el = $(x[0]); if (!el) return;
      el.addEventListener('click', function () { copy(build().text).then(function (ok) { if (ok) toast('Текст скопирован — вставьте его в чат ' + x[1]); }); });
    });
    window.addEventListener('pageshow', update);
    update();
  }
})();
