(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

/* меню на телефоне */
var menu=$('#menu'),burger=$('#burger');
function pageInert(o){[$('main'),$('.ftr'),$('#mbar')].forEach(function(n){if(n)n.inert=o})}
function menuToggle(o,keep){menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Закрыть меню':'Открыть меню');document.body.classList.toggle('lock',o);pageInert(o);if(!o&&!keep)burger.focus()}
burger.onclick=function(){menuToggle(!menu.classList.contains('open'))};
$$('a',menu).forEach(function(a){a.addEventListener('click',function(){menuToggle(false,true)})});
addEventListener('resize',function(){if(innerWidth>900&&menu.classList.contains('open'))menuToggle(false,true)});

/* просмотр фотографий */
var lb=$('#lb'),lbImg=$('#lbImg'),lbCap=$('#lbCap'),lbCnt=$('#lbCnt'),lbSet=[],lbI=0,lbRet=null;
function lbShow(){var b=lbSet[lbI];lbImg.src=b.dataset.full;lbImg.alt=b.dataset.cap||'';lbCap.textContent=b.dataset.cap||'';lbCnt.textContent=(lbI+1)+' из '+lbSet.length;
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
  function to(i){rail.scrollTo({left:i*rail.clientWidth,behavior:'smooth'})}
  p.onclick=function(){to(cur()-1)};n.onclick=function(){to(cur()+1)};
  rail.addEventListener('scroll',function(){requestAnimationFrame(upd)},{passive:true});upd();
  tb.forEach(function(b,i){b.onclick=function(){to(i)}});
});

/* калькулятор: цена за номер в сутки по месяцу (май–октябрь), номер — до 4 гостей */
var dIn=$('#dIn'),dOut=$('#dOut');
if(!dIn)return;
var RATE={4:4000,5:6000,6:7000,7:8000,8:5000,9:4000};
var st={ad:2,ch:0};
function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function parse(v){var m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null}
function add(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
function ru(d){return ('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear()}
var MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function short(d){return d.getDate()+' '+MON[d.getMonth()]}
function plural(n,a,b,c){var m=n%100,k=n%10;return (m>10&&m<20)?c:k===1?a:(k>1&&k<5)?b:c}
function money(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽'}
var today=new Date();today.setHours(0,0,0,0);
/* по умолчанию — ближайший сезон: через неделю, если она попадает в май–октябрь, иначе 10 июня */
var d0=add(today,7);
if(!(d0.getMonth() in RATE)||!(add(d0,5).getMonth() in RATE)){var y=today.getFullYear();d0=new Date(y,5,10);if(d0<=today)d0=new Date(y+1,5,10)}
dIn.min=iso(today);dIn.value=iso(d0);dOut.value=iso(add(d0,5));dOut.min=iso(add(d0,1));
var msg='';
function calc(fix){
  var a=parse(dIn.value),b=parse(dOut.value),gh=$('#gHint'),dh=$('#dHint');gh.textContent='';dh.textContent='';
  if(!a||a<today){a=today;if(fix)dIn.value=iso(a)}
  if(fix)dOut.min=iso(add(a,1));if(!b||b<=a){b=add(a,3);if(fix)dOut.value=iso(b)}
  var nights=Math.round((b-a)/864e5),tot=st.ad+st.ch,rooms=Math.ceil(tot/4);
  var sum=0,priced=true;
  for(var i=0;i<nights;i++){var r=RATE[add(a,i).getMonth()];if(r)sum+=r;else priced=false}
  if(rooms>1)gh.textContent='В номере четыре места, поэтому для вашей компании посчитано '+rooms+' '+plural(rooms,'номер','номера','номеров')+'.'+(rooms===2?' Это коттедж целиком.':'');
  if(!priced)dh.textContent='На эти даты цен в прайсе нет: он действует с мая по октябрь. Стоимость скажут хозяева.';
  else if(nights<3)dh.textContent='В объявлениях базы указан минимальный срок — трое суток. Про короткий заезд спросите у хозяев.';
  $$('[data-st]').forEach(function(x){var k=x.dataset.st,d=+x.dataset.d;x.disabled=d<0?(k==='ad'?st.ad<=1:st.ch<=0):(st.ad+st.ch>=24)});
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
  $('#sTotal').textContent=priced?money(total):'По запросу';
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
$$('[data-st]').forEach(function(b){b.onclick=function(){var k=b.dataset.st,v=st[k]+ +b.dataset.d;if(v<(k==='ad'?1:0)||st.ad+st.ch+ +b.dataset.d>24)return;st[k]=v;calc(true)}});
var toast=$('#toast'),tt;
function say(t){toast.textContent=t;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on')},2600)}
$('#copyBtn').onclick=function(){
  function fb(){var ta=document.createElement('textarea');ta.value=msg;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();say(ok?'Заявка скопирована — вставьте её в мессенджер':'Не получилось скопировать — отправьте заявку через WhatsApp')}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(msg).then(function(){say('Заявка скопирована — вставьте её в мессенджер')},fb);else fb()};
calc(true);
})();
