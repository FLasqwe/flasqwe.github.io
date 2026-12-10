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

/* общее для расчётов: цена за номер в сутки по месяцу (май–октябрь).
   В номере до четырёх гостей по одной цене; пятому — дополнительное место за 2 000 ₽ в сутки (в номере не больше одного). */
var RATE={4:4000,5:6000,6:7000,7:8000,8:5000,9:4000},MAXG=24,CAP=4,EXTRA=2000,REF=8000;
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
/* самый выгодный вариант для g гостей: n номеров и e доп. мест. perRoom — цена одного номера за весь срок.
   При равной цене берём больше номеров: так просторнее. */
function plan(g,perRoom,nights){var best=null;
  for(var n=Math.ceil(g/CAP);n>=Math.ceil(g/(CAP+1));n--){var e=Math.max(0,g-CAP*n),t=n*perRoom+e*EXTRA*nights;if(!best||t<best.t)best={n:n,e:e,t:t}}
  return best}
function roomsTxt(n){return n+NB+plural(n,'номер','номера','номеров')}
function extrasTxt(e){return e===1?'доп.'+NB+'место':e+NB+'доп.'+NB+plural(e,'место','места','мест')}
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
  function g(){return pk?Math.min(MAXG,Math.max(1,+pk.value||1)):CAP}
  function draw(quiet){var r=plan(g(),+sel.dataset.p,1),p=r.t;
    pkRooms.textContent=r.e?(r.n===1?'Один номер и дополнительное место':ROOMS[r.n]+', плюс '+(r.e===1?'дополнительное место':extrasTxt(r.e))):ROOMS[r.n];
    seM.textContent=(r.n>1?roomsTxt(r.n):'Номер')+(r.e?' и '+extrasTxt(r.e):'')+' в'+NB+sel.dataset.in+', за сутки';
    if(quiet){seP.textContent=money(p);seW.textContent=money(p*7)}else{tween(seP,cur,p);tween(seW,cur*7,p*7)}cur=p}
  function pick(b,quiet){sel=b;sbs.forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw(quiet)}
  function guests(quiet){var n=g();
    pk.style.setProperty('--p',((n-1)/(MAXG-1)*100)+'%');pkOut.textContent=n;pk.setAttribute('aria-valuetext',n+' '+plural(n,'гость','гостя','гостей'));
    if(go)go.href='bron.html?g='+n+'#bform';draw(quiet)}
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
    var n=nightsOf(a,b),s=stay(a,n),r=plan(g,s.priced?s.sum:n*REF,n),tot=r.t;
    $('#qG').textContent=g;$('#qGv').value=g;
    $$('[data-q]',q).forEach(function(x){x.disabled=+x.dataset.q<0?g<=1:g>=MAXG});
    $('#qN').textContent=n+NB+plural(n,'ночь','ночи','ночей')+(r.n>1||r.e?', '+roomsTxt(r.n)+(r.e?' + '+extrasTxt(r.e):''):'');
    if(!s.priced){$('#qT')._tw=($('#qT')._tw||0)+1;$('#qT').textContent='по запросу';last=null}
    else{if(last==null)$('#qT').textContent=money(tot);else tween($('#qT'),last,tot);last=tot}
    return {a:a,b:b};
  }
  [qIn,qOut].forEach(function(i){i.addEventListener('input',function(){calc(false)});i.addEventListener('blur',function(){calc(true)});i.addEventListener('change',function(){calc(false)})});
  $$('[data-q]',q).forEach(function(b){b.onclick=function(){var v=g+ +b.dataset.q;if(v<1||v>MAXG)return;g=v;calc(true)}});
  q.addEventListener('submit',function(e){e.preventDefault();var r=calc(true);location.href='bron.html?in='+iso(r.a)+'&out='+iso(r.b)+'&g='+g+'#bform'});
  calc(true);
})();

/* «живые фото»: короткие ролики без звука играют по кругу, только пока видны на экране */
(function(){
  var cl=$$('video.clip');if(!cl.length)return;
  function go(v){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){})}
  cl.forEach(function(v){var from=+v.dataset.from||0,b=v.parentNode.querySelector('.clip-b'),name=b?b.dataset.n:'';
    v.addEventListener('ended',function(){v.currentTime=from;go(v)});
    v.addEventListener('loadedmetadata',function(){if(from&&v.currentTime<from)v.currentTime=from});
    if(!b)return;
    function sync(){var off=v.paused;b.classList.toggle('off',off);b.setAttribute('aria-label',(off?'Включить видео «':'Остановить видео «')+name+'»')}
    v.addEventListener('play',sync);v.addEventListener('pause',sync);sync();
    b.onclick=function(){if(v.paused){v._user='on';go(v)}else{v._user='off';v.pause()}}});
  if(!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(en){var v=en.target;
    if(en.isIntersecting){if(v._user==='on'||(!CALM&&v._user!=='off'))go(v)}else v.pause()})},{threshold:.35});
  cl.forEach(function(v){io.observe(v)});
})();

/* номера: вкладки «Номер 1…6», у каждого свои фото */
(function(){
  var tl=$('.rtabs');if(!tl)return;
  var tabs=$$('[role=tab]',tl);
  function sel(k,focus){
    tabs.forEach(function(t,n){var on=n===k,pn=$('#'+t.getAttribute('aria-controls'));t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;pn.hidden=!on;
      if(on){var r=$('.hgal-rail',pn);if(r){r.scrollLeft=0;r.dispatchEvent(new Event('scroll'))}}});
    if(focus)tabs[k].focus()}
  tabs.forEach(function(t,n){t.onclick=function(){sel(n);if(history.replaceState)history.replaceState(null,'','#'+t.getAttribute('aria-controls'))}});
  tl.addEventListener('keydown',function(e){var k=tabs.indexOf(document.activeElement);if(k<0)return;
    var m={ArrowRight:k+1,ArrowLeft:k-1,Home:0,End:tabs.length-1}[e.key];if(m==null)return;e.preventDefault();sel((m+tabs.length)%tabs.length,true)});
  function fromHash(){var h=/^#nomer-(\d)$/.exec(location.hash);if(h&&tabs[h[1]-1]){sel(h[1]-1);$('#nomer').scrollIntoView()}}
  fromHash();window.addEventListener('hashchange',fromHash);
})();

/* прогулка от первого лица: по «Вперёд» видео идёт до следующей остановки и останавливается */
$$('.walk').forEach(function(w){
  var v=$('video',w),img=$('.walk-img',w),S=JSON.parse(w.dataset.stops),END=+w.dataset.end,L=S.length-1,
      cap=$('.walk-cap b',w),sub=$('.walk-cap span',w),cnt=$('.walk-n',w),go=$('.walk-go',w),gt=$('.walk-t',go),bar=$('.walk-bar i',w),
      btns=$$('.walk-steps button',w),list=$('.walk-steps',w),all=$('.walk-all',w),re=$('.walk-re',w);
  var i=0,dest=0,target=0,mode='idle',toEnd=false,raf=0,broken=false,stuck=0,want=null;   // mode: idle | go | pause
  /* перемотка: пока у ролика нет данных, запоминаем время и перематываем, когда они придут */
  function seek(t){want=t;if(v.readyState>=1){try{v.currentTime=t}catch(e){}want=null}}
  function plain(s){return s.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ')}
  function setCap(h,p){cap.innerHTML=h;sub.innerHTML=p}
  function setBar(t){bar.style.transform='scaleX('+Math.max(0,Math.min(1,t/END))+')'}
  function mark(k){
    btns.forEach(function(b,n){b.setAttribute('aria-current',n===k?'step':'false');b.classList.toggle('done',n<k)});
    cnt.textContent=(k+1)+' из '+S.length;
    var li=btns[k]&&btns[k].parentNode;
    if(li&&list.scrollWidth>list.clientWidth+4)list.scrollTo({left:li.offsetLeft-(list.clientWidth-li.offsetWidth)/2,behavior:CALM?'auto':'smooth'})}
  function label(){var t,l;
    if(mode==='go'){t='Пауза';l='Пауза'}else if(mode==='pause'){t='Дальше';l='Продолжить'}
    else if(i>=L){t='Ещё раз';l='Пройти ещё раз'}else{t='Вперёд';l='Вперёд: '+plain(S[i+1].h)}
    gt.textContent=t;go.setAttribute('aria-label',l);
    w.classList.toggle('moving',mode==='go');w.classList.toggle('paused',mode==='pause');w.classList.toggle('end',mode==='idle'&&i>=L)}
  function arrive(k){cancelAnimationFrame(raf);clearTimeout(stuck);mode='idle';i=k;img.src=S[k].img;w.classList.remove('live');setCap(S[k].h,S[k].p);mark(k);setBar(S[k].t);label()}
  function tick(){var t=v.currentTime;setBar(t);
    if(toEnd){var k=0;for(var n=0;n<=L;n++)if(S[n].t<=t+.05)k=n;if(k!==i){i=k;setCap(S[k].h,S[k].p);mark(k)}}
    if(want==null&&(t>=target-.04||v.ended)){v.pause();arrive(dest);return}
    raf=requestAnimationFrame(tick)}
  function run(){mode='go';label();
    if(broken){arrive(dest);return}
    v.preload='auto';var p;try{p=v.play()}catch(e){p=null}
    cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
    if(p&&p.catch)p.catch(function(e){if(e&&e.name==='AbortError')return;broken=true;if(mode==='go')arrive(dest)});
    /* видео долго не грузится (медленная связь) — показываем следующую остановку картинкой, а в следующий раз попробуем снова */
    clearTimeout(stuck);stuck=setTimeout(function(){if(mode==='go'&&!w.classList.contains('live')){v.pause();arrive(dest)}},9000)}
  function start(k,end){
    dest=k;toEnd=end;target=end?END:S[k].t;
    var pre=new Image();pre.src=S[k].img;
    if(want!=null||Math.abs(v.currentTime-S[i].t)>.25)seek(S[i].t);
    if(!end)setCap(S[k].h,'Идём…');
    run()}
  function jump(k){cancelAnimationFrame(raf);clearTimeout(stuck);v.pause();w.classList.remove('buf');seek(S[k].t);arrive(k)}
  v.addEventListener('loadedmetadata',function(){if(want!=null)seek(want)});
  v.addEventListener('playing',function(){w.classList.remove('buf');if(mode==='go'){clearTimeout(stuck);w.classList.add('live')}});
  v.addEventListener('waiting',function(){if(mode==='go')w.classList.add('buf')});
  v.addEventListener('error',function(){broken=true;if(mode!=='idle')arrive(dest)});
  go.onclick=function(){
    if(mode==='go'){v.pause();cancelAnimationFrame(raf);clearTimeout(stuck);w.classList.remove('buf');mode='pause';label();return}
    if(mode==='pause'){run();return}
    if(i>=L){jump(0);return}
    start(i+1,false)};
  all.onclick=function(){if(mode==='go'&&toEnd)return;if(i>=L&&mode!=='pause')jump(0);dest=L;toEnd=true;target=END;run()};
  re.onclick=function(){jump(0)};
  btns.forEach(function(b,n){b.onclick=function(){jump(n)}});
  /* заранее подгружаем начало ролика, когда прогулка рядом с экраном */
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){if(v.preload==='none')v.preload='metadata';io.disconnect()}},{rootMargin:'300px'});io.observe(w)}
  label();
});

/* калькулятор на странице бронирования */
var dIn=$('#dIn'),dOut=$('#dOut');
if(!dIn)return;
var st={ad:2,ch:0};
dIn.min=iso(today);dIn.value=iso(d0);dOut.value=iso(add(d0,5));dOut.min=iso(add(d0,1));
/* даты, число гостей и кровать из других страниц */
(function(){
  var m=/[?&]in=([\d-]+)/.exec(location.search),o=/[?&]out=([\d-]+)/.exec(location.search),gg=/[?&]g=(\d+)/.exec(location.search),bb=/[?&]b=(double|twin)/.exec(location.search);
  var a=m&&parse(m[1]),b=o&&parse(o[1]);
  if(a&&b&&a>=today&&b>a&&nightsOf(a,b)<=365){dIn.value=iso(a);dOut.value=iso(b);dOut.min=iso(add(a,1))}
  if(gg){var n=+gg[1];if(n>=1&&n<=MAXG)st.ad=n}
  if(bb){var r=$('input[name=bed][data-b='+bb[1]+']');if(r)r.checked=true}
})();
var msg='',lastTotal=null,sTotal=$('#sTotal');
sTotal.addEventListener('animationend',function(){sTotal.classList.remove('bump')});
function calc(fix){
  var a=parse(dIn.value),b=parse(dOut.value),gh=$('#gHint'),dh=$('#dHint');gh.textContent='';dh.textContent='';
  if(!a||a<today){a=today;if(fix)dIn.value=iso(a)}
  if(fix)dOut.min=iso(add(a,1));if(!b||b<=a){b=add(a,3);if(fix)dOut.value=iso(b)}
  var nights=nightsOf(a,b),tot=st.ad+st.ch,s=stay(a,nights),priced=s.priced,r=plan(tot,priced?s.sum:nights*REF,nights),n=r.n,e=r.e;
  if(e)gh.textContent='В номере четыре места, для пятого гостя ставим дополнительное: плюс 2'+NB+'000'+NB+'₽ в сутки. Самый выгодный вариант для вас: '+(n===1?'один номер и доп.'+NB+'место':roomsTxt(n)+' и '+extrasTxt(e))+'.';
  else if(n>1)gh.textContent='В номере до четырёх гостей, поэтому для вашей компании посчитано '+roomsTxt(n)+(n===2?'. Это коттедж целиком.':'.');
  if(!priced)dh.textContent='На эти даты в прайсе цен нет: он действует с мая по октябрь. Стоимость подскажем по телефону.';
  else if(nights<3)dh.textContent='Минимальный срок проживания — трое суток. При необходимости согласуйте по телефону.';
  $$('[data-st]').forEach(function(x){var k=x.dataset.st,d=+x.dataset.d;x.disabled=d<0?(k==='ad'?st.ad<=1:st.ch<=0):(st.ad+st.ch>=MAXG)});
  $('#ad').textContent=st.ad;$('#ch').textContent=st.ch;
  var nt=nights+NB+plural(nights,'ночь','ночи','ночей');
  $('#nightsLbl').textContent=nt;
  var guests=st.ad+' '+plural(st.ad,'взрослый','взрослых','взрослых')+(st.ch?', '+st.ch+' '+plural(st.ch,'ребёнок','ребёнка','детей'):'');
  var acts=$$('input[name=act]:checked').map(function(i){return i.value}),pet=$('#pet').checked,bed=$('input[name=bed]:checked').value;
  var ex=e*EXTRA*nights,total=s.sum*n+ex,r0=RATE[a.getMonth()],pre=priced&&r0?r0*n+e*EXTRA:0;
  $('#sDates').textContent=short(a)+' — '+short(b)+', '+nt;
  $('#sGuests').textContent=guests;
  $('#sRooms').textContent=n+(n===2?' (коттедж целиком)':'');
  $('#sStay').textContent=priced?money(s.sum)+(n>1?' × '+n:''):'по запросу';
  $('#sExRow').hidden=!e;$('#sExL').textContent=e===1?'Доп. место':'Доп. места, '+e;$('#sEx').textContent=priced?money(ex):'по запросу';
  $('#sActRow').hidden=!acts.length;$('#sAct').textContent=acts.join(', ');
  $('#sPetRow').hidden=!pet;
  var totalText=priced?money(total):'По запросу';
  if(lastTotal!==null&&lastTotal!==totalText&&!CALM){sTotal.classList.remove('bump');void sTotal.offsetWidth;sTotal.classList.add('bump')}
  sTotal.textContent=totalText;lastTotal=totalText;
  $('#sPre').textContent=pre?money(pre):'по запросу';
  function sp(x){return x.replace(/ /g,' ')}
  msg='Здравствуйте! Хочу забронировать отдых на базе «Сириус».\n\n'+
      '• Заезд '+ru(a)+', выезд '+ru(b)+' ('+sp(nt)+')\n'+
      '• Гости: '+guests+'\n'+
      '• Номеров: '+n+(n===2?' (коттедж целиком)':'')+(e?', доп. мест: '+e:'')+', в спальне — '+bed+'\n'+
      (pet?'• С питомцем\n':'')+
      (acts.length?'• Интересны экскурсии: '+acts.join(', ')+'\n':'')+
      (priced?'\nРасчёт на сайте: '+sp(money(total))+', предоплата — '+sp(money(pre))+'.\n':'\n')+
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
