(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
/* меню */
const bg=$('#burger'),mn=$('#menu');
const menu=o=>{mn.hidden=!o;bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Закрыть меню':'Меню');document.body.style.overflow=o?'hidden':'';$('#main').inert=o;$('.ftr').inert=o;$('.mbar').inert=o};
bg.onclick=()=>menu(mn.hidden);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mn.hidden){menu(false);bg.focus()}});
matchMedia('(min-width:1331px)').addEventListener('change',e=>{if(e.matches&&!mn.hidden)menu(false)});
addEventListener('pageshow',e=>{if(e.persisted&&!mn.hidden)menu(false)});
/* времена года */
const hp=$$('.hero-p img');let sn=0;
if(hp.length)addEventListener('load',()=>hp.forEach(i=>i.loading='eager'));
$$('[data-sea]').forEach(b=>b.onclick=async()=>{const k=++sn,im=hp.find(i=>i.dataset.s===b.dataset.sea);
  $$('[data-sea]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#seat').textContent=b.dataset.t;
  im.loading='eager';await im.decode().catch(()=>0);if(k!==sn)return; // прежний кадр держим, пока новый не загрузился
  hp.forEach(i=>{const on=i===im;i.classList.toggle('on',on);i.setAttribute('aria-hidden',!on)})});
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
/* подбор терема */
const pk=$('#pick');if(pk){let g=0;const w=new Set,rows=$$('.trow');
  const upd=()=>{let ok=[];rows.forEach(r=>{const y=(!g||+r.dataset.g>=g)&&[...w].every(x=>r.dataset.h.includes(x));r.classList.toggle('off',!y);if(y)ok.push(r.dataset.n)});
    $('#pmsg').textContent=!g&&!w.size?'':ok.length===rows.length?'Подойдёт любой из четырёх.':ok.length?'Вам подойдёт: '+ok.join(', ')+'.':'Такого сочетания в одном тереме нет. Позвоните: на большую компанию можно занять несколько теремов.'};
  $$('[data-g]',pk).forEach(b=>b.onclick=()=>{g=g===+b.dataset.g?0:+b.dataset.g;$$('[data-g]',pk).forEach(x=>x.setAttribute('aria-pressed',+x.dataset.g===g));upd()});
  $$('[data-w]',pk).forEach(b=>b.onclick=()=>{const k=b.dataset.w;w.has(k)?w.delete(k):w.add(k);b.setAttribute('aria-pressed',w.has(k));upd()})}
/* карта по нажатию */
const mb=$('#mapb');if(mb)mb.onclick=()=>{const f=document.createElement('iframe');f.title='Карта: Суздальские терема';f.src='https://yandex.ru/map-widget/v1/?ll=40.427934%2C56.412556&z=15&pt=40.427934%2C56.412556%2Cpm2rdm';mb.parentNode.append(f);mb.remove()};
/* заявка */
const f=$('#bf');if(f){
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,day=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
  const a=f.a,b=f.b,out=$('#go'),err=$('#err'),today=iso(new Date);let n=2;a.min=today;b.min=day(today,1);
  const pl=(x,o,t,m)=>x%10===1&&x%100!==11?o:x%10>1&&x%10<5&&(x%100<10||x%100>20)?t:m;
  const ru=s=>new Date(s+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}).replace(/\s*г\.$/,'');
  const q=new URLSearchParams(location.search).get('t');if(q){const r=$$('input[name=t]',f).find(x=>x.value===q);if(r)r.checked=true}
  const upd=()=>{const r=$('input[name=t]:checked',f),max=+r.dataset.max;
    if(n>max)n=max;$('#n').textContent=n;$('#less').disabled=n<=1;$('#plus').disabled=n>=max;$('#maxt').textContent=`${r.dataset.n}: до ${max} ${max===1?'гостя':'гостей'}.`+(max<5?' Если вас больше, выберите дом или позвоните.':' Если вас больше, позвоните: подберём несколько теремов.');
    const bn=r.dataset.b==='1';$('#bl').hidden=!bn;
    let e='';if(a.value&&a.value<today)e='Дата заезда уже прошла.';else if(a.value&&b.value&&b.value<=a.value)e='Выезд должен быть позже заезда.';err.textContent=e;
    if(a.value&&a.value>=today)b.min=day(a.value,1);
    const ok=a.value&&b.value&&!e,ns=ok?Math.round((new Date(b.value+'T12:00')-new Date(a.value+'T12:00'))/864e5):0;
    const L=['Здравствуйте, Марина Юрьевна!',`Хотим остановиться в «Суздальских теремах»: ${r.dataset.n.toLowerCase()}.`,ok?`Заезд ${ru(a.value)}, выезд ${ru(b.value)} (${ns} ${pl(ns,'ночь','ночи','ночей')}).`:'Даты: пока выбираем.',`Гостей: ${n}.`];
    if(bn&&f.ban.checked)L.push('Просим истопить баню.');if(f.lul.checked)L.push('Нужна детская кроватка.');L.push('Подскажите, свободно ли и сколько будет стоить?');
    $('#msg').textContent=L.join('\n');out.href='sms:+79157624256?&body='+encodeURIComponent(L.join('\n'))};
  f.addEventListener('input',upd);f.addEventListener('submit',e=>e.preventDefault());
  a.addEventListener('change',()=>{if(a.value>=today&&!b.value)b.value=day(a.value,2);upd()});
  $('#less').onclick=()=>{n--;upd()};$('#plus').onclick=()=>{n++;upd()};
  $('#copy').onclick=async()=>{const t=$('#msg').textContent,c=$('#copy');let ok=true;try{await navigator.clipboard.writeText(t)}catch{const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();ok=document.execCommand('copy');x.remove()}
    c.textContent=ok?'Скопировано':'Выделите текст и скопируйте';setTimeout(()=>c.textContent='Скопировать текст',2500)};
  upd()}
})();
