(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isNarrow = () => innerWidth < 900;
  document.documentElement.classList.remove('no-js');

  /* ---------- toast ---------- */
  const toastEl = $('#toast'); let toastT;
  const toast = (t) => { toastEl.textContent = t; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 3200); };

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('.rv, .ruler').forEach((el, i) => {
    const sib = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('rv')) : [];
    const k = sib.indexOf(el);
    if (k > 0 && k < 8) el.style.transitionDelay = (k * 70) + 'ms';
    io.observe(el);
  });

  /* ---------- header ---------- */
  const hdr = $('#hdr'); let lastY = scrollY;
  const navLinks = $$('.nav a');
  const spy = navLinks.map(a => $(a.getAttribute('href')));
  const onScroll = () => {
    const y = scrollY;
    hdr.classList.toggle('is-stuck', y > 10);
    const anyOpen = document.body.classList.contains('lock');
    hdr.classList.toggle('is-hidden', !anyOpen && y > 500 && y > lastY + 4);
    if (y < lastY - 4 || y < 500) hdr.classList.remove('is-hidden');
    lastY = y;
    let cur = -1;
    spy.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    navLinks.forEach((a, i) => a.classList.toggle('is-on', i === cur));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- hero seasons ---------- */
  const caps = {
    winter: 'Сезон катания: подъёмник — в 125 метрах от дома',
    summer: 'Летом — горная река под окнами и тропа прямо от дома',
    autumn: 'Осенью вершины в снегу, а леса — в золоте'
  };
  const seasonBtns = $$('.season'); const order = ['winter', 'summer', 'autumn'];
  const capEl = $('#seasonCap'); let sIdx = 0, sAuto = !reduce, sStart = performance.now(), heroVisible = true;
  const DUR = 6500;
  const setSeason = (i) => {
    sIdx = (i + order.length) % order.length; const s = order[sIdx];
    $$('.gable__img').forEach(im => im.classList.toggle('is-on', im.dataset.season === s));
    seasonBtns.forEach(b => { const on = b.dataset.s === s; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); b.classList.toggle('is-manual', on && !sAuto); if (!on) b.style.removeProperty('--prog'); });
    capEl.style.opacity = 0; setTimeout(() => { capEl.innerHTML = caps[s]; capEl.style.opacity = 1; }, 220);
    sStart = performance.now();
  };
  seasonBtns.forEach((b, i) => b.addEventListener('click', () => { sAuto = false; b.style.removeProperty('--prog'); setSeason(i); }));
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe($('#gable'));
  const tick = (t) => {
    if (sAuto && heroVisible && !document.hidden) {
      const p = (t - sStart) / DUR;
      if (p >= 1) setSeason(sIdx + 1); else seasonBtns[sIdx].style.setProperty('--prog', p.toFixed(3));
    } else if (sAuto) sStart = t - (parseFloat(seasonBtns[sIdx].style.getPropertyValue('--prog')) || 0) * DUR;
    requestAnimationFrame(tick);
  };
  if (sAuto) requestAnimationFrame(tick);

  /* ---------- booking state ---------- */
  const S = { in: null, out: null, adults: 2, kids: 0, pet: false, room: 'any', name: '', phone: '', via: 'в Telegram' };
  const MON_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MON = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return n + ' ' + (m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); };
  const fmtD = (d) => d.getDate() + ' ' + MON_G[d.getMonth()] + ', ' + WD[d.getDay()];
  const MON_S = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const fmtS = (d) => d.getDate() + ' ' + MON_S[d.getMonth()] + ', ' + WD[d.getDay()];
  const inQ = (e) => !!e.closest('.qbook');
  const nights = () => S.in && S.out ? Math.round((S.out - S.in) / 864e5) : 0;
  const guestsTxt = () => {
    let t = plural(S.adults, 'взрослый', 'взрослых', 'взрослых');
    if (S.adults === 1) t = '1 взрослый';
    if (S.kids) t += ', ' + plural(S.kids, 'ребёнок', 'ребёнка', 'детей');
    return t;
  };
  const ROOMS = { top: '3-е апарты, 2 этаж', all: 'другие апартаменты', house: 'весь коттедж', any: 'подберите сами' };
  const msgEl = $('#msg');
  let flashT;
  const render = (flash) => {
    $$('[data-out="in"]').forEach(e => e.textContent = S.in ? (inQ(e) ? fmtS(S.in) : fmtD(S.in)) : (inQ(e) ? 'Дата' : 'Выберите дату'));
    $$('[data-out="out"]').forEach(e => e.textContent = S.out ? (inQ(e) ? fmtS(S.out) : fmtD(S.out)) : '—');
    $$('[data-out="guests"]').forEach(e => e.textContent = (S.kids ? plural(S.adults + S.kids, 'гость', 'гостя', 'гостей') : guestsTxt()) + (S.pet ? ' · питомец' : ''));
    $$('[data-out="adults"]').forEach(e => e.textContent = S.adults);
    $$('[data-out="kids"]').forEach(e => e.textContent = S.kids);
    $$('[data-step]').forEach(b => {
      const k = b.dataset.step, d = +b.dataset.d;
      b.disabled = (d < 0 && S[k] <= (k === 'adults' ? 1 : 0)) || (d > 0 && S[k] >= (k === 'adults' ? 12 : 8));
    });
    $('#pet').checked = S.pet; $$('[data-pet]').forEach(c => c.checked = S.pet);
    const r = $(`input[name="room"][value="${S.room}"]`); if (r) r.checked = true;
    // preview
    const md = $('#mDates');
    if (S.in && S.out) {
      const sameM = S.in.getMonth() === S.out.getMonth();
      md.textContent = '📅 ' + S.in.getDate() + (sameM ? '' : ' ' + MON_G[S.in.getMonth()]) + '–' + S.out.getDate() + ' ' + MON_G[S.out.getMonth()] + ' · ' + plural(nights(), 'ночь', 'ночи', 'ночей');
      md.classList.remove('msg__ph');
    } else if (S.in) { md.textContent = '📅 с ' + S.in.getDate() + ' ' + MON_G[S.in.getMonth()] + ', выезд не выбран'; md.classList.add('msg__ph'); }
    else { md.textContent = 'Даты: выберите заезд и выезд'; md.classList.add('msg__ph'); }
    $('#mGuests').textContent = '👥 ' + guestsTxt() + (S.pet ? ' · с питомцем 🐾' : '');
    $('#mRoom').textContent = '🏠 ' + ROOMS[S.room][0].toUpperCase() + ROOMS[S.room].slice(1);
    const mw = $('#mWho');
    if (S.name || S.phone) { mw.textContent = '☎️ ' + [S.name, S.phone].filter(Boolean).join(' · ') + ' — ответить ' + S.via; mw.classList.remove('msg__ph'); }
    else { mw.textContent = 'Имя и телефон'; mw.classList.add('msg__ph'); }
    const now = new Date(); $('#mTime').textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    if (flash && !reduce) { msgEl.classList.remove('is-flash'); void msgEl.offsetWidth; msgEl.classList.add('is-flash'); clearTimeout(flashT); flashT = setTimeout(() => msgEl.classList.remove('is-flash'), 600); }
    $('#msgSent').hidden = true;
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]'); if (!b) return;
    const k = b.dataset.step; S[k] = Math.max(k === 'adults' ? 1 : 0, Math.min(k === 'adults' ? 12 : 8, S[k] + +b.dataset.d)); render(true);
  });
  $('#pet').addEventListener('change', e => { S.pet = e.target.checked; render(true); });
  $$('[data-pet]').forEach(c => c.addEventListener('change', e => { S.pet = e.target.checked; render(true); }));
  $$('input[name="room"]').forEach(r => r.addEventListener('change', () => { S.room = r.value; render(true); }));
  $$('input[name="via"]').forEach(r => r.addEventListener('change', () => { S.via = r.value; render(true); }));
  $('#fName').addEventListener('input', e => { S.name = e.target.value.trim(); e.target.closest('.field').classList.remove('is-bad'); render(); });
  const phoneIn = $('#fPhone');
  phoneIn.addEventListener('input', () => {
    let d = phoneIn.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    let o = d ? '+7' : '';
    if (d.length > 1) o += ' ' + d.slice(1, 4);
    if (d.length > 4) o += ' ' + d.slice(4, 7);
    if (d.length > 7) o += '-' + d.slice(7, 9);
    if (d.length > 9) o += '-' + d.slice(9, 11);
    phoneIn.value = o; S.phone = o; phoneIn.closest('.field').classList.remove('is-bad'); render();
  });

  /* ---------- scroll to booking ---------- */
  const goBook = (focus) => {
    const target = isNarrow() ? $('#bform') : $('#book');
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (focus) setTimeout(() => (!S.in || !S.out ? null : $('#fName').focus({ preventScroll: true })), 700);
  };
  $$('[data-book]').forEach(a => a.addEventListener('click', (e) => {
    e.preventDefault();
    if (a.dataset.room) { S.room = a.dataset.room; render(true); }
    goBook(false);
  }));
  $('#qbook').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!S.in || !S.out) { openCal(e.submitter || $('#qbook [data-cal]'), true); return; }
    goBook(true); render(true);
  });

  /* ---------- modal helpers ---------- */
  let lockN = 0;
  const lock = () => { if (++lockN === 1) document.body.classList.add('lock'); };
  const unlock = () => { if (--lockN <= 0) { lockN = 0; document.body.classList.remove('lock'); } };

  /* ---------- calendar ---------- */
  const cal = $('#cal'), calMonths = $('#calMonths');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const maxD = new Date(today); maxD.setMonth(maxD.getMonth() + 12);
  let view = new Date(today.getFullYear(), today.getMonth(), 1), phase = 'in', calOpener = null, calThenBook = false;
  const sameDay = (a, b) => a && b && a.getTime() === b.getTime();
  const buildMonth = (y, m) => {
    const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
    const off = (first.getDay() + 6) % 7;
    let h = `<div class="cal__m"><h4>${MON[m]} ${y}</h4><div class="cal__g" role="grid">`;
    ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].forEach(w => h += `<span class="wd">${w}</span>`);
    for (let i = 0; i < off; i++) h += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d); const t = dt.getTime();
      const dis = dt < today || dt > maxD;
      let c = 'cal__d';
      if (sameDay(dt, today)) c += ' is-today';
      if (sameDay(dt, S.in)) c += ' is-start' + (S.out ? ' has-end' : '');
      if (sameDay(dt, S.out)) c += ' is-end';
      if (S.in && S.out && dt > S.in && dt < S.out) c += ' in-range';
      h += `<button type="button" class="${c}" data-t="${t}" ${dis ? 'disabled' : ''} aria-label="${d} ${MON_G[m]} ${y}"${sameDay(dt, S.in) || sameDay(dt, S.out) ? ' aria-pressed="true"' : ''}><span>${d}</span></button>`;
    }
    return h + '</div></div>';
  };
  const drawCal = () => {
    const n = new Date(view.getFullYear(), view.getMonth() + 1, 1);
    calMonths.innerHTML = buildMonth(view.getFullYear(), view.getMonth()) + buildMonth(n.getFullYear(), n.getMonth());
    $('#calPrev').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
    $('#calNext').disabled = view >= new Date(maxD.getFullYear(), maxD.getMonth() - (isNarrow() ? 0 : 1), 1);
    $('#calTitle').textContent = phase === 'in' ? 'Выберите дату заезда' : 'Теперь — дату выезда';
    $('#calNights').textContent = nights() ? plural(nights(), 'ночь', 'ночи', 'ночей') : '';
    $('#calDone').disabled = !(S.in && S.out);
  };
  const openCal = (opener, thenBook) => {
    calOpener = opener; calThenBook = !!thenBook;
    const isOut = opener && opener.querySelector('[data-out="out"]');
    phase = isOut && S.in ? 'out' : 'in';
    const base = (phase === 'out' ? S.out || S.in : S.in) || today;
    view = new Date(base.getFullYear(), base.getMonth(), 1);
    cal.hidden = false; lock(); drawCal();
    setTimeout(() => $('.x', cal).focus({ preventScroll: true }), 30);
  };
  const closeCal = () => {
    if (cal.hidden) return; cal.hidden = true; unlock();
    if (calOpener) calOpener.focus({ preventScroll: true });
    if (calThenBook && S.in && S.out) goBook(true);
    calThenBook = false;
  };
  $$('[data-cal]').forEach(b => b.addEventListener('click', () => openCal(b)));
  calMonths.addEventListener('click', (e) => {
    const b = e.target.closest('.cal__d'); if (!b || b.disabled) return;
    const d = new Date(+b.dataset.t);
    if (phase === 'in' || !S.in || d <= S.in) { S.in = d; S.out = null; phase = 'out'; }
    else { S.out = d; phase = 'in'; }
    render(true); drawCal();
    if (S.in && S.out) setTimeout(() => $('#calDone').focus({ preventScroll: true }), 10);
  });
  $('#calPrev').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); drawCal(); });
  $('#calNext').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); drawCal(); });
  $('#calReset').addEventListener('click', () => { S.in = S.out = null; phase = 'in'; render(); drawCal(); });
  $('#calDone').addEventListener('click', closeCal);
  $$('[data-close]', cal).forEach(b => b.addEventListener('click', closeCal));
  // swipe-down to close the sheet on phones
  (() => {
    const box = $('.cal__box', cal); let y0 = null, dy = 0;
    box.addEventListener('touchstart', e => { if (box.scrollTop <= 0 && isNarrow()) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
    box.addEventListener('touchmove', e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); box.style.transform = dy ? `translateY(${dy}px)` : ''; }, { passive: true });
    box.addEventListener('touchend', () => { if (y0 == null) return; box.style.transform = ''; if (dy > 90) closeCal(); y0 = null; });
  })();

  /* ---------- guests popover ---------- */
  const gpop = $('#gpop'); let gOpener = null;
  const placeG = () => {
    const r = gOpener.getBoundingClientRect(); const w = Math.min(300, innerWidth - 24);
    gpop.style.width = w + 'px';
    gpop.style.left = Math.max(12, Math.min(r.left + scrollX, innerWidth - w - 12 + scrollX)) + 'px';
    gpop.style.top = (r.bottom + scrollY + 10) + 'px';
  };
  const openG = (b) => { gOpener = b; gpop.hidden = false; placeG(); b.setAttribute('aria-expanded', 'true'); setTimeout(() => $('button', gpop).focus({ preventScroll: true }), 20); };
  const closeG = () => { if (gpop.hidden) return; gpop.hidden = true; gOpener.setAttribute('aria-expanded', 'false'); gOpener.focus({ preventScroll: true }); };
  $$('[data-guests]').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); gpop.hidden ? openG(b) : closeG(); }));
  $('[data-close]', gpop).addEventListener('click', closeG);
  document.addEventListener('click', (e) => { if (!gpop.hidden && !gpop.contains(e.target) && !e.target.closest('[data-step]')) closeG(); });
  addEventListener('resize', () => { if (!gpop.hidden) placeG(); });

  /* ---------- room tabs ---------- */
  const tabs = $$('.tab');
  const showTab = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = $('#' + x.getAttribute('aria-controls')); p.hidden = !on; p.classList.toggle('is-on', on); });
    if (focus) t.focus();
    t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => showTab(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); showTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true); }
    });
  });

  /* ---------- lightbox ---------- */
  const G = {
    top: [['f2-bed', 'Спальня под скатной крышей'], ['f2-view', 'Вид из окна: ледник и вершины'], ['f2-living', 'Гостиная и обеденный стол'], ['f2-bath', 'Санузел'], ['f2-sofa', 'Диван и телевизор'], ['f2-kitchen', 'Кухонная зона'], ['f2-room', 'Гостиная'], ['f2-mirror', 'Зеркало с подсветкой'], ['f2-shower', 'Душ']],
    all: [['f1-kitchen', 'Кухня-гостиная'], ['f1-bed', 'Спальня'], ['att-living', 'Гостиная с кухней'], ['f1-bath', 'Санузел с душевой'], ['f1-living', 'Гостиная'], ['f1-living-2', 'Гостиная'], ['f1-bed-2', 'Спальня'], ['f1-bed-3', 'Спальня'], ['att-bed', 'Спальня под скатным потолком'], ['f1-bath-2', 'Санузел'], ['f1-dress', 'Туалетный столик и вешалка']],
    house: [['cottage-summer-wide', 'Коттедж DeMaar летом'], ['night-fire', 'Костровая зона вечером'], ['cottage-winter', 'Коттедж зимой'], ['yard', 'Территория и парковка'], ['cottage-front', 'Терраса и балкон'], ['cottage-spring', 'Коттедж и горы'], ['night-chalets', 'Территория ночью']]
  };
  const lb = $('#lb'), stage = $('#lbStage'); let lbSet = null, lbI = 0, lbOpener = null, lbHist = false;
  const lbShow = (dir) => {
    const [f, c] = lbSet[lbI];
    const img = new Image(); img.src = `img/${f}.jpg`; img.alt = c; img.draggable = false;
    const old = $('img', stage);
    if (old && dir && !reduce) { old.style.transform = `translateX(${-dir * 60}px)`; old.style.opacity = 0; setTimeout(() => old.remove(), 300); img.style.transform = `translateX(${dir * 60}px)`; img.style.opacity = 0; requestAnimationFrame(() => requestAnimationFrame(() => { img.style.transform = ''; img.style.opacity = 1; })); }
    else if (old) old.remove();
    stage.appendChild(img);
    $('#lbCap').textContent = c; $('#lbNum').textContent = (lbI + 1) + ' / ' + lbSet.length;
    [lbI + 1, lbI - 1].forEach(k => { const n = lbSet[(k + lbSet.length) % lbSet.length]; new Image().src = `img/${n[0]}.jpg`; });
  };
  const lbGo = (d) => { lbI = (lbI + d + lbSet.length) % lbSet.length; lbShow(d); };
  const lbOpen = (set, i, opener) => {
    lbSet = G[set]; lbI = i; lbOpener = opener; lb.hidden = false; lock(); lbShow(0);
    history.pushState({ lb: 1 }, ''); lbHist = true;
    setTimeout(() => $('.lb__x').focus({ preventScroll: true }), 30);
  };
  const lbClose = (fromPop) => {
    if (lb.hidden) return; lb.hidden = true; unlock(); stage.innerHTML = '';
    if (lbHist && !fromPop) history.back();
    lbHist = false; if (lbOpener) lbOpener.focus({ preventScroll: true });
  };
  addEventListener('popstate', () => { if (!lb.hidden) { lbHist = false; lbClose(true); } });
  $$('[data-gal]').forEach(g => $$('.ph', g).forEach(p => p.addEventListener('click', () => lbOpen(g.dataset.gal, +p.dataset.i, p))));
  $$('[data-lb]', lb).forEach(b => b.addEventListener('click', () => lbGo(+b.dataset.lb)));
  $('[data-close]', lb).addEventListener('click', () => lbClose());
  stage.addEventListener('click', (e) => { if (e.target === stage) lbClose(); });
  (() => { let x0 = null, y0 = 0;
    stage.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
    stage.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) lbGo(dx < 0 ? 1 : -1); else if (dy > 90) lbClose(); });
  })();

  /* ---------- keyboard: esc + arrows ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!lb.hidden) lbClose(); else if (!cal.hidden) closeCal(); else if (!gpop.hidden) closeG(); }
    if (!lb.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) lbGo(e.key === 'ArrowRight' ? 1 : -1);
    if (e.key === 'Tab') { // keep focus inside open dialog
      const box = !lb.hidden ? lb : !cal.hidden ? $('.cal__box', cal) : null; if (!box) return;
      const f = $$('button:not([disabled]), a[href], input', box).filter(el => el.offsetParent !== null);
      if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  /* ---------- view window ---------- */
  (() => {
    const win = $('#win'), track = $('#winTrack'), frame = $('.win__frame', win), dots = $('#winDots');
    const n = track.children.length; let i = 0;
    $('#vTot').textContent = n;
    for (let k = 0; k < n; k++) { const b = document.createElement('button'); b.setAttribute('aria-label', 'Вид ' + (k + 1)); b.addEventListener('click', () => go(k)); dots.appendChild(b); }
    const go = (k) => {
      i = (k + n) % n; track.style.transform = `translateX(${-i * 100}%)`;
      [...dots.children].forEach((d, j) => d.classList.toggle('is-on', j === i)); $('#vNum').textContent = i + 1;
      const nx = track.children[(i + 1) % n].querySelector('img'); if (nx.loading === 'lazy') nx.loading = 'eager';
    };
    $$('[data-v]').forEach(b => b.addEventListener('click', () => go(i + +b.dataset.v)));
    win.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
    let x0 = null, y0 = 0, w = 1, dragging = false;
    frame.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; w = frame.offsetWidth; dragging = false; });
    frame.addEventListener('pointermove', e => {
      if (x0 == null) return; const dx = e.clientX - x0;
      if (!dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { dragging = true; track.style.transition = 'none'; try { frame.setPointerCapture(e.pointerId); } catch (_) {} }
      if (dragging) track.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`;
    });
    const end = (e) => {
      if (x0 == null) return; const dx = e.clientX - x0; x0 = null; track.style.transition = '';
      if (dragging && Math.abs(dx) > w * .15) go(i + (dx < 0 ? 1 : -1)); else go(i);
      dragging = false;
    };
    frame.addEventListener('pointerup', end); frame.addEventListener('pointercancel', end);
    frame.addEventListener('click', () => { if (!dragging && x0 == null) {} });
    go(0);
  })();

  /* ---------- reviews rail ---------- */
  const rail = $('#revRail');
  $$('[data-r]').forEach(b => b.addEventListener('click', () => {
    const card = rail.firstElementChild; const step = card.offsetWidth + 14;
    rail.scrollBy({ left: +b.dataset.r * step, behavior: reduce ? 'auto' : 'smooth' });
  }));
  const railBtns = () => {
    const [p, n] = $$('[data-r]');
    p.disabled = rail.scrollLeft < 8; n.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  };
  rail.addEventListener('scroll', railBtns, { passive: true }); addEventListener('resize', railBtns); railBtns();

  /* ---------- video ---------- */
  const vid = $('#terrVideo');
  if (vid) {
    if (reduce) { vid.controls = true; }
    else new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { const p = vid.play(); if (p && p.catch) p.catch(() => { vid.controls = true; }); }
      else vid.pause();
    }, { threshold: .35 }).observe(vid);
  }

  /* ---------- map ---------- */
  $('#mapLoad').addEventListener('click', () => {
    const m = $('#map'); const f = document.createElement('iframe');
    f.src = 'https://yandex.ru/map-widget/v1/?ll=41.628603%2C43.29091&z=16&pt=41.628603%2C43.29091%2Cpm2rdm';
    f.title = 'DeMaar на Яндекс Картах'; f.loading = 'lazy'; f.allowFullscreen = true;
    m.appendChild(f); m.classList.add('is-live');
  });

  /* ---------- form submit ---------- */
  $('#bform').addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('#fErr'); const bad = [];
    $$('.field', e.target).forEach(f => f.classList.remove('is-bad'));
    if (!S.in || !S.out) bad.push('даты');
    if (!S.name) { bad.push('имя'); $('#fName').closest('.field').classList.add('is-bad'); }
    if (S.phone.replace(/\D/g, '').length !== 11) { bad.push('телефон'); phoneIn.closest('.field').classList.add('is-bad'); }
    if (bad.length) {
      err.textContent = 'Заполните: ' + bad.join(', ') + '.';
      if (!S.in || !S.out) openCal($('#bform [data-cal]'));
      else (S.name ? phoneIn : $('#fName')).focus();
      return;
    }
    err.textContent = '';
    $('#msgSent').hidden = false;
    toast('Готово! В демо-версии заявка никуда не отправилась');
    if (isNarrow()) $('.phone').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });

  /* ---------- mobile bar ---------- */
  const mbar = $('#mbar');
  let pastHero = false, bookIn = false, ftrIn = false;
  const upd = () => { const on = pastHero && !bookIn && !ftrIn; mbar.classList.toggle('is-on', on); document.body.classList.toggle('has-mbar', on); };
  new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; upd(); }).observe($('#qbook'));
  new IntersectionObserver(([e]) => { bookIn = e.isIntersecting; upd(); }, { threshold: .15 }).observe($('#bform'));
  new IntersectionObserver(([e]) => { ftrIn = e.isIntersecting; upd(); }).observe($('.ftr__bot'));

  render();
})();
