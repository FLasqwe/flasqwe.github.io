(function(){
'use strict';
var D=document,W=window,html=D.documentElement,body=D.body;
var $=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
var LIVE=html.classList.contains('live');
var TEL='+79189325229',WA='https://wa.me/79189325229';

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
  var mq=W.matchMedia('(min-width:1240px)');
  (mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){if(mq.matches&&!menu.hidden)setMenu(false,true);});
  W.addEventListener('pageshow',function(e){if(e.persisted&&!menu.hidden)setMenu(false,true);});
}

/* ---------- появление при прокрутке ---------- */
if(LIVE&&'IntersectionObserver' in W){
  var els=$$('.hd,.rev,.say,.fi,.gal3 figure,.dish,.wst-t,.facts li,.am li,.note,.stack,.tag,.shelf,.day,.steps li,.faq details,.end-in,.intro h2,.intro .lead,.split>div,.split>figure,.tower-t').filter(function(el){
    return !el.closest('.hero,.phd,.lb,.sp,.fp')&&el.getBoundingClientRect().top>W.innerHeight*.92;});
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

/* ---------- карта Яндекса по нажатию ---------- */
var ymap=$('#ymap'),ymb=$('#ymapb');
if(ymap&&ymb)ymb.addEventListener('click',function(){
  var f=D.createElement('iframe');f.src=ymap.getAttribute('data-src');f.title='Гостевой дом «Кахиб» на Яндекс Картах';f.loading='lazy';f.setAttribute('allowfullscreen','');
  ymap.innerHTML='';ymap.appendChild(f);f.tabIndex=0;f.focus();
});

/* ---------- килим: тот же узор, что в build.py ---------- */
var PAL={k:'#17141c',r:'#c9202a',o:'#f7941d',g:'#0f8a5f',c:'#8e1b3a',v:'#8a7a22',b:'#2a36a8',d:'#0b5c4a'};
function bd(a,b){var h=Math.max(a,b),l=Math.min(a,b);return (l<=8&&h+Math.max(0,l-3)*.8<=23)||a+b<=17;}
function star(x,y){
  var ax=Math.abs(x),ay=Math.abs(y),hi=Math.max(ax,ay),lo=Math.min(ax,ay);
  if(ax*.7+ay<=6)return ay<=(ax>=4?2:1)&&ax>=1&&ax<=6?'g':'k';
  if(bd(ax,ay))return hi<=21&&(lo===0||(lo<=7&&Math.floor(hi-lo*.7+40)%4<2))?'o':'r';
  if(bd(ax+1,ay)||bd(Math.abs(ax-1),ay)||bd(ax,ay+1)||bd(ax,Math.abs(ay-1)))return 'd';
  var dx=24-ax,dy=24-ay,s=dx+dy;
  if(s<=8)return dy<=1&&dx<=4?'v':'c';
  if(s===9||((s===10||s===11)&&dx%3===0))return 'g';
  return 'k';
}
var mod=function(n,m){return ((n%m)+m)%m;};
/* ткацкий станок: рисует ковёр рядами, потом раскрывает его звездой от середины */
function Loom(cv,target){
  var x=cv.getContext('2d'),off=D.createElement('canvas'),ox=off.getContext('2d'),w,h,s,cols,rows,order,raf=0,done=null;
  function size(){
    var r=cv.getBoundingClientRect();w=Math.max(1,Math.round(r.width));h=Math.max(1,Math.round(r.height));s=Math.max(5,Math.min(9,Math.round(w/95)));
    cols=Math.ceil(w/s);rows=Math.ceil(h/s);cv.width=off.width=w;cv.height=off.height=h;
    var cx=cols>>1,cy=rows>>1,i,j;order=[];
    for(j=0;j<rows;j++)for(i=0;i<cols;i++){
      var u=mod(i-cx+24,48)-24,v=mod(j-cy+24,48)-24,alt=mod(Math.round((i-cx-u)/48)+Math.round((j-cy-v)/48),2),c=star(u,v);
      if(alt){if(c==='o')c='g';else if(c==='r')c='c';}
      ox.fillStyle=PAL[c];ox.fillRect(i*s,j*s,s,s);
      ox.fillStyle=(i+j)%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.13)';ox.fillRect(i*s,j*s,s,s);
      ox.fillStyle='rgba(0,0,0,.22)';ox.fillRect(i*s,j*s+s-1,s,1);
      var ax=Math.abs(i-cx),ay=Math.abs(j-cy);
      order.push([Math.max(ax,ay)+Math.min(ax,ay)*.55+Math.random()*5,i,j]);
    }
    order.sort(function(a,b){return a[0]-b[0];});
  }
  function run(dur,step,end){cancelAnimationFrame(raf);var t0=0;(function f(t){if(!t){raf=requestAnimationFrame(f);return;}if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur);step(p);if(p<1)raf=requestAnimationFrame(f);else if(end)end();})(0);}
  var api={
    size:size,
    full:function(){x.drawImage(off,0,0);},
    clear:function(){cancelAnimationFrame(raf);x.clearRect(0,0,w,h);},
    weave:function(end){var y0=0;run(1000,function(p){var r=Math.ceil(rows*p),yy=h-r*s;
      if(r>y0){x.drawImage(off,0,Math.max(0,yy),w,h-Math.max(0,yy),0,Math.max(0,yy),w,h-Math.max(0,yy));y0=r;}
      if(p<1){x.fillStyle='#ffd27a';var px=(p*7%1)*w;x.fillRect(px,Math.max(0,yy),s*5,2);}else x.drawImage(off,0,0);},end);},
    open:function(end){var k=0,N=order.length;run(1500,function(p){
      var q=p*p*(3-2*p),to=Math.floor(N*q),o;
      for(;k<to;k++){o=order[k];x.clearRect(o[1]*s,o[2]*s,s,s);}
      /* горящая кромка нити */
      for(var m=k;m<Math.min(N,k+cols);m+=3){o=order[m];x.fillStyle=m%2?'#ffb84a':'#e8402a';x.fillRect(o[1]*s,o[2]*s,s,s);}
    },function(){x.clearRect(0,0,w,h);if(end)end();});},
    twinkle:function(n){for(var i=0;i<n;i++){var o=order[Math.random()*order.length|0];x.drawImage(off,o[1]*s,o[2]*s,s,s,o[1]*s,o[2]*s,s,s);if(Math.random()<.5){x.fillStyle='rgba(255,226,150,.3)';x.fillRect(o[1]*s,o[2]*s,s,s);}}}
  };
  return api;
}
/* обложка: кадры меняются через ткацкий станок */
var loom=$('#loom');
if(loom){
  var kc=$('#kc'),L=LIVE&&kc.getContext?Loom(kc):null,sls=$$('.sl',loom),tb=$$('.tabs button',loom),want=0,shown=0,busy=false;
  var swap=function(i){sls.forEach(function(e,j){e.classList.toggle('on',j===i);});shown=i;};
  var go=function(i){
    want=i;tb.forEach(function(b,j){b.setAttribute('aria-pressed',j===i?'true':'false');});
    if(!L){swap(i);return;}
    if(busy)return;if(want===shown)return;busy=true;
    L.size();L.weave(function(){swap(want);setTimeout(function(){L.open(function(){busy=false;if(want!==shown)go(want);});},180);});
  };
  tb.forEach(function(b,i){b.addEventListener('click',function(){go(i);});});
  if(L){L.size();L.full();loom.classList.add('rdy');busy=true;
    var start=function(){if(start.d)return;start.d=1;setTimeout(function(){L.open(function(){busy=false;if(want!==shown)go(want);});},350);};
    var im0=$('img',sls[0]);if(im0.complete)start();else{im0.addEventListener('load',start);setTimeout(start,2500);}
    var rw=loom.offsetWidth;W.addEventListener('resize',function(){if(Math.abs(loom.offsetWidth-rw)<2)return;rw=loom.offsetWidth;start.d=1;L.clear();busy=false;swap(want);});}
}
/* ковёр на странице зала: мерцает, ткётся по кнопке */
var kw=$('#kw');
if(kw&&kw.getContext){
  var K=Loom(kw),vis=false,wv=false,ww=0;
  var fit=function(){if(kw.offsetWidth===ww)return;ww=kw.offsetWidth;K.clear();K.size();K.full();wv=false;};fit();W.addEventListener('resize',fit);
  if(LIVE&&'IntersectionObserver' in W){
    var first=true,weave=function(){wv=true;K.clear();K.weave(function(){wv=false;});};
    new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&first){first=false;weave();}},{threshold:.25}).observe(kw);
    setInterval(function(){if(vis&&!wv&&!D.hidden)K.twinkle(26);},110);
    $('#reweave').addEventListener('click',weave);
  }else $('#reweave').hidden=true;
}

/* ---------- переключатели: полка и дом ---------- */
[['[data-shelf]','.hot','.hp'],['[data-house]','.rm','.fp']].forEach(function(q){
  $$(q[0]).forEach(function(r){var bs=$$(q[1],r),cs=$$(q[2],r);
    bs.forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-k');
      bs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      cs.forEach(function(c){c.hidden=c.getAttribute('data-k')!==k;});});});});
});

/* ---------- сутки ---------- */
$$('[data-day]').forEach(function(day){
  var tabs=$$('.dt',day),ps=$$('.sp',day),cur=0;
  function go(i,f){cur=(i+tabs.length)%tabs.length;day.setAttribute('data-i',cur);tabs.forEach(function(t,j){var on=j===cur;t.setAttribute('aria-selected',on?'true':'false');t.tabIndex=on?0:-1;ps[j].hidden=!on;});if(f)tabs[cur].focus();}
  tabs.forEach(function(t,j){t.addEventListener('click',function(){go(j);});
    t.addEventListener('keydown',function(e){var k=e.key,n=null;if(k==='ArrowRight')n=cur+1;else if(k==='ArrowLeft')n=cur-1;else if(k==='Home')n=0;else if(k==='End')n=tabs.length-1;if(n!==null){e.preventDefault();go(n,true);}});});
});

/* ---------- день и ночь: шторка ---------- */
$$('[data-ba]').forEach(function(b){var r=$('input',b),s=function(){b.style.setProperty('--x',r.value+'%');};r.addEventListener('input',s);s();});

/* ---------- тропа ---------- */
$$('[data-way]').forEach(function(w){
  var st=$$('.wst',w),tick=false;
  function f(){tick=false;var r=w.getBoundingClientRect(),p=Math.max(0,Math.min(1,(W.innerHeight*.6-r.top)/r.height));w.style.setProperty('--p',p);
    st.forEach(function(s){s.classList.toggle('on',s.getBoundingClientRect().top<W.innerHeight*.6);});}
  W.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(f);}},{passive:true});W.addEventListener('resize',f);f();
});

/* ---------- урбеч по каше ---------- */
var ks=$('#kasha');
if(ks&&ks.getContext){
  var c=ks.getContext('2d'),an=0;
  var blob=function(x,y,r){c.fillStyle='#2f2210';c.beginPath();c.arc(x,y,r,0,7);c.fill();};
  var seg=function(a,b,r){var d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/3)),i;
    c.save();c.shadowColor='rgba(110,50,0,.5)';c.shadowBlur=5;c.shadowOffsetY=2;for(i=0;i<=n;i++)blob(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,r);c.restore();
    c.strokeStyle='rgba(214,170,96,.55)';c.lineWidth=r*.36;c.lineCap='round';c.beginPath();c.moveTo(a[0]-r*.3,a[1]-r*.4);c.lineTo(b[0]-r*.3,b[1]-r*.4);c.stroke();};
  var fresh=function(){cancelAnimationFrame(an);c.clearRect(0,0,640,640);};
  var arc=function(x,y,r,a,b,n){var o=[],i;for(i=0;i<=n;i++){var t=a+(b-a)*i/n;o.push([x+Math.cos(t)*r,y+Math.sin(t)*r]);}return o;};
  var ART={
    smile:[arc(320,320,190,-1.5,4.85,70),arc(250,270,20,0,6.3,14),arc(390,270,20,0,6.3,14),arc(320,320,110,.45,2.7,30)],
    tower:[[[240,520],[262,160],[262,130],[290,130],[290,152],[312,152],[312,130],[336,130],[336,152],[358,152],[358,130],[384,130],[384,160],[404,520],[240,520]],[[305,520],[305,455],[340,455],[340,520]],[[322,220],[322,262]],[[322,320],[322,350]],[[120,520],[180,430],[240,490]],[[404,500],[470,410],[530,520]]],
    star:[[[320,110],[372,268],[530,320],[372,372],[320,530],[268,372],[110,320],[268,268],[320,110]],[[320,170],[320,280]],[[320,360],[320,470]],[[170,320],[280,320]],[[360,320],[470,320]],[[320,285],[355,320],[320,355],[285,320],[320,285]]]};
  var draw=function(k){fresh();var P=[];ART[k].forEach(function(l){for(var i=1;i<l.length;i++){var a=l[i-1],b=l[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/14));for(var j=0;j<n;j++)P.push([[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n],[a[0]+(b[0]-a[0])*(j+1)/n,a[1]+(b[1]-a[1])*(j+1)/n]]);}});
    if(!LIVE){P.forEach(function(q){seg(q[0],q[1],9);});return;}
    var i=0;(function f(){for(var m=0;m<3&&i<P.length;m++,i++)seg(P[i][0],P[i][1],8+Math.sin(i*.35)*1.6);if(i<P.length)an=requestAnimationFrame(f);})();};
  $$('[data-draw]').forEach(function(b){b.addEventListener('click',function(){touched=true;var k=b.getAttribute('data-draw');k==='clear'?fresh():draw(k);});});
  var last=null,touched=false,pt=function(e){var r=ks.getBoundingClientRect();return [(e.clientX-r.left)/r.width*640,(e.clientY-r.top)/r.height*640];};
  ks.addEventListener('pointerdown',function(e){if(e.button)return;if(!touched){fresh();touched=true;}cancelAnimationFrame(an);last=pt(e);seg(last,last,11);try{ks.setPointerCapture(e.pointerId);}catch(x){}});
  ks.addEventListener('pointermove',function(e){if(!last)return;var p=pt(e),d=Math.hypot(p[0]-last[0],p[1]-last[1]);if(d<2)return;seg(last,p,Math.max(5,11-d*.12));last=p;});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){ks.addEventListener(n,function(){last=null;});});
  if(LIVE&&'IntersectionObserver' in W)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();if(!touched)draw('smile');}},{threshold:.5}).observe(ks);else draw('smile');
}

/* ---------- заявка ---------- */
var form=$('#bform');
if(form){
  var fin=$('#fin'),fout=$('#fout'),fa=$('#fa'),fk=$('#fk'),fname=$('#fname'),err=$('#ederr'),hint=$('#ghint'),sumt=$('#sumt'),bwa=$('#bwa'),bcopy=$('#bcopy');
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
    var r=($('input[name=r]:checked',form)||{}).value||'',h='';
    if(r==='спальня на двоих'&&tot>2)h='Спальня рассчитана на двоих, а вас '+tot+'. Выберите комнату побольше или «Посоветуйте».';
    else if(r==='спальня на четверых'&&tot>4)h='В этой спальне четыре кровати, а вас '+tot+'. Может быть, дом целиком?';
    hint.hidden=!h;hint.textContent=h;
    $$('.num button',form).forEach(function(bn){var o=$('#'+bn.getAttribute('data-for')),v=val(o)+(+bn.getAttribute('data-step'));bn.disabled=v<+o.getAttribute('data-min')||v>+o.getAttribute('data-max');});
    if(!a||!b||msg){text='';sumt.textContent=EMPTY;bwa.href=WA;return;}
    var nights=Math.round((b-a)/864e5),sameY=a.getFullYear()===b.getFullYear();
    var who=pl(A,'взрослый','взрослых','взрослых')+(K?' и '+pl(K,'ребёнок','ребёнка','детей'):'');
    var wishes=$$('input[name=w]:checked',form).map(function(x){return x.value;});
    var nm=fname.value.replace(/\s+/g,' ').trim().slice(0,40);
    var L=['Здравствуйте, Алиасхаб! Хотим остановиться у вас в Кахибе.',
      'Даты: '+nice(a,!sameY)+' — '+nice(b,true)+' ('+pl(nights,'ночь','ночи','ночей')+').',
      'Нас: '+who+'.',
      'Где: '+(r||'посоветуйте, где удобнее')+'.'];
    if(wishes.length)L.push('Ещё хотим: '+wishes.join(', ')+'.');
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
  var wl=bwa.querySelector('span'),W0=wl.textContent,wt;
  bwa.addEventListener('click',function(e){if(!text){e.preventDefault();wl.textContent='Сначала выберите даты';clearTimeout(wt);wt=setTimeout(function(){wl.textContent=W0;},2600);fin.focus();}});
  build();
}
})();
