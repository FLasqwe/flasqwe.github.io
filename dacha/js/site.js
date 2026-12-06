/* База отдыха «Дача пуТИНА» — общие скрипты */
(function(){
  var d=document,root=d.documentElement;root.classList.remove('no-js');
  var PHONE='+79023827434',WA='79023827434';
  var isIOS=/iP(hone|ad|od)/.test(navigator.userAgent);
  function smsHref(t){return 'sms:'+PHONE+(isIOS?'&':'?')+'body='+encodeURIComponent(t)}
  function waHref(t){return 'https://wa.me/'+WA+'?text='+encodeURIComponent(t)}
  function plural(n,a,b,c){var m=n%10,h=n%100;return m===1&&h!==11?a:(m>=2&&m<=4&&(h<10||h>=20)?b:c)}
  function iso(dt){return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0')}
  function pd(v){var p=v.split('-');return new Date(+p[0],p[1]-1,+p[2])}
  function fmt(v){if(!v)return '';var p=v.split('-');return p[2]+'.'+p[1]+'.'+p[0]}
  var today=new Date();today.setHours(0,0,0,0);

  /* шапка и мобильная панель */
  var top=d.querySelector('.top'),mbar=d.querySelector('.mbar');
  function onScroll(){var y=window.scrollY;if(top)top.classList.toggle('scrolled',y>8);if(mbar)mbar.classList.toggle('show',y>420)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* меню */
  var burger=d.querySelector('.burger'),drawer=d.querySelector('.drawer'),main=d.querySelector('main'),foot=d.querySelector('.foot');
  function setMenu(open){
    root.classList.toggle('menu-open',open);burger.setAttribute('aria-expanded',open);
    drawer.inert=!open;[main,foot,mbar].forEach(function(el){if(el)el.inert=open});
    d.body.style.overflow=open?'hidden':'';
  }
  if(burger&&drawer){drawer.inert=true;
    burger.addEventListener('click',function(){setMenu(!root.classList.contains('menu-open'))});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('menu-open')){setMenu(false);burger.focus()}});
    window.addEventListener('resize',function(){if(innerWidth>1180&&root.classList.contains('menu-open'))setMenu(false)});
  }

  /* появление при прокрутке */
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){io.observe(el)});
    /* подстраховка: всё, что уже на экране или выше, показываем сразу */
    setTimeout(function(){rv.forEach(function(el){if(el.getBoundingClientRect().top<innerHeight)el.classList.add('in')})},1200);
  }else rv.forEach(function(el){el.classList.add('in')});

  /* лайтбокс */
  var lb=d.querySelector('.lb');
  if(lb){
    var img=lb.querySelector('img'),cap=lb.querySelector('.lb-cap'),cnt=lb.querySelector('.lb-count'),list=[],idx=0,last=null;
    function show(i){idx=(i+list.length)%list.length;var it=list[idx];img.src=it.src;img.alt=it.alt;cap.textContent=it.alt;cnt.textContent=(idx+1)+' / '+list.length;
      [1,-1].forEach(function(k){var n=list[(idx+k+list.length)%list.length];if(n){var im=new Image();im.src=n.src}})}
    function visible(b){return !b.hidden&&!b.closest('[hidden]')}
    function open(el){
      var sl=el.closest('.slider');last=el;
      if(sl){var tb=[].slice.call(sl.querySelectorAll('.thumbs button'));
        list=tb.map(function(b){return{src:b.getAttribute('data-src'),alt:b.querySelector('img').alt}});
        idx=Math.max(0,tb.findIndex(function(b){return b.getAttribute('aria-current')==='true'}));
      }else{
        var group=el.closest('[data-lb-group]')||d;
        var vis=[].filter.call(group.querySelectorAll('[data-lb]'),visible);
        list=vis.map(function(b){var i=b.querySelector('img');return{src:b.getAttribute('data-lb'),alt:(i&&i.alt)||b.getAttribute('aria-label')||''}});
        idx=Math.max(0,vis.indexOf(el));
      }
      show(idx);
      lb.classList.add('open');lb.setAttribute('aria-hidden','false');lb.inert=false;
      [main,top,foot,mbar].forEach(function(x){if(x)x.inert=true});d.body.style.overflow='hidden';lb.querySelector('.lb-x').focus();
      var multi=list.length>1;lb.querySelector('.lb-prev').hidden=!multi;lb.querySelector('.lb-next').hidden=!multi;
    }
    function close(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true');lb.inert=true;[main,top,foot,mbar].forEach(function(x){if(x)x.inert=false});d.body.style.overflow='';if(last&&last.focus)last.focus({preventScroll:true})}
    lb.inert=true;
    d.addEventListener('click',function(e){var b=e.target.closest('[data-lb]');if(b&&!lb.contains(b)){e.preventDefault();open(b)}});
    lb.querySelector('.lb-x').onclick=close;lb.querySelector('.lb-prev').onclick=function(){show(idx-1)};lb.querySelector('.lb-next').onclick=function(){show(idx+1)};
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lb-stage'))close()});
    d.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(idx+1);if(e.key==='ArrowLeft')show(idx-1)});
    var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
    lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50&&list.length>1)show(idx+(dx<0?1:-1));sx=null});
  }

  /* слайдеры домиков */
  d.querySelectorAll('.slider').forEach(function(s){
    var box=s.querySelector('.slide-main'),pic=box.querySelector('img'),btns=[].slice.call(s.querySelectorAll('.thumbs button')),c=s.querySelector('.slide-count'),i=0,tok=0;
    function go(n){i=(n+btns.length)%btns.length;var b=btns[i],src=b.getAttribute('data-src'),my=++tok;pic.style.opacity=.3;
      var tmp=new Image();tmp.onload=tmp.onerror=function(){if(my!==tok)return;pic.src=src;pic.alt=b.querySelector('img').alt;pic.style.opacity=1};tmp.src=src;
      btns.forEach(function(x,k){x.setAttribute('aria-current',k===i?'true':'false')});c.textContent=(i+1)+' / '+btns.length;box.setAttribute('data-lb',src);
      var th=s.querySelector('.thumbs');if(th){var l=b.offsetLeft-th.offsetLeft;if(l<th.scrollLeft||l+b.offsetWidth>th.scrollLeft+th.clientWidth)th.scrollTo({left:l-20,behavior:'smooth'})}}
    btns.forEach(function(b,k){b.addEventListener('click',function(){go(k)})});
    s.querySelector('.prev').addEventListener('click',function(e){e.stopPropagation();go(i-1)});
    s.querySelector('.next').addEventListener('click',function(e){e.stopPropagation();go(i+1)});
    var sx=null;box.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
    box.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));box.dataset.swiped=1;setTimeout(function(){delete box.dataset.swiped},60)}sx=null});
    box.addEventListener('click',function(e){if(box.dataset.swiped){e.stopImmediatePropagation();e.preventDefault()}},true);
  });

  /* фильтр галереи */
  d.querySelectorAll('.filters').forEach(function(f){
    var g=d.querySelector(f.getAttribute('data-for'));if(!g)return;
    f.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      f.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      var k=b.getAttribute('data-f');g.querySelectorAll('[data-cat]').forEach(function(it){it.hidden=!(k==='all'||it.getAttribute('data-cat')===k);if(!it.hidden)it.classList.add('in')});
    });
  });

  /* один день — переключение фото */
  var day=d.getElementById('day');
  if(day){
    var dimg=d.getElementById('day-img'),dcap=d.getElementById('day-cap'),items=[].slice.call(day.children),cur=items[0];
    function pick(li){if(li===cur)return;cur=li;items.forEach(function(x){x.classList.toggle('on',x===li)});dimg.style.opacity=.3;var src=li.getAttribute('data-img'),t=new Image();t.onload=t.onerror=function(){if(cur!==li)return;dimg.src=src;dimg.alt=li.getAttribute('data-cap');dcap.textContent=li.getAttribute('data-cap');dimg.style.opacity=1};t.src=src}
    items.forEach(function(li){li.addEventListener('mouseenter',function(){pick(li)});li.addEventListener('click',function(){pick(li)})});
    items.forEach(function(li){var im=new Image();im.src=li.getAttribute('data-img')});
    if('IntersectionObserver' in window&&matchMedia('(hover:none)').matches){
      var dio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)pick(e.target)})},{rootMargin:'-45% 0px -45% 0px'});
      items.forEach(function(li){dio.observe(li)});
    }
  }

  /* подбор домика */
  var pk=d.getElementById('picker');
  if(pk){
    var H={
      aframe:{t:'Треугольный домик',img:'img/aframe-pines-s.jpg',a:'#aframe',p:{
        pair:'Уютно вдвоём: своя кухня, душ и туалет в домике, большие окна в лес и терраса с мангалом.',
        family:'Удобно с детьми: санузел и кухня в домике, а детская площадка и батут — в паре шагов.',
        cold:'Для прохладного сезона лучший выбор: домики тёплые, гости приезжали даже в феврале.'}},
      dom:{t:'Двухэтажный дом',img:'img/interior-s.jpg',a:'#dom',p:{group:'Для компании: кухня и большая обеденная зона на первом этаже, спальные места наверху, веранда и мангал у входа.'}},
      veranda:{t:'Домик с верандой',img:'img/cabin-big-s.jpg',a:'#veranda',p:{summer:'Простой и уютный вариант на лето: кровати, холодильник и плитка внутри, своя веранда с мангалом, тёплый душ и туалет — на территории.'}}
    };
    var pimg=d.getElementById('pk-img'),pt=d.getElementById('pk-title'),ptx=d.getElementById('pk-text'),pl=d.getElementById('pk-link');
    function val(n){return (pk.querySelector('[name='+n+']:checked')||{}).value}
    function decide(){
      var who=val('who'),wc=val('wc'),when=val('when'),k,txt;
      if(who==='group'){k='dom';txt=H.dom.p.group+(wc==='out'?' Если хотите разъехаться по парам — спросите про несколько домиков с верандой.':'')}
      else if(wc==='out'&&when==='summer'){k='veranda';txt=H.veranda.p.summer+(who==='family'?' Для семьи из трёх человек — самое то.':'')}
      else{k='aframe';txt=when==='cold'?H.aframe.p.cold:H.aframe.p[who];if(wc==='out'&&when==='cold')txt+=' Домики с удобствами на улице лучше оставить на лето.'}
      var h=H[k];pt.textContent=h.t;ptx.textContent=txt;pl.setAttribute('href',h.a);pimg.alt=h.t;if(pimg.getAttribute('src')!==h.img)pimg.src=h.img;
    }
    pk.addEventListener('change',decide);decide();
  }

  /* уведомление и копирование */
  var toast=d.querySelector('.toast'),tt;
  function say(t){toast.textContent=t;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},2600)}
  function copy(text){var done=function(){say('Текст заявки скопирован')};
    function fallback(){var t=d.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity=0;d.body.appendChild(t);t.select();try{d.execCommand('copy')}catch(e){}t.remove();done()}
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(done,fallback);else fallback()}

  /* заявка на проживание */
  var form=d.getElementById('book');
  if(form){
    var $=function(id){return d.getElementById(id)},state={adults:2,kids:0};
    var inD=$('date-in'),outD=$('date-out');
    inD.min=iso(today);var tm=new Date(today);tm.setDate(tm.getDate()+1);outD.min=iso(tm);
    var q=new URLSearchParams(location.search).get('h');
    if(q){var r=form.querySelector('[data-h="'+q+'"]');if(r)r.checked=true}
    function nights(){if(!inD.value||!outD.value)return 0;return Math.round((pd(outD.value)-pd(inD.value))/864e5)}
    form.querySelectorAll('.step').forEach(function(st){
      var k=st.getAttribute('data-k'),o=st.querySelector('output'),min=+st.getAttribute('data-min'),max=+st.getAttribute('data-max');
      st.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;state[k]=Math.min(max,Math.max(min,state[k]+(+b.getAttribute('data-d'))));o.textContent=state[k];upd()});
    });
    inD.addEventListener('change',function(){
      if(inD.value&&inD.value<inD.min)inD.value=inD.min;
      if(inD.value){var t=pd(inD.value);t.setDate(t.getDate()+1);outD.min=iso(t);if(!outD.value||outD.value<=inD.value){t.setDate(t.getDate()+1);outD.value=iso(t)}}
      else outD.min=iso(tm);
      upd()});
    outD.addEventListener('change',upd);
    form.addEventListener('change',upd);form.addEventListener('input',function(e){if(e.target.tagName==='TEXTAREA'||e.target.type==='text')upd()});
    var text='';
    function upd(){
      var n=nights(),house=(form.querySelector('[name=house]:checked')||{}).value,name=$('b-name').value.trim(),com=$('b-com').value.trim();
      var ex=[].map.call(form.querySelectorAll('[name=extra]:checked'),function(x){return x.value});
      var guests=state.adults+' '+plural(state.adults,'взрослый','взрослых','взрослых')+(state.kids?', '+state.kids+' '+plural(state.kids,'ребёнок','ребёнка','детей'):'');
      var bad=!!(inD.value&&outD.value&&n<=0);outD.setAttribute('aria-invalid',bad?'true':'false');$('d-err').hidden=!bad;
      $('s-dates').textContent=inD.value&&outD.value&&n>0?fmt(inD.value)+' — '+fmt(outD.value):(bad?'выезд раньше заезда':'не выбраны');
      $('s-n').textContent=n>0?n+' '+plural(n,'ночь','ночи','ночей'):'—';
      $('s-g').textContent=guests;$('s-h').textContent=house||'на выбор хозяев';
      text='Здравствуйте, Наталья! Хотим отдохнуть на «Даче пуТИНА».\n'+
        (inD.value&&n>0?'Даты: '+fmt(inD.value)+' — '+fmt(outD.value)+' ('+n+' '+plural(n,'ночь','ночи','ночей')+')\n':'Даты: подскажите свободные\n')+
        'Гостей: '+guests+'\n'+(house?'Домик: '+house+'\n':'')+ex.map(function(x){return x+'\n'}).join('')+(com?'Комментарий: '+com+'\n':'')+(name?'Меня зовут '+name+'.\n':'')+
        'Подскажите, пожалуйста, есть ли свободный домик и сколько это будет стоить?';
      $('s-msg').textContent=text;
      $('b-sms').href=smsHref(text);$('b-wa').href=waHref(text);
    }
    $('b-copy').addEventListener('click',function(){copy(text)});
    upd();
  }

  /* заявка на праздник */
  var ev=d.getElementById('event');
  if(ev){
    var ed=d.getElementById('e-date'),eg=d.getElementById('e-guests');ed.min=iso(today);
    function eupd(){
      var opts=[].map.call(ev.querySelectorAll('[name=e-opt]:checked'),function(x){return x.value}),name=d.getElementById('e-name').value.trim(),g=parseInt(eg.value,10);
      if(ed.value&&ed.value<ed.min)ed.value=ed.min;
      var t='Здравствуйте, Наталья! Хотим отметить праздник у вас на базе.\n'+'Повод: '+d.getElementById('e-kind').value+'\n'+
        (ed.value?'Дата: '+fmt(ed.value)+'\n':'Дата: пока выбираем\n')+(g>0?'Гостей: около '+g+'\n':'')+opts.map(function(x){return x+'\n'}).join('')+(name?'Меня зовут '+name+'.\n':'')+
        'Подскажите, пожалуйста, свободен ли павильон и какие условия?';
      d.getElementById('e-msg').textContent=t;d.getElementById('e-wa').href=waHref(t);d.getElementById('e-sms').href=smsHref(t);
    }
    ev.addEventListener('input',eupd);ev.addEventListener('change',eupd);eupd();
  }

  /* больше отзывов */
  var mr=d.getElementById('more-rev');
  if(mr){var rest=d.querySelectorAll('[data-more]');if(!rest.length)mr.hidden=true;
    mr.addEventListener('click',function(){rest.forEach(function(x){x.hidden=false});mr.hidden=true;if(rest[0]){rest[0].setAttribute('tabindex','-1');rest[0].focus({preventScroll:true})}})}

  /* год в подвале */
  var y=d.getElementById('year');if(y)y.textContent=new Date().getFullYear();
})();
