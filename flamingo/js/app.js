(function(){
'use strict';
document.documentElement.classList.add('js');
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var pad=function(n){return ('00'+n).slice(-3)};
var src=function(id,s){return 'img/p'+pad(id)+(s?'s':'')+'.jpg'};
var P={"0": ["out", "Дом и бассейн"], "14": ["out", "Бассейн и терраса с шезлонгами"], "44": ["out", "Бассейн во дворе"], "102": ["out", "Терраса у бассейна"], "22": ["out", "Бассейн, вид на горы"], "94": ["out", "Двор сверху"], "5": ["out", "Терраса под виноградом"], "23": ["out", "Столик на террасе"], "29": ["out", "Терраса у номеров"], "24": ["out", "Крытая терраса с креслами"], "58": ["out", "Крытая терраса"], "76": ["out", "Верхняя терраса"], "95": ["out", "Вид на горы с террасы"], "21": ["out", "Детская площадка"], "28": ["out", "Уголок двора"], "10": ["out", "Цветы во дворе"], "9": ["out", "Фламинго у площадки"], "75": ["out", "Цветы"], "79": ["out", "Дом с улицы"], "3": ["out", "Море в Архипо-Осиповке"], "4": ["room", "Люкс: кровать и рабочее место"], "26": ["room", "Люкс: вид на окно"], "53": ["room", "Люкс: кровать и диван"], "13": ["room", "Кухня в люксе"], "48": ["room", "Кухня: мойка и посуда"], "66": ["room", "Санузел"], "52": ["room", "Душевая"], "68": ["room", "Душевая зона"], "31": ["room", "Номер с пляжем во всю стену"], "38": ["room", "Кровати и диван"], "11": ["room", "У изголовья"], "33": ["room", "Выход на балкон"], "61": ["room", "Две кровати и диван"], "6": ["room", "Две отдельные кровати"], "62": ["room", "Гостиная двухкомнатного номера"], "20": ["room", "Гостиная"], "51": ["room", "Диван в гостиной"], "27": ["room", "Спальня"], "56": ["room", "Спальня: кровать и окно"], "30": ["room", "Стандарт «Роза»"], "65": ["room", "Кровать и кресло"], "36": ["room", "Люкс с балконом"], "54": ["room", "Стандарт двухместный"], "69": ["room", "Стандарт «Монро»"], "40": ["room", "Номер с осенним лесом"], "49": ["room", "Кровать и санузел"], "63": ["room", "Кровать и телевизор"], "41": ["room", "Мансардный номер"], "15": ["room", "Окно на террасу"], "18": ["room", "Санузел с душевой кабиной"], "39": ["room", "Ванная"], "70": ["food", "Шведский стол"], "25": ["food", "Сырники и салаты"], "50": ["food", "Горячее"], "59": ["food", "Завтрак"], "64": ["food", "Бутерброды"], "35": ["food", "Мангал в печи"], "55": ["food", "Печь в мангальной"], "45": ["food", "Казан на огне"], "16": ["food", "Решётка на углях"], "12": ["more", "Резные панно"], "46": ["more", "Холл с лестницей"], "72": ["more", "Двери номеров"], "43": ["more", "Прялка"], "17": ["more", "Ретро-бензоколонка"], "19": ["more", "Встречает волк"], "34": ["more", "Куклы у камина"], "2": ["more", "Фламинго во дворе"], "340": ["room", "Кухня люкса"], "344": ["room", "Терраса люкса"], "345": ["room", "Подвесное кресло на террасе"], "326": ["room", "Номер «Остров»: кровать и диван"], "327": ["room", "Кровать и диван"], "329": ["room", "Кровать у морского пейзажа"], "324": ["room", "Вид от окна"], "325": ["room", "Вход и холодильник"], "317": ["room", "Вид с балкона"], "318": ["room", "Терраса с видом на горы"], "319": ["room", "Санузел"], "308": ["room", "Кровать и диван"], "309": ["room", "Кровать и диван у окна"], "311": ["room", "Вид с балкона"], "314": ["room", "Раковина в санузле"], "290": ["room", "Кровати и диван"], "291": ["room", "Кровати у окна"], "292": ["room", "Вход и диван"], "294": ["room", "Раковина в санузле"], "298": ["room", "Люкс: кровать и диван"], "299": ["room", "Кровать и рабочий стол"], "301": ["room", "Вход и телевизор"], "303": ["room", "Диван"], "302": ["room", "Санузел"], "305": ["room", "Терраса с видом на горы"], "279": ["room", "Комната под крышей: кровать и стол"], "281": ["room", "Гостиная под крышей"], "282": ["room", "Обеденный стол и мини-кухня"], "285": ["room", "Вторая комната: две кровати"], "286": ["room", "Вторая комната"], "283": ["room", "Мини-кухня"], "288": ["room", "Санузел"], "277": ["room", "Полулюкс под крышей"], "271": ["room", "Кровать и кресло"], "278": ["room", "Кровать и кресло-кровать"], "273": ["room", "Вход и шкаф"], "272": ["room", "Мини-кухня"], "276": ["room", "Санузел"], "245": ["room", "Классик мансардный"], "246": ["room", "Кровать и кресло-кровать"], "247": ["room", "Телевизор и вход"], "249": ["room", "Ванная"]},SZ={"0": [900, 600], "2": [675, 900], "3": [675, 900], "4": [675, 900], "5": [675, 900], "6": [675, 900], "9": [416, 900], "10": [506, 900], "11": [675, 900], "12": [506, 900], "13": [675, 900], "14": [506, 900], "15": [675, 900], "16": [675, 900], "17": [506, 900], "18": [675, 900], "19": [506, 900], "20": [675, 900], "21": [900, 675], "22": [900, 530], "23": [675, 900], "24": [675, 900], "25": [900, 675], "26": [675, 900], "27": [675, 900], "28": [675, 900], "29": [675, 900], "30": [675, 900], "31": [675, 900], "33": [675, 900], "34": [506, 900], "35": [900, 675], "36": [675, 900], "38": [675, 900], "39": [675, 900], "40": [675, 900], "41": [675, 900], "43": [506, 900], "44": [506, 900], "45": [675, 900], "46": [900, 675], "48": [675, 900], "49": [675, 900], "50": [675, 900], "51": [675, 900], "52": [675, 900], "53": [675, 900], "54": [675, 900], "55": [900, 675], "56": [675, 900], "58": [675, 900], "59": [900, 675], "61": [675, 900], "62": [675, 900], "63": [675, 900], "64": [900, 675], "65": [675, 900], "66": [675, 900], "68": [675, 900], "69": [675, 900], "70": [900, 675], "72": [900, 675], "75": [800, 800], "76": [800, 800], "79": [900, 527], "94": [506, 900], "95": [675, 900], "102": [506, 900], "245": [640, 427], "246": [640, 427], "247": [640, 427], "249": [640, 427], "271": [640, 427], "272": [640, 427], "273": [640, 427], "276": [640, 427], "277": [640, 427], "278": [640, 427], "279": [640, 427], "281": [640, 427], "282": [640, 427], "283": [640, 427], "285": [640, 427], "286": [640, 427], "288": [640, 427], "290": [640, 427], "291": [640, 427], "292": [640, 427], "294": [640, 427], "298": [640, 427], "299": [640, 427], "301": [640, 427], "302": [640, 427], "303": [640, 427], "305": [640, 427], "308": [640, 427], "309": [640, 427], "311": [640, 427], "314": [640, 427], "317": [640, 427], "318": [640, 427], "319": [640, 427], "324": [640, 427], "325": [640, 427], "326": [640, 427], "327": [640, 427], "329": [640, 427], "340": [640, 427], "344": [640, 427], "345": [640, 427]},ROOMS=[{"id": "15", "t": "Люкс с кухней «Как дома»", "s": "Люкс с кухней", "r": [4000, 4000, 4500, 9000, 9000, 5000, 5000], "meal": 2, "slug": "nomer-15", "cap": 4}, {"id": "21", "t": "Двухкомнатный «Средиземье»", "s": "Двухкомнатный «Средиземье»", "r": [6000, 6000, 8000, 12000, 12000, 8000, 8000], "meal": 2, "slug": "nomer-21", "cap": 6}, {"id": "22", "t": "Стандарт с балконом «Остров»", "s": "Стандарт «Остров»", "r": [3000, 3000, 4000, 8000, 8000, 3000, 3000], "meal": 2, "slug": "nomer-22", "cap": 4}, {"id": "23", "t": "Стандарт двухместный", "s": "Стандарт двухместный", "r": [3000, 3000, 3000, 3000, 3000, 3000, 3000], "meal": 2, "slug": "nomer-23", "cap": 2}, {"id": "24", "t": "Стандарт «Роза»", "s": "Стандарт «Роза»", "r": [3000, 3000, 3000, 5500, 5500, 3000, 3000], "meal": 1, "slug": "nomer-24", "cap": 3, "pp": 1}, {"id": "25", "t": "Стандарт «Монро»", "s": "Стандарт «Монро»", "r": [3000, 3000, 3000, 6000, 6000, 5500, 5500], "meal": 2, "slug": "nomer-25", "cap": 3}, {"id": "26", "t": "Люкс однокомнатный с балконом", "s": "Люкс с балконом", "r": [4000, 4000, 6000, 9000, 9000, 9000, 4000], "meal": 2, "slug": "nomer-26", "cap": 4}, {"id": "30", "t": "Двухкомнатный мансардный", "s": "Двухкомнатный мансардный", "r": [8000, 8000, 10000, 12000, 12000, 12000, 8000], "meal": 2, "slug": "nomer-30", "cap": 5}, {"id": "33", "t": "Полулюкс мансардный", "s": "Полулюкс мансардный", "r": [6000, 6000, 6000, 9000, 7500, 7500, 7500], "meal": 2, "slug": "nomer-33", "cap": 3}, {"id": "37", "t": "Классик мансардный", "s": "Классик мансардный", "r": [6000, 6000, 6000, 7500, 7500, 7500, 6500], "meal": 2, "slug": "nomer-37", "cap": 3}],ORDER=[0, 4, 70, 14, 62, 12, 5, 31, 35, 102, 27, 21, 53, 43, 23, 25, 30, 44, 13, 2, 24, 38, 45, 36, 22, 17, 40, 59, 29, 54, 10, 46, 56, 94, 66, 50, 41, 28, 61, 55, 76, 69, 34, 95, 63, 9, 3, 79, 26, 20, 33, 64, 58, 65, 51, 48, 16, 19, 11, 52, 49, 72, 6, 75, 68, 18, 39, 15];
function cap(id){return (P[id]||['',''])[1]}
function money(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽'}

/* lightbox */
var lb=$('#lb'),lbImg=$('#lbImg'),lbCap=$('#lbCap'),lbCnt=$('#lbCnt'),lbSet=[],lbI=0,lbRet=null;
function lbShow(){var id=lbSet[lbI];lbImg.src=src(id);lbImg.alt=cap(id);lbCap.textContent=cap(id);lbCnt.textContent=(lbI+1)+' / '+lbSet.length;
  var n=lbSet[(lbI+1)%lbSet.length];if(n!=null){var pre=new Image();pre.src=src(n)}}
function lbOpen(set,i,ret){lbSet=set;lbI=Math.max(0,i);lbRet=ret||document.activeElement;lbShow();lb.classList.add('open');document.body.classList.add('lock');$('#lbX').focus()}
function lbClose(){lb.classList.remove('open');document.body.classList.remove('lock');lbImg.removeAttribute('src');if(lbRet&&lbRet.focus)lbRet.focus()}
function lbGo(d){lbI=(lbI+d+lbSet.length)%lbSet.length;lbShow()}
$('#lbX').onclick=lbClose;$('#lbP').onclick=function(){lbGo(-1)};$('#lbN').onclick=function(){lbGo(1)};
lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lb-stage'))lbClose()});
document.addEventListener('keydown',function(e){
  if(lb.classList.contains('open')){if(e.key==='Escape')lbClose();else if(e.key==='ArrowLeft')lbGo(-1);else if(e.key==='ArrowRight')lbGo(1);
    else if(e.key==='Tab'){var f=[$('#lbX'),$('#lbP'),$('#lbN')],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}}
  else if(e.key==='Escape'&&menu.classList.contains('open'))menuToggle(false)});
var tx=null;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){if(tx==null)return;var dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)lbGo(dx<0?1:-1);tx=null},{passive:true});
$$('[data-set]').forEach(function(c){var set=c.dataset.set.split(',').map(Number);c.addEventListener('click',function(e){var b=e.target.closest('[data-lb]');if(b)lbOpen(set,set.indexOf(+b.dataset.lb),b)})});

/* галерея с фильтром */
var gg=$('#ggrid');
if(gg){
  var list=gg.dataset.limit?ORDER.slice(0,+gg.dataset.limit):ORDER;
  list.forEach(function(id){var b=document.createElement('button');b.type='button';b.dataset.id=id;b.dataset.c=P[id][0];
    var z=SZ[id]||[4,3];b.innerHTML='<img loading="lazy" width="'+z[0]+'" height="'+z[1]+'" src="'+src(id,1)+'" alt="'+cap(id)+'"><span>'+cap(id)+'</span>';gg.appendChild(b)});
  gg.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var vis=$$('button:not([hidden])',gg).map(function(x){return +x.dataset.id});lbOpen(vis,vis.indexOf(+b.dataset.id),b)});
  $$('.gfilter button').forEach(function(b){b.onclick=function(){$$('.gfilter button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    var f=b.dataset.f;$$('button',gg).forEach(function(x){x.hidden=!(f==='all'||x.dataset.c===f)})}});
}

/* слайдер фото номера */
$$('.house[data-photos]').forEach(function(h){
  var ids=h.dataset.photos.split(',').map(Number),g=$('.hgal',h);
  g.innerHTML='<div class="hgal-rail">'+ids.map(function(id,i){return '<button type="button" aria-label="Открыть фото: '+cap(id)+'"><img '+(i?'loading="lazy" ':'')+'src="'+src(id)+'" alt="'+cap(id)+'"></button>'}).join('')+'</div>'+
    '<button class="arr p" type="button" aria-label="Предыдущее фото"><svg><use href="#i-l"/></svg></button><button class="arr n" type="button" aria-label="Следующее фото"><svg><use href="#i-r"/></svg></button><span class="hgal-cnt">1 / '+ids.length+'</span>';
  var rail=$('.hgal-rail',g),cnt=$('.hgal-cnt',g),p=$('.arr.p',g),n=$('.arr.n',g);
  var th=document.createElement('div');th.className='hthumbs';th.style.gridTemplateColumns='repeat('+Math.min(Math.max(ids.length,4),8)+',minmax(0,1fr))';
  th.innerHTML=ids.map(function(id,i){return '<button type="button" aria-label="Показать фото '+(i+1)+'"><img loading="lazy" src="'+src(id,1)+'" alt=""></button>'}).join('');
  g.parentNode.insertBefore(th,g.nextSibling);
  var tb=$$('button',th);
  function cur(){return Math.round(rail.scrollLeft/(rail.clientWidth||1))}
  function upd(){var c=cur();cnt.textContent=(c+1)+' / '+ids.length;p.disabled=c<=0;n.disabled=c>=ids.length-1;tb.forEach(function(b,i){b.setAttribute('aria-current',i===c)})}
  function go(d){rail.scrollTo({left:(cur()+d)*rail.clientWidth,behavior:'smooth'})}
  p.onclick=function(){go(-1)};n.onclick=function(){go(1)};rail.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});upd();
  tb.forEach(function(b,i){b.onclick=function(){rail.scrollTo({left:i*rail.clientWidth,behavior:'smooth'})}});
  $$('button',rail).forEach(function(b,i){b.onclick=function(){lbOpen(ids,i,b)}});
});

/* фото на первом экране */
var moodBtns=$$('.moods button'),moodImgs=$$('.hero-bg img'),moodAuto=null;
if(moodBtns.length){
  var setMood=function(m){moodBtns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mood===m)});
    moodImgs.forEach(function(i){var on=i.dataset.mood===m;if(on&&i.dataset.src){i.src=i.dataset.src;i.removeAttribute('data-src');i.loading='eager'}i.classList.toggle('on',on)})};
  moodBtns.forEach(function(b){b.onclick=function(){clearInterval(moodAuto);setMood(b.dataset.mood)}});
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){var mi=0,ms=moodBtns.map(function(b){return b.dataset.mood});moodAuto=setInterval(function(){if(document.hidden)return;mi=(mi+1)%ms.length;setMood(ms[mi])},6500)}
}

/* шапка, меню, нижняя панель */
var hdr=$('#hdr'),mbar=$('#mbar'),bform=$('#bform'),ftr=$('#contacts');
function inView(el,m){var r=el.getBoundingClientRect(),h=window.innerHeight;return r.top<h-m&&r.bottom>m}
function onScroll(){var y=window.scrollY||0;hdr.classList.toggle('solid',y>30);if(mbar)mbar.classList.toggle('show',y>window.innerHeight*.5&&!inView(ftr,200))}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
var menu=$('#menu'),burger=$('#burger');
function pageInert(o){[$('main'),ftr,mbar].forEach(function(n){if(n)n.inert=o})}
function menuToggle(o){menu.classList.toggle('open',o);menu.setAttribute('aria-hidden',!o);burger.setAttribute('aria-expanded',o);document.body.classList.toggle('lock',o);pageInert(o);if(o)$('#menuX').focus();else burger.focus()}
burger.onclick=function(){menuToggle(true)};$('#menuX').onclick=function(){menuToggle(false)};
addEventListener('resize',function(){if(innerWidth>1180&&menu.classList.contains('open'))menuToggle(false)});

/* появление блоков */
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:.04});$$('.rv').forEach(function(el){io.observe(el)})}
else $$('.rv').forEach(function(el){el.classList.add('in')});

/* лента отзывов */
var rr=$('#rrail');
if(rr){var rStep=function(d){var c=$('.rev',rr);rr.scrollBy({left:d*(c.offsetWidth+14),behavior:'smooth'})};$('#rPrev').onclick=function(){rStep(-1)};$('#rNext').onclick=function(){rStep(1)}}

/* калькулятор: цена за сутки по периоду прайса; июнь–август и 31 декабря — по запросу */
if(bform){
  var rSel=$('#rSel'),dIn=$('#dIn'),dOut=$('#dOut'),st={ad:2,ch:0},msg='';
  rSel.innerHTML=ROOMS.map(function(o,i){return '<option value="'+i+'">№ '+o.id+' · '+o.s+' — от '+money(Math.min.apply(null,o.r))+'</option>'}).join('');
  var q=/[?&]room=(\d+)/.exec(location.search);
  if(q)ROOMS.forEach(function(o,i){if(o.id===q[1])rSel.value=i});
  var rate=function(o,d){var m=d.getMonth(),day=d.getDate();
    if(m===0)return o.r[day<=13?0:1];if(m<=3)return o.r[1];if(m===4)return o.r[2];if(m<=7)return null;
    if(m===8)return o.r[day<=13?3:4];if(m===9)return o.r[5];if(m===11&&day===31)return null;return o.r[6]};
  var iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
  var parse=function(v){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
  var add=function(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x};
  var ru=function(d){return ('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear()};
  var MON=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
  var short=function(d){return d.getDate()+' '+MON[d.getMonth()]};
  var plural=function(n,a,b,c){var m=n%100,k=n%10;return (m>10&&m<20)?c:k===1?a:(k>1&&k<5)?b:c};
  var today=new Date();today.setHours(0,0,0,0);
  var d0=add(today,7);
  dIn.min=iso(today);dIn.value=iso(d0);dOut.value=iso(add(d0,5));dOut.min=iso(add(d0,1));
  var calc=function(fix){
    var o=ROOMS[+rSel.value]||ROOMS[0];
    var a=parse(dIn.value),b=parse(dOut.value),gh=$('#gHint'),dh=$('#dHint'),rh=$('#rHint');gh.textContent='';dh.textContent='';rh.textContent='';
    if(!a||a<today){a=today;if(fix)dIn.value=iso(a)}
    if(fix)dOut.min=iso(add(a,1));if(!b||b<=a){b=add(a,3);if(fix)dOut.value=iso(b)}
    var nights=Math.round((b-a)/864e5),tot=st.ad+st.ch,sum=0,priced=true;
    for(var i=0;i<nights;i++){var r=rate(o,add(a,i));if(r)sum+=r;else priced=false}
    if(o.pp){priced=false;rh.textContent='В прайсе цена этого номера указана за человека, а не за номер — итог за ваш состав гостей назовут хозяева.'}
    if(o.cap&&tot>o.cap)gh.textContent='Этот номер рассчитан на '+o.cap+' '+plural(o.cap,'гостя','гостей','гостей')+'. Для вашей компании хозяева подберут второй номер или дополнительное место.';
    if(!priced&&!o.pp)dh.textContent='На часть этих дат цены в прайсе не опубликованы (июнь–август и новогодняя ночь). Стоимость назовут хозяева.';
    $$('[data-st]').forEach(function(x){var k=x.dataset.st,d=+x.dataset.d;x.disabled=d<0?(k==='ad'?st.ad<=1:st.ch<=0):(st.ad+st.ch>=12)});
    $('#ad').textContent=st.ad;$('#ch').textContent=st.ch;
    var nt=nights+' '+plural(nights,'ночь','ночи','ночей');
    $('#nightsLbl').textContent=nt;
    var guests=st.ad+' '+plural(st.ad,'взрослый','взрослых','взрослых')+(st.ch?', '+st.ch+' '+plural(st.ch,'ребёнок','ребёнка','детей'):'');
    var pet=$('#pet').checked,car=$('#car').checked,meal=o.meal===2?'завтрак и обед':'завтрак';
    $('#sRoom').innerHTML='<a href="'+o.slug+'.html">№ '+o.id+' · '+o.s+'</a>';
    var yy=a.getFullYear()!==b.getFullYear();$('#sDates').textContent=short(a)+(yy?' '+a.getFullYear():'')+' — '+short(b)+(yy?' '+b.getFullYear():'')+', '+nt;
    $('#sGuests').textContent=guests;
    $('#sMeal').textContent=meal+' в цене';
    $('#sPetRow').hidden=!pet;$('#sCarRow').hidden=!car;
    $('#sTotal').textContent=priced?'от '+money(sum):'По запросу';
    msg='Здравствуйте! Хочу забронировать номер в гостевом доме «Фламинго».\n\n'+
        '• Номер: № '+o.id+' '+o.t+'\n'+
        '• Заезд '+ru(a)+', выезд '+ru(b)+' ('+nt+')\n'+
        '• Гости: '+guests+'\n'+
        (pet?'• С питомцем\n':'')+(car?'• Нужна парковка\n':'')+
        (priced?'\nРасчёт на сайте: от '+money(sum)+' ('+meal+' в цене).\n':'\n')+
        'Подскажите, свободен ли номер и точную стоимость?';
    $('#waBtn').href='https://wa.me/79284004628?text='+encodeURIComponent(msg);
  };
  bform.addEventListener('change',function(e){calc(e.target!==dIn&&e.target!==dOut)});
  dIn.addEventListener('input',function(){calc(false)});dOut.addEventListener('input',function(){calc(false)});dIn.addEventListener('blur',function(){calc(true)});dOut.addEventListener('blur',function(){calc(true)});
  $$('[data-st]').forEach(function(b){b.onclick=function(){var k=b.dataset.st,v=st[k]+ +b.dataset.d;if(v<(k==='ad'?1:0)||st.ad+st.ch+ +b.dataset.d>12)return;st[k]=v;calc(true)}});
  var toast=$('#toast'),tt,say=function(t){toast.textContent=t;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},2600)};
  $('#copyBtn').onclick=function(){
    function fb(){var ta=document.createElement('textarea');ta.value=msg;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();say(ok?'Заявка скопирована — вставьте её в мессенджер':'Не удалось скопировать — отправьте заявку через WhatsApp')}
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(msg).then(function(){say('Заявка скопирована — вставьте её в мессенджер')},fb);else fb()};
  calc(true);
}
})();
