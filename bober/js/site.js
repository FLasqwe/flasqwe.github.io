(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PHONE = '79950057013';

  function plural(n, a, b, c) { var m = n % 100, k = n % 10; return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; }
  function guestsWord(n) { return n + ' ' + plural(n, 'гость', 'гостя', 'гостей'); }
  function forGuests(n) { return n === 1 ? 'одного гостя' : n + ' ' + plural(n, 'гостя', 'гостей', 'гостей'); }

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* toast */
  var toastEl = $('#toast'), toastT;
  function toast(t) { if (!toastEl) return; toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2600); }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); return ok;
  }
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () { copy(b.getAttribute('data-copy')).then(function (ok) { toast(ok ? (b.getAttribute('data-copied') || 'Скопировано') : 'Не удалось скопировать'); }); });
  });

  /* mobile menu */
  var burger = $('#burger'), mnav = $('#mnav');
  function menu(open) {
    if (!burger || !mnav) return;
    mnav.hidden = !open; burger.setAttribute('aria-expanded', open ? 'true' : 'false'); burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('lock', open);
  }
  if (burger) {
    burger.addEventListener('click', function () { menu(mnav.hidden); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1020 && !mnav.hidden) menu(false); });
    $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  }

  /* reveal */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    rv.forEach(function (el) { io.observe(el); });
    setTimeout(function () { rv.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in'); }); }, 1200);
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* lightbox */
  var lb = $('#lb'), lbImg = $('#lb-img'), lbCap = $('#lb-cap'), lbCnt = $('#lb-cnt'), lbSet = [], lbI = 0, lbFrom = null;
  function lbShow(i) {
    lbI = (i + lbSet.length) % lbSet.length; var it = lbSet[lbI];
    lbImg.src = it.src; lbImg.alt = it.cap; lbCap.textContent = it.cap; lbCnt.textContent = lbSet.length > 1 ? (lbI + 1) + ' / ' + lbSet.length : '';
    $$('.lb-nav', lb).forEach(function (b) { b.hidden = lbSet.length < 2; });
  }
  function lbOpen(set, i, from) { lbSet = set; lbFrom = from || document.activeElement; lb.hidden = false; document.body.classList.add('lock'); lbShow(i); $('.lb-x', lb).focus(); }
  function lbClose() { if (lb.hidden) return; lb.hidden = true; lbImg.removeAttribute('src'); document.body.classList.remove('lock'); if (lbFrom && lbFrom.focus) lbFrom.focus(); }
  if (lb) {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-lb]'); if (!t) return;
      var g = t.getAttribute('data-g'), all = g ? $$('[data-lb][data-g="' + g + '"]').filter(function (x) { return !x.hidden && !x.closest('[hidden]'); }) : [t];
      if (all.indexOf(t) < 0) all = [t];
      lbOpen(all.map(function (x) { return { src: x.getAttribute('data-lb'), cap: x.getAttribute('data-cap') || '' }; }), all.indexOf(t), t);
    });
    $('[data-lb-close]', lb).addEventListener('click', lbClose);
    $('[data-lb-prev]', lb).addEventListener('click', function () { lbShow(lbI - 1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { lbShow(lbI + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-fig')) lbClose(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (!lb.hidden) lbClose(); else if (mnav && !mnav.hidden) { menu(false); burger.focus(); } return; }
      if (lb.hidden) return;
      if (e.key === 'ArrowLeft') lbShow(lbI - 1); else if (e.key === 'ArrowRight') lbShow(lbI + 1);
      else if (e.key === 'Tab') { var f = $$('button', lb).filter(function (b) { return !b.hidden; }), a = document.activeElement, k = f.indexOf(a); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var d = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(d) > 50 && lbSet.length > 1) lbShow(lbI + (d < 0 ? 1 : -1)); }, { passive: true });
  }

  /* sliders */
  $$('.sl').forEach(function (sl) {
    var tr = $('.sl-track', sl), items = $$('.sl-item', sl), prev = $('.sl-prev', sl), next = $('.sl-next', sl), cnt = $('.sl-cnt', sl), cap = $('.sl-cap', sl), th = $$('.sl-thumbs button', sl), cur = -1, busy = false, tm;
    function idx() { return Math.max(0, Math.min(items.length - 1, Math.round(tr.scrollLeft / (tr.clientWidth || 1)))); }
    function show(i) {
      if (i === cur) return; cur = i;
      if (cnt) cnt.textContent = (i + 1) + ' / ' + items.length;
      if (cap) cap.textContent = items[i].getAttribute('data-cap') || '';
      if (prev) prev.disabled = i === 0; if (next) next.disabled = i === items.length - 1;
      th.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i)); show(i); busy = true; clearTimeout(tm);
      var left = i * tr.clientWidth;
      try { tr.scrollTo({ left: left, behavior: 'smooth' }); } catch (e) { tr.scrollLeft = left; }
      tm = setTimeout(function () { if (Math.abs(tr.scrollLeft - left) > 2) tr.scrollLeft = left; busy = false; }, 700);
    }
    if (prev) prev.addEventListener('click', function () { go(cur - 1); });
    if (next) next.addEventListener('click', function () { go(cur + 1); });
    th.forEach(function (b, k) { b.addEventListener('click', function () { go(k); }); });
    var raf; tr.addEventListener('scroll', function () { if (busy) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { if (!busy) show(idx()); }); }, { passive: true });
    window.addEventListener('resize', function () { tr.scrollLeft = Math.max(0, cur) * tr.clientWidth; });
    tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } else if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } });
    show(idx());
  });

  /* stepper helper */
  function stepper(root, onChange) {
    var out = $('output', root), dec = $('[data-dec]', root), inc = $('[data-inc]', root), min = +root.getAttribute('data-min'), max = +root.getAttribute('data-max'), v = +root.getAttribute('data-val');
    function set(n, silent) { v = Math.max(min, Math.min(max, n)); out.textContent = v; dec.disabled = v <= min; inc.disabled = v >= max; root.setAttribute('data-val', v); if (!silent && onChange) onChange(v); }
    dec.addEventListener('click', function () { set(v - 1); }); inc.addEventListener('click', function () { set(v + 1); });
    set(v, true);
    return { get: function () { return v; }, set: set, setMax: function (m) { max = m; set(v, true); } };
  }

  /* guest picker (index, nomera) */
  var picker = $('#picker');
  if (picker) {
    var cards = $$('[data-room]'), res = $('#picker-res');
    var render = function (n) {
      var fit = cards.filter(function (c) { return +c.getAttribute('data-max') >= n; });
      var best = fit.slice().sort(function (a, b) { return +a.getAttribute('data-max') - +b.getAttribute('data-max'); })[0];
      if (best && fit.filter(function (c) { return c.getAttribute('data-max') === best.getAttribute('data-max'); }).length > 1) best = null;
      cards.forEach(function (c) {
        var ok = fit.indexOf(c) >= 0; c.classList.toggle('dim', !ok); c.classList.toggle('best', n > 1 && c === best);
        var href = c.getAttribute('data-href'); if (href && c.tagName === 'A') c.setAttribute('href', href + (href.indexOf('?') < 0 ? '?' : '&') + 'g=' + n + (c.getAttribute('data-hash') || ''));
      });
      var names = fit.map(function (c) { return '«' + c.getAttribute('data-name') + '»'; });
      res.innerHTML = n === 1 ? 'Одному гостю подойдёт любой из четырёх номеров — самый компактный <b>«Комфорт»</b>.'
        : 'Для ' + forGuests(n) + ' ' + plural(fit.length, 'подойдёт', 'подойдут', 'подойдут') + ' ' + fit.length + ' ' + plural(fit.length, 'номер', 'номера', 'номеров') + ': <b>' + names.join(', ') + '</b>.' + (best ? ' Самый подходящий по размеру — «' + best.getAttribute('data-name') + '».' : '');
      try { sessionStorage.setItem('bh-g', n); } catch (e) {}
    };
    var saved = 0; try { saved = +sessionStorage.getItem('bh-g') || 0; } catch (e) {}
    var qs = +(new URLSearchParams(location.search).get('g')) || 0;
    var st0 = $('.stepper', picker); if (qs || saved) st0.setAttribute('data-val', Math.max(1, Math.min(8, qs || saved)));
    var ps = stepper(st0, render); render(ps.get());
  }

  /* generic filter chips: [data-filter-group] buttons with data-f, targets [data-tags] */
  $$('[data-filter]').forEach(function (bar) {
    var targets = $$(bar.getAttribute('data-filter')), btns = $$('.fchip', bar), empty = $(bar.getAttribute('data-empty') || '#none'), moreBtn = $(bar.getAttribute('data-more') || '#none'), step = +bar.getAttribute('data-step') || 0, shown = step, cur = 'all';
    function apply() {
      var k = 0, total = 0;
      targets.forEach(function (t) {
        var ok = cur === 'all' || (' ' + t.getAttribute('data-tags') + ' ').indexOf(' ' + cur + ' ') >= 0;
        if (ok) total++;
        t.hidden = !ok || (step && k >= shown); if (ok) k++;
      });
      if (empty) empty.hidden = total > 0;
      if (moreBtn) { moreBtn.hidden = !step || total <= shown; moreBtn.textContent = 'Показать ещё ' + Math.min(step, total - shown); }
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { cur = b.getAttribute('data-f'); shown = step; btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); apply(); }); });
    if (moreBtn) moreBtn.addEventListener('click', function () { var first = targets.filter(function (t) { return t.hidden && (cur === 'all' || (' ' + t.getAttribute('data-tags') + ' ').indexOf(' ' + cur + ' ') >= 0); })[0]; shown += step; apply(); if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); } });
    apply();
  });

  /* tabs */
  $$('[role=tablist]').forEach(function (tl) {
    var tabs = $$('[role=tab]', tl);
    function sel(t, focus) { tabs.forEach(function (x) { var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1; var p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; }); if (focus) t.focus(); }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(t); });
      t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sel(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true); } });
    });
  });

  /* faq search */
  var fq = $('#faq-q');
  if (fq) {
    var det = $$('.faq details'), fe = $('#faq-empty'), fx = $('#faq-clear');
    var run = function () {
      var q = fq.value.trim().toLowerCase().replace(/ё/g, 'е'), words = q.split(/\s+/).filter(Boolean), n = 0;
      det.forEach(function (d) { var t = d.textContent.toLowerCase().replace(/ё/g, 'е'), ok = words.every(function (w) { return t.indexOf(w.length >= 6 ? w.slice(0, w.length - 2) : w.length >= 4 ? w.slice(0, w.length - 1) : w) >= 0; }); d.hidden = !ok; if (ok) n++; });
      fe.hidden = n > 0; fx.hidden = !q;
    };
    fq.addEventListener('input', run);
    fx.addEventListener('click', function () { fq.value = ''; run(); fq.focus(); });
    if (location.hash) { var hd = document.getElementById(location.hash.slice(1)); if (hd && hd.tagName === 'DETAILS') hd.open = true; }
  }

  /* booking form */
  var form = $('#bform');
  if (form) {
    var ROOMS = JSON.parse($('#rooms-data').textContent), MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var fin = $('#f-in'), fout = $('#f-out'), froom = $('#f-room'), fname = $('#f-name'), fnote = $('#f-note'), msg = $('#sum-msg'), nights = $('#sum-nights'), alertEl = $('#form-alert');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var parse = function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null; var d = new Date(+m[1], +m[2] - 1, +m[3]); return d.getMonth() === +m[2] - 1 ? d : null; };
    var human = function (d) { return d.getDate() + ' ' + MON[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); };
    var today = new Date(); today.setHours(0, 0, 0, 0);
    fin.min = iso(today); var tm = new Date(today); tm.setDate(tm.getDate() + 1); fout.min = iso(tm);
    var p = new URLSearchParams(location.search);
    if (p.get('room') && ROOMS[p.get('room')]) froom.value = p.get('room');
    var g0 = +p.get('g') || 0; if (!g0) { try { g0 = +sessionStorage.getItem('bh-g') || 0; } catch (e) {} }
    var ad = stepper($('#st-ad'), upd), kd = stepper($('#st-kd'), upd);
    if (g0 > 1) ad.set(Math.min(8, g0), true);
    function setErr(el, text) { var f = el.closest('.fld'); f.classList.toggle('err', !!text); var m = $('.msg', f); if (m) m.textContent = text || ''; if (el.setAttribute) { if (text) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); } }
    function state() {
      var a = parse(fin.value), b = parse(fout.value), n = a && b ? Math.round((b - a) / 864e5) : 0, total = ad.get() + kd.get(), r = ROOMS[froom.value] || null;
      return { a: a, b: b, n: n, total: total, r: r };
    }
    function validate(show) {
      var s = state(), errs = [];
      var e1 = !fin.value ? 'Выберите дату заезда' : !s.a ? 'Проверьте дату' : s.a < today ? 'Эта дата уже прошла' : '';
      var e2 = !fout.value ? 'Выберите дату выезда' : !s.b ? 'Проверьте дату' : (s.a && s.b <= s.a) ? 'Выезд должен быть позже заезда' : '';
      var e3 = s.total > 8 ? 'В одном номере помещается до 8 гостей — для большей компании напишите Павлу: возможно, подойдут два номера' : (s.r && s.total > s.r.max) ? 'В номере «' + s.r.t + '» помещается до ' + s.r.max + ' гостей. Выберите номер побольше или «Подскажите подходящий»' : '';
      if (show) { setErr(fin, e1); setErr(fout, e2); setErr(froom, e3); }
      else { var h = function (el) { return el.closest('.fld').classList.contains('err'); }; if (!e1 || h(fin)) setErr(fin, e1); if (!e2 || h(fout)) setErr(fout, e2); setErr(froom, e3); }
      if (e1) errs.push(fin); if (e2) errs.push(fout); if (e3) errs.push(froom);
      return errs;
    }
    function text() {
      var s = state(), L = ['Здравствуйте, Павел! Хочу забронировать номер в Bober House.'];
      L.push('Номер: ' + (s.r ? s.r.t : 'подскажите подходящий'));
      if (s.a && s.b && s.n > 0) L.push('Даты: ' + human(s.a) + ' — ' + human(s.b) + ' (' + s.n + ' ' + plural(s.n, 'ночь', 'ночи', 'ночей') + ')');
      else if (s.a) L.push('Заезд: ' + human(s.a));
      else L.push('Даты: пока уточняем');
      L.push('Гостей: ' + s.total + (kd.get() ? ' (взрослых — ' + ad.get() + ', детей — ' + kd.get() + ')' : ''));
      if (fname.value.trim()) L.push('Меня зовут ' + fname.value.trim() + '.');
      if (fnote.value.trim()) L.push('Комментарий: ' + fnote.value.trim());
      L.push('Подскажите, пожалуйста, свободно ли на эти даты и сколько будет стоить?');
      return L.join('\n');
    }
    function upd() {
      var s = state();
      if (s.a) { var mn = new Date(s.a); mn.setDate(mn.getDate() + 1); fout.min = iso(mn); }
      validate(false);
      msg.textContent = text();
      var chips = [];
      if (s.n > 0) chips.push('<span><b>' + s.n + '</b> ' + plural(s.n, 'ночь', 'ночи', 'ночей') + '</span>');
      chips.push('<span><b>' + s.total + '</b> ' + plural(s.total, 'гость', 'гостя', 'гостей') + '</span>');
      chips.push('<span>' + (s.r ? s.r.t : 'Номер подберёт Павел') + '</span>');
      nights.innerHTML = chips.join('');
      alertEl.hidden = true;
    }
    [fin, fout, froom, fname, fnote].forEach(function (el) { el.addEventListener('input', upd); el.addEventListener('change', upd); });
    function guard() {
      var errs = validate(true);
      if (errs.length) { alertEl.hidden = false; alertEl.textContent = 'Проверьте отмеченные поля — и заявка будет готова.'; errs[0].focus(); errs[0].closest('.fld').scrollIntoView({ block: 'center', behavior: 'smooth' }); return false; }
      return true;
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    $('#send-wa').addEventListener('click', function () { if (!guard()) return; window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text()), '_blank', 'noopener'); });
    $('#send-tg').addEventListener('click', function () { if (!guard()) return; var w = window.open('https://t.me/+' + PHONE, '_blank', 'noopener'); copy(text()).then(function (ok) { toast(ok ? 'Текст скопирован — вставьте его в чат Telegram' : 'Скопируйте текст заявки вручную'); }); });
    $('#send-copy').addEventListener('click', function () { if (!guard()) return; copy(text()).then(function (ok) { toast(ok ? 'Текст заявки скопирован' : 'Не удалось скопировать'); }); });
    $('#send-sms').addEventListener('click', function (e) { if (!guard()) { e.preventDefault(); return; } this.href = 'sms:+' + PHONE + '?&body=' + encodeURIComponent(text()); });
    upd();
  }
})();
