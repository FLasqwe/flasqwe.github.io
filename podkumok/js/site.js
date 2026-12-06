(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* шапка */
  var hdr = $('#hdr');
  var onScroll = function () { hdr.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* мобильное меню */
  var burger = $('#burger'), mnav = $('#mnav');
  function menu(open) {
    mnav.classList.toggle('open', open);
    document.body.classList.toggle('lock', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    $('use', burger).setAttribute('href', open ? '#i-x' : '#i-menu');
  }
  burger.addEventListener('click', function () { menu(!mnav.classList.contains('open')); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100) menu(false); });

  /* появление блоков */
  var rv = $$('.rv');
  function showAll() { rv.forEach(function (e) { e.classList.add('in'); }); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
    rv.forEach(function (e) { io.observe(e); });
    /* страховка: всё, что уже в окне, показываем сразу */
    setTimeout(function () {
      rv.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) e.classList.add('in'); });
    }, 600);
  } else showAll();

  /* лайтбокс */
  var lb = $('#lb'), lbImg = $('img', lb), lbCap = $('.lb-c', lb), set = [], cur = 0, lastFocus = null;
  function show(i) {
    cur = (i + set.length) % set.length;
    var b = set[cur];
    lbImg.src = b.getAttribute('data-lb');
    lbImg.alt = b.getAttribute('data-alt') || '';
    lbCap.textContent = (b.getAttribute('data-alt') || '') + (set.length > 1 ? ' · ' + (cur + 1) + ' / ' + set.length : '');
  }
  function openLb(btn) {
    var g = btn.getAttribute('data-g');
    set = g ? $$('[data-lb][data-g="' + g + '"]') : [btn];
    set = set.filter(function (b) { return !b.hidden; });
    /* одна и та же картинка может быть и «главной», и в миниатюрах */
    var seen = {}, uniq = [];
    set.forEach(function (b) { var k = b.getAttribute('data-lb'); if (!seen[k]) { seen[k] = 1; uniq.push(b); } });
    var src = btn.getAttribute('data-lb');
    set = uniq;
    var idx = 0; set.forEach(function (b, i) { if (b.getAttribute('data-lb') === src) idx = i; });
    lastFocus = document.activeElement;
    lb.classList.add('open'); document.body.style.overflow = 'hidden';
    var multi = set.length > 1; $('.lb-p', lb).style.display = $('.lb-n', lb).style.display = multi ? '' : 'none';
    show(idx); $('.lb-x', lb).focus();
  }
  function closeLb() {
    lb.classList.remove('open'); document.body.style.overflow = ''; lbImg.removeAttribute('src');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lb]');
    if (b) { e.preventDefault(); openLb(b); }
  });
  $('.lb-x', lb).addEventListener('click', closeLb);
  $('.lb-p', lb).addEventListener('click', function () { show(cur - 1); });
  $('.lb-n', lb).addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (lb.classList.contains('open')) closeLb(); else if (mnav.classList.contains('open')) menu(false); return; }
    if (!lb.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'Tab') { /* фокус не уходит из окна */
      var f = $$('button', lb).filter(function (x) { return x.style.display !== 'none'; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null || set.length < 2) return;
    var d = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1));
  });

  /* фильтр галереи */
  $$('[data-filter]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      $$('[data-filter]').forEach(function (c) { c.setAttribute('aria-pressed', c === chip); });
      $$('.gal [data-cat]').forEach(function (b) { b.hidden = f !== 'all' && b.getAttribute('data-cat') !== f; if (!b.hidden) b.classList.add('in'); });
    });
  });

  /* уведомление */
  var toast = $('#toast'), tt;
  function say(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2600); }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0;left:-99px';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); }
      document.body.removeChild(t);
    });
  }

  /* бронирование */
  var form = $('#bform');
  if (form) {
    var ROOMS = { any: { n: 'Любой свободный', cap: 5 }, 1: { n: 'Студия №1, 40 м²', cap: 5 }, 2: { n: 'Студия №2, 36 м²', cap: 4 }, 3: { n: 'Студия №3, 36 м²', cap: 4 }, 4: { n: 'Студия №4, 38 м²', cap: 4 } };
    var PMIN = 3500, PMAX = 4500;
    var fin = $('#f-in'), fout = $('#f-out'), room = $('#f-room'), late = $('#f-late'), name = $('#f-name'), note = $('#f-note');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var iso = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var parse = function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null; var d = new Date(+m[1], +m[2] - 1, +m[3]); return (d.getMonth() === +m[2] - 1) ? d : null; };
    var MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    var human = function (d) { return d.getDate() + ' ' + MON[d.getMonth()]; };
    var money = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    var plural = function (n, a, b, c) { var m = n % 100, k = n % 10; return (m > 10 && m < 20) ? c : k === 1 ? a : (k > 1 && k < 5) ? b : c; };
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var addDays = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
    fin.min = iso(today); fout.min = iso(addDays(today, 1));

    /* номер из ссылки ?room=2 */
    var q = /[?&]room=([1-4])/.exec(location.search); if (q) room.value = q[1];

    var cnt = { ad: 2, ch: 0, car: 1 }, lim = { ad: [1, 10], ch: [0, 6], car: [0, 4] };
    $$('.step').forEach(function (s) {
      var k = s.getAttribute('data-k'), out = $('output', s), bs = $$('button', s);
      function draw() { out.textContent = cnt[k]; bs[0].disabled = cnt[k] <= lim[k][0]; bs[1].disabled = cnt[k] >= lim[k][1]; }
      bs[0].addEventListener('click', function () { if (cnt[k] > lim[k][0]) { cnt[k]--; draw(); update(); } });
      bs[1].addEventListener('click', function () { if (cnt[k] < lim[k][1]) { cnt[k]++; draw(); update(); } });
      draw();
    });

    var touched = false, msg = '';
    function update() {
      var a = parse(fin.value), b = parse(fout.value), errs = [], hints = [];
      if (a) { var mn = addDays(a, 1); fout.min = iso(mn); if (b && b <= a) { fout.value = iso(mn); b = mn; } }
      if (a && a < today) errs.push('Дата заезда уже прошла — выберите сегодняшнюю или более позднюю.');
      if (!a || !b) { if (touched) errs.push('Укажите даты заезда и выезда.'); }
      var nights = (a && b) ? Math.round((b - a) / 864e5) : 0;
      var guests = cnt.ad + cnt.ch, r = ROOMS[room.value];
      var rooms = guests > 5 ? Math.min(4, Math.ceil(guests / 4)) : 1;
      if (guests > 5) hints.push('В одной студии помещается до 4–5 гостей — для вашей компании понадобится ' + rooms + ' номера рядом. Напишите, подберём.');
      else if (guests > r.cap) hints.push('В этой студии до ' + r.cap + ' гостей. На пятерых подойдёт студия №1.');
      $('#f-err').textContent = errs.join(' ');
      $('#f-hint').textContent = hints.join(' ');
      fin.classList.toggle('bad', touched && (!a || a < today)); fout.classList.toggle('bad', touched && !b);

      $('#s-dates').textContent = nights ? human(a) + ' — ' + human(b) : 'не выбраны';
      $('#s-nights').textContent = nights ? nights + ' ' + plural(nights, 'ночь', 'ночи', 'ночей') : '—';
      $('#s-guests').textContent = cnt.ad + ' ' + plural(cnt.ad, 'взрослый', 'взрослых', 'взрослых') + (cnt.ch ? ' + ' + cnt.ch + ' ' + plural(cnt.ch, 'ребёнок', 'ребёнка', 'детей') : '');
      $('#s-room').textContent = r.n;
      $('#s-total').textContent = nights ? '≈ ' + money(nights * PMIN * rooms) + ' – ' + money(nights * PMAX * rooms) + ' ₽' : 'от ' + money(PMIN) + ' ₽ за ночь';

      var L = ['Здравствуйте! Хочу забронировать номер в мини-отеле «Подкумок».'];
      if (nights) L.push('Даты: ' + human(a) + ' — ' + human(b) + ' (' + nights + ' ' + plural(nights, 'ночь', 'ночи', 'ночей') + ')');
      L.push('Гости: ' + $('#s-guests').textContent);
      L.push('Номер: ' + (room.value === 'any' ? 'любой свободный' : r.n) + (rooms > 1 ? ' (нужно номеров: ' + rooms + ')' : ''));
      if (cnt.car) L.push('Машин: ' + cnt.car);
      if (late.checked) L.push('Приедем поздно — нужно бесконтактное заселение');
      if (note.value.trim()) L.push('Пожелания: ' + note.value.trim());
      if (name.value.trim()) L.push('Меня зовут ' + name.value.trim());
      L.push('Подскажите, пожалуйста, свободно ли и какая будет цена?');
      msg = L.join('\n');
      $('#s-msg').textContent = msg;
      $('#b-wa').href = 'https://wa.me/79283233610?text=' + encodeURIComponent(msg);
      return errs.length === 0 && nights > 0;
    }
    ['input', 'change'].forEach(function (ev) { form.addEventListener(ev, update); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    function guard(e) {
      touched = true;
      if (!update()) { e.preventDefault(); say('Сначала выберите даты заезда и выезда'); (parse(fin.value) ? fout : fin).focus(); return false; }
      return true;
    }
    $('#b-wa').addEventListener('click', guard);
    $('#b-tg').addEventListener('click', function (e) {
      if (!guard(e)) return;
      copy(msg).then(function () { say('Текст скопирован — вставьте его в чат Telegram'); }, function () { say('Скопируйте текст заявки и вставьте в чат'); });
    });
    $('#b-copy').addEventListener('click', function () {
      update(); copy(msg).then(function () { say('Текст заявки скопирован'); }, function () { say('Не получилось скопировать — выделите текст вручную'); });
    });
    update();
  }
})();
