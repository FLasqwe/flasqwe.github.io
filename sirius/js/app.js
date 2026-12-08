(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var NB=' ';

/* блоки ниже первого экрана появляются при прокрутке */
(function(){
  if(CALM||!('IntersectionObserver' in window))return;
  var vh=window.innerHeight,list=$$('.sec-h,.duo>*,.way,.mini,.trip,.rev,.steps3>li,.faq>details,.ask-in,.route,.wide,.season,.pcard,.notebox,.feat,.day-it,.hosts>*').filter(function(e){return !e.closest('.rv')&&e.getBoundingClientRect().top>vh});
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;var e=en.target;io.unobserve(e);e.classList.add('in');
    setTimeout(function(){e.classList.remove('rv','in');e.style.removeProperty('--d')},1100)})},{rootMargin:'0px 0px -6% 0px'});
  list.forEach(function(e){var k=0,p=e.previousElementSibling;while(p&&k<4){k++;p=p.previousElementSibling}
    if(k&&/way|mini|trip|steps3|faq/.test(e.className+' '+e.parentNode.className))e.style.setProperty('--d',k*70+'ms');
    e.classList.add('rv');io.observe(e)});
})();

/* шапка: тень после начала прокрутки */
var hdr=$('#hdr');
function onScroll(){hdr.classList.toggle('scrolled',window.scrollY>8)}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* меню на телефоне */
var menu=$('#menu'),burger=$('#burger'),scrim=$('#scrim');
function pageInert(o){[$('main'),$('.ftr'),$('#mbar'),$('#dock')].forEach(function(n){if(n)n.inert=o})}
function menuToggle(o,keep){menu.classList.toggle('open',o);scrim.classList.toggle('on',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Закрыть меню':'Открыть меню');document.body.classList.toggle('lock',o);pageInert(o);if(!o&&!keep)burger.focus()}
burger.onclick=function(){menuToggle(!menu.classList.contains('open'))};
scrim.onclick=function(){menuToggle(false,true)};
$$('a',menu).forEach(function(a){a.addEventListener('click',function(){menuToggle(false,true)})});
addEventListener('resize',function(){if(innerWidth>1120&&menu.classList.contains('open'))menuToggle(false,true)});

/* просмотр фотографий */
var lb=$('#lb'),lbImg=$('#lbImg'),lbCap=$('#lbCap'),lbCnt=$('#lbCnt'),lbSet=[],lbI=0,lbRet=null;
function lbShow(){var b=lbSet[lbI];lbImg.classList.remove('z');void lbImg.offsetWidth;lbImg.classList.add('z');
  lbImg.src=b.dataset.full;lbImg.alt=b.dataset.cap||'';lbCap.textContent=b.dataset.cap||'';lbCnt.textContent=(lbI+1)+' из '+lbSet.length;
  var n=lbSet[(lbI+1)%lbSet.length];if(n&&n!==b){var pre=new Image();pre.src=n.dataset.full}
  $('#lbP').hidden=$('#lbN').hidden=lbSet.length<2}
function lbOpen(b){var box=b.closest('[data-set]')||$('main');lbSet=$$('button[data-full]',box).filter(function(x){return !x.closest('[hidden]')});lbI=Math.max(0,lbSet.indexOf(b));lbRet=b;lbShow();lb.classList.add('open');document.body.classList.add('lock');$('#lbX').focus()}
function lbClose(){lb.classList.remove('open');document.body.classList.remove('lock');lbImg.removeAttribute('src');if(lbRet&&lbRet.focus)lbRet.focus()}
function lbGo(d){lbI=(lbI+d+lbSet.length)%lbSet.length;lbShow()}
document.addEventListener('click',function(e){var b=e.target.closest('button[data-full]');if(b)lbOpen(b)});
$('#lbX').onclick=lbClose;$('#lbP').onclick=function(){lbGo(-1)};$('#lbN').onclick=function(){lbGo(1)};
lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lb-stage'))lbClose()});
document.addEventListener('keydown',function(e){
  if(lb.classList.contains('open')){if(e.key==='Escape')lbClose();else if(e.key==='ArrowLeft')lbGo(-1);else if(e.key==='ArrowRight')lbGo(1);
    else if(e.key==='Tab'){var f=[$('#lbX'),$('#lbP'),$('#lbN')].filter(function(x){return !x.hidden}),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}}
  else if(e.key==='Escape'&&menu.classList.contains('open'))menuToggle(false)});
var tx=null;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){if(tx==null)return;var dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)lbGo(dx<0?1:-1);tx=null},{passive:true});

/* фильтр галереи */
var gg=$('#ggrid');
if(gg)$$('.gfilter button').forEach(function(b){b.onclick=function(){$$('.gfilter button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
  var f=b.dataset.f;$$('figure',gg).forEach(function(x){x.hidden=!(f==='all'||x.dataset.c===f)})}});

/* фото номера: листание */
$$('.hgal').forEach(function(g){
  var rail=$('.hgal-rail',g),cnt=$('.hgal-cnt',g),p=$('.arr.p',g),n=$('.arr.n',g),tb=$$('.hthumbs button',g.parentNode),len=rail.children.length;
  function cur(){return Math.round(rail.scrollLeft/(rail.clientWidth||1))}
  function upd(){var c=cur();cnt.textContent=(c+1)+' из '+len;p.disabled=c<=0;n.disabled=c>=len-1;tb.forEach(function(b,i){b.setAttribute('aria-current',i===c)})}
  function to(i){rail.scrollTo({left:i*rail.clientWidth,behavior:CALM?'auto':'smooth'})}
  p.onclick=function(){to(cur()-1)};n.onclick=function(){to(cur()+1)};
  rail.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});upd();
  tb.forEach(function(b,i){b.onclick=function(){to(i)}});
});

/* обложка главной: три фото, переключаются сами и по кнопкам */
(function(){
  var sl=$$('.hero-slides img'),tabs=$$('#heroTabs button'),card=$('.hero');
  if(sl.length<2||!card)return;
  var i=0,timer=null,auto=!CALM,held=false;
  function show(k){i=(k+sl.length)%sl.length;sl.forEach(function(s,n){s.classList.toggle('on',n===i)});tabs.forEach(function(b,n){b.setAttribute('aria-pressed',n===i)})}
  function stop(){clearInterval(timer);timer=null}
  function play(){stop();if(auto&&!held)timer=setInterval(function(){if(!document.hidden)show(i+1)},6000)}
  tabs.forEach(function(b,n){b.onclick=function(){auto=false;stop();show(n)}});
  card.addEventListener('mouseenter',function(){held=true;stop()});card.addEventListener('mouseleave',function(){held=false;play()});
  card.addEventListener('focusin',function(){held=true;stop()});card.addEventListener('focusout',function(){held=false;play()});
  play();
})();

/* значки связи сбоку: там, где сбоку нет свободного поля, появляются после первого экрана, чтобы не закрывать форму */
(function(){
  var d=$('#dock'),q=$('#quick');if(!d)return;
  function upd(){d.classList.toggle('show',innerWidth>=1400||!q||q.getBoundingClientRect().bottom<innerHeight-d.offsetHeight-44)}
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
})();

/* длинные отзывы: свернуть и раскрыть */
$$('.rev.long').forEach(function(r){
  var b=$('.rbody',r),m=$('.rmore',r);
  if(b.scrollHeight<=b.clientHeight+110){r.classList.remove('long');return}
  m.onclick=function(){var o=!r.classList.contains('open');b.style.setProperty('--full',b.scrollHeight+'px');r.classList.toggle('open',o);m.setAttribute('aria-expanded',o);m.textContent=o?'Свернуть':'Читать целиком'};
});

/* общее для расчётов: цена за номер в сутки по месяцу (май–октябрь), номер — до 4 гостей */
var RATE={4:4000,5:6000,6:7000,7:8000,8:5000,9:4000},MAXG=24;
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function parse(v){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');if(!m)return null;var d=new Date(+m[1],+m[2]-1,+m[3]);return d.getMonth()===+m[2]-1?d:null}
function add(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
function ru(d){return ('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear()}
var MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function short(d){return d.getDate()+NB+MON[d.getMonth()]}
function plural(n,a,b,c){var m=n%100,k=n%10;return (m>10&&m<20)?c:k===1?a:(k>1&&k<5)?b:c}
function money(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,NB)+NB+'₽'}
function nightsOf(a,b){return Math.round((b-a)/864e5)}
function stay(a,nights){var sum=0,ok=true;for(var i=0;i<nights;i++){var r=RATE[add(a,i).getMonth()];if(r)sum+=r;else ok=false}return {sum:sum,priced:ok}}
var today=new Date();today.setHours(0,0,0,0);
/* по умолчанию — ближайший сезон: через неделю, если она попадает в май–октябрь, иначе 10 июня */
var d0=add(today,7);
if(!(d0.getMonth() in RATE)||!(add(d0,5).getMonth() in RATE)){var y=today.getFullYear();d0=new Date(y,5,10);if(d0<=today)d0=new Date(y+1,5,10)}
/* число плавно «докручивается» до нового значения */
function tween(el,from,to){
  var id=el._tw=(el._tw||0)+1;
  if(CALM||from===to||!window.requestAnimationFrame){el.textContent=money(to);return}
  var t0=null;requestAnimationFrame(function f(t){if(el._tw!==id)return;if(t0==null)t0=t;var k=Math.min(1,(t-t0)/420);k=1-Math.pow(1-k,3);
    el.textContent=money(k<1?Math.round((from+(to-from)*k)/100)*100:to);if(k<1)requestAnimationFrame(f)});
}

/* подбор: ползунок гостей и график цен по месяцам */
(function(){
  var se=$('#season');if(!se)return;
  var sbs=$$('.sb',se),seP=$('#seP'),seW=$('#seW'),seM=$('#seM'),pk=$('#pkG'),pkOut=$('#pkOut'),pkRooms=$('#pkRooms'),go=$('a.btn',se),cur=0,sel=null;
  var ROOMS=['','Хватит одного номера','Два номера — это коттедж целиком','Три номера: коттедж и ещё один номер','Четыре номера — два коттеджа','Пять номеров: два коттеджа и ещё один номер','Шесть номеров — вся база'];
  function rooms(){return pk?Math.ceil(Math.min(MAXG,Math.max(1,+pk.value||1))/4):1}
  function draw(quiet){var n=rooms(),p=+sel.dataset.p*n;
    seM.textContent=(n>1?n+NB+plural(n,'номер','номера','номеров'):'Номер')+' в'+NB+sel.dataset.in+', за сутки';
    if(quiet){seP.textContent=money(p);seW.textContent=money(p*7)}else{tween(seP,cur,p);tween(seW,cur*7,p*7)}cur=p}
  function pick(b,quiet){sel=b;sbs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw(quiet)}
  function guests(quiet){var g=Math.min(MAXG,Math.max(1,+pk.value||1));
    pk.style.setProperty('--p',((g-1)/(MAXG-1)*100)+'%');pkOut.textContent=g;pk.setAttribute('aria-valuetext',g+' '+plural(g,'гость','гостя','гостей'));
    pkRooms.textContent=ROOMS[rooms()];if(go)go.href='bron.html?g='+g+'#bform';draw(quiet)}
  sbs.forEach(function(b){b.onclick=function(){pick(b)}});
  sel=sbs.filter(function(b){return +b.dataset.m===today.getMonth()})[0]||sbs.filter(function(b){return b.getAttribute('aria-pressed')==='true'})[0]||sbs[0];
  pick(sel,true);
  if(pk){pk.addEventListener('input',function(){guests()});guests(true)}
})();

/* быстрый расчёт на главной → страница бронирования с теми же датами */
(function(){
  var q=$('#quick');if(!q)return;
  var qIn=$('#qIn'),qOut=$('#qOut'),g=2,last=null;
  qIn.min=iso(today);qIn.value=iso(d0);qOut.value=iso(add(d0,5));qOut.min=iso(add(d0,1));
  function calc(fix){
    var a=parse(qIn.value),b=parse(qOut.value);
    if(!a||a<today){a=today;if(fix)qIn.value=iso(a)}
    if(fix)qOut.min=iso(add(a,1));if(!b||b<=a){b=add(a,3);if(fix)qOut.value=iso(b)}
    var n=nightsOf(a,b),rooms=Math.ceil(g/4),s=stay(a,n),tot=s.sum*rooms;
    $('#qG').textContent=g;$('#qGv').value=g;
    $$('[data-q]',q).forEach(function(x){x.disabled=+x.dataset.q<0?g<=1:g>=MAXG});
    $('#qN').textContent=n+NB+plural(n,'ночь','ночи','ночей')+(rooms>1?', '+rooms+NB+plural(rooms,'номер','номера','номеров'):'');
    if(!s.priced){$('#qT')._tw=($('#qT')._tw||0)+1;$('#qT').textContent='по запросу';last=null}
    else{if(last==null)$('#qT').textContent=money(tot);else tween($('#qT'),last,tot);last=tot}
    return {a:a,b:b};
  }
  [qIn,qOut].forEach(function(i){i.addEventListener('input',function(){calc(false)});i.addEventListener('blur',function(){calc(true)});i.addEventListener('change',function(){calc(false)})});
  $$('[data-q]',q).forEach(function(b){b.onclick=function(){var v=g+ +b.dataset.q;if(v<1||v>MAXG)return;g=v;calc(true)}});
  q.addEventListener('submit',function(e){e.preventDefault();var r=calc(true);location.href='bron.html?in='+iso(r.a)+'&out='+iso(r.b)+'&g='+g+'#bform'});
  calc(true);
})();

/* калькулятор на странице бронирования */
var dIn=$('#dIn'),dOut=$('#dOut');
if(!dIn)return;
var st={ad:2,ch:0};
dIn.min=iso(today);dIn.value=iso(d0);dOut.value=iso(add(d0,5));dOut.min=iso(add(d0,1));
/* даты и число гостей из быстрого расчёта на главной */
(function(){
  var m=/[?&]in=([\d-]+)/.exec(location.search),o=/[?&]out=([\d-]+)/.exec(location.search),gg=/[?&]g=(\d+)/.exec(location.search);
  var a=m&&parse(m[1]),b=o&&parse(o[1]);
  if(a&&b&&a>=today&&b>a&&nightsOf(a,b)<=365){dIn.value=iso(a);dOut.value=iso(b);dOut.min=iso(add(a,1))}
  if(gg){var n=+gg[1];if(n>=1&&n<=MAXG)st.ad=n}
})();
var msg='',lastTotal=null,sTotal=$('#sTotal');
sTotal.addEventListener('animationend',function(){sTotal.classList.remove('bump')});
function calc(fix){
  var a=parse(dIn.value),b=parse(dOut.value),gh=$('#gHint'),dh=$('#dHint');gh.textContent='';dh.textContent='';
  if(!a||a<today){a=today;if(fix)dIn.value=iso(a)}
  if(fix)dOut.min=iso(add(a,1));if(!b||b<=a){b=add(a,3);if(fix)dOut.value=iso(b)}
  var nights=nightsOf(a,b),tot=st.ad+st.ch,rooms=Math.ceil(tot/4);
  var s=stay(a,nights),sum=s.sum,priced=s.priced;
  if(rooms>1)gh.textContent='В номере четыре места, поэтому для вашей компании посчитано '+rooms+' '+plural(rooms,'номер','номера','номеров')+'.'+(rooms===2?' Это коттедж целиком.':'');
  if(!priced)dh.textContent='На эти даты цен в прайсе нет: он действует с мая по октябрь. Стоимость скажут хозяева.';
  else if(nights<3)dh.textContent='В объявлениях базы указан минимальный срок — трое суток. Про короткий заезд спросите у хозяев.';
  $$('[data-st]').forEach(function(x){var k=x.dataset.st,d=+x.dataset.d;x.disabled=d<0?(k==='ad'?st.ad<=1:st.ch<=0):(st.ad+st.ch>=MAXG)});
  $('#ad').textContent=st.ad;$('#ch').textContent=st.ch;
  var nt=nights+' '+plural(nights,'ночь','ночи','ночей');
  $('#nightsLbl').textContent=nt;
  var guests=st.ad+' '+plural(st.ad,'взрослый','взрослых','взрослых')+(st.ch?', '+st.ch+' '+plural(st.ch,'ребёнок','ребёнка','детей'):'');
  var acts=$$('input[name=act]:checked').map(function(i){return i.value}),pet=$('#pet').checked,bed=$('input[name=bed]:checked').value;
  var total=sum*rooms;
  $('#sDates').textContent=short(a)+' — '+short(b)+', '+nt;
  $('#sGuests').textContent=guests;
  $('#sRooms').textContent=rooms+(rooms===2?' (коттедж целиком)':'');
  $('#sStay').textContent=priced?money(sum)+(rooms>1?' × '+rooms:''):'по запросу';
  $('#sActRow').hidden=!acts.length;$('#sAct').textContent=acts.join(', ');
  $('#sPetRow').hidden=!pet;
  var totalText=priced?money(total):'По запросу';
  if(lastTotal!==null&&lastTotal!==totalText&&!CALM){sTotal.classList.remove('bump');void sTotal.offsetWidth;sTotal.classList.add('bump')}
  sTotal.textContent=totalText;lastTotal=totalText;
  msg='Здравствуйте! Хочу забронировать отдых на базе «Сириус».\n\n'+
      '• Заезд '+ru(a)+', выезд '+ru(b)+' ('+nt+')\n'+
      '• Гости: '+guests+'\n'+
      '• Номеров: '+rooms+(rooms===2?' (коттедж целиком)':'')+', в спальне — '+bed+'\n'+
      (pet?'• С питомцем\n':'')+
      (acts.length?'• Интересны экскурсии: '+acts.join(', ')+'\n':'')+
      (priced?'\nРасчёт на сайте: '+money(total).replace(/ /g,' ')+'.\n':'\n')+
      'Подскажите, свободны ли даты и точную стоимость?';
  $('#waBtn').href='https://wa.me/79280358882?text='+encodeURIComponent(msg);
}
$('#bform').addEventListener('change',function(e){calc(e.target!==dIn&&e.target!==dOut)});
dIn.addEventListener('input',function(){calc(false)});dOut.addEventListener('input',function(){calc(false)});
dIn.addEventListener('blur',function(){calc(true)});dOut.addEventListener('blur',function(){calc(true)});
$$('[data-st]').forEach(function(b){b.onclick=function(){var k=b.dataset.st,v=st[k]+ +b.dataset.d;if(v<(k==='ad'?1:0)||st.ad+st.ch+ +b.dataset.d>MAXG)return;st[k]=v;calc(true)}});
var toast=$('#toast'),tt;
function say(t){toast.textContent=t;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},2600)}
$('#copyBtn').onclick=function(){
  function fb(){var ta=document.createElement('textarea');ta.value=msg;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();say(ok?'Заявка скопирована — вставьте её в мессенджер':'Не получилось скопировать — отправьте заявку через WhatsApp')}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(msg).then(function(){say('Заявка скопирована — вставьте её в мессенджер')},fb);else fb()};
calc(true);
})();
