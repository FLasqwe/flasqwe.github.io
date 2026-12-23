(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches,root=document.documentElement;
/* страховка: если браузер заморозил анимацию появления, текст обложки всё равно виден */
setTimeout(()=>root.classList.add('shown'),2600);

/* ── шапка и меню */
const bg=$('#burger'),mn=$('#menu'),hd=$('#hdr');
const top=()=>hd.classList.toggle('on',scrollY>40&&mn.hidden);
const menu=o=>{mn.hidden=!o;bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Закрыть меню':'Меню');document.body.style.overflow=o?'hidden':'';for(const s of['#main','.ftr','.mbar']){const e=$(s);if(e)e.inert=o}top()};
bg.onclick=()=>menu(mn.hidden);addEventListener('scroll',top,{passive:true});top();
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mn.hidden){menu(false);bg.focus()}});
matchMedia('(min-width:1280px)').addEventListener('change',e=>{if(e.matches&&!mn.hidden)menu(false)});
addEventListener('pageshow',e=>{if(e.persisted&&!mn.hidden)menu(false)});

/* ── появление при прокрутке: то, что уже на экране, не прячем */
if(!calm&&'IntersectionObserver'in window){
  const io=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{rootMargin:'0px 0px -7% 0px'}),below=e=>e.getBoundingClientRect().top>innerHeight*.92;
  $$('#main .hd,#main .duo>*,#main .rc,#main .fact,#main .ic-card,#main .car-t .rev,#main .revs .rev,#main .two .rev,#main .gal figure,#main .places li,#main .months,#main .bough,#main .swt,#main .cp:not([hidden]),#main .faq details,#main .tblw,#main .price,#main .cta .wrap,#main .rsum,#main .flt,#main .kcard,#main .map').forEach(e=>{
    if(!below(e)||e.closest('.rv'))return;e.classList.add('rv');if(e.matches('.rc,figure,.ic-card,.fact'))e.classList.add('rvp');
    const r=e.getBoundingClientRect();e.style.setProperty('--d',e.matches('.hd,.wrap,.tblw,.rsum,.flt,.price,.places li,details')?0:Math.min(3,Math.round(r.left/innerWidth*3.4)));io.observe(e)});
  const all=()=>$$('.rv').forEach(e=>e.classList.add('seen'));addEventListener('beforeprint',all);
  document.addEventListener('focusin',e=>{const r=e.target.closest&&e.target.closest('.rv');r&&r.classList.add('seen')});
  /* если вкладка была скрыта и наблюдатель не сработал, показываем всё, что уже выше низа экрана */
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)$$('.rv:not(.seen)').forEach(e=>{if(e.getBoundingClientRect().top<innerHeight)e.classList.add('seen')})});
}

/* ── счётчики */
const cnt=$$('[data-n]');
if(cnt.length&&!calm&&'IntersectionObserver'in window){const fmt=(v,f)=>f?v.toFixed(1).replace('.',','):Math.round(v).toLocaleString('ru-RU').replace(/\u00a0|\u202f/g,' ');
  const io=new IntersectionObserver(E=>E.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,n=+el.dataset.n,f=el.dataset.f,t0=performance.now(),fin=el.textContent;
    const step=t=>{const k=Math.min(1,(t-t0)/1300),z=1-Math.pow(1-k,3);el.textContent=k<1?fmt(n*z,f):fin;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step);setTimeout(()=>el.textContent=fin,1700)}),{threshold:.6});
  cnt.forEach(e=>io.observe(e))}


/* ── обложка: сезоны */
const falls=[];
const hero=$('#hero');if(hero){const sl=$$('.sl',hero),tb=$$('.chips button[data-s]',hero),pp=$('#pp'),tx=$('#seas-t');let at=1,tm=0,stop=calm;
  const go=i=>{at=(i+sl.length)%sl.length;const b=tb[at];sl.forEach((s,k)=>s.classList.toggle('on',k===at));tb.forEach((x,k)=>x.setAttribute('aria-pressed',k===at));hero.dataset.s=b.dataset.s;tx.textContent=b.dataset.t;const f=falls.find(f=>hero.contains(f.cv));if(f)f.kind(b.dataset.s)};
  const play=()=>{clearInterval(tm);if(!stop)tm=setInterval(()=>{if(!document.hidden&&scrollY<innerHeight)go(at+1)},6500)};
  const setStop=v=>{stop=v;pp.setAttribute('aria-pressed',v);pp.setAttribute('aria-label',v?'Включить смену сезонов':'Остановить смену сезонов');play()};
  tb.forEach((b,k)=>b.onclick=()=>{go(k);setStop(true)});
  if(!calm){pp.hidden=false;pp.setAttribute('aria-pressed','false');pp.onclick=()=>setStop(!stop);play()}
  addEventListener('load',()=>sl.forEach(s=>{$('img',s).loading='eager'}))}

/* ── то, что летит по воздуху: лепестки, солнечная пыль, крылатки ясеня, снег */
if(!calm)$$('.fall').forEach(cv=>{const x=cv.getContext('2d');let w=0,h=0,on=false,raf=0,last=0,k=cv.dataset.k,P=[],mx=0;
  const rnd=(a,b)=>a+Math.random()*(b-a),N=()=>{const s=Math.min(1,w/1300);return Math.round((k==='zima'?90:k==='leto'?44:26)*(.35+.65*s))};
  const mk=top=>({x:rnd(-.05,1.05)*w,y:top?rnd(-90,-20):rnd(0,h),z:rnd(.55,1.25),a:rnd(0,6.28),p:rnd(0,6.28),s:rnd(.7,1.35),c:Math.random(),samara:Math.random()<.62});
  const seed=()=>{P=Array.from({length:N()},()=>mk(false))};
  const fit=()=>{const r=cv.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,1.5),W=cv.offsetWidth,H=cv.offsetHeight;if(!W)return;const first=!w;if(!first&&W===w&&H===h)return;w=W;h=H;cv.width=Math.round(w*q);cv.height=Math.round(h*q);x.setTransform(q,0,0,q,0,0);seed()};
  const samara=(p)=>{/* крылатка: семечко и длинное крыло, крутится вертолётиком */const c=Math.cos(p.a*3),L=30*p.z;x.rotate(Math.sin(p.p)*.35+.5);x.scale(Math.abs(c)<.14?.14*(c<0?-1:1):c,1);x.fillStyle=p.c<.5?'#d8c46a':'#b9d06a';x.beginPath();x.moveTo(0,-L*.2);x.bezierCurveTo(L*.26,L*.1,L*.24,L*.8,0,L);x.bezierCurveTo(-L*.2,L*.8,-L*.24,L*.1,0,-L*.2);x.fill();x.strokeStyle='rgba(90,70,20,.5)';x.lineWidth=1;x.beginPath();x.moveTo(0,0);x.lineTo(0,L*.9);x.stroke();x.fillStyle='#7d5c22';x.beginPath();x.ellipse(0,L*.06,L*.09,L*.24,0,0,6.29);x.fill()};
  const leaf=(p,c)=>{const L=26*p.z;x.rotate(p.a);x.scale(1,Math.cos(p.p*1.3)*.8+.2);x.fillStyle=c;x.beginPath();x.moveTo(-L/2,0);x.bezierCurveTo(-L*.2,-L*.34,L*.26,-L*.28,L/2,0);x.bezierCurveTo(L*.26,L*.28,-L*.2,L*.34,-L/2,0);x.fill()};
  const frame=t=>{raf=0;if(!on||document.hidden)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||.016);last=t;x.clearRect(0,0,w,h);const wind=Math.sin(t/3800)*14+mx;
    for(let i=0;i<P.length;i++){const p=P[i];p.p+=dt*1.6*p.s;x.save();
      if(k==='leto'){p.y-=dt*9*p.s;p.x+=dt*(6*Math.sin(p.p)+wind*.3);if(p.y<-20){Object.assign(p,mk(false));p.y=h+10}const r=(1.5+3.4*p.c)*p.z,o=.28+.5*Math.abs(Math.sin(p.p*.9));x.globalAlpha=o;x.fillStyle='#ffe98f';x.beginPath();x.arc(p.x,p.y,r,0,6.29);x.fill();x.globalAlpha=o*.25;x.beginPath();x.arc(p.x,p.y,r*3,0,6.29);x.fill()}
      else{const v=k==='zima'?38:k==='vesna'?34:p.samara?46:40;p.y+=dt*v*p.s;p.x+=dt*(wind+(k==='zima'?10:26)*Math.sin(p.p));p.a+=dt*(k==='osen'&&p.samara?2.6:1.1)*p.s;if(p.y>h+40)Object.assign(p,mk(true));x.translate(p.x,p.y);
        if(k==='zima'){x.globalAlpha=.55+.4*p.c;x.fillStyle='#fff';x.beginPath();x.arc(0,0,1.2+2.6*p.c*p.z,0,6.29);x.fill()}
        else if(k==='vesna'){x.globalAlpha=.9;x.rotate(p.a);x.scale(1,Math.cos(p.p)*.7+.3);x.fillStyle=p.c<.5?'#ffd7e2':'#fff4f0';x.beginPath();x.moveTo(-8*p.z,0);x.quadraticCurveTo(0,-9*p.z,9*p.z,0);x.quadraticCurveTo(0,8*p.z,-8*p.z,0);x.fill()}
        else if(p.samara)samara(p);else leaf(p,p.c<.3?'#ffc94a':p.c<.7?'#f0a91e':'#d9822b')}
      x.restore()}};
  const go=()=>{if(on&&!raf&&!document.hidden&&w){last=0;raf=requestAnimationFrame(frame)}};
  fit();new ResizeObserver(()=>{fit();go()}).observe(cv);
  new IntersectionObserver(e=>{on=e[0].isIntersecting;go()}).observe(cv);document.addEventListener('visibilitychange',go);
  if(!touch)cv.parentNode.addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5)*50},{passive:true});
  falls.push({cv,kind:n=>{if(n!==k){k=n;seed();go()}}})});

/* ── сад по месяцам: плоды висят, срываются, падают в корзину */
const orch=$('#orch');if(orch){const D=JSON.parse($('#fr-d').textContent),box=$('#fruits'),bn=$('#bk-n'),bk=$('#bask'),tx=$('#orch-t'),ms=$$('.months button',orch);let n=0,cur=8,tms=[];
  const X=[8,22,36,50,64,78,92],H=[70,128,46,104,58,136,80];
  const pl=(n,a,b,c)=>{const d=n%100,u=n%10;return d>10&&d<20?c:u===1?a:u>1&&u<5?b:c};
  const draw=()=>{tms.forEach(clearTimeout);tms=[];const small=innerWidth<620,xs=small?[13,38,62,87]:X,m=D.mo[cur];tx.textContent=m.t;box.replaceChildren(...xs.map((px,i)=>{const k=m.f[i%m.f.length],f=D.fr[k],b=document.createElement('button');b.type='button';b.className='fr new';b.style.cssText=`left:${px}%;--h:${H[(i*(small?2:1)+(small?1:0))%7]}px;--dl:-${(i*1.3)%4}s`;b.setAttribute('aria-label','Сорвать: '+f.n.toLowerCase());b.innerHTML=`<span><svg viewBox="0 0 60 68" aria-hidden="true">${f.s}</svg><b>${f.n}</b></span>`;$('span',b).style.animationDelay=i*70+'ms';b.onclick=()=>pick(b);return b}))};
  const pick=b=>{n++;bn.textContent=`В корзине ${n} ${pl(n,'плод','плода','плодов')}`;
    const hit=()=>{bk.classList.remove('hit');void bk.offsetWidth;bk.classList.add('hit')};
    if(!calm){const s=$('svg',b),r=s.getBoundingClientRect(),t=$('svg',bk).getBoundingClientRect(),c=s.cloneNode(true);c.classList.add('drop');c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(c);
      const dx=t.left+t.width/2-r.left-r.width/2,dy=t.top+t.height*.34-r.top-r.height/2,a=c.animate([{transform:'none',easing:'cubic-bezier(.3,-.3,.6,1)'},{transform:`translate(${dx*.55}px,${dy*.32-26}px) rotate(${dx>0?80:-80}deg)`,offset:.45,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:`translate(${dx}px,${dy}px) rotate(${dx>0?190:-190}deg) scale(.45)`}],{duration:760});a.onfinish=a.oncancel=()=>{c.remove();hit()}}
    const act=document.activeElement===b;b.classList.add('off');if(act){const o=$$('.fr:not(.off)',box);if(o.length)o[0].focus({preventScroll:true})}
    tms.push(setTimeout(()=>{b.classList.remove('off','new');void b.offsetWidth;b.classList.add('new')},2600))};
  ms.forEach(b=>b.onclick=()=>{cur=+b.dataset.m;ms.forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
  let sm=innerWidth<620;addEventListener('resize',()=>{if(sm!==innerWidth<620){sm=!sm;draw()}});draw()}

/* ── вкладки с цветом номера */
$$('#sw').forEach(day=>{const tabs=$$('[role=tab]',day),pans=$$('[role=tabpanel]',day);
  const sel=(i,f)=>{tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});pans.forEach((p,k)=>{p.hidden=k!==i;p.classList.add('seen')});if(f)tabs[i].focus()};
  tabs.forEach((t,i)=>{t.onclick=()=>sel(i);t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();sel((i+d+tabs.length)%tabs.length,true)}if(e.key==='Home'){e.preventDefault();sel(0,true)}if(e.key==='End'){e.preventDefault();sel(tabs.length-1,true)}})})});

/* ── море от зари до полудня: кадры сменяются прокруткой */
const dn=$('#dawn');if(dn&&!calm&&CSS.supports('position','sticky')){dn.classList.add('go');const F=$$('figure',dn),sp=$('.sunp',dn);let tick=false;$$('img',dn).forEach(i=>i.loading='eager');
  const cl=v=>Math.max(0,Math.min(1,v));
  const upd=()=>{tick=false;const r=dn.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;const p=cl(-r.top/(r.height-innerHeight)),q=p*(F.length-1);sp.style.setProperty('--p',p.toFixed(4));
    F.forEach((f,i)=>{f.style.setProperty('--o',i===0?1:cl((q-i+.72)/.44).toFixed(3));f.style.setProperty('--co',cl(1-Math.max(0,Math.abs(q-i)-.24)/.2).toFixed(3));f.style.setProperty('--k',cl(q-i+1).toFixed(3))})};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd()}

/* ── схема: путь рисуется, когда её видно */
$$('.rmap').forEach(m=>{if(calm||!('IntersectionObserver'in window))return;const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){m.classList.add('seen');io.disconnect()}},{threshold:.35});io.observe(m)});

/* ── маршрут к морю: линия растёт вместе с прокруткой */
const rt=$('#route');if(rt&&!calm){const li=$$('.steps li',rt),ln=$('.rline i',rt);let tick=false;
  const upd=()=>{tick=false;const r=rt.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.62-r.top)/r.height));ln.style.setProperty('--p',p.toFixed(3));li.forEach((l,i)=>l.classList.toggle('on',p>=(i+.15)/li.length))};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd()}

/* ── лента отзывов */
const car=$('#car');if(car){const tr=$('.car-t',car),p=$('#cp'),n=$('#cn');const stp=()=>{const c=$('.rev',tr);return c?c.getBoundingClientRect().width+20:320};
  const st=()=>{p.disabled=tr.scrollLeft<8;n.disabled=tr.scrollLeft+tr.clientWidth>tr.scrollWidth-8};
  p.onclick=()=>tr.scrollBy({left:-stp(),behavior:calm?'auto':'smooth'});n.onclick=()=>tr.scrollBy({left:stp(),behavior:calm?'auto':'smooth'});tr.addEventListener('scroll',st,{passive:true});addEventListener('resize',st);st()}

/* ── фото номера: миниатюры */
$$('.gal1').forEach(g=>{const ms=$$('.gm',g),ts=$$('.th',g);ts.forEach((t,i)=>t.onclick=()=>{ms.forEach((m,k)=>m.classList.toggle('on',k===i));ts.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))})});

/* ── просмотр фото */
const lb=$('#lb'),li=$('#lbi');let set=[],at=0,from=null;
const show=n=>{at=(n+set.length)%set.length;const a=set[at];li.src=a.href;li.alt=a.dataset.cap;$('#lbc').textContent=a.dataset.cap;$('#lbn').textContent=`${at+1} из ${set.length}`;if(set.length>1)new Image().src=set[(at+1)%set.length].href};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-lb]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();from=a;
  const scope=a.closest('.gal1,.gal,.mos')||document,seen=new Set;set=$$('[data-lb]',scope).filter(x=>!x.closest('[hidden]')&&!seen.has(x.href)&&seen.add(x.href));
  if(!set.includes(a))set=[a];$('#lbp').hidden=$('#lbnx').hidden=set.length<2;show(set.findIndex(x=>x.href===a.href));lb.showModal();document.body.style.overflow='hidden'});
lb.addEventListener('close',()=>{document.body.style.overflow=mn.hidden?'':'hidden';li.removeAttribute('src');from&&from.focus({preventScroll:true})});
lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='FIGURE')lb.close()});
$('#lbx').onclick=()=>lb.close();$('#lbp').onclick=()=>show(at-1);$('#lbnx').onclick=()=>show(at+1);
lb.addEventListener('keydown',e=>{if(set.length<2)return;if(e.key==='ArrowLeft')show(at-1);if(e.key==='ArrowRight')show(at+1)});
let tx=null,ty=0;lb.addEventListener('touchstart',e=>{tx=e.touches.length>1?null:e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
lb.addEventListener('touchend',e=>{if(tx===null)return;const d=e.changedTouches[0].clientX-tx,v=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(v)&&set.length>1)show(at+(d<0?1:-1))});

/* ── фильтры альбома и отзывов */
$$('[data-filter]').forEach(box=>{const items=$$(box.dataset.filter);$$('button',box).forEach(b=>b.onclick=()=>{$$('button',box).forEach(x=>x.setAttribute('aria-pressed',x===b));items.forEach(i=>{i.hidden=!!b.dataset.f&&!(i.dataset.c||'').split(' ').includes(b.dataset.f);if(!i.hidden)i.classList.add('seen')})})});

/* ── копирование */
const put=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok}};
const say=(el,t)=>{el.textContent=t;clearTimeout(el._t);el._t=setTimeout(()=>el.textContent='',6000)};
const ca=$('#cadr');if(ca)ca.onclick=async()=>say($('#cmsg'),await put(ca.dataset.t)?'Адрес скопирован':'Не получилось скопировать, выделите адрес вручную');

/* ── карта по нажатию */
const mb=$('#mapb');if(mb)mb.onclick=()=>{const f=document.createElement('iframe'),m=$('#map');f.title='Карта: Феодосия, улица 1 Мая, 52';f.loading='lazy';f.src='https://yandex.ru/map-widget/v1/?ll=35.369871%2C45.033095&z=16&pt=35.369871%2C45.033095%2Cpm2rdm';m.replaceChildren(f);f.tabIndex=0;f.focus()};


/* ── бронирование */
const bf=$('#bform');if(bf){const ROOMS=[{"k": "any", "n": "Посоветуйте сами", "s": "номер, который вы посоветуете"}, {"k": "std", "n": "Стандарт", "s": "номер «Стандарт»"}, {"k": "eco", "n": "Эконом", "s": "номер «Эконом»"}, {"k": "man", "n": "Бюджетный в мансарде", "s": "бюджетный номер в мансарде"}],LO=1500,HI=2900,din=$('#din'),dout=$('#dout'),err=$('#derr'),rn=$('#rnote'),radios=$$('input[name=room]',bf),nm=$('#nm');
  const MG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const pl=(n,a,b,c)=>{const d=n%100,u=n%10;return d>10&&d<20?c:u===1?a:u>1&&u<5?b:c},rub=v=>v.toLocaleString('ru-RU').replace(/\u00a0|\u202f/g,'\u00a0');
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,parse=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');if(!m)return null;const d=new Date(+m[1],m[2]-1,+m[3]);return d.getMonth()===m[2]-1&&+m[1]>2000&&+m[1]<2100?d:null};
  const today=new Date;today.setHours(0,0,0,0);din.min=iso(today);const tm=new Date(today);tm.setDate(tm.getDate()+1);dout.min=iso(tm);
  const q=new URLSearchParams(location.search);let g=2;if(ROOMS.some(r=>r.k===q.get('n')))radios.forEach(r=>r.checked=r.value===q.get('n'));
  const upd=()=>{$('#gv').textContent=g;$('#gt').textContent=pl(g,'гость','гостя','гостей');$('#gm').disabled=g<=1;$('#gp').disabled=g>=12;rn.hidden=g<3;rn.textContent=g<4?'В некоторых номерах есть дополнительное спальное место. Надежда подскажет, где будет удобно втроём.':'Для такой компании понадобится не один номер. Надежда подскажет, как разместиться рядом.';
    const room=ROOMS.find(r=>r.k===radios.find(x=>x.checked).value),a=parse(din.value),b=parse(dout.value);let nights=0,e='',soft=false;
    if(a){const n=new Date(a);n.setDate(n.getDate()+1);dout.min=iso(n<tm?tm:n)}else dout.min=iso(tm);
    if(a&&a<today)e='Дата заезда уже прошла. Выберите другую.';
    else if(b&&b<=today)e='Дата выезда уже прошла. Выберите другую.';
    else if(a&&b){nights=Math.round((b-a)/864e5);if(nights<=0){nights=0;e='Выезд должен быть позже заезда.'}else if(nights>60){soft=true;e='Для такого долгого отдыха лучше позвонить Надежде: цену обсудите отдельно.'}}
    err.hidden=!e;err.textContent=e;err.classList.toggle('soft',soft);const bad=!!e&&!soft;din.setAttribute('aria-invalid',bad);dout.setAttribute('aria-invalid',bad);
    const y=d=>d.getFullYear()!==today.getFullYear()?` ${d.getFullYear()}`:'',dt=d=>`${d.getDate()} ${MG[d.getMonth()]}`,gs=`${g} ${pl(g,'гость','гостя','гостей')}`,ns=`${nights} ${pl(nights,'ночь','ночи','ночей')}`;
    $('#s-d').textContent=nights?`${dt(a)} — ${dt(b)}, ${ns}`:'выберите даты';$('#s-g').textContent=gs;$('#s-r').textContent=room.n;
    $('#s-l').textContent=nights?`Один номер, ${ns}`:'Один номер, за ночь';$('#s-t').textContent=nights?`${rub(LO*nights)}–${rub(HI*nights)} ₽`:`${rub(LO)}–${rub(HI)} ₽`;
    const name=nm.value.trim().replace(/\s+/g,' ').slice(0,40);
    const msg=`Здравствуйте, Надежда! ${name?`Меня зовут ${name}. `:''}Хочу забронировать в «Ясене» ${room.s}`+(nights?`: заезд ${dt(a)}${y(a)}, выезд ${dt(b)}${y(b)} (${ns}), ${gs}. Подскажите, пожалуйста, свободно ли и какая будет цена?`:`, ${gs}. Подскажите, пожалуйста, свободные даты и цену.`);
    $('#a-sms').href=`sms:+79787695734?&body=${encodeURIComponent(msg)}`;$('#a-wa').href=`https://wa.me/79787695734?text=${encodeURIComponent(msg)}`;bf._msg=msg};
  $('#gm').onclick=()=>{g=Math.max(1,g-1);upd()};$('#gp').onclick=()=>{g=Math.min(12,g+1);upd()};
  for(const e of[din,dout])e.addEventListener('change',upd);radios.forEach(r=>r.addEventListener('change',upd));nm.addEventListener('input',upd);bf.addEventListener('submit',e=>e.preventDefault());
  $('#a-copy').onclick=async()=>say($('#msg'),await put(bf._msg)?'Текст скопирован. Вставьте его в любой мессенджер.':'Не получилось скопировать. Позвоните Надежде.');
  addEventListener('pageshow',upd);upd()}
})();
