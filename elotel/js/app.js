/* «Ел’Отель» — лес, огни и всё, что на сайте нажимается */
(function(){
'use strict';
var D=document,W=window,html=D.documentElement;
var LIVE=html.classList.contains('live');
var HOUSES={"solnechnyj": {"n": "Солнечный", "p": 7700, "g": 4, "x": 2}, "uyutnyj": {"n": "Уютный", "p": 7000, "g": 2, "x": 2}};
var MAXURL='https://max.ru/u/f9LHodD0cOLwPOAtAgzB9LSbaULu-n8vABANHdgKKFWwunBCZxm2QXI_P3g',TEL='+79038453780';
var ADD=1500;
var MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
function $(s,r){return (r||D).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))}
function on(el,ev,fn,o){if(el)el.addEventListener(ev,fn,o||false)}
function rub(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0₽'}
function plural(n,a,b,c){var m=n%100,k=n%10;return m>10&&m<20?c:k===1?a:k>1&&k<5?b:c}
function copyText(txt,btn,cb){
  var lab=$('span',btn),old=btn.getAttribute('data-t')||lab.textContent;btn.setAttribute('data-t',old);
  function done(ok){lab.textContent=ok?'Скопировано':'Выделите текст вручную';setTimeout(function(){lab.textContent=old},2400);if(cb)cb(ok)}
  function legacy(){var ta=D.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-999px;top:0;opacity:0';D.body.appendChild(ta);ta.select();var ok=false;try{ok=D.execCommand('copy')}catch(x){}ta.remove();btn.focus();done(ok)}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(function(){done(true)},legacy);else legacy();
}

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
on(W,'resize',function(){if(menu&&!menu.hidden&&W.innerWidth>=1280)setMenu(false,true)});

/* ---------- появление при прокрутке ---------- */
(function(){
  if(!LIVE)return;
  var sel='.hd,.stat,.hc,.rev,.day,.ph,.fts li,.mapw,.pcs,.rule,.steps li,.faq,.ccard,.way,.tblw,.side,.prose>*,.form fieldset,.sum,.note,.say,.end-in>*,.rf,.tile,.lit,.sea,#calc,.gwrap';
  var els=$$(sel).filter(function(e){return !e.closest('.hero,.phd,.lb,.dp,.pane,.lcard,.pc')});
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
  var host=cv.parentElement,S={w:1,h:1,ctx:ctx,host:host},vis=false,raf=0,last=0,box=cv.hasAttribute('data-res')?cv:host;
  function size(){
    var r={width:box.offsetWidth,height:box.offsetHeight};S.w=Math.max(1,r.width);S.h=Math.max(1,r.height);
    var k=Math.min(W.devicePixelRatio||1,2)*(cv.hasAttribute('data-res')?1:0.6),cw=Math.round(S.w*k),ch=Math.round(S.h*k);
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
  if('ResizeObserver' in W)new ResizeObserver(size).observe(box);else on(W,'resize',size);
  if('IntersectionObserver' in W)new IntersectionObserver(function(en){vis=en[0].isIntersecting;go()}).observe(box);else{vis=true;go()}
  on(D,'visibilitychange',go);
  return S;
}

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
    var f=D.createElement('iframe');f.src=box.getAttribute('data-src');f.title='«Ел’Отель» на Яндекс Картах';
    f.loading='lazy';f.setAttribute('allowfullscreen','');box.innerHTML='';box.appendChild(f);f.focus();
  });
})();

/* ---------- погода: снег, светлячки, пыльца, листья, искры ---------- */
var skies=[];
$$('[data-sky]').forEach(function(cv){
  var mode=cv.getAttribute('data-sky'),P=[],px=-999,py=-999,wind=0;
  function seed(S,any){
    var w=S.w,h=S.h,z=0.35+Math.random()*0.65,o={x:Math.random()*w,y:any?Math.random()*h:-12,z:z,p:Math.random()*6.28,s:Math.random()};
    if(mode==='ember'){o.y=any?Math.random()*h:h+8;o.l=0;o.m=3+Math.random()*6}
    if(mode==='fly'){o.y=h*(0.3+Math.random()*0.68);o.vx=(Math.random()-0.5)*14;o.vy=(Math.random()-0.5)*8}
    if(mode==='mote'){o.y=Math.random()*h}
    return o;
  }
  function need(S){var k=S.w*S.h/1e4,q={snow:1.05,fly:0.22,mote:0.4,leaf:0.18,ember:0.3}[mode]||0;return Math.round(Math.min(mode==='snow'?170:70,Math.max(10,k*q)))}
  function paint(S,t,dt){
    var c=S.ctx,w=S.w,h=S.h,n=need(S),i,o,a,x;
    while(P.length<n)P.push(seed(S,true));if(P.length>n)P.length=n;
    c.clearRect(0,0,w,h);wind=Math.sin(t*0.21)*14+Math.sin(t*0.07)*10;
    for(i=0;i<n;i++){
      o=P[i];
      var dx=o.x-px,dy=o.y-py,d2=dx*dx+dy*dy;
      if(d2<8100&&dt){var f=(1-Math.sqrt(d2)/90)*70*dt;o.x+=dx>0?f:-f;o.y+=dy>0?f*0.4:-f*0.4}
      if(mode==='snow'){
        o.y+=(16+o.z*44)*dt;o.x+=(wind*o.z+Math.sin(t*0.9+o.p)*9)*dt;
        if(o.y>h+6||o.x<-20||o.x>w+20){P[i]=seed(S,false);P[i].x=Math.random()*(w+80)-40;continue}
        c.fillStyle='rgba(255,255,255,'+(0.28+o.z*0.6).toFixed(2)+')';c.beginPath();c.arc(o.x,o.y,0.7+o.z*o.z*2.7,0,6.2832);c.fill();
      }else if(mode==='fly'){
        o.vx+=(Math.random()-0.5)*26*dt;o.vy+=(Math.random()-0.5)*20*dt;o.vx*=0.995;o.vy*=0.993;o.x+=o.vx*dt;o.y+=o.vy*dt;
        if(o.x<-10)o.x=w+8;if(o.x>w+10)o.x=-8;if(o.y<h*0.2)o.vy+=9*dt;if(o.y>h)o.vy-=16*dt;
        a=Math.max(0,Math.sin(t*(0.7+o.s)+o.p));
        c.fillStyle='rgba(222,255,120,'+(a*0.13).toFixed(3)+')';c.beginPath();c.arc(o.x,o.y,11*o.z,0,6.2832);c.fill();
        c.fillStyle='rgba(240,255,170,'+(a*0.95).toFixed(3)+')';c.beginPath();c.arc(o.x,o.y,1.2+o.z*1.3,0,6.2832);c.fill();
      }else if(mode==='mote'){
        o.x+=(5+o.z*9+Math.sin(t*0.5+o.p)*7)*dt;o.y+=Math.sin(t*0.4+o.p*2)*6*dt-2*dt;
        if(o.x>w+8)o.x=-6;if(o.y<-8)o.y=h+6;if(o.y>h+8)o.y=-6;
        a=0.35+0.65*Math.abs(Math.sin(t*0.6+o.p));
        c.fillStyle='rgba(255,246,196,'+(a*0.75*o.z).toFixed(3)+')';c.beginPath();c.arc(o.x,o.y,0.8+o.z*2,0,6.2832);c.fill();
      }else if(mode==='leaf'){
        o.y+=(14+o.z*26)*dt;o.x+=(wind*0.7+Math.sin(t*0.8+o.p)*26)*dt;
        if(o.y>h+12){P[i]=seed(S,false);continue}
        c.save();c.translate(o.x,o.y);c.rotate(Math.sin(t*0.9+o.p)*1.3+o.p);x=Math.cos(t*1.4+o.p);c.scale(x*0.9+0.12,1);
        c.fillStyle=o.s<0.35?'rgba(247,186,44,.92)':o.s<0.7?'rgba(230,132,38,.9)':'rgba(196,78,34,.9)';
        c.beginPath();var q=3.5+o.z*5;c.moveTo(0,-q*1.5);c.quadraticCurveTo(q*1.2,-q*0.2,0,q*1.4);c.quadraticCurveTo(-q*1.2,-q*0.2,0,-q*1.5);c.fill();c.restore();
      }else if(mode==='ember'){
        o.l+=dt;o.y-=(18+o.z*46)*dt;o.x+=(Math.sin(t*1.3+o.p)*15)*dt;
        if(o.y<-10||o.l>o.m){P[i]=seed(S,false);continue}
        a=Math.min(1,o.l*1.4)*Math.max(0,1-o.l/o.m)*(0.6+0.4*Math.sin(t*7+o.p));
        c.fillStyle='rgba(255,130,50,'+(a*0.2).toFixed(3)+')';c.beginPath();c.arc(o.x,o.y,2+o.z*5,0,6.2832);c.fill();
        c.fillStyle=(o.s>0.5?'rgba(255,206,110,':'rgba(255,142,60,')+(a).toFixed(3)+')';c.beginPath();c.arc(o.x,o.y,0.7+o.z*1.5,0,6.2832);c.fill();
      }
    }
  }
  var S=stage(cv,paint,function(S){if(mode!=='ember')paint(S,3,0);else S.ctx.clearRect(0,0,S.w,S.h)});
  if(!S)return;
  on(S.host,'pointermove',function(e){if(!LIVE)return;var b=S.host.getBoundingClientRect();px=e.clientX-b.left;py=e.clientY-b.top},{passive:true});
  on(S.host,'pointerleave',function(){px=py=-999},{passive:true});
  skies.push({cv:cv,set:function(m){if(m===mode)return;mode=m;P=[];if(!LIVE)paint(S,3,0)}});
});
function setSky(root,m){skies.forEach(function(s){if(root.contains(s.cv))s.set(m)})}

/* ---------- гирлянда: провисает, качается от курсора, разгорается по прокрутке ---------- */
$$('[data-garland]').forEach(function(cv){
  var B=[],px=-999,py=-999,W0=0,drops=cv.getAttribute('data-garland')==='drops';
  function build(S){
    if(W0===S.w&&B.length)return;W0=S.w;B=[];
    var spans=Math.max(2,Math.round(S.w/330)),L=S.w/spans,n=drops?15:8,i,k;
    for(i=0;i<spans;i++)for(k=0;k<n;k++)B.push({x:(i+(k+0.5)/n)*L,u:(k+0.5)/n,i:i,a:0,v:0,h:0,p:Math.random()*6.28,d:drops?10+((k*37+i*13)%5)*8:9});
    B.L=L;B.s=spans;
  }
  function yAt(S,u,i){var sag=S.h*(drops?0.26:0.42)*(0.8+0.2*((i*7)%3));return S.h*0.1+4*u*(1-u)*sag}
  function draw(S,t,dt){
    build(S);var c=S.ctx,i,b,L=B.L,k;c.clearRect(0,0,S.w,S.h);
    c.strokeStyle='rgba(20,14,8,.75)';c.lineWidth=1.8;
    for(i=0;i<B.s;i++){c.beginPath();for(k=0;k<=14;k++){var u=k/14,x=(i+u)*L,y=yAt(S,u,i)+Math.sin(t*0.8+i+u*3)*1.6;if(k)c.lineTo(x,y);else c.moveTo(x,y)}c.stroke()}
    for(i=0;i<B.length;i++){
      b=B[i];var by=yAt(S,b.u,b.i)+Math.sin(t*0.8+b.i+b.u*3)*1.6,ddx=b.x-px,ddy=by+b.d-py,near=Math.max(0,1-Math.sqrt(ddx*ddx+ddy*ddy)/120);
      b.v+=(-b.a*16-b.v*1.5+(near?(ddx>0?1:-1)*near*9:0)+Math.sin(t*0.7+b.p)*0.35)*dt;b.a+=b.v*dt;b.h+=((near>0.25?1:0)-b.h)*Math.min(1,dt*(near>0.25?9:1.4));
      var ex=b.x+Math.sin(b.a)*b.d,ey=by+Math.cos(b.a)*b.d,tw=0.72+0.2*Math.sin(t*1.7+b.p)+b.h*0.5,r=drops?2.1:4.6;
      c.strokeStyle='rgba(20,14,8,.7)';c.lineWidth=1.4;c.beginPath();c.moveTo(b.x,by);c.lineTo(ex,ey);c.stroke();
      var g=c.createRadialGradient(ex,ey,0,ex,ey,r*(5+b.h*3));g.addColorStop(0,'rgba(255,206,105,'+(0.55*tw).toFixed(3)+')');g.addColorStop(1,'rgba(255,170,60,0)');
      c.fillStyle=g;c.beginPath();c.arc(ex,ey,r*(5+b.h*3),0,6.2832);c.fill();
      c.fillStyle='rgba(255,'+Math.round(222+b.h*24)+','+Math.round(140+b.h*80)+','+Math.min(1,0.5+tw*0.5).toFixed(3)+')';c.beginPath();c.ellipse(ex,ey+r*0.6,r*0.86,r*1.15,-b.a,0,6.2832);c.fill();
    }
  }
  var S=stage(cv,draw,function(S){draw(S,1.5,0)});if(!S||!LIVE)return;
  on(W,'pointermove',function(e){var b=cv.getBoundingClientRect();if(b.bottom<-60||b.top>W.innerHeight+60)return;px=e.clientX-b.left;py=e.clientY-b.top},{passive:true});
});

/* ---------- обложка: день, вечер, зима ---------- */
(function(){
  var h=$('#hero');if(!h)return;
  var btns=$$('.scn button',h),pics=$$('.pf img',h),cap=$('#scap'),order=btns.map(function(b){return b.getAttribute('data-s')}),timer=0;
  var SKY={day:'mote',eve:'fly',snow:'snow',night:'snow'};
  function set(s){
    h.setAttribute('data-s',s);
    btns.forEach(function(b){var y=b.getAttribute('data-s')===s;b.setAttribute('aria-pressed',y?'true':'false');if(y&&cap)cap.textContent=b.getAttribute('data-cap')});
    pics.forEach(function(p){var y=p.getAttribute('data-s')===s;p.classList.toggle('on',y);p.setAttribute('aria-hidden',y?'false':'true')});
    setSky(h,SKY[s]);
  }
  var d=new Date(),m=d.getMonth(),hr=d.getHours(),dark=hr<8||hr>=18;
  var first=m>=10||m<=2?(hr>=9&&hr<16?'snow':'night'):(dark||hr>=20?'eve':'day');
  function stop(){clearInterval(timer);timer=0}
  btns.forEach(function(b){on(b,'click',function(){stop();set(b.getAttribute('data-s'))})});
  set(first);
  if(LIVE)timer=setInterval(function(){
    if(D.hidden||W.pageYOffset>W.innerHeight*0.7||h.contains(D.activeElement)&&D.activeElement.matches('.scn button'))return;
    set(order[(order.indexOf(h.getAttribute('data-s'))+1)%order.length]);
  },7000);
})();

/* ---------- лес в глубину: слои едут от курсора и прокрутки ---------- */
(function(){
  if(!LIVE)return;var L=$$('[data-par]');if(!L.length)return;var mx=0,cx=0,tk=0;
  function run(){
    tk=0;cx+=(mx-cx)*0.09;
    L.forEach(function(e){var k=+e.getAttribute('data-par'),host=e.parentElement,r=host.getBoundingClientRect();if(r.bottom<-50||r.top>W.innerHeight+50)return;
      var y=Math.max(-20,Math.min(26,(W.innerHeight*0.75-r.top)*k*0.05));e.style.transform='translate3d('+(cx*k*-22).toFixed(2)+'px,'+y.toFixed(2)+'px,0)'});
    if(Math.abs(mx-cx)>0.004)go();
  }
  function go(){if(!tk)tk=requestAnimationFrame(run)}
  if(W.matchMedia('(pointer:fine)').matches)on(W,'pointermove',function(e){mx=e.clientX/W.innerWidth*2-1;go()},{passive:true});
  on(W,'scroll',go,{passive:true});go();
})();

/* ---------- белка бежит по ветке, когда ветка показалась ---------- */
(function(){
  if(!LIVE||!('IntersectionObserver' in W))return;
  var io=new IntersectionObserver(function(en){en.forEach(function(x){x.target.classList.toggle('run',x.isIntersecting)})},{threshold:0.4});
  $$('.branch,.porch').forEach(function(b){io.observe(b)});
})();

/* ---------- «зажгите домик» ---------- */
$$('[data-lit]').forEach(function(box){
  var btns=$$('.lb-b',box),cards=$$('.lcard',box),n=$('#litn'),seen={},all=btns.length;
  function pick(k,user){
    btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-k')===k?'true':'false')});
    cards.forEach(function(c){c.hidden=c.getAttribute('data-k')!==k});
    seen[k]=1;box.classList.add('l-'+k);box.setAttribute('data-now',k);
    var c=Object.keys(seen).length;
    if(n)n.textContent=c<all?'Горит '+c+' из '+all:'Все огни горят — добро пожаловать домой!';
    if(c===all&&!box.classList.contains('full')){box.classList.add('full')}
  }
  btns.forEach(function(b){on(b,'click',function(){pick(b.getAttribute('data-k'),1)})});
  $$('[data-hs]',box).forEach(function(g){on(g,'click',function(){pick(g.getAttribute('data-hs'),1)})});
  pick(btns[0].getAttribute('data-k'));
});

/* ---------- времена года ---------- */
$$('[data-seasons]').forEach(function(box){
  var tabs=$$('[role=tab]',box),panes=$$('[role=tabpanel]',box),cur=0;
  function sel(i,f){
    cur=(i+tabs.length)%tabs.length;
    tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===cur?'true':'false');t.tabIndex=j===cur?0:-1});
    panes.forEach(function(p,j){p.hidden=j!==cur});
    box.setAttribute('data-se',tabs[cur].getAttribute('data-k'));setSky(box,tabs[cur].getAttribute('data-w'));if(f)tabs[cur].focus();
  }
  tabs.forEach(function(t,i){on(t,'click',function(){sel(i)});on(t,'keydown',function(e){var k=e.key,n=k==='ArrowRight'?cur+1:k==='ArrowLeft'?cur-1:k==='Home'?0:k==='End'?tabs.length-1:null;if(n===null)return;e.preventDefault();sel(n,1)})});
  var m=new Date().getMonth(),h=location.hash.slice(1),i=tabs.map(function(t){return t.getAttribute('data-k')}).indexOf(h);
  sel(i>=0?i:m===11||m<2?0:m<5?1:m<8?2:3);
});

/* ---------- схема: места и путь на машине ---------- */
$$('[data-map]').forEach(function(box){
  var btns=$$('.pin,.pchip',box),cards=$$('.pc');
  function pick(k){btns.forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-k')===k?'true':'false')});cards.forEach(function(c){c.hidden=c.getAttribute('data-k')!==k});box.setAttribute('data-a',k);
    $$('.ln',box).forEach(function(l){l.classList.toggle('on',l.getAttribute('data-k')===k)})}
  btns.forEach(function(b){on(b,'click',function(){pick(b.getAttribute('data-k'))})});pick(box.getAttribute('data-a'));
});

/* ---------- наклон карточек за курсором ---------- */
if(LIVE&&W.matchMedia('(pointer:fine)').matches)$$('[data-tilt]').forEach(function(e){
  on(e,'pointermove',function(ev){var r=e.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-0.5,y=(ev.clientY-r.top)/r.height-0.5;e.style.setProperty('--rx',(-y*9).toFixed(2)+'deg');e.style.setProperty('--ry',(x*11).toFixed(2)+'deg');e.style.setProperty('--gx',((x+0.5)*100).toFixed(1)+'%')});
  on(e,'pointerleave',function(){e.style.setProperty('--rx','0deg');e.style.setProperty('--ry','0deg')});
});

/* ---------- цена: ночь — лампочка ---------- */
(function(){
  var f=$('#calc');if(!f)return;
  var r=$('#cn'),bulbs=$('#cb'),out=$('#ct'),lab=$('#cl'),det=$('#cd'),go=$('#cgo'),bd=$('#cbd'),bh=$('#cbh');
  function upd(){
    var n=+r.value,h=$('input[name=ch]:checked',f).value,H=HOUSES[h],pet=$('#cp').checked,cr=$('#cc').checked,ch=$('#cs').checked,s='',i;
    r.style.setProperty('--v',(n-r.min)/(r.max-r.min)*100+'%');r.setAttribute('aria-valuetext',n+' '+plural(n,'ночь','ночи','ночей'));
    if(bulbs.children.length!==+r.max){for(i=0;i<+r.max;i++)s+='<i></i>';bulbs.innerHTML=s}
    $$('i',bulbs).forEach(function(b,j){b.classList.toggle('on',j<n)});
    if(n<3){bd.checked=false;bd.disabled=true}else bd.disabled=false;
    bh.hidden=n>=3;
    var base=H.p*n,add=(pet+cr+ch)*ADD,dis=bd.checked?H.p*0.25:0,L=[n+' '+plural(n,'ночь','ночи','ночей')+' × '+rub(H.p)];
    if(add)L.push('дополнительно '+rub(add));if(dis)L.push('скидка именинника −'+rub(dis));
    lab.textContent='«'+H.n+'», '+n+' '+plural(n,'ночь','ночи','ночей');out.textContent='≈ '+rub(base+add-dis);det.textContent=L.join(' · ');
    go.href='bron.html?d='+h+'&n='+n+(pet?'&p=1':'')+(cr?'&c=1':'')+(ch?'&s=1':'')+(bd.checked?'&b=1':'');
  }
  on(f,'input',upd);on(f,'change',upd);on(f,'submit',function(e){e.preventDefault()});upd();
})();

/* ---------- подарочный сертификат ---------- */
(function(){
  var f=$('#gform');if(!f)return;
  var to=$('#gto'),fr=$('#gfr'),wh=$('#gwh'),su=$('#gsu'),sl=$('#gsl'),card=$('#gcard'),msg='';
  function cl(e){return e.value.replace(/\s+/g,' ').trim()}
  function upd(){
    var own=wh.value==='sum',v=parseInt(su.value.replace(/\D/g,''),10)||0;sl.hidden=!own;
    var what=own?(v?'на сумму '+rub(v):'на любую сумму'):wh.options[wh.selectedIndex].getAttribute('data-l');
    $('#pto').textContent=cl(to)||'дорогому человеку';$('#pfr').textContent=cl(fr)||'с любовью';$('#pwh').textContent=what;
    msg='Екатерина, здравствуйте! Хочу подарить сертификат в «Ел’Отель» '+what+'.'+(cl(to)?' Для кого: '+cl(to)+'.':'')+(cl(fr)?' От кого: '+cl(fr)+'.':'')+' Подскажите, пожалуйста, как его оформить.';
  }
  on(f,'input',upd);on(f,'change',upd);on(f,'submit',function(e){e.preventDefault()});
  on($('#gcopy'),'click',function(){upd();copyText(msg,this)});
  on($('#gopen'),'click',function(){var o=card.classList.toggle('open');this.setAttribute('aria-pressed',o?'true':'false');$('span',this).textContent=o?'Завязать ленту':'Развязать ленту'});
  upd();
})();

/* ---------- заявка ---------- */
(function(){
  var form=$('#bform');if(!form)return;
  var fin=$('#fin'),fout=$('#fout'),fa=$('#fa'),fk=$('#fk'),sel=$('#fh'),nm=$('#fname'),err=$('#ederr'),hint=$('#ghint'),est=$('#est'),estv=$('#estv'),estt=$('#estt'),sumt=$('#sumt');
  var bmax=$('#bmax'),bsms=$('#bsms'),bcopy=$('#bcopy'),bd=$('#fbd'),bh=$('#fbh'),bulbs=$('#nb'),EMPTY=sumt.textContent,msg='';
  function iso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function parse(s){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return null;var d=new Date(+m[1],+m[2]-1,+m[3]);return d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?d:null}
  function addD(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
  var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),last=addD(today,540),want=0;
  fin.min=iso(today);fin.max=iso(last);fout.min=iso(addD(today,2));fout.max=iso(addD(last,60));
  function qs(k){var m=new RegExp('[?&]'+k+'=([\\w-]+)').exec(location.search);return m?m[1]:''}
  if(HOUSES[qs('d')])sel.value=qs('d');want=Math.min(30,parseInt(qs('n'),10)||0);
  if(qs('p'))$('#fp').checked=true;if(qs('c'))$('#fc').checked=true;if(qs('s'))$('#fs').checked=true;if(qs('b'))bd.checked=true;
  function val(o){return parseInt(o.textContent,10)||0}
  $$('.num button',form).forEach(function(b){on(b,'click',function(){
    var o=$('#'+b.getAttribute('data-for')),v=val(o)+(+b.getAttribute('data-step'));if(v<+o.getAttribute('data-min')||v>+o.getAttribute('data-max'))return;
    o.textContent=v;upd();if(b.disabled){var z=$$('button',b.parentElement).filter(function(x){return !x.disabled})[0];if(z)z.focus()}
  })});
  function dates(){
    var a=parse(fin.value),b=parse(fout.value),e='',bad=null;
    if(!fin.value&&!fout.value)return{empty:1};
    if(fin.value&&!a){e='Проверьте дату заезда.';bad=fin}
    else if(fout.value&&!b){e='Проверьте дату выезда.';bad=fout}
    else if(a&&a<today){e='Дата заезда уже прошла — выберите другую.';bad=fin}
    else if(a&&a>last){e='Так далеко вперёд лучше договориться по телефону.';bad=fin}
    else if(b&&b<=today){e='Дата выезда уже прошла — выберите другую.';bad=fout}
    else if(a&&b&&b<=a){e='Выезд должен быть позже заезда.';bad=fout}
    else if(a&&b&&(b-a)/864e5<1.5){e='Домики сдаются от двух ночей: в лес на одну ночь — только раздразнить себя.';bad=fout}
    else if(a&&b&&(b-a)/864e5>60){e='Больше 60 ночей — такой срок лучше обсудить по телефону.';bad=fout}
    if(e)return{err:e,bad:bad};if(!a||!b)return{part:1};return{a:a,b:b,n:Math.round((b-a)/864e5)};
  }
  function fmt(a,b){if(a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear())return a.getDate()+'–'+b.getDate()+' '+MON[a.getMonth()]+' '+b.getFullYear();return a.getDate()+' '+MON[a.getMonth()]+(a.getFullYear()!==b.getFullYear()?' '+a.getFullYear():'')+' – '+b.getDate()+' '+MON[b.getMonth()]+' '+b.getFullYear()}
  function bdOk(d){if(!(d.n>=3))return'Скидка действует при брони от трёх ночей.';for(var i=0;i<d.n;i++){var m=addD(d.a,i).getMonth();if(m>=4&&m<=8)return'Скидка действует с 1 октября по 30 апреля.'}return''}
  function upd(){
    $$('.num button',form).forEach(function(b){var o=$('#'+b.getAttribute('data-for')),v=val(o)+(+b.getAttribute('data-step'));b.disabled=v<+o.getAttribute('data-min')||v>+o.getAttribute('data-max')});
    var d=dates(),A=val(fa),K=val(fk),G=A+K,u=sel.value,H=HOUSES[u],h='',fits=true,note='';
    [fin,fout].forEach(function(x){x.removeAttribute('aria-invalid')});
    if(d.err){err.textContent=d.err;err.hidden=false;d.bad.setAttribute('aria-invalid','true')}else{err.hidden=true;err.textContent=''}
    var fa0=parse(fin.value);if(fa0&&!d.err)fout.min=iso(addD(fa0,2));
    if(G>10){h='Для '+G+' гостей не хватит и двух домиков: в «Солнечном» помещается до 6, в «Уютном» — до 4.';fits=false}
    else if(H&&G>H.g+H.x){h='В «'+H.n+'» помещается до '+(H.g+H.x)+' гостей. '+(u==='uyutnyj'&&G<=6?'Возьмите «Солнечный» — там до 6 мест.':'Для '+G+' гостей понадобятся оба домика — выберите «Оба домика».');fits=false}
    else if(!H&&u==='any'&&G>6){h='Для '+G+' гостей понадобятся оба домика — они стоят рядом.'}
    else if(H&&G>H.g){h='В «'+H.n+'» '+H.g+' основных места, остальные — дополнительные, за доплату. Сумму подскажет Екатерина.';note=' Дополнительные места — за доплату.'}
    else if(u==='any'&&G>4){h='Для '+G+' гостей подойдёт «Солнечный»: 4 основных места и 2 дополнительных за доплату.';note=' Дополнительные места — за доплату.'}
    hint.textContent=h;hint.hidden=!h;
    var ok=d.n>0,bn=bd.checked&&ok?bdOk(d):'';bh.textContent=bn;bh.hidden=!bn;
    var nb=ok?Math.min(d.n,14):0,s='';for(var i=0;i<nb;i++)s+='<i class="on" style="--i:'+i+'"></i>';if(bulbs.getAttribute('data-n')!==String(nb)){bulbs.innerHTML=s;bulbs.setAttribute('data-n',nb)}
    msg='';
    if(ok){
      var L=['Екатерина, здравствуйте! Хотим приехать в «Ел’Отель».','Даты: '+fmt(d.a,d.b)+' ('+d.n+' '+plural(d.n,'ночь','ночи','ночей')+').'];
      L.push('Гости: '+A+' '+plural(A,'взрослый','взрослых','взрослых')+(K?' и '+K+' '+plural(K,'ребёнок','ребёнка','детей'):'')+'.');
      L.push('Домик: '+(H?'«'+H.n+'»':u==='both'?'оба домика':'любой, посоветуйте')+'.');
      var w=$$('input[data-w]:checked',form).map(function(x){return x.getAttribute('data-w')});if(bd.checked&&!bn)w.push('у нас день рождения, интересует скидка именинника');
      if(w.length)L.push('Важно: '+w.join('; ')+'.');
      var n=nm.value.replace(/\s+/g,' ').trim();if(n)L.push('Меня зовут '+n+'.');
      L.push('Подскажите, пожалуйста, свободно ли и какая будет цена.');msg=L.join('\n');sumt.textContent=msg;
    }else sumt.textContent=EMPTY;
    bsms.href='sms:'+TEL+(msg?'?&body='+encodeURIComponent(msg):'');
    var show=ok&&fits;
    if(show){
      var P=H?H.p:u==='both'?HOUSES.solnechnyj.p+HOUSES.uyutnyj.p:G>6?HOUSES.solnechnyj.p+HOUSES.uyutnyj.p:G>4?HOUSES.solnechnyj.p:HOUSES.uyutnyj.p;
      var add=['#fp','#fc','#fs'].filter(function(q){return $(q).checked}).length*ADD,dis=bd.checked&&!bn?P*0.25:0;
      estv.textContent=(H||u==='both'||G>4?'≈ ':'от ')+rub(P*d.n+add-dis);
      estt.textContent=d.n+' '+plural(d.n,'ночь','ночи','ночей')+' по базовой цене '+rub(P)+' в сутки'+(add?', с дополнительными услугами '+rub(add):'')+(dis?', со скидкой именинника':'')+'.'+note+' Цена зависит от сезона — точную назовёт Екатерина.';
    }
    est.hidden=!show;return d;
  }
  on(fin,'change',function(){var a=parse(fin.value);if(a&&a>=today&&want>=2&&!fout.value){fout.value=iso(addD(a,want));upd()}});
  on(form,'input',upd);on(form,'change',upd);on(form,'submit',function(e){e.preventDefault()});
  function guard(e){
    var d=upd();if(d.n>0)return true;if(e)e.preventDefault();
    if(!d.err){err.textContent=d.part?'Укажите обе даты — и заезд, и выезд.':'Сначала выберите даты заезда и выезда.';err.hidden=false}
    var t=d.bad||(!fin.value?fin:fout);t.setAttribute('aria-invalid','true');t.focus();return false;
  }
  on(bcopy,'click',function(){if(guard())copyText(msg,bcopy)});
  on(bsms,'click',guard);
  on(bmax,'click',function(e){if(!guard(e))return;copyText(msg,bmax)});
  upd();
})();
})();
