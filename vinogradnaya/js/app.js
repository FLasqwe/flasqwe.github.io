(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* меню и шапка */
const bg=$('#burger'),mn=$('#menu'),hd=$('#hdr'),home=document.body.classList.contains('home');
const top=()=>home&&hd.classList.toggle('on',scrollY>60||!mn.hidden);
const menu=o=>{mn.hidden=!o;bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Закрыть меню':'Меню');document.body.style.overflow=o?'hidden':'';for(const s of['#main','.ftr','.mbar'])$(s).inert=o;top()};
bg.onclick=()=>menu(mn.hidden);addEventListener('scroll',top,{passive:true});top();
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mn.hidden){menu(false);bg.focus()}});
matchMedia('(min-width:1440px)').addEventListener('change',e=>{if(e.matches&&!mn.hidden)menu(false)});
addEventListener('pageshow',e=>{if(e.persisted&&!mn.hidden)menu(false)});
/* перила: день сменяется вечером. Начинаем с того, что сейчас за окном в Сочи */
const sun=$('#sun');if(sun){const hero=$('#hero'),now=$('#now');let raf=0,mine=false;
  const put=v=>{hero.style.setProperty('--t',v.toFixed(3));sun.value=Math.round(v*100);sun.setAttribute('aria-valuetext',v<.3?'день':v<.7?'сумерки':'вечер')};
  const sky=()=>{const d=new Date,doy=Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5),rad=Math.PI/180;
    const dec=-23.44*Math.cos(rad*360/365*(doy+10)),b=rad*360/365*(doy-81),eot=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b);
    const sol=(d.getUTCHours()*60+d.getUTCMinutes()+eot+4*39.72)/60,alt=Math.asin(Math.sin(43.61*rad)*Math.sin(dec*rad)+Math.cos(43.61*rad)*Math.cos(dec*rad)*Math.cos((sol-12)*15*rad))/rad;
    return Math.max(0,Math.min(1,(5-alt)/11))};
  let real=sky();
  const tip=()=>{const c=new Date().toLocaleTimeString('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'}),s=`В Сочи сейчас ${c}, ${real>.7?'город светится':real>.3?'зажигаются окна':'светло'}. Двигайте ягоду по перилам`;if(now.textContent!==s)now.textContent=s};
  const tick=()=>{real=sky();tip()};setInterval(tick,15e3);document.addEventListener('visibilitychange',()=>document.hidden||tick());
  const go=(a,z,ms,done)=>{const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/ms),e=k<.5?2*k*k:1-(2-2*k)**2/2;put(a+(z-a)*e);if(k<1&&!mine)raf=requestAnimationFrame(f);else if(!mine&&done)done()};raf=requestAnimationFrame(f)};
  const stop=()=>{mine=true;cancelAnimationFrame(raf)};
  sun.addEventListener('pointerdown',stop);sun.addEventListener('keydown',stop);sun.addEventListener('input',()=>{stop();put(sun.value/100)});
  tip();
  if(calm)put(real);else{const from=real>.5?0:1;put(from);const nt=$('.nt img');const start=()=>setTimeout(()=>{if(!mine)go(from,real,2800)},700);
    const ready=()=>(nt.decode?nt.decode():Promise.resolve()).catch(()=>{}).then(()=>document.hidden?document.addEventListener('visibilitychange',start,{once:true}):start());nt.complete?ready():nt.addEventListener('load',ready,{once:true});
    nt.addEventListener('error',()=>put(0),{once:true})}}
/* гроздь */
const bu=$('#bunch');if(bu){const bs=$$('.berry',bu),ps=$$('#bps .bp');bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));ps.forEach(p=>p.hidden=p.dataset.u!==b.dataset.u);
  const r=$('#bps').getBoundingClientRect();if(innerWidth<=900&&r.top>innerHeight*.72)scrollBy({top:r.top-innerHeight*.42,behavior:calm?'auto':'smooth'})})}
$$('[data-room-filter]').forEach(box=>{const items=$$(box.dataset.roomFilter),berry=box.dataset.roomFilter.includes('berry'),all=$('[data-f=""]',box),bt=$$('button',box).filter(b=>b!==all);
  const upd=()=>{const on=bt.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.f);all.setAttribute('aria-pressed',!on.length);let n=0,first=null;
    items.forEach(i=>{const ok=on.every(f=>i.dataset.c.split(' ').includes(f));if(berry)i.classList.toggle('off',!ok);else i.hidden=!ok;if(ok){n++;first=first&&!first.classList.contains('leaf')?first:i}});
    const no=$('#none');if(no&&!berry)no.hidden=n>0;if(berry&&first){const cur=items.find(i=>i.getAttribute('aria-pressed')==='true');if(cur&&cur.classList.contains('off'))first.click()}};
  bt.forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');upd()});all.onclick=()=>{bt.forEach(b=>b.setAttribute('aria-pressed',false));upd()}});
/* просмотр фото */
const lb=$('#lb'),li=$('#lbi');let set=[],at=0,from=null;
const show=n=>{at=(n+set.length)%set.length;const a=set[at];li.src=a.href;li.alt=a.dataset.cap;$('#lbc').textContent=a.dataset.cap;$('#lbn').textContent=`${at+1} из ${set.length}`;if(set.length>1)new Image().src=set[(at+1)%set.length].href};
document.addEventListener('click',e=>{const a=e.target.closest('[data-lb]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();from=a;
  const seen=new Set;set=$$('[data-lb]').filter(x=>!x.hidden&&!x.closest('[hidden]')&&!seen.has(x.href)&&seen.add(x.href));
  $('#lbp').hidden=$('#lbnx').hidden=set.length<2;show(set.findIndex(x=>x.href===a.href));lb.showModal();document.body.style.overflow='hidden'});
lb.addEventListener('close',()=>{document.body.style.overflow='';li.removeAttribute('src');from&&from.focus({preventScroll:true})});
$('#lbx').onclick=()=>lb.close();$('#lbp').onclick=()=>show(at-1);$('#lbnx').onclick=()=>show(at+1);
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)});
let tx=null,ty=0;lb.addEventListener('touchstart',e=>{tx=e.touches.length>1?null:e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
lb.addEventListener('touchend',e=>{if(tx===null)return;const d=e.changedTouches[0].clientX-tx,v=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(v)&&set.length>1)show(at+(d<0?1:-1))});
/* фильтры альбома и отзывов */
$$('[data-filter]').forEach(box=>{const items=$$(box.dataset.filter);$$('button',box).forEach(b=>b.onclick=()=>{$$('button',box).forEach(x=>x.setAttribute('aria-pressed',x===b));items.forEach(i=>i.hidden=!!b.dataset.f&&!(i.dataset.c||'').split(' ').includes(b.dataset.f))})});
/* кости */
const rl=$('#roll');if(rl){const D=['Спуститься сосновой аллеей на «Альбатрос» и остаться там до обеда','Уехать на Навагинскую за кофе, а оттуда к яхтам в морском порту','Гулять в «Ривьере»: магнолии, фонтан и мороженое','Заблудиться в дендрарии среди пальм и роз','Доехать до горы Ахун и подняться на смотровую башню','Устроить большой день: Олимпийский парк и набережная'],
  N=['Разжечь мангал и позвать соседей по этажу','Занять балкон и считать огни, пока не собьётесь','Попросить у Андрея нарды и отыграться за прошлый раз','Поужинать в кафе по соседству: по выходным там живая музыка','Поймать закат над морем и никуда не спешить','Ничего не делать. Кондиционер, простыня, тишина'];let spin=0;
  rl.onclick=()=>{const a=1+Math.floor(Math.random()*6),b=1+Math.floor(Math.random()*6);spin++;$('#d1').style.transform=`rotate(${spin*360-8+a*3}deg)`;$('#d2').style.transform=`rotate(${-spin*360+11-b*3}deg)`;
    setTimeout(()=>{$('#d1').dataset.v=a;$('#d2').dataset.v=b;$('#pd').textContent=D[a-1];$('#pe').textContent=N[b-1]},calm?0:260);rl.textContent='Бросить ещё раз'}}
/* карта по нажатию */
const mb=$('#mapb');if(mb)mb.onclick=()=>{const f=document.createElement('iframe');f.title='Карта: Сочи, Виноградная улица, 130';f.src='https://yandex.ru/map-widget/v1/?ll=39.719181%2C43.614693&z=15&pt=39.719181%2C43.614693%2Cpm2rdm';mb.parentNode.append(f);mb.remove()};
/* копирование */
const put2=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.append(x);x.select();const ok=document.execCommand('copy');x.remove();return ok}};
/* заявка */
const f=$('#bf');if(f){const D={"nomer-standart": {"n": "Стандарт на двоих", "p": 2000, "m": 2}, "nomer-s-balkonom": {"n": "Двухместный с балконом", "p": 2300, "m": 2}, "nomer-s-vidom-na-more": {"n": "Двухместный с видом на море", "p": null, "m": 2}, "nomer-uluchshennyj": {"n": "Улучшенный двухместный", "p": null, "m": 2}, "nomer-dlya-troih": {"n": "Стандартный трёхместный", "p": null, "m": 3}, "nomer-tryohmestnyj": {"n": "Трёхместный", "p": null, "m": 3}, "nomer-rozovyj": {"n": "Трёхместный с балконом", "p": 2500, "m": 3}, "nomer-komfort": {"n": "Трёхместный «Комфорт»", "p": 2500, "m": 3}, "studiya": {"n": "Студия с двориком", "p": 2500, "m": 3}, "semejnyj": {"n": "Семейный двухкомнатный", "p": 4500, "m": 5}, "apartamenty": {"n": "Апартаменты", "p": null, "m": 3}};
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,day=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)};
  const a=f.a,b=f.b,err=$('#err'),today=iso(new Date);let n=2;a.min=today;b.min=day(today,1);
  const pl=(x,o,t,m)=>x%10===1&&x%100!==11?o:x%10>1&&x%10<5&&(x%100<10||x%100>20)?t:m,rub=x=>String(x).replace(/\B(?=(\d{3})+$)/g,' ')+' ₽';
  const ru=s=>new Date(s+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}).replace(/\s*г\.$/,'');
  const q=new URLSearchParams(location.search).get('n');if(D[q])f.n.value=q;
  const upd=()=>{const h=D[f.n.value],max=h?h.m:12;if(n>max)n=max;$('#gn').textContent=n;$('#less').disabled=n<=1;$('#plus').disabled=n>=max;
    $('#gt').textContent=h&&n===max?(max<5?'Для большей компании выберите другой номер или два сразу':'Больше гостей? Возьмите ещё один номер рядом'):!h&&n>5?'На такую компанию понадобится несколько номеров':'';
    let e='';const ns=a.value&&b.value?Math.round((new Date(b.value+'T12:00')-new Date(a.value+'T12:00'))/864e5):0;
    if(a.value&&a.value<today)e='Дата заезда уже прошла.';else if(a.value&&b.value&&ns<=0)e='Выезд должен быть позже заезда.';else if(ns>90)e='Больше трёх месяцев? Такой срок лучше обсудить по телефону.';
    err.textContent=e;for(const i of[a,b])i.setAttribute('aria-invalid',!!e);b.min=day(a.value&&a.value>=today?a.value:today,1);
    const ok=ns>0&&!e;$('#tot').textContent=!ok?'Выберите даты':h&&h.p?'от '+rub(ns*h.p):h?'Цену назовёт Елена':'Подберём номер';
    $('#totd').textContent=!ok?'Примерная сумма появится здесь':`${ns} ${pl(ns,'сутки','суток','суток')}`+(h&&h.p?` от ${rub(h.p)}. В сезон цена может быть выше`:h?'. Этой категории нет в открытом прайсе':'. Елена предложит подходящие варианты');
    const L=['Елена, здравствуйте!',h?`Интересует номер: ${h.n}.`:'Посоветуйте, пожалуйста, номер.',ok?`Заезд ${ru(a.value)}, выезд ${ru(b.value)} (${ns} ${pl(ns,'ночь','ночи','ночей')}).`:'Даты пока выбираем.',`Нас ${n} ${pl(n,'человек','человека','человек')}.`];
    $$('[name=o]:checked',f).forEach(x=>L.push(x.value));L.push(ok?'Свободно ли на эти даты и какая будет цена?':'Подскажите, какие даты свободны?');
    const t=L.join('\n');$('#msg').textContent=t;$('#gowa').href='https://wa.me/79286656740?text='+encodeURIComponent(t)};
  f.addEventListener('input',upd);f.addEventListener('change',upd);f.addEventListener('submit',e=>e.preventDefault());
  a.addEventListener('change',()=>{if(a.value>=today&&(!b.value||b.value<=a.value))b.value=day(a.value,1);upd()});
  $('#less').onclick=()=>{n--;upd()};$('#plus').onclick=()=>{n++;upd()};
  const note=$('#cpn');$$('.cp').forEach(x=>x.addEventListener('click',()=>{put2($('#msg').textContent).then(k=>note.textContent=k?'Текст скопирован. Вставьте его в открывшийся чат.':'Не получилось скопировать. Выделите текст вручную.')}));
  const c=$('#copy');c.onclick=async()=>{const k=await put2($('#msg').textContent);c.textContent=k?'Скопировано':'Выделите текст сами';setTimeout(()=>c.textContent='Скопировать',2500)};
  addEventListener('pageshow',upd);upd()}
})();
