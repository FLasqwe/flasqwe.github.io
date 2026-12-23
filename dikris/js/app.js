/* «ДиКрис» — вода, угли и всё, что на сайте нажимается */
(function(){
'use strict';
var D=document,W=window,html=D.documentElement;
var LIVE=html.classList.contains('live');
var ROOMS={"dvuhmestnyj": {"n": "Двухместный", "g": 2, "x": 0, "p": [2200, 2900, 3900, 3900, 2900]}, "tryohmestnyj": {"n": "Трёхместный", "g": 3, "x": 0, "p": [2600, 3500, 4300, 4300, 3500]}, "chetyryohmestnyj": {"n": "Четырёхместный", "g": 4, "x": 1, "p": [3200, 3900, 4900, 4900, 3900]}, "dvuhkomnatnyj": {"n": "Двухкомнатный", "g": 4, "x": 1, "p": [3500, 4900, 5900, 5900, 4900]}};
var TEL='+79189179295'.replace(/\D/g,'');
var EXTRA=500;
var MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function $(s,r){return (r||D).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))}
function on(el,ev,fn,o){if(el)el.addEventListener(ev,fn,o||false)}
function rub(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0₽'}
function plural(n,a,b,c){var m=n%100,k=n%10;return m>10&&m<20?c:k===1?a:k>1&&k<5?b:c}

/* ---------- шапка и нижняя панель ---------- */
var hdr=$('#hdr'),mbar=$('#mbar'),burger=$('#burger'),menu=$('#menu'),noBar=!!$('#bform'),ftr=$('.ftr'),mainEl=$('main');
if(noBar&&mbar)mbar.style.display='none';
function onScroll(){
  var y=W.pageYOffset||html.scrollTop;
  if(hdr)hdr.classList.toggle('s',y>30);
  if(mbar&&!noBar){
    var end=ftr&&ftr.getBoundingClientRect().top<W.innerHeight-60;      // у подвала панель уходит, чтобы не закрывать его
    var show=y>420&&!html.classList.contains('mo')&&!end;
    mbar.classList.toggle('on',show);mbar.inert=!show;
  }
}
on(W,'scroll',onScroll,{passive:true});on(W,'resize',onScroll);onScroll();

/* ---------- меню ---------- */
function setMenu(open,quiet){
  if(!menu||!burger)return;
  menu.hidden=!open;burger.setAttribute('aria-expanded',open?'true':'false');
  burger.setAttribute('aria-label',open?'Закрыть меню':'Меню');
  html.classList.toggle('mo',open);D.body.classList.toggle('lock',open);
  [mainEl,ftr].forEach(function(e){if(e)e.inert=open});
  if(open){var a=$('a',menu);if(a)a.focus()}else if(!quiet)burger.focus();
  onScroll();
}
on(burger,'click',function(){setMenu(menu.hidden)});
on(D,'keydown',function(e){
  if(!menu||menu.hidden)return;
  if(e.key==='Escape'){setMenu(false);return}
  if(e.key==='Tab'){
    var f=[burger].concat($$('a,button',menu)),i=f.indexOf(D.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}
  }
});
on(W,'resize',function(){if(menu&&!menu.hidden&&W.innerWidth>=1240)setMenu(false,true)});

/* ---------- появление при прокрутке ---------- */
(function(){
  if(!LIVE)return;
  var sel='.hd,.stat,.rc,.rev,.day,.ph,.fts li,.capebox,.rule,.steps li,.faq,.ccard,.way,.lanes li,.tblw,.grill,.ring,.side,.prose,.reg,.form fieldset,.sum,.hours li,.note,.say,.end-in>*';
  var els=$$(sel).filter(function(e){return !e.closest('.hero,.phd,.lb,.gcard,.fc,.dp,.pcs')||e.classList.contains('capebox')});
  var vh=W.innerHeight,pend=[];
  els.forEach(function(e){
    var r=e.getBoundingClientRect();
    if(r.top<vh*0.92&&r.bottom>0)return;            // уже на экране — не прячем
    e.classList.add('fx');pend.push(e);
  });
  function show(e){
    if(e.classList.contains('in'))return;
    var sibs=e.parentElement?Array.prototype.indexOf.call(e.parentElement.children,e):0;
    e.style.transitionDelay=Math.min(sibs,5)*70+'ms';
    e.classList.add('in');
    setTimeout(function(){e.style.transitionDelay=''},1200);
  }
  function sweep(){
    var h=W.innerHeight;
    pend=pend.filter(function(e){
      if(e.classList.contains('in'))return false;
      var r=e.getBoundingClientRect();
      if(r.width===0&&r.height===0)return true;      // скрыт фильтром — подождём
      if(r.top<h*0.94){show(e);return false}
      return true;
    });
  }
  if('IntersectionObserver' in W){
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){show(x.target);io.unobserve(x.target)}})},{rootMargin:'0px 0px -6% 0px',threshold:0.02});
    pend.forEach(function(e){io.observe(e)});
  }
  var tk=0;
  on(W,'scroll',function(){if(tk)return;tk=setTimeout(function(){tk=0;sweep()},160)},{passive:true});
  on(W,'resize',sweep);on(W,'load',sweep);on(W,'pageshow',sweep);
  setTimeout(sweep,900);
  W.__sweep=sweep;
})();
function resweep(){if(W.__sweep)setTimeout(W.__sweep,30)}

/* ---------- бегущие числа ---------- */
(function(){
  var els=$$('[data-count]');if(!els.length||!LIVE||!('IntersectionObserver' in W))return;
  function run(el){
    var fin=el.textContent,to=parseFloat(el.getAttribute('data-count')),dec=/\./.test(el.getAttribute('data-count'));
    if(isNaN(to))return;
    var from=to>1900&&to<2100?to-25:0,t0=0,dur=to<10?900:1500;
    el.style.display='inline-block';el.style.minWidth=el.offsetWidth+'px';
    function step(now){
      if(!t0)t0=now;var p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3),v=from+(to-from)*e;
      el.textContent=dec?v.toFixed(1).replace('.',','):String(Math.round(v));
      if(p<1)requestAnimationFrame(step);else{el.textContent=fin;el.style.minWidth=''}
    }
    requestAnimationFrame(step);
  }
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){io.unobserve(x.target);run(x.target)}})},{threshold:0.6});
  els.forEach(function(e){io.observe(e)});
})();

/* ---------- холст: общий запуск только на экране ---------- */
function stage(cv,draw,still){
  var ctx=cv.getContext&&cv.getContext('2d');if(!ctx)return;
  var host=cv.parentElement,S={w:1,h:1,ctx:ctx,host:host},vis=false,raf=0,last=0;
  function size(){
    var r=host.getBoundingClientRect();S.w=Math.max(1,r.width);S.h=Math.max(1,r.height);
    var k=Math.min(W.devicePixelRatio||1,2)*0.5,cw=Math.round(S.w*k),ch=Math.round(S.h*k);
    if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
    ctx.setTransform(cw/S.w,0,0,ch/S.h,0,0);
    if(!LIVE||!raf)still(S);            // пока кадры не пошли — неподвижный рисунок, холст не бывает пустым
  }
  function loop(now){
    raf=0;if(!vis||D.hidden)return;
    if(now-last>30){draw(S,now/1000,Math.min(0.06,(now-last)/1000));last=now}
    raf=requestAnimationFrame(loop);
  }
  function go(){if(LIVE&&vis&&!raf&&!D.hidden){last=performance.now();raf=requestAnimationFrame(loop)}}
  size();
  if('ResizeObserver' in W)new ResizeObserver(size).observe(host);else on(W,'resize',size);
  if('IntersectionObserver' in W)new IntersectionObserver(function(en){vis=en[0].isIntersecting;go()}).observe(host);else{vis=true;go()}
  on(D,'visibilitychange',go);
  return S;
}

/* ---------- вода: блики на дне бассейна и круги от курсора ---------- */
$$('[data-water]').forEach(function(cv){
  var rip=[],lastR=0,nextDrop=1.5;
  function net(S,t){
    var c=S.ctx,w=S.w,h=S.h,st=Math.max(54,Math.min(96,w/13)),x,y,k,first;
    c.clearRect(0,0,w,h);c.globalCompositeOperation='lighter';c.lineCap='round';
    for(k=0;k<2;k++){
      c.lineWidth=k?2.4:3.2;c.strokeStyle=k?'rgba(255,255,255,.06)':'rgba(120,225,250,.10)';
      for(y=-st;y<h+st;y+=st){                              // пологие волны
        c.beginPath();first=true;
        for(x=-30;x<=w+30;x+=26){
          var yy=y+Math.sin(x*0.011+t*(0.55+k*0.3)+y*0.021)*st*0.44+Math.sin(x*0.026-t*0.8+k*2.1)*st*0.17;
          if(first){c.moveTo(x,yy);first=false}else c.lineTo(x,yy);
        }
        c.stroke();
      }
      for(x=-st;x<w+st;x+=st*1.25){                         // поперечные — получается сетка бликов
        c.beginPath();first=true;
        for(y=-30;y<=h+30;y+=26){
          var xx=x+Math.sin(y*0.013+t*(0.48+k*0.22)+x*0.017)*st*0.5+Math.sin(y*0.031+t*0.7+k)*st*0.16;
          if(first){c.moveTo(xx,y);first=false}else c.lineTo(xx,y);
        }
        c.stroke();
      }
    }
  }
  function draw(S,t,dt){
    net(S,t);var c=S.ctx,i;
    if(t>nextDrop){nextDrop=t+1.2+Math.random()*2.2;rip.push({x:Math.random()*S.w,y:S.h*(0.15+Math.random()*0.75),a:0,k:0.6})}
    for(i=rip.length-1;i>=0;i--){
      var r=rip[i];r.a+=dt;if(r.a>1.9){rip.splice(i,1);continue}
      var p=r.a/1.9,rad=14+p*150*r.k;
      c.lineWidth=2.4*(1-p)+0.6;c.strokeStyle='rgba(255,255,255,'+(0.34*(1-p)*(1-p)).toFixed(3)+')';
      c.beginPath();c.ellipse(r.x,r.y,rad,rad*0.62,0,0,6.2832);c.stroke();
      if(p>0.18){c.strokeStyle='rgba(160,240,255,'+(0.2*(1-p)).toFixed(3)+')';c.beginPath();c.ellipse(r.x,r.y,rad*0.6,rad*0.37,0,0,6.2832);c.stroke()}
    }
    c.globalCompositeOperation='source-over';
  }
  var S=stage(cv,draw,function(S){net(S,2.4);S.ctx.globalCompositeOperation='source-over'});
  if(!S||!LIVE)return;
  function touch(e){
    var now=performance.now();if(now-lastR<110)return;lastR=now;
    var b=S.host.getBoundingClientRect();
    rip.push({x:e.clientX-b.left,y:e.clientY-b.top,a:0,k:e.type==='pointerdown'?1.3:0.75});
    if(rip.length>22)rip.shift();
  }
  on(S.host,'pointermove',touch,{passive:true});on(S.host,'pointerdown',touch,{passive:true});
});

/* ---------- угли: искры над мангалом ---------- */
$$('[data-embers]').forEach(function(cv){
  var P=[];
  function seed(S,any){return{x:Math.random()*S.w,y:any?Math.random()*S.h:S.h+10,v:18+Math.random()*46,r:0.9+Math.random()*2.1,ph:Math.random()*6.28,l:0,m:4+Math.random()*7,c:Math.random()}}
  function draw(S,t,dt){
    var c=S.ctx,w=S.w,h=S.h,n=Math.round(Math.min(70,Math.max(22,w/18))),i;
    while(P.length<n)P.push(seed(S,P.length<n*0.7&&t<2));
    c.clearRect(0,0,w,h);c.globalCompositeOperation='lighter';
    var g=c.createRadialGradient(w*0.5,h*1.05,0,w*0.5,h*1.05,Math.max(w*0.6,h*0.7));
    var fl=0.20+Math.sin(t*2.3)*0.04+Math.sin(t*5.1)*0.025;
    g.addColorStop(0,'rgba(255,130,40,'+fl.toFixed(3)+')');g.addColorStop(1,'rgba(255,90,20,0)');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(i=0;i<P.length;i++){
      var p=P[i];p.l+=dt;p.y-=p.v*dt;p.x+=Math.sin(t*1.3+p.ph)*14*dt+Math.sin(t*0.4+p.ph*2)*6*dt;
      var a=Math.min(1,p.l*1.5)*Math.max(0,1-p.l/p.m)*(0.55+0.45*Math.sin(t*7+p.ph));
      if(p.y<-12||p.l>p.m){P[i]=seed(S,false);continue}
      c.fillStyle=(p.c>0.5?'rgba(255,196,84,':'rgba(255,128,48,')+(a*0.9).toFixed(3)+')';
      c.beginPath();c.arc(p.x,p.y,p.r,0,6.2832);c.fill();
      c.fillStyle='rgba(255,150,60,'+(a*0.16).toFixed(3)+')';
      c.beginPath();c.arc(p.x,p.y,p.r*3.4,0,6.2832);c.fill();
    }
    c.globalCompositeOperation='source-over';
  }
  stage(cv,draw,function(S){
    var c=S.ctx,g=c.createRadialGradient(S.w*0.5,S.h*1.05,0,S.w*0.5,S.h*1.05,Math.max(S.w*0.6,S.h*0.7));
    c.clearRect(0,0,S.w,S.h);g.addColorStop(0,'rgba(255,130,40,.2)');g.addColorStop(1,'rgba(255,90,20,0)');c.fillStyle=g;c.fillRect(0,0,S.w,S.h);
  });
});

/* ---------- переключатели «кнопка — карточка» ---------- */
function switcher(root,btnSel,cardSel,after){
  var btns=$$(btnSel,root),scope=root.closest('.capebox')||root,cards=$$(cardSel,scope);
  function pick(k,focus){
    btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-k')===k?'true':'false')});
    cards.forEach(function(c){c.hidden=c.getAttribute('data-k')!==k});
    if(after)after(k);
  }
  btns.forEach(function(b){on(b,'click',function(){pick(b.getAttribute('data-k'))})});
  var cur=btns.filter(function(b){return b.getAttribute('aria-pressed')==='true'})[0];
  if(cur&&after)after(cur.getAttribute('data-k'));
}
$$('[data-grill]').forEach(function(g){switcher(g,'.gsk','.gcard')});
$$('[data-ring]').forEach(function(g){switcher(g,'.hm','.fc')});
$$('[data-cape]').forEach(function(g){switcher(g,'.pin,.pchip','.pc',function(k){g.setAttribute('data-a',k)})});

/* ---------- день: вкладки со временем суток ---------- */
$$('[data-day]').forEach(function(day){
  var tabs=$$('.dt',day),panes=$$('.dp',day),cur=0,timer=0,auto=LIVE,seen=false,btn;
  function sel(i,focus){
    cur=(i+tabs.length)%tabs.length;day.setAttribute('data-i',cur);
    tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===cur?'true':'false');t.tabIndex=j===cur?0:-1});
    panes.forEach(function(p,j){p.hidden=j!==cur});
    if(focus)tabs[cur].focus();
  }
  function stop(){auto=false;clearInterval(timer);timer=0;if(btn){btn.remove();btn=null}}
  function tick(){if(auto&&seen&&!D.hidden&&!day.matches(':hover')&&!day.contains(D.activeElement))sel(cur+1)}
  tabs.forEach(function(t,i){
    on(t,'click',function(){stop();sel(i)});
    on(t,'keydown',function(e){
      var k=e.key,n=k==='ArrowRight'||k==='ArrowDown'?cur+1:k==='ArrowLeft'||k==='ArrowUp'?cur-1:k==='Home'?0:k==='End'?tabs.length-1:null;
      if(n===null)return;e.preventDefault();stop();sel(n,true);
    });
  });
  if(auto&&'IntersectionObserver' in W){
    btn=D.createElement('button');btn.type='button';btn.className='dplay';btn.setAttribute('aria-label','Остановить смену времени суток');
    btn.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>';
    day.appendChild(btn);on(btn,'click',stop);
    new IntersectionObserver(function(en){seen=en[0].isIntersecting},{threshold:0.5}).observe(day);
    timer=setInterval(tick,6500);
  }
});

/* ---------- месяцы: цены и дорожки ---------- */
$$('[data-months]').forEach(function(box){
  var btns=$$('button',box),lanes=$$('#lanes li[data-u]'),top=0,u;
  for(u in ROOMS)ROOMS[u].p.forEach(function(v){if(v>top)top=v});
  function pick(m){
    btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-m')===String(m)?'true':'false')});
    $$('.pt').forEach(function(t){t.setAttribute('data-m',m)});
    lanes.forEach(function(li){
      var r=ROOMS[li.getAttribute('data-u')];if(!r)return;
      $('i',li).style.setProperty('--w',Math.round(r.p[m]/top*100)+'%');$('b',li).textContent=rub(r.p[m]);
    });
  }
  btns.forEach(function(b){on(b,'click',function(){pick(+b.getAttribute('data-m'))})});
});

/* ---------- фильтры ---------- */
$$('[data-pick]').forEach(function(box){
  var btns=$$('button',box),items=$$(box.getAttribute('data-pick')),none=$('#none');
  btns.forEach(function(b){on(b,'click',function(){
    var f=b.getAttribute('data-f'),n=0;
    btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    items.forEach(function(it){
      var ok=!f||(' '+(it.getAttribute('data-c')||'')+' ').indexOf(' '+f+' ')>=0;
      it.hidden=!ok;if(ok)n++;
    });
    if(none)none.hidden=n>0;
    resweep();
  })});
});

/* ---------- просмотр фотографий ---------- */
(function(){
  var lb=$('#lb');if(!lb)return;
  var im=$('#lbi'),cap=$('#lbc'),num=$('#lbn'),list=[],cur=0,opener=null,sx=null;
  function collect(){
    var seen={};list=$$('a[data-lb]').filter(function(a){
      if(a.hidden||a.closest('[hidden]'))return false;
      var h=a.getAttribute('href');if(seen[h])return false;seen[h]=1;return true;
    });
  }
  function show(i){
    cur=(i+list.length)%list.length;var a=list[cur];
    im.src=a.getAttribute('href');im.alt=a.getAttribute('data-cap')||'';
    cap.textContent=a.getAttribute('data-cap')||'';num.textContent=(cur+1)+' из '+list.length;
    var nx=list[(cur+1)%list.length];if(nx&&nx!==a){var p=new Image();p.src=nx.getAttribute('href')}
  }
  function open(a){
    collect();var h=a.getAttribute('href'),i=0;
    list.forEach(function(x,j){if(x.getAttribute('href')===h)i=j});
    opener=a;show(i);
    if(lb.showModal)lb.showModal();else lb.setAttribute('open','');
    D.body.classList.add('lock');
    var one=list.length<2;$('#lbp').hidden=one;$('#lbnx').hidden=one;
  }
  function close(){if(lb.close)lb.close();else lb.removeAttribute('open')}
  on(D,'click',function(e){
    var a=e.target.closest&&e.target.closest('a[data-lb]');
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
    e.preventDefault();open(a);
  });
  on(lb,'close',function(){D.body.classList.remove('lock');im.removeAttribute('src');if(opener&&opener.focus)opener.focus()});
  on($('#lbx'),'click',close);
  on($('#lbp'),'click',function(){show(cur-1)});
  on($('#lbnx'),'click',function(){show(cur+1)});
  on(lb,'click',function(e){if(e.target===lb||e.target.tagName==='FIGURE')close()});
  on(lb,'keydown',function(e){
    if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1)}
    else if(e.key==='ArrowRight'){e.preventDefault();show(cur+1)}
  });
  on(lb,'touchstart',function(e){sx=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
  on(lb,'touchend',function(e){
    if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;
    if(Math.abs(dx)>46)show(cur+(dx<0?1:-1));
  },{passive:true});
})();

/* ---------- карта Яндекса по кнопке ---------- */
(function(){
  var box=$('#ymap'),b=$('#ymapb');if(!box||!b)return;
  on(b,'click',function(){
    var f=D.createElement('iframe');f.src=box.getAttribute('data-src');f.title='Гостевой дом «ДиКрис» на Яндекс Картах';
    f.loading='lazy';f.setAttribute('allowfullscreen','');box.innerHTML='';box.appendChild(f);f.focus();
  });
})();

/* ---------- заявка ---------- */
(function(){
  var form=$('#bform');if(!form)return;
  var fin=$('#fin'),fout=$('#fout'),fa=$('#fa'),fk=$('#fk'),froom=$('#froom'),fname=$('#fname');
  var err=$('#ederr'),hint=$('#ghint'),est=$('#est'),estv=$('#estv'),estt=$('#estt'),sumt=$('#sumt'),bwa=$('#bwa'),bcopy=$('#bcopy');
  var EMPTY=sumt.textContent,WA0='https://wa.me/'+TEL,msg='';
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function parse(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return null;var d=new Date(+m[1],+m[2]-1,+m[3]);return d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?d:null}
  function addDays(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
  var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  var Y=today>new Date(today.getFullYear(),8,29)?today.getFullYear()+1:today.getFullYear();   // после 29 сентября — уже следующий сезон
  var S0=new Date(Y,4,1),S1=new Date(Y,8,30),first=today>S0?today:S0;
  fin.min=iso(first);fin.max=iso(addDays(S1,-1));fout.min=iso(addDays(first,1));fout.max=iso(S1);
  var q=/[?&]n=([\w-]+)/.exec(location.search);if(q&&ROOMS[q[1]])froom.value=q[1];

  function val(o){return parseInt(o.textContent,10)||0}
  function steppers(){
    $$('.num button',form).forEach(function(b){
      var o=$('#'+b.getAttribute('data-for')),v=val(o)+(+b.getAttribute('data-step'));
      b.disabled=v<+o.getAttribute('data-min')||v>+o.getAttribute('data-max');
    });
  }
  $$('.num button',form).forEach(function(b){on(b,'click',function(){
    var o=$('#'+b.getAttribute('data-for')),v=val(o)+(+b.getAttribute('data-step'));
    if(v<+o.getAttribute('data-min')||v>+o.getAttribute('data-max'))return;
    o.textContent=v;update();
    if(b.disabled){var other=$$('button',b.parentElement).filter(function(x){return !x.disabled})[0];if(other)other.focus()}
  })});

  function dates(){
    var a=parse(fin.value),b=parse(fout.value),e='',bad=null;
    if(!fin.value&&!fout.value)return{empty:true};
    if(fin.value&&!a){e='Проверьте дату заезда.';bad=fin}
    else if(fout.value&&!b){e='Проверьте дату выезда.';bad=fout}
    else if(a&&a<today){e='Дата заезда уже прошла — выберите другую.';bad=fin}
    else if(a&&(a<S0||a>addDays(S1,-1))){e='Дом принимает гостей с 1 мая по 30 сентября '+Y+' года — выберите заезд в этих пределах.';bad=fin}
    else if(a&&b&&b<=a){e='Выезд должен быть позже заезда хотя бы на одну ночь.';bad=fout}
    else if(b&&(b>S1||b<=S0)){e='Сезон заканчивается 30 сентября '+Y+' года — выберите выезд не позже этой даты.';bad=fout}
    else if(a&&b&&(b-a)/864e5>60){e='Больше 60 ночей — такие сроки лучше обсудить по телефону.';bad=fout}
    if(e)return{err:e,bad:bad};
    if(!a||!b)return{part:true,a:a,b:b};
    return{a:a,b:b,n:Math.round((b-a)/864e5)};
  }
  function fmt(a,b){
    if(a.getMonth()===b.getMonth())return a.getDate()+'–'+b.getDate()+' '+MON[a.getMonth()]+' '+b.getFullYear();
    return a.getDate()+' '+MON[a.getMonth()]+' – '+b.getDate()+' '+MON[b.getMonth()]+' '+b.getFullYear();
  }
  function cost(u,d,g){          // сумма по ночам: цена месяца, в котором ночь
    var r=ROOMS[u],s=0,i,m;
    for(i=0;i<d.n;i++){m=addDays(d.a,i).getMonth()-4;if(m<0||m>4)return null;s+=r.p[m]+(g>r.g?EXTRA:0)}
    return s;
  }
  function update(){
    steppers();
    var d=dates(),A=val(fa),K=val(fk),G=A+K,u=froom.value,r=ROOMS[u],h='',fits=true;
    fin.removeAttribute('aria-invalid');fout.removeAttribute('aria-invalid');
    if(d.err){err.textContent=d.err;err.hidden=false;d.bad.setAttribute('aria-invalid','true')}else{err.hidden=true;err.textContent=''}
    if(fin.value&&parse(fin.value)&&!d.err){var mn=addDays(parse(fin.value),1);fout.min=iso(mn)}
    if(G>5){h='В одном номере помещается до 5 гостей. Для компании из '+G+' понадобятся два номера — Тереза подскажет, какие взять рядом.';fits=false}
    else if(r&&G>r.g+r.x){h='В «'+r.n+'» помещается до '+(r.g+r.x)+' '+plural(r.g+r.x,'гостя','гостей','гостей')+'. Выберите номер побольше или оставьте «Любой» — хозяйка подберёт.';fits=false}
    else if(r&&G>r.g){h='В «'+r.n+'» '+r.g+' основных места — для '+G+' гостей поставят дополнительное: '+rub(EXTRA)+' в сутки (по ценам 2026 года).'}
    hint.textContent=h;hint.hidden=!h;

    var ok=d.n>0;msg='';
    if(ok){
      var L=['Здравствуйте! Хотим забронировать номер в «ДиКрисе».','Даты: '+fmt(d.a,d.b)+' ('+d.n+' '+plural(d.n,'ночь','ночи','ночей')+').'];
      L.push('Гости: '+A+' '+plural(A,'взрослый','взрослых','взрослых')+(K?' и '+K+' '+plural(K,'ребёнок','ребёнка','детей'):'')+'.');
      L.push('Номер: '+(r?r.n:'любой подходящий, посоветуйте')+'.');
      var w=$$('input[name=w]:checked',form).map(function(x){return x.value});
      if(w.length)L.push('Пожелания: '+w.join('; ')+'.');
      var nm=fname.value.replace(/\s+/g,' ').trim();if(nm)L.push('Меня зовут '+nm+'.');
      L.push('Подскажите, пожалуйста, есть ли свободные номера и какая цена.');
      msg=L.join('\n');sumt.textContent=msg;
    }else sumt.textContent=EMPTY;
    bwa.href=msg?WA0+'?text='+encodeURIComponent(msg):WA0;

    var show=false;
    if(ok&&fits){
      var list=(r?[u]:Object.keys(ROOMS).filter(function(k){return G<=ROOMS[k].g+ROOMS[k].x})),cs=[];
      list.forEach(function(k){var c=cost(k,d,G);if(c!==null)cs.push(c)});
      if(cs.length){
        var lo=Math.min.apply(null,cs),hi=Math.max.apply(null,cs);
        estv.textContent=(lo===hi?'≈ '+rub(lo):'от '+rub(lo)+' до '+rub(hi));
        estt.textContent=d.n+' '+plural(d.n,'ночь','ночи','ночей')+(r?' в номере «'+r.n+'»':', смотря какой номер')+' — по ценам сезона 2026'+(r&&G>r.g?', с дополнительным местом':'')+', без питания. Точную цену на '+Y+' год назовёт хозяйка.';
        show=true;
      }
    }
    est.hidden=!show;
    return d;
  }
  ['input','change'].forEach(function(ev){on(form,ev,update)});
  on(form,'submit',function(e){e.preventDefault()});
  function guard(e){
    var d=update();
    if(d.n>0)return true;
    if(e)e.preventDefault();
    if(!d.err){err.textContent=d.part?'Укажите обе даты — и заезд, и выезд.':'Сначала выберите даты заезда и выезда.';err.hidden=false}
    var t=d.bad||(!fin.value?fin:fout);t.setAttribute('aria-invalid','true');t.focus();
    return false;
  }
  on(bwa,'click',guard);
  on(bcopy,'click',function(){
    if(!guard())return;
    var lab=$('span',bcopy),old=lab.textContent;
    function done(ok){lab.textContent=ok?'Скопировано':'Не получилось — выделите текст вручную';setTimeout(function(){lab.textContent=old},2200)}
    function legacy(){
      var ta=D.createElement('textarea');ta.value=msg;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-999px;top:0;opacity:0';
      D.body.appendChild(ta);ta.select();var ok=false;try{ok=D.execCommand('copy')}catch(x){}ta.remove();bcopy.focus();done(ok);
    }
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(msg).then(function(){done(true)},legacy);else legacy();
  });
  update();
})();
})();
