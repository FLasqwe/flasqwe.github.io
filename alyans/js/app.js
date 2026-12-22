(function(){
'use strict';
var D=document,W=window,html=D.documentElement,body=D.body;
var $=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
var LIVE=html.classList.contains('live');
var ROOMS={"dvuhmestnyj": {"n": "Двухместный стандарт", "g": 2}, "tryohmestnyj": {"n": "Трёхместный стандарт", "g": 3}, "komfort": {"n": "Трёхместный комфорт", "g": 4}, "komfort-s-balkonom": {"n": "Комфорт с балконом", "g": 4}, "chetyryohmestnyj": {"n": "Четырёхместный стандарт", "g": 4}, "byudzhetnyj": {"n": "Трёхместный бюджетный", "g": 3}},TEL='+79289333172';

/* ---------- шапка и нижняя панель ---------- */
var hdr=$('#hdr'),mbar=$('#mbar'),ftr=$('.ftr');
function onScroll(){
  var y=W.scrollY||html.scrollTop;
  hdr.classList.toggle('s',y>24);
  if(mbar){var nearEnd=ftr&&ftr.getBoundingClientRect().top<W.innerHeight-40;
    var on=y>W.innerHeight*.6&&!nearEnd&&!body.classList.contains('mo');
    mbar.classList.toggle('on',on);mbar.inert=!on;}
}
W.addEventListener('scroll',onScroll,{passive:true});
W.addEventListener('resize',onScroll);onScroll();

/* ---------- меню ---------- */
var burger=$('#burger'),menu=$('#menu'),main=$('#main');
function setMenu(open,keepFocus){
  if(!menu)return;
  menu.hidden=!open;burger.setAttribute('aria-expanded',open?'true':'false');burger.setAttribute('aria-label',open?'Закрыть меню':'Меню');
  body.classList.toggle('mo',open);body.classList.toggle('lock',open);
  [main,ftr].forEach(function(el){if(el)el.inert=open;});
  if(open){menu.scrollTop=0;}else if(!keepFocus){burger.focus();}
  onScroll();
}
if(burger){
  burger.addEventListener('click',function(){setMenu(menu.hidden);});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false,true);});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden)setMenu(false);});
  var mq=W.matchMedia('(min-width:1280px)');
  (mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){if(mq.matches&&!menu.hidden)setMenu(false,true);});
  W.addEventListener('pageshow',function(e){if(e.persisted&&!menu.hidden)setMenu(false,true);});
}

/* ---------- появление при прокрутке ---------- */
if(LIVE&&'IntersectionObserver' in W){
  var els=$$('.hd,.rc,.rev,.fts li,.say,.ph,.gal figure,.board,.ring,.capebox,.day,.pcard,.ccard,.way,.steps li,.hon li,.word,.faq,.side,.prose,.tblw,.end-in,.form fieldset,.sum,.ymap').filter(function(el){
    return !el.closest('.hero,.phd,.lb,.dp,.ring-c,.pcs')&&el.getBoundingClientRect().top>W.innerHeight*.92;});
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el,i){el.classList.add('rv');el.style.transitionDelay=(i%4)*70+'ms';io.observe(el);});
  /* страховка: если наблюдатель промолчал, содержимое не должно остаться невидимым */
  var rescue=function(){$$('.rv:not(.in)').forEach(function(el){if(el.getBoundingClientRect().top<W.innerHeight)el.classList.add('in');});};
  W.addEventListener('scroll',function(){clearTimeout(rescue.t);rescue.t=setTimeout(rescue,400);},{passive:true});
  setTimeout(rescue,1500);
  W.addEventListener('beforeprint',function(){$$('.rv').forEach(function(el){el.classList.add('in');});});
}

/* ---------- фильтры (номера, фото, отзывы) ---------- */
$$('[data-pick]').forEach(function(bar){
  var items=$$(bar.getAttribute('data-pick')),none=$('#none'),album=items[0]&&items[0].closest('.album');
  bar.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;var f=b.getAttribute('data-f'),n=0;
    $$('button',bar).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    items.forEach(function(it){var ok=!f||(' '+(it.getAttribute('data-c')||'')+' ').indexOf(' '+f+' ')>-1;it.hidden=!ok;if(ok){n++;it.classList.add('in');}});
    if(album)album.classList.toggle('f',!!f);
    if(none)none.hidden=n>0;
  });
});

/* ---------- просмотр фотографий ---------- */
var lb=$('#lb');
if(lb&&lb.showModal){
  var lbi=$('#lbi'),lbc=$('#lbc'),lbn=$('#lbn'),list=[],cur=0,opener=null;
  var show=function(i){
    cur=(i+list.length)%list.length;var a=list[cur];
    lbi.src=a.getAttribute('href');lbi.alt=a.getAttribute('data-cap')||'';lbc.textContent=a.getAttribute('data-cap')||'';lbn.textContent=(cur+1)+' из '+list.length;
    var one=list.length<2;$('#lbp').hidden=one;$('#lbnx').hidden=one;
    if(!one){var nx=new Image();nx.src=list[(cur+1)%list.length].getAttribute('href');}
  };
  D.addEventListener('click',function(e){
    var a=e.target.closest('a[data-lb]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();opener=a;list=$$('a[data-lb]').filter(function(x){return !x.hidden&&x.offsetParent!==null;});
    var seen={};list=list.filter(function(x){var h=x.getAttribute('href');if(seen[h]&&x!==a)return false;seen[h]=1;return true;});
    show(Math.max(0,list.indexOf(a)));lb.showModal();body.classList.add('lock');
  });
  $('#lbx').addEventListener('click',function(){lb.close();});
  $('#lbp').addEventListener('click',function(){show(cur-1);});
  $('#lbnx').addEventListener('click',function(){show(cur+1);});
  lb.addEventListener('click',function(e){if(e.target===lb||e.target.tagName==='FIGURE')lb.close();});
  lb.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='ArrowRight')show(cur+1);});
  lb.addEventListener('close',function(){body.classList.remove('lock');lbi.removeAttribute('src');if(opener)opener.focus();onScroll();});
  var sx=null;
  lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
  lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)show(cur+(dx<0?1:-1));},{passive:true});
}

/* ---------- бассейн днём и вечером ---------- */
var win=$('#win');
if(win){
  var tgd=$('#tgd'),tgn=$('#tgn'),auto=null;
  var setN=function(n){win.classList.toggle('n',n);tgd.setAttribute('aria-pressed',n?'false':'true');tgn.setAttribute('aria-pressed',n?'true':'false');};
  var stop=function(){clearInterval(auto);auto=null;};
  tgd.addEventListener('click',function(){stop();setN(false);});
  tgn.addEventListener('click',function(){stop();setN(true);});
  /* один показ туда-обратно, дальше — только по нажатию */
  if(LIVE){var k=0;auto=setInterval(function(){k++;setN(k%2===1);if(k>=2)stop();},4200);}
}

/* ---------- сутки в «Альянсе» ---------- */
$$('[data-day]').forEach(function(day){
  var tabs=$$('.dt',day),panes=$$('.dp',day),orb=$('.orb',day),sky=$('.sky',day),i0=0,timer=null,playing=false,btn=null;
  var T=[.1,.3,.5,.7,.9];
  function pos(t){var x=(1-t)*(1-t)*30+2*(1-t)*t*500+t*t*970,y=(1-t)*(1-t)*160+2*(1-t)*t*-120+t*t*160;return [x/10,y/170*100];}
  function go(i,focus){
    i0=(i+tabs.length)%tabs.length;
    tabs.forEach(function(t,j){var on=j===i0;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;panes[j].hidden=!on;});
    day.setAttribute('data-i',i0);var p=pos(T[i0]);orb.style.left=p[0]+'%';orb.style.top=p[1]+'%';
    if(focus)tabs[i0].focus();
  }
  function play(on){
    playing=on;clearInterval(timer);
    if(on)timer=setInterval(function(){if(!D.hidden)go(i0+1);},6000);
    if(btn){btn.setAttribute('aria-label',on?'Остановить смену времени суток':'Листать время суток автоматически');btn.innerHTML=on?PAUSE:PLAY;}
  }
  var svg=function(d){return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';};
  var PLAY=svg('M8 5.5v13l10.5-6.5z'),PAUSE=svg('M8 5v14M16 5v14');
  tabs.forEach(function(t,j){
    t.addEventListener('click',function(){play(false);go(j);});
    t.addEventListener('keydown',function(e){
      var k=e.key,n=null;if(k==='ArrowRight'||k==='ArrowDown')n=i0+1;else if(k==='ArrowLeft'||k==='ArrowUp')n=i0-1;else if(k==='Home')n=0;else if(k==='End')n=tabs.length-1;
      if(n!==null){e.preventDefault();play(false);go(n,true);}
    });
  });
  go(0);
  if(LIVE){
    btn=D.createElement('button');btn.type='button';btn.className='dplay';sky.appendChild(btn);
    btn.addEventListener('click',function(){play(!playing);});
    play(false);
    if('IntersectionObserver' in W){var seen=false;new IntersectionObserver(function(en,o){if(en[0].isIntersecting&&!seen){seen=true;play(true);o.disconnect();}},{threshold:.5}).observe(day);}
    day.addEventListener('pointerdown',function(e){if(!e.target.closest('.dplay'))play(false);});
  }
});

/* ---------- семья ---------- */
$$('[data-ring]').forEach(function(r){
  var bs=$$('.fm',r),cs=$$('.fc',r);
  bs.forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-k');
    bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    cs.forEach(function(c){c.hidden=c.getAttribute('data-k')!==k;});});});
});

/* ---------- схема мыса ---------- */
$$('[data-cape]').forEach(function(c){
  var pins=$$('.pin',c),box=c.closest('.capebox'),cards=box?$$('.pc',box):[];
  function set(k){c.setAttribute('data-a',k);pins.forEach(function(p){p.setAttribute('aria-pressed',p.getAttribute('data-k')===k?'true':'false');});
    cards.forEach(function(x){x.hidden=x.getAttribute('data-k')!==k;});}
  pins.forEach(function(p){p.addEventListener('click',function(){set(p.getAttribute('data-k'));});});
  var a=pins.filter(function(p){return p.getAttribute('aria-pressed')==='true';})[0];if(a)c.setAttribute('data-a',a.getAttribute('data-k'));
});

/* ---------- карта Яндекса по нажатию ---------- */
var ymap=$('#ymap'),ymb=$('#ymapb');
if(ymap&&ymb)ymb.addEventListener('click',function(){
  var f=D.createElement('iframe');f.src=ymap.getAttribute('data-src');f.title='Гостевой дом «Альянс» на Яндекс Картах';f.loading='lazy';f.setAttribute('allowfullscreen','');
  ymap.innerHTML='';ymap.appendChild(f);f.tabIndex=0;f.focus();
});

/* ---------- заявка ---------- */
var form=$('#bform');
if(form){
  var fin=$('#fin'),fout=$('#fout'),fa=$('#fa'),fk=$('#fk'),froom=$('#froom'),fname=$('#fname'),err=$('#ederr'),hint=$('#ghint'),sumt=$('#sumt'),bsms=$('#bsms'),bcopy=$('#bcopy');
  var EMPTY=sumt.textContent,text='';
  var iso=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
  var parse=function(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return null;var d=new Date(+m[1],+m[2]-1,+m[3]);return (d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3])?d:null;};
  var MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  var nice=function(d,y){return d.getDate()+' '+MON[d.getMonth()]+(y?' '+d.getFullYear():'');};
  var pl=function(n,a,b,c){var x=n%100,y=n%10;return n+' '+((x>10&&x<20)?c:y===1?a:(y>1&&y<5)?b:c);};
  var today=new Date();today.setHours(0,0,0,0);
  var maxD=new Date(today);maxD.setFullYear(maxD.getFullYear()+2);
  fin.min=iso(today);fin.max=iso(maxD);fout.max=iso(maxD);
  var tom=new Date(today);tom.setDate(tom.getDate()+1);fout.min=iso(tom);
  var q=/[?&]n=([\w-]+)/.exec(location.search);if(q&&ROOMS[q[1]])froom.value=q[1];
  function val(o){return +o.textContent;}
  function build(){
    var a=parse(fin.value),b=parse(fout.value),msg='',A=val(fa),K=val(fk),tot=A+K;
    fin.removeAttribute('aria-invalid');fout.removeAttribute('aria-invalid');
    if(a){var mn=new Date(a);mn.setDate(mn.getDate()+1);fout.min=iso(mn);}
    if(fin.value&&!a||fout.value&&!b)msg='Проверьте дату: такого дня нет в календаре.';
    else if(a&&a<today){msg='Дата заезда уже прошла. Выберите день не раньше сегодняшнего.';fin.setAttribute('aria-invalid','true');}
    else if(a&&a>maxD||b&&b>maxD){msg='Так далеко вперёд заявку собрать нельзя — выберите даты в пределах двух лет.';}
    else if(a&&b&&b<=a){msg='Дата выезда должна быть позже даты заезда.';fout.setAttribute('aria-invalid','true');}
    err.hidden=!msg;err.textContent=msg;
    var r=ROOMS[froom.value],h='';
    if(tot>4)h='В одном номере помещается до 4 гостей. Для вашей компании понадобится два номера — напишите об этом Янису, он подскажет, как разместиться.';
    else if(r&&tot>r.g)h='«'+r.n+'» рассчитан на '+r.g+' гостей, а вас '+tot+'. Выберите номер побольше или оставьте «Любой».';
    hint.hidden=!h;hint.textContent=h;
    $$('.num button',form).forEach(function(bn){var o=$('#'+bn.getAttribute('data-for')),v=val(o)+(+bn.getAttribute('data-step'));bn.disabled=v<+o.getAttribute('data-min')||v>+o.getAttribute('data-max');});
    if(!a||!b||msg){text='';sumt.textContent=EMPTY;bsms.href='sms:'+TEL;return;}
    var nights=Math.round((b-a)/864e5),sameY=a.getFullYear()===b.getFullYear();
    var who=pl(A,'взрослый','взрослых','взрослых')+(K?' и '+pl(K,'ребёнок','ребёнка','детей'):'');
    var wishes=$$('input[name=w]:checked',form).map(function(x){return x.value;});
    var nm=fname.value.replace(/\s+/g,' ').trim().slice(0,40);
    var L=['Здравствуйте, Янис! Хотим остановиться в «Альянсе».',
      'Даты: '+nice(a,!sameY)+' — '+nice(b,true)+' ('+pl(nights,'ночь','ночи','ночей')+').',
      'Нас: '+who+'.',
      'Номер: '+(r?r.n:'любой, посоветуйте')+'.'];
    if(wishes.length)L.push('Пожелания: '+wishes.join(', ')+'.');
    L.push('Подскажите, свободно ли и сколько это стоит.'+(nm?' '+nm:''));
    text=L.join('\n');sumt.textContent=text;
    bsms.href='sms:'+TEL+'?&body='+encodeURIComponent(text);
  }
  form.addEventListener('input',build);form.addEventListener('change',build);
  form.addEventListener('submit',function(e){e.preventDefault();});
  form.addEventListener('click',function(e){
    var bn=e.target.closest('.num button');if(!bn)return;var o=$('#'+bn.getAttribute('data-for')),v=val(o)+(+bn.getAttribute('data-step'));
    if(v<+o.getAttribute('data-min')||v>+o.getAttribute('data-max'))return;
    o.textContent=v;build();
    if(bn.disabled){var other=$$('button',bn.parentNode).filter(function(x){return !x.disabled;})[0];if(other)other.focus();}
  });
  var label=bcopy.querySelector('span'),L0=label.textContent,tm;
  var flash=function(t){label.textContent=t;clearTimeout(tm);tm=setTimeout(function(){label.textContent=L0;},2600);};
  bcopy.addEventListener('click',function(){
    if(!text){flash('Сначала выберите даты');fin.focus();return;}
    var done=function(){flash('Скопировано');},fail=function(){
      var ta=D.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0';body.appendChild(ta);ta.select();
      var ok=false;try{ok=D.execCommand('copy');}catch(e){}body.removeChild(ta);bcopy.focus();flash(ok?'Скопировано':'Выделите текст и скопируйте вручную');};
    if(navigator.clipboard&&W.isSecureContext)navigator.clipboard.writeText(text).then(done,fail);else fail();
  });
  bsms.addEventListener('click',function(e){if(!text){e.preventDefault();flash('Сначала выберите даты');fin.focus();}});
  build();
}
})();
