(function () {
  'use strict';
  window.__site = 1;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PHONE = '79094368601';

  /* шапка и меню */
  var top = $('.top'), burger = $('.burger'), mnav = $('#mnav');
  function onScroll() { top.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  function menu(open) {
    mnav.hidden = !open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('lock', open);
  }
  burger.addEventListener('click', function () { menu(mnav.hidden); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100 && !mnav.hidden) menu(false); });
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* появление блоков */
  var rv = $$('.rv');
  function show(e) { e.classList.add('in'); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    rv.forEach(function (e) { io.observe(e); });
    setTimeout(function () {
      rv.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) show(e); });
    }, 1200);
  } else rv.forEach(show);

  /* лайтбокс */
  var lb = $('#lb'), lbImg = $('img', lb), lbCap = $('figcaption', lb), group = [], idx = 0, lastFocus = null;
  function lbShow(i) {
    idx = (i + group.length) % group.length;
    var b = group[idx], im = $('img', b);
    var full = b.getAttribute('data-lb'), pre = new Image(), my = idx;
    if (im) {
      var w = im.naturalWidth || +im.getAttribute('width'), h = im.naturalHeight || +im.getAttribute('height');
      if (w && h) lbImg.style.setProperty('--ar', (w / h).toFixed(4));
      lbImg.src = im.currentSrc || im.src; lbImg.classList.add('ld');
    }
    pre.onload = function () { if (my === idx && !lb.hidden) { lbImg.src = full; lbImg.classList.remove('ld'); } };
    pre.onerror = function () { lbImg.classList.remove('ld'); };
    pre.src = full;
    lbImg.alt = im ? im.alt : '';
    lbCap.textContent = (im ? im.alt : '') + (group.length > 1 ? ' · ' + (idx + 1) + ' / ' + group.length : '');
    var multi = group.length > 1;
    $('.lb-prev', lb).hidden = !multi; $('.lb-next', lb).hidden = !multi;
  }
  function lbOpen(btn) {
    var g = btn.getAttribute('data-g');
    group = g ? $$('[data-lb][data-g="' + g + '"]').filter(function (b) { return !b.hidden && !(b.closest('[hidden]')); }) : [btn];
    if (group.indexOf(btn) < 0) group = [btn];
    lastFocus = btn; lb.hidden = false; document.body.classList.add('lock');
    lbShow(group.indexOf(btn)); $('.lb-x', lb).focus();
  }
  function lbClose() { lb.hidden = true; document.body.classList.remove('lock'); lbImg.removeAttribute('src'); if (lastFocus) lastFocus.focus(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lb]');
    if (b) { e.preventDefault(); lbOpen(b); }
  });
  $('.lb-x', lb).addEventListener('click', lbClose);
  $('.lb-prev', lb).addEventListener('click', function () { lbShow(idx - 1); });
  $('.lb-next', lb).addEventListener('click', function () { lbShow(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'FIGURE') lbClose(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!lb.hidden) lbClose(); else if (!mnav.hidden) menu(false); }
    if (lb.hidden) return;
    if (e.key === 'ArrowLeft') lbShow(idx - 1);
    if (e.key === 'ArrowRight') lbShow(idx + 1);
    if (e.key === 'Tab') {
      var f = $$('button', lb).filter(function (b) { return !b.hidden; }), i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return; var d = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(d) > 50 && group.length > 1) lbShow(idx + (d < 0 ? 1 : -1));
  });

  /* слайдеры номеров */
  $$('.slider').forEach(function (s) {
    var tr = $('.track', s), n = tr.children.length, cnt = $('.sl-count', s);
    function cur() { return Math.round(tr.scrollLeft / tr.clientWidth); }
    function go(i) { tr.scrollTo({ left: ((i + n) % n) * tr.clientWidth, behavior: 'smooth' }); }
    $('.sl-prev', s).addEventListener('click', function () { go(cur() - 1); });
    $('.sl-next', s).addEventListener('click', function () { go(cur() + 1); });
    var t; tr.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(function () { cnt.textContent = (cur() + 1) + ' / ' + n; }, 60); }, { passive: true });
  });

  /* фильтры: номера по числу гостей, галерея по разделам */
  $$('[data-filter]').forEach(function (box) {
    var kind = box.getAttribute('data-filter'), pills = $$('.pill', box);
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        pills.forEach(function (x) { x.setAttribute('aria-pressed', x === p ? 'true' : 'false'); });
        var v = p.getAttribute('data-v'), shown = 0;
        if (kind === 'rooms') {
          $$('.room').forEach(function (r) {
            var ok = v === 'all' || (+v >= +r.getAttribute('data-min') && +v <= +r.getAttribute('data-max'));
            r.hidden = !ok; if (ok) { shown++; show(r); }
          });
          var em = $('#rooms-empty'); if (em) em.hidden = shown > 0;
        } else {
          $$('.gal button').forEach(function (b) { var ok = v === 'all' || b.getAttribute('data-cat') === v; b.hidden = !ok; if (ok) show(b); });
        }
      });
    });
  });

  /* отзывы: показать ещё */
  var moreBtn = $('#rv-more');
  if (moreBtn) moreBtn.addEventListener('click', function () {
    var hid = $$('.rcard[hidden]');
    hid.slice(0, 9).forEach(function (c) { c.hidden = false; show(c); });
    if (hid.length <= 9) moreBtn.hidden = true;
    else moreBtn.textContent = 'Показать ещё (' + (hid.length - 9) + ')';
  });

  /* конструктор заявки */
  var form = $('#bform');
  if (form) {
    var ROOMS = JSON.parse($('#rooms-data').textContent);
    var fIn = $('#f-in'), fOut = $('#f-out'), fRoom = $('#f-room'), fName = $('#f-name'), fNote = $('#f-note');
    var pre = $('#b-text'), wa = $('#b-wa'), sms = $('#b-sms'), copy = $('#b-copy'), errD = $('#f-derr'), errG = $('#f-gerr');
    var cnt = { ad: 2, ch: 0 };
    function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function ru(s) { var p = s.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
    function pl(n, a, b, c) { var m = n % 100, k = n % 10; return n + ' ' + (m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c); }
    var today = new Date(); today.setHours(0, 0, 0, 0);
    fIn.min = iso(today); fOut.min = iso(new Date(today.getTime() + 864e5));
    var q = new URLSearchParams(location.search).get('room');
    if (q && ROOMS[q]) fRoom.value = q;
    $$('.step', form).forEach(function (st) {
      var k = st.getAttribute('data-k'), out = $('output', st), min = +st.getAttribute('data-min'), max = +st.getAttribute('data-max');
      $$('button', st).forEach(function (b) {
        b.addEventListener('click', function () {
          cnt[k] = Math.max(min, Math.min(max, cnt[k] + (+b.getAttribute('data-d'))));
          out.textContent = cnt[k]; upd();
        });
      });
    });
    function upd() {
      var lines = ['Здравствуйте! Хочу забронировать номер в гостевом доме «ДиОкс».'], ok = true;
      errD.textContent = ''; errG.textContent = ''; fOut.removeAttribute('aria-invalid');
      if (fIn.value && new Date(fIn.value + 'T00:00') < today) { errD.textContent = 'Дата заезда уже прошла — выберите другую.'; ok = false; }
      if (fIn.value) fOut.min = iso(new Date(new Date(fIn.value + 'T00:00').getTime() + 864e5));
      if (fIn.value && fOut.value) {
        var n = Math.round((new Date(fOut.value + 'T00:00') - new Date(fIn.value + 'T00:00')) / 864e5);
        if (n < 1) { errD.textContent = 'Дата выезда должна быть позже даты заезда.'; fOut.setAttribute('aria-invalid', 'true'); ok = false; }
        else lines.push('Даты: ' + ru(fIn.value) + ' — ' + ru(fOut.value) + ' (' + pl(n, 'ночь', 'ночи', 'ночей') + ')');
      } else if (fIn.value) lines.push('Заезд: ' + ru(fIn.value) + ', дату выезда уточню');
      else lines.push('Даты: пока выбираю');
      var g = pl(cnt.ad, 'взрослый', 'взрослых', 'взрослых');
      if (cnt.ch) g += ', ' + pl(cnt.ch, 'ребёнок', 'ребёнка', 'детей');
      lines.push('Гости: ' + g);
      var r = ROOMS[fRoom.value];
      lines.push('Номер: ' + (r ? r.t : 'подберите, пожалуйста, подходящий'));
      var tot = cnt.ad + cnt.ch;
      if (tot > 5) errG.textContent = 'В самых больших номерах до 5 гостей. Для компании из ' + tot + ' человек хозяйка подберёт два номера или дополнительное место — так и напишите.';
      else if (r && tot > r.max) errG.textContent = 'В этом номере до ' + pl(r.max, 'гостя', 'гостей', 'гостей') + ' — выберите номер побольше или спросите про дополнительное место.';
      var ex = $$('input[name=ex]:checked', form).map(function (c) { return c.value; });
      if (ex.length) lines.push('Дополнительно: ' + ex.join(', '));
      if (fNote.value.trim()) lines.push('Комментарий: ' + fNote.value.trim());
      if (fName.value.trim()) lines.push('Меня зовут ' + fName.value.trim() + '.');
      lines.push('Подскажите, пожалуйста, есть ли свободные номера и сколько это будет стоить.');
      var text = lines.join('\n');
      pre.textContent = text;
      wa.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
      sms.href = 'sms:+' + PHONE + '?&body=' + encodeURIComponent(text);
      [wa, sms].forEach(function (a) { a.classList.toggle('off', !ok); a.setAttribute('aria-disabled', ok ? 'false' : 'true'); });
      return ok;
    }
    form.addEventListener('input', upd); form.addEventListener('change', upd);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    [wa, sms].forEach(function (a) { a.addEventListener('click', function (e) { if (!upd()) { e.preventDefault(); fOut.focus(); } }); });
    var toast = $('#toast'), tt;
    function say(m) { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2600); }
    copy.addEventListener('click', function () {
      var t = pre.textContent;
      function fb() { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); say('Текст скопирован'); } catch (e) { say('Выделите текст и скопируйте вручную'); } a.remove(); }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(function () { say('Текст скопирован'); }, fb); else fb();
    });
    upd();
  }
})();
