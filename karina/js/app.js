(function(){
'use strict';
var D=document,W=window,html=D.documentElement,body=D.body;
var $=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
var LIVE=html.classList.contains('live');
var ROOMS={"s-balkonom": {"n": "Двухместный с балконом", "g": 2}, "tryohmestnyj": {"n": "Трёхместный", "g": 3}, "na-chetveryh": {"n": "Большой номер на четверых", "g": 4}, "s-kuhnej": {"n": "Семейный с кухней", "g": 4}},TEL='+79186121101',WA='https://wa.me/79186121101';
var svg=function(d){return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';};
var PLAY=svg('M8 5.5v13l10.5-6.5z'),PAUSE=svg('M8 5v14M16 5v14');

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
  [main,ftr,$('.skip')].forEach(function(el){if(el)el.inert=open;});
  if(open){menu.scrollTop=0;}else if(!keepFocus){burger.focus();}
  onScroll();
}
if(burger){
  burger.addEventListener('click',function(){setMenu(menu.hidden);});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false,true);});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden)setMenu(false);});
  var mq=W.matchMedia('(min-width:1200px)');
  (mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){if(mq.matches&&!menu.hidden)setMenu(false,true);});
  W.addEventListener('pageshow',function(e){if(e.persisted&&!menu.hidden)setMenu(false,true);});
}

/* ---------- появление при прокрутке ---------- */
if(LIVE&&'IntersectionObserver' in W){
  var els=$$('.hd,.rc,.rev,.why li,.near li,.backs li,.fts li,.say,.ph,.walkbox,.wolf-p,.nums div,.word,.pricebox,.tblw,.faq,.side,.honest,.steps li,.way,.clist li,.ymap,.form fieldset,.sum,.end-in,.note').filter(function(el){
    return !el.closest('.hero,.phd,.lb,.walk-map,.ymap-s')&&el.getBoundingClientRect().top>W.innerHeight*.92;});
  /* после появления снимаем служебные классы, чтобы вернулись собственные переходы (подъём карточек при наведении) */
  var shown=function(el){if(el.classList.contains('in'))return;el.classList.add('in');setTimeout(function(){el.classList.remove('rv','in');el.style.transitionDelay='';},1400);};
  var io=new IntersectionObserver(function(en){en.forEach(function(e){if(e.isIntersecting){shown(e.target);io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el,i){el.classList.add('rv');el.style.transitionDelay=(i%4)*70+'ms';io.observe(el);});
  /* страховка: если наблюдатель промолчал, содержимое не должно остаться невидимым */
  var rescue=function(){$$('.rv:not(.in)').forEach(function(el){if(el.getBoundingClientRect().top<W.innerHeight)shown(el);});};
  W.addEventListener('scroll',function(){clearTimeout(rescue.t);rescue.t=setTimeout(rescue,160);},{passive:true});
  setTimeout(rescue,1500);
  W.addEventListener('beforeprint',function(){$$('.rv').forEach(function(el){el.classList.add('in');});});
}

/* ---------- смена фотографий на обложке ---------- */
var slides=$('#slides');
if(slides){
  var sl=$$('.sl',slides),slb=$('#slb'),si=0,st=null;
  var next=function(){sl[si].classList.remove('on');si=(si+1)%sl.length;sl[si].classList.add('on');};
  var run=function(on){clearInterval(st);st=on?setInterval(function(){if(!D.hidden)next();},5200):null;
    slb.innerHTML=on?PAUSE:PLAY;slb.setAttribute('aria-label',on?'Остановить смену фотографий':'Листать фотографии');};
  slb.addEventListener('click',function(){if(st)run(false);else{next();run(true);}});
  if(LIVE)run(true);else run(false);
}

/* ---------- бегущая строка ---------- */
var mqi=$('#mq'),mqb=$('#mqb');
if(mqi&&mqb)mqb.addEventListener('click',function(){
  var stop=mqi.classList.toggle('stop');mqb.innerHTML=stop?PLAY:PAUSE;mqb.setAttribute('aria-label',stop?'Запустить бегущую строку':'Остановить бегущую строку');});

/* ---------- фильтры (номера, фото, отзывы) ---------- */
$$('[data-pick]').forEach(function(bar){
  var items=$$(bar.getAttribute('data-pick')),none=$('#none'),album=items[0]&&items[0].closest('.album');
  bar.addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;var f=b.getAttribute('data-f'),n=0;
    $$('button',bar).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
    items.forEach(function(it){var ok=!f||(' '+(it.getAttribute('data-c')||'')+' ').indexOf(' '+f+' ')>-1;it.hidden=!ok;if(ok){n++;if(it.classList.contains('rv'))it.classList.add('in');}});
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

/* ---------- дорога к морю: точка идёт по маршруту, секундомер считает до пяти минут ---------- */
$$('.walkbox').forEach(function(box){
  var map=$('[data-walk]',box),path=$('.mrt',box),dot=$('.mwalk',box),ring=$('#wring'),out=$('#wtime'),btn=$('#wplay'),steps=$$('.wsteps li',box);
  if(!map||!path||!path.getTotalLength)return;
  var vb=map.querySelector('svg').viewBox.baseVal,len=path.getTotalLength(),raf=null,DUR=9000,TOTAL=300;
  function draw(p){
    path.style.strokeDashoffset=1-p;
    var pt=path.getPointAtLength(len*p);dot.style.left=((pt.x-vb.x)/vb.width*100)+'%';dot.style.top=((pt.y-vb.y)/vb.height*100)+'%';
    if(ring)ring.style.strokeDashoffset=1-p;
    var s=Math.round(TOTAL*p);out.textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);
    steps.forEach(function(li){li.classList.toggle('off',p+.001<+li.getAttribute('data-t'));});
  }
  function play(){
    cancelAnimationFrame(raf);var t0=null;
    if(btn)btn.disabled=true;
    var tick=function(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/DUR);draw(p);if(p<1)raf=requestAnimationFrame(tick);else if(btn)btn.disabled=false;};
    raf=requestAnimationFrame(tick);
  }
  if(btn)btn.addEventListener('click',function(){if(LIVE)play();else{draw(0);setTimeout(function(){draw(1);},350);}});
  if(LIVE&&'IntersectionObserver' in W){
    draw(0);
    new IntersectionObserver(function(en,o){if(en[0].isIntersecting){o.disconnect();play();}},{threshold:.45}).observe(map);
    /* страховка: вкладка в фоне или кадры не идут — показываем готовый маршрут */
    setTimeout(function(){if(out.textContent==='0:00'&&map.getBoundingClientRect().top<W.innerHeight*.5&&D.hidden)draw(1);},4000);
  }
});

/* ---------- волк: табличка печатается по буквам ---------- */
var bub=$('#bubble');
if(bub&&LIVE&&'IntersectionObserver' in W){
  var txt=bub.getAttribute('data-say'),typed=false;
  bub.setAttribute('aria-label',txt);
  var type=function(){
    var i=0;bub.textContent='';bub.classList.add('typing');
    var t=setInterval(function(){i++;bub.textContent=txt.slice(0,i);if(i>=txt.length){clearInterval(t);setTimeout(function(){bub.classList.remove('typing');},1200);}},70);
  };
  new IntersectionObserver(function(en,o){if(en[0].isIntersecting&&!typed){typed=true;o.disconnect();type();}},{threshold:.6}).observe(bub);
  var wp=bub.parentNode.querySelector('.ph');
  if(wp)wp.addEventListener('mouseenter',function(){if(!bub.classList.contains('typing'))type();});
}

/* ---------- счётчики ---------- */
if(LIVE&&'IntersectionObserver' in W){
  var cio=new IntersectionObserver(function(en){en.forEach(function(e){
    if(!e.isIntersecting)return;cio.unobserve(e.target);
    var el=e.target,n=+el.getAttribute('data-n'),t0=null,dur=900+Math.min(n,60)*18;
    var tick=function(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/dur);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(tick);else el.textContent=n;};
    el.textContent='0';requestAnimationFrame(tick);
    setTimeout(function(){el.textContent=n;},dur+1500);
  });},{threshold:.6});
  $$('.cnt').forEach(function(el){cio.observe(el);});
}

/* ---------- карта Яндекса по нажатию ---------- */
var ymap=$('#ymap'),ymb=$('#ymapb');
if(ymap&&ymb)ymb.addEventListener('click',function(){
  var f=D.createElement('iframe');f.src=ymap.getAttribute('data-src');f.title='Гостевой дом «Карина» на Яндекс Картах';f.loading='lazy';f.setAttribute('allowfullscreen','');
  ymap.innerHTML='';ymap.appendChild(f);f.tabIndex=0;f.focus();
});

/* ---------- заявка ---------- */
var form=$('#bform');
if(form){
  var fin=$('#fin'),fout=$('#fout'),fa=$('#fa'),fk=$('#fk'),froom=$('#froom'),fname=$('#fname'),err=$('#ederr'),hint=$('#ghint'),sumt=$('#sumt'),bwa=$('#bwa'),bcopy=$('#bcopy');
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
    var r=ROOMS[froom.value],h=[],nights=(a&&b&&!msg)?Math.round((b-a)/864e5):0;
    if(tot>4)h.push('В одном номере помещается до 4 гостей. Для вашей компании понадобится два номера — Гаяне подскажет, как разместиться рядом.');
    else if(r&&tot>r.g)h.push('«'+r.n+'» рассчитан на '+pl(r.g,'гостя','гостей','гостей')+', а вас '+tot+'. Выберите номер побольше или оставьте «Любой».');
    if(nights&&nights<5)h.push('В карточке дома минимальный срок — 5 ночей. На '+pl(nights,'ночь','ночи','ночей')+' тоже можно спросить: Гаяне ответит, получится ли.');
    hint.hidden=!h.length;hint.textContent=h.join(' ');
    $$('.num button',form).forEach(function(bn){var o=$('#'+bn.getAttribute('data-for')),v=val(o)+(+bn.getAttribute('data-step'));bn.disabled=v<+o.getAttribute('data-min')||v>+o.getAttribute('data-max');});
    if(!a||!b||msg){text='';sumt.textContent=EMPTY;bwa.href=WA;return;}
    var sameY=a.getFullYear()===b.getFullYear();
    var who=pl(A,'взрослый','взрослых','взрослых')+(K?' и '+pl(K,'ребёнок','ребёнка','детей'):'');
    var wishes=$$('input[name=w]:checked',form).map(function(x){return x.value;});
    var nm=fname.value.replace(/\s+/g,' ').trim().slice(0,40);
    var L=['Здравствуйте, Гаяне! Хотим остановиться в «Карине».',
      'Даты: '+nice(a,!sameY)+' — '+nice(b,true)+' ('+pl(nights,'ночь','ночи','ночей')+').',
      'Нас: '+who+'.',
      'Номер: '+(r?r.n.charAt(0).toLowerCase()+r.n.slice(1):'любой, посоветуйте')+'.'];
    if(wishes.length)L.push('Пожелания: '+wishes.join(', ')+'.');
    L.push('Подскажите, свободно ли и сколько это стоит.'+(nm?' '+nm:''));
    text=L.join('\n');sumt.textContent=text;
    bwa.href=WA+'?text='+encodeURIComponent(text);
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
  bwa.addEventListener('click',function(e){if(!text){e.preventDefault();flash('Сначала выберите даты');fin.focus();}});
  build();
}
})();
