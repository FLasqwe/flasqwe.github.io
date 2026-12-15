(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* меню */
const bg=$('#burger'),mn=$('#menu');
const menu=o=>{mn.hidden=!o;bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Закрыть меню':'Меню');document.body.style.overflow=o?'hidden':'';for(const s of['#main','.ftr','.mbar'])$(s).inert=o};
bg.onclick=()=>menu(mn.hidden);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mn.hidden){menu(false);bg.focus()}});
matchMedia('(min-width:1431px)').addEventListener('change',e=>{if(e.matches&&!mn.hidden)menu(false)});
addEventListener('pageshow',e=>{if(e.persisted&&!mn.hidden)menu(false)});
/* ставни: если браузер придержал анимацию, окно всё равно откроется */
const hp=$('.hero.play');if(hp){const arm=()=>setTimeout(()=>hp.classList.remove('play'),3000);if(document.hidden)document.addEventListener('visibilitychange',arm,{once:true});else arm()}
/* девять сердечек */
const hb=$('#hearts');if(hb){const hs=$$('.ht',hb),btn=$('#hs');const upd=all=>{const n=hs.filter(h=>h.getAttribute('aria-pressed')==='true').length;$('#hn').textContent=n;
    $('#hm').textContent=n===hs.length?(all?'Вот они. Остальные ищите на месте.':'Все девять ваши! Остальные ищите на месте.'):n?'Есть! Ищем дальше.':'';btn.textContent=n===hs.length?'Спрятать и начать снова':'Показать все'};
  hs.forEach(h=>h.onclick=()=>{h.setAttribute('aria-pressed','true');upd()});
  btn.onclick=()=>{const all=hs.every(h=>h.getAttribute('aria-pressed')==='true');hs.forEach(h=>h.setAttribute('aria-pressed',!all));upd(true)}}
/* просмотр фото */
const lb=$('#lb'),li=$('#lbi');let set=[],at=0,from=null;
const show=n=>{at=(n+set.length)%set.length;const a=set[at];li.src=a.href;li.alt=a.dataset.cap;$('#lbc').textContent=a.dataset.cap;$('#lbn').textContent=`${at+1} из ${set.length}`;
  if(set.length>1)new Image().src=set[(at+1)%set.length].href};
document.addEventListener('click',e=>{const a=e.target.closest('[data-lb]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();from=a;
  const seen=new Set;set=$$('[data-lb]').filter(x=>!x.hidden&&!x.closest('[hidden]')&&!seen.has(x.href)&&seen.add(x.href));
  const one=set.length<2;$('#lbp').hidden=$('#lbnx').hidden=one;show(set.findIndex(x=>x.href===a.href));lb.showModal();document.body.style.overflow='hidden'});
lb.addEventListener('close',()=>{document.body.style.overflow='';li.removeAttribute('src');from&&from.focus({preventScroll:true})});
$('#lbx').onclick=()=>lb.close();$('#lbp').onclick=()=>show(at-1);$('#lbnx').onclick=()=>show(at+1);
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)});
let tx=null,ty=0;lb.addEventListener('touchstart',e=>{tx=e.touches.length>1?null:e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
lb.addEventListener('touchend',e=>{if(tx===null)return;const d=e.changedTouches[0].clientX-tx,v=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(v)&&set.length>1)show(at+(d<0?1:-1))});
/* фильтры альбома и отзывов */
$$('[data-filter]').forEach(box=>{const items=$$(box.dataset.filter);$$('button',box).forEach(b=>b.onclick=()=>{
  $$('button',box).forEach(x=>x.setAttribute('aria-pressed',x===b));items.forEach(i=>i.hidden=!!b.dataset.f&&!(i.dataset.c||'').split(' ').includes(b.dataset.f))})});
/* карта по нажатию */
const mb=$('#mapb');if(mb)mb.onclick=()=>{const f=document.createElement('iframe');f.title='Карта: Country House, Ново-Плещеевская, 63';f.src='https://yandex.ru/map-widget/v1/?ll=38.840557%2C56.742496&z=15&pt=38.840557%2C56.742496%2Cpm2rdm';mb.parentNode.append(f);mb.remove()};
/* заявка */
const f=$('#bf');if(f){
  const D={gus:{n:'дом Гуся',p:20000,m:6},krolik:{n:'домик Кролика',p:15000,m:4},oba:{n:'оба дома',p:35000,m:10}};
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,day=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
  const a=f.a,b=f.b,err=$('#err'),today=iso(new Date);let n=2;a.min=today;b.min=day(today,2);
  const pl=(x,o,t,m)=>x%10===1&&x%100!==11?o:x%10>1&&x%10<5&&(x%100<10||x%100>20)?t:m,rub=x=>String(x).replace(/\B(?=(\d{3})+$)/g,' ')+' ₽';
  const ru=s=>new Date(s+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}).replace(/\s*г\.$/,'');
  const q=new URLSearchParams(location.search);if(D[q.get('d')])f.d.value=q.get('d');if(q.get('b'))f.ban.checked=true;
  const upd=()=>{const h=D[f.d.value];if(n>h.m)n=h.m;$('#n').textContent=n;$('#less').disabled=n<=1;$('#plus').disabled=n>=h.m;
    $('#nt').textContent=f.d.value==='krolik'&&n>2?'третий и четвёртый гость по договорённости':n===h.m&&f.d.value!=='oba'?'больше гостей поместится, если занять оба дома':'';
    let e='';const ns=a.value&&b.value?Math.round((new Date(b.value+'T12:00')-new Date(a.value+'T12:00'))/864e5):0;
    if(a.value&&a.value<today)e='Дата заезда уже прошла.';else if(a.value&&b.value&&ns<=0)e='Выезд должен быть позже заезда.';else if(ns===1)e='Дома сдают от двух суток. Прибавьте хотя бы одну ночь.';else if(ns>60)e='Больше двух месяцев? О таком сроке лучше договориться по телефону.';
    err.textContent=e;for(const i of[a,b])i.setAttribute('aria-invalid',!!e);b.min=day(a.value&&a.value>=today?a.value:today,2);
    const ok=ns>1&&!e;$('#tot').textContent=ok?rub(ns*h.p):'Выберите даты';
    $('#totd').textContent=ok?`${ns} ${pl(ns,'сутки','суток','суток')} по ${rub(h.p)}${f.ban.checked?', баня отдельно: от 2 500 ₽':''}`:'Сумма появится здесь';
    const L=['Здравствуйте, Роман!',`Хотим снять ${h.n}.`,ok?`Заезд ${ru(a.value)}, выезд ${ru(b.value)} (${ns} ${pl(ns,'ночь','ночи','ночей')}).`:'Даты пока выбираем.',`Нас ${n} ${pl(n,'человек','человека','человек')}.`];
    if(f.ban.checked)L.push('Нужна баня с купелью.');if(f.dog.checked)L.push('Приедем с собакой.');if(f.bab.checked)L.push('Нужна кроватка для малыша.');
    if(ok)L.push(`На сайте получилось ${rub(ns*h.p)} за проживание. Всё верно?`);else L.push('Подскажите, какие даты свободны?');
    $('#msg').textContent=L.join('\n');$('#go').href='sms:+79012745001?&body='+encodeURIComponent(L.join('\n'))};
  f.addEventListener('input',upd);f.addEventListener('submit',e=>e.preventDefault());
  a.addEventListener('change',()=>{if(a.value>=today&&(!b.value||b.value<=a.value))b.value=day(a.value,2);upd()});
  $('#less').onclick=()=>{n--;upd()};$('#plus').onclick=()=>{n++;upd()};
  $('#copy').onclick=async()=>{const t=$('#msg').textContent,c=$('#copy');let ok=true;try{await navigator.clipboard.writeText(t)}catch{const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();ok=document.execCommand('copy');x.remove()}
    c.textContent=ok?'Скопировано':'Выделите текст сами';setTimeout(()=>c.textContent='Скопировать текст',2500)};
  addEventListener('pageshow',upd);upd()}
})();
