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
matchMedia('(min-width:1240px)').addEventListener('change',e=>{if(e.matches&&!mn.hidden)menu(false)});
addEventListener('pageshow',e=>{if(e.persisted&&!mn.hidden)menu(false)});

/* ── появление при прокрутке: то, что уже на экране, не прячем */
if(!calm&&'IntersectionObserver'in window){
  const io=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target)}}),{rootMargin:'0px 0px -7% 0px'}),below=e=>e.getBoundingClientRect().top>innerHeight*.92;
  $$('#main .hd,#main .duo>*,#main .rc,#main .fact,#main .icard,#main .car-t .rev,#main .revs .rev,#main .two .rev,#main .rev.wide,#main .gal figure,#main .mos figure,#main .steps li,#main .dp:not([hidden]),#main .day-tabs,#main .pond-t,#main .port,#main .callout,#main .faq details,#main .tblw,#main .cta .wrap,#main .bform fieldset,#main .sum,#main .rsum,#main .flt,#main .kcard,#main .map').forEach(e=>{
    if(!below(e)||e.closest('.rv'))return;e.classList.add('rv');if(e.matches('.rc,figure,.icard,.fact'))e.classList.add('rvp');
    const r=e.getBoundingClientRect();e.style.setProperty('--d',e.matches('.hd,.wrap,.sum,.tblw,.rsum,.flt,.pond-t,details')?0:Math.min(3,Math.round(r.left/innerWidth*3.4)));io.observe(e)});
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

/* ── обложка: три кадра */
const hero=$('#hero');if(hero){const sl=$$('.sl',hero),tb=$$('.tabs button:not(.pp)',hero),pp=$('#pp');let at=0,tm=0,stop=calm;
  const go=i=>{at=(i+sl.length)%sl.length;sl.forEach((s,k)=>s.classList.toggle('on',k===at));tb.forEach((b,k)=>b.setAttribute('aria-pressed',k===at))};
  const play=()=>{clearInterval(tm);if(!stop)tm=setInterval(()=>{if(!document.hidden)go(at+1)},6500)};
  const setStop=v=>{stop=v;pp.setAttribute('aria-pressed',v);pp.setAttribute('aria-label',v?'Включить смену фото':'Остановить смену фото');play()};
  tb.forEach((b,k)=>b.onclick=()=>{go(k);setStop(true)});
  if(!calm){pp.hidden=false;pp.setAttribute('aria-pressed','false');pp.onclick=()=>setStop(!stop);play()}
  /* остальные кадры грузим после первого */
  sl.slice(1).forEach(s=>{const i=$('img',s);i.loading='eager'})}

/* ── бегущая строка: пауза */
$$('.tk-p').forEach(b=>b.onclick=()=>{const off=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',off);b.setAttribute('aria-label',off?'Запустить бегущую строку':'Остановить бегущую строку');b.parentNode.classList.toggle('off',off)});

/* ── наклон карточек вслед за курсором */
if(!calm&&!touch)$$('.tilt').forEach(c=>{c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*7+'deg');c.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*6+'deg')});c.addEventListener('pointerleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')})});

/* ── пруд: карпы плавают, подплывают к корму */
const ponds=$$('.pond');
ponds.forEach(sec=>{const box=$('.water',sec),cv=$('canvas',box),x=cv.getContext('2d');let w=0,h=0,on=false,raf=0,last=0;
  const N=innerWidth<700?5:8,PAL=[['#ff6a3d','#ffffff'],['#fbf7ee','#ff6a3d'],['#ffb23f','#ffffff'],['#f6f2e8','#26221f'],['#ff8548','#26221f'],['#fbf7ee','#ffb23f'],['#ff6a3d','#ffd98a'],['#f1ede2','#ff6a3d']];
  const rnd=(a,b)=>a+Math.random()*(b-a),fish=[],food=[],rip=[];let ptr=null;
  const fit=()=>{const r=box.getBoundingClientRect(),q=Math.min(devicePixelRatio||1,touch?1.5:2);w=r.width;h=r.height;if(!w)return;cv.width=Math.round(w*q);cv.height=Math.round(h*q);x.setTransform(q,0,0,q,0,0);if(calm)frame(0,true)};
  const seed=()=>{for(let i=0;i<N;i++){const s=rnd(.75,1.35)*(innerWidth<700?.8:1);fish.push({x:rnd(.1,.9),y:rnd(.15,.85),a:rnd(0,6.28),v:rnd(26,44),s,ph:rnd(0,6),c:PAL[i%PAL.length],tn:rnd(0,100),sp:[[1+(i%2),rnd(-.5,.5),rnd(.7,1.1)],[4+(i%3),rnd(-.6,.6),rnd(.6,1)],[7+(i%2),rnd(-.4,.4),rnd(.5,.8)]],init:true})}};
  const WV=[.5,.86,1,1,.96,.86,.73,.58,.44,.31,.2,.12];
  const drawFish=(f,sh)=>{const n=WV.length,seg=6.4*f.s,P=[];let px=f.x,py=f.y;
    for(let i=0;i<n;i++){const ang=f.a+Math.sin(f.ph-i*.55)*.085*i*(.6+f.v/70);P.push([px,py,ang]);px-=Math.cos(ang)*seg;py-=Math.sin(ang)*seg}
    const ox=sh?7*f.s:0,oy=sh?11*f.s:0,L=[],Rr=[];
    P.forEach(([a,b,ang],i)=>{const wd=WV[i]*8.2*f.s,nx=-Math.sin(ang),ny=Math.cos(ang);L.push([a+nx*wd+ox,b+ny*wd+oy]);Rr.push([a-nx*wd+ox,b-ny*wd+oy])});
    const nose=[f.x+Math.cos(f.a)*7*f.s+ox,f.y+Math.sin(f.a)*7*f.s+oy],tl=P[n-1],ta=tl[2]+Math.sin(f.ph-n*.55)*.5;
    const body=()=>{x.beginPath();x.moveTo(nose[0],nose[1]);x.quadraticCurveTo(L[0][0]+Math.cos(f.a)*3*f.s,L[0][1]+Math.sin(f.a)*3*f.s,L[1][0],L[1][1]);for(let i=2;i<n;i++)x.lineTo(L[i][0],L[i][1]);for(let i=n-1;i>0;i--)x.lineTo(Rr[i][0],Rr[i][1]);x.quadraticCurveTo(Rr[0][0]+Math.cos(f.a)*3*f.s,Rr[0][1]+Math.sin(f.a)*3*f.s,nose[0],nose[1]);x.closePath()};
    const tail=()=>{const bx=tl[0]+ox,by=tl[1]+oy,l=17*f.s;x.beginPath();x.moveTo(bx,by);x.quadraticCurveTo(bx-Math.cos(ta+.2)*l*.6,by-Math.sin(ta+.2)*l*.6,bx-Math.cos(ta+.62)*l,by-Math.sin(ta+.62)*l);x.quadraticCurveTo(bx-Math.cos(ta)*l*.55,by-Math.sin(ta)*l*.55,bx-Math.cos(ta-.62)*l,by-Math.sin(ta-.62)*l);x.quadraticCurveTo(bx-Math.cos(ta-.2)*l*.6,by-Math.sin(ta-.2)*l*.6,bx,by);x.closePath()};
    const fins=()=>{const [a,b,ang]=P[2],wd=WV[2]*8.2*f.s,fl=11*f.s,sw=Math.sin(f.ph*.9)*.25;for(const k of[1,-1]){const nx=-Math.sin(ang)*k,ny=Math.cos(ang)*k,bx=a+nx*wd*.9+ox,by=b+ny*wd*.9+oy,fa=ang+k*(2.2+sw);x.beginPath();x.moveTo(bx,by);x.quadraticCurveTo(bx+Math.cos(fa-.5*k)*fl,by+Math.sin(fa-.5*k)*fl,bx+Math.cos(fa)*fl*1.15,by+Math.sin(fa)*fl*1.15);x.quadraticCurveTo(bx+Math.cos(fa+.7*k)*fl*.6,by+Math.sin(fa+.7*k)*fl*.6,bx-Math.cos(ang)*5*f.s,by-Math.sin(ang)*5*f.s);x.closePath();x.fill()}};
    if(sh){x.fillStyle='rgba(2,30,34,.26)';body();x.fill();tail();x.fill();return}
    x.globalAlpha=.78;x.fillStyle=f.c[0];fins();tail();x.fill();x.globalAlpha=1;
    x.fillStyle=f.c[0];body();x.fill();
    x.save();body();x.clip();x.fillStyle=f.c[1];for(const[i,o,r]of f.sp){const p=P[Math.min(n-1,i)],wd=WV[Math.min(n-1,i)]*8.2*f.s;x.beginPath();x.ellipse(p[0]-Math.sin(p[2])*o*wd,p[1]+Math.cos(p[2])*o*wd,wd*1.25*r,wd*.95*r,p[2],0,6.29);x.fill()}
    const g=x.createLinearGradient(L[3][0],L[3][1],Rr[3][0],Rr[3][1]);g.addColorStop(0,'rgba(0,0,0,.2)');g.addColorStop(.5,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(0,0,0,.2)');x.fillStyle=g;x.fillRect(f.x-90*f.s,f.y-90*f.s,180*f.s,180*f.s);x.restore();
    x.fillStyle='#14201f';for(const k of[1,-1]){x.beginPath();x.arc(f.x+Math.cos(f.a)*2.2*f.s-Math.sin(f.a)*k*3.6*f.s,f.y+Math.sin(f.a)*2.2*f.s+Math.cos(f.a)*k*3.6*f.s,1.25*f.s,0,6.29);x.fill()}};
  const frame=(t,once)=>{raf=0;if(!once){if(!on||document.hidden)return;raf=requestAnimationFrame(frame)}const dt=Math.min(.05,(t-last)/1000||.016);last=t;
    for(const f of fish)if(f.init){f.x*=w;f.y*=h;f.init=false}
    x.clearRect(0,0,w,h);
    /* круги на воде */
    for(let i=rip.length-1;i>=0;i--){const r=rip[i],k=(t-r.t)/1400;if(k>=1){rip.splice(i,1);continue}x.lineWidth=2*(1-k);for(const j of[0,.28]){const kk=k-j;if(kk<=0)continue;x.strokeStyle=`rgba(220,255,250,${.5*(1-kk)})`;x.beginPath();x.arc(r.x,r.y,6+kk*r.r,0,6.29);x.stroke()}}
    /* корм */
    for(const p of food){p.s=Math.max(2.2,p.s-dt*.25);x.fillStyle='#ffe2a6';x.beginPath();x.arc(p.x+Math.sin(t/600+p.x)*1.5,p.y,p.s,0,6.29);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(p.x-1,p.y-1,p.s*.4,0,6.29);x.fill()}
    if(!once)for(const f of fish){let want,sp=f.v;
      if(food.length){let b=null,bd=1e9;for(const p of food){const d=Math.hypot(p.x-f.x,p.y-f.y);if(d<bd){bd=d;b=p}}want=Math.atan2(b.y-f.y,b.x-f.x);sp=Math.min(150,f.v*2.4+bd*.12);
        if(bd<12*f.s){food.splice(food.indexOf(b),1);rip.push({x:b.x,y:b.y,t,r:26})}}
      else{f.tn+=dt;want=f.a+Math.sin(f.tn*.7+f.ph*.1)*.5*dt*6;const m=70;let cx=0,cy=0;if(f.x<m)cx=1;else if(f.x>w-m)cx=-1;if(f.y<m)cy=1;else if(f.y>h-m)cy=-1;if(cx||cy)want=Math.atan2(cy||Math.sin(f.a)*.4,cx||Math.cos(f.a)*.4);
        if(ptr&&!cx&&!cy){const d=Math.hypot(ptr.x-f.x,ptr.y-f.y);if(d<230&&d>46)want=Math.atan2(ptr.y-f.y,ptr.x-f.x)+.5;if(d<230)sp=f.v*1.35}}
      let da=((want-f.a+9.4248)%6.2832)-3.1416;const mt=(food.length?3.2:1.5)*dt;f.a+=Math.max(-mt,Math.min(mt,da));f.cv=(f.cv||sp)+(sp-(f.cv||sp))*Math.min(1,dt*2.5);
      f.x+=Math.cos(f.a)*f.cv*dt;f.y+=Math.sin(f.a)*f.cv*dt;f.ph+=dt*(3.2+f.cv*.085)}
    for(const f of fish)drawFish(f,true);for(const f of fish)drawFish(f,false)};
  const go=()=>{if(on&&!raf&&!document.hidden&&!calm)raf=requestAnimationFrame(frame)};
  const drop=(px,py,t)=>{if(calm)return;if(food.length>7)food.shift();food.push({x:px,y:py,s:4.6});rip.push({x:px,y:py,t:t||performance.now(),r:44})};
  seed();fit();new ResizeObserver(()=>{const ow=w,oh=h;fit();if(ow&&w)for(const f of fish)if(!f.init){f.x*=w/ow;f.y*=h/oh}}).observe(box);
  new IntersectionObserver(e=>{on=e[0].isIntersecting;go()},{rootMargin:'60px'}).observe(box);document.addEventListener('visibilitychange',go);
  sec.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;const r=box.getBoundingClientRect();drop(e.clientX-r.left,e.clientY-r.top)});
  sec.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=box.getBoundingClientRect();ptr={x:e.clientX-r.left,y:e.clientY-r.top}});sec.addEventListener('pointerleave',()=>ptr=null);
  const fb=$('.feed',sec);if(fb)fb.onclick=()=>{const wide=w>900;for(let i=0;i<3;i++)setTimeout(()=>drop(rnd(wide?w*.56:w*.12,w*.9),rnd(h*(wide?.2:.06),h*(wide?.8:.3))),i*260)};
});

/* ── вкладки «утро, день, вечер» */
const day=$('#day');if(day){const tabs=$$('[role=tab]',day),pans=$$('[role=tabpanel]',day);
  const sel=(i,f)=>{tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1});pans.forEach((p,k)=>p.hidden=k!==i);if(f)tabs[i].focus()};
  tabs.forEach((t,i)=>{t.onclick=()=>sel(i);t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();sel((i+d+tabs.length)%tabs.length,true)}if(e.key==='Home'){e.preventDefault();sel(0,true)}if(e.key==='End'){e.preventDefault();sel(tabs.length-1,true)}})})}

/* ── маршрут к морю: линия растёт вместе с прокруткой */
const rt=$('#route');if(rt&&!calm){const li=$$('.steps li',rt),ln=$('.rline i',rt);let tick=false;
  const upd=()=>{tick=false;const r=rt.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.62-r.top)/r.height));ln.style.setProperty('--p',p.toFixed(3));li.forEach((l,i)=>l.classList.toggle('on',p>=(i+.5)/li.length-.02))};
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
const mb=$('#mapb');if(mb)mb.onclick=()=>{const f=document.createElement('iframe'),m=$('#map');f.title='Карта: Геленджик, улица Серафимовича, 7/1';f.loading='lazy';f.src='https://yandex.ru/map-widget/v1/?ll=38.079222%2C44.565548&z=16&pt=38.079222%2C44.565548%2Cpm2rdm';m.replaceChildren(f);f.tabIndex=0;f.focus()};

/* ── бронирование */
const bf=$('#bform');if(bf){const ROOMS=[{"k": "2", "n": "Двухместный номер", "s": "двухместный номер", "g": 2, "lo": 4000, "hi": 6000}, {"k": "3", "n": "Трёхместный номер", "s": "трёхместный номер", "g": 3, "lo": 5000, "hi": 7000}, {"k": "4", "n": "Номер на 3–4 гостей", "s": "номер на 3–4 гостей", "g": 4, "lo": 6000, "hi": 8000}],din=$('#din'),dout=$('#dout'),gv=$('#gv'),gh=$('#g'),err=$('#derr'),rn=$('#rnote'),radios=$$('input[name=room]',bf),nm=$('#nm'),sms=$('#a-sms');
  const MG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const pl=(n,a,b,c)=>{const d=n%100,u=n%10;return d>10&&d<20?c:u===1?a:u>1&&u<5?b:c},rub=v=>v.toLocaleString('ru-RU').replace(/\u00a0|\u202f/g,' ')+' ₽';
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,parse=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');if(!m)return null;const d=new Date(+m[1],m[2]-1,+m[3]);return d.getMonth()===m[2]-1&&+m[1]>2000&&+m[1]<2100?d:null};
  const today=new Date;today.setHours(0,0,0,0);din.min=iso(today);const tm=new Date(today);tm.setDate(tm.getDate()+1);dout.min=iso(tm);
  const q=new URLSearchParams(location.search);
  if(parse(q.get('in')))din.value=q.get('in');if(parse(q.get('out')))dout.value=q.get('out');
  let g=Math.max(1,Math.min(8,parseInt(q.get('g'))||2));const want=q.get('n');
  let pick=null;if(ROOMS.some(r=>r.k===want)){pick=want;radios.forEach(r=>r.checked=r.value===want);if(!q.get('g'))g=ROOMS.find(r=>r.k===want).g>2?ROOMS.find(r=>r.k===want).g:2;if(want==='4'&&!q.get('g'))g=4}
  /* для компании больше четырёх: самый недорогой набор номеров */
  const combo=n=>{let best=null;const rec=(i,list,cap,lo)=>{if(cap>=n){if(!best||lo<best.lo||(lo===best.lo&&list.length<best.list.length))best={list:[...list],lo};return}if(list.length>=4)return;for(let k=i;k<ROOMS.length;k++)rec(k,[...list,ROOMS[k]],cap+ROOMS[k].g,lo+ROOMS[k].lo)};rec(0,[],0,0);return best.list};
  const upd=()=>{gv.textContent=g;gh.value=g;$('#gt').textContent=pl(g,'гость','гостя','гостей');$('#gm').disabled=g<=1;$('#gp').disabled=g>=8;
    let list;
    if(g>4){list=combo(g);radios.forEach(r=>r.disabled=true);rn.hidden=false;rn.textContent=`Для компании из ${g} гостей нужно ${list.length} ${pl(list.length,'номер','номера','номеров')}: сайт подобрал самый недорогой вариант. Другое сочетание обсудите со Снежаной.`}
    else{rn.hidden=true;radios.forEach(r=>{r.disabled=ROOMS.find(x=>x.k===r.value).g<g});const c=radios.find(r=>r.value===pick&&!r.disabled)||radios.find(r=>!r.disabled);c.checked=true;list=[ROOMS.find(x=>x.k===c.value)]}
    const cnt={};list.forEach(r=>cnt[r.k]=(cnt[r.k]||0)+1);const rt=Object.keys(cnt).map(k=>{const r=ROOMS.find(x=>x.k===k);return cnt[k]>1?`${r.s} × ${cnt[k]}`:r.s}).join(' + ');
    const lo=list.reduce((s,r)=>s+r.lo,0),hi=list.reduce((s,r)=>s+r.hi,0);
    const a=parse(din.value),b=parse(dout.value);let nights=0,e='',soft=false;
    if(din.value&&a)dout.min=iso(new Date(a.getFullYear(),a.getMonth(),a.getDate()+1));
    if(a&&a<today)e='Дата заезда уже прошла. Выберите другую.';
    else if(a&&b){nights=Math.round((b-a)/864e5);if(nights<=0){nights=0;e='Выезд должен быть позже заезда.'}else if(nights===1){soft=true;e='В карточке дома указано бронирование от двух ночей. На одну ночь уточните у Снежаны.'}else if(nights>60){soft=true;e='Для такого долгого отдыха лучше позвонить Снежане: цену обсудят отдельно.'}}
    err.hidden=!e;err.textContent=e;err.classList.toggle('soft',soft);din.setAttribute('aria-invalid',!!e&&!soft);
    const dt=d=>`${d.getDate()} ${MG[d.getMonth()]}`,gs=`${g} ${pl(g,'гость','гостя','гостей')}`,ns=`${nights} ${pl(nights,'ночь','ночи','ночей')}`;
    $('#s-d').textContent=nights?`${dt(a)} — ${dt(b)}, ${ns}`:'выберите даты';$('#s-g').textContent=gs;$('#s-r').textContent=rt.charAt(0).toUpperCase()+rt.slice(1);
    $('#s-t').textContent=nights?`от ${rub(lo*nights)} до ${rub(hi*nights)}`:`${rub(lo).replace(' ₽','')}–${rub(hi)} за ночь`;
    const name=nm.value.trim().replace(/\s+/g,' ').slice(0,40);
    const msg=`Здравствуйте, Снежана! ${name?`Меня зовут ${name}. `:''}Хотим забронировать в «Александре» ${rt}`+(nights?`: заезд ${dt(a)}, выезд ${dt(b)} (${ns}), ${gs}. Подскажите, пожалуйста, свободно ли и какая будет цена?`:`, ${gs}. Подскажите, пожалуйста, цену и свободные даты.`);
    sms.href=`sms:+79189822105?&body=${encodeURIComponent(msg)}`;bf._msg=msg};
  $('#gm').onclick=()=>{g=Math.max(1,g-1);upd()};$('#gp').onclick=()=>{g=Math.min(8,g+1);upd()};
  for(const e of[din,dout])e.addEventListener('change',upd);radios.forEach(r=>r.addEventListener('change',()=>{pick=r.value;upd()}));nm.addEventListener('input',upd);bf.addEventListener('submit',e=>e.preventDefault());
  $('#a-copy').onclick=async()=>say($('#msg'),await put(bf._msg)?'Заявка скопирована. Вставьте её в SMS или мессенджер.':'Не получилось скопировать. Позвоните Снежане.');
  upd()}
})();
