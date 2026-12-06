/* База отдыха «Воздух» — общие скрипты */
(function(){
  var d=document,root=d.documentElement;root.classList.remove('no-js');
  var WA='79615993315',BP=1240;

  /* шапка и мобильная панель */
  var top=d.querySelector('.top'),mbar=d.querySelector('.mbar');
  function onScroll(){var y=window.scrollY;if(top)top.classList.toggle('scrolled',y>8);if(mbar)mbar.classList.toggle('show',y>380)}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* меню */
  var burger=d.querySelector('.burger'),drawer=d.querySelector('.drawer'),main=d.querySelector('main'),foot=d.querySelector('.foot');
  function setMenu(open){
    root.classList.toggle('menu-open',open);burger.setAttribute('aria-expanded',open);burger.setAttribute('aria-label',open?'Закрыть меню':'Меню');
    drawer.inert=!open;[main,foot,mbar].forEach(function(el){if(el)el.inert=open});
    d.body.style.overflow=open?'hidden':'';
  }
  if(burger&&drawer){drawer.inert=true;
    burger.addEventListener('click',function(){setMenu(!root.classList.contains('menu-open'))});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('menu-open')){setMenu(false);burger.focus()}});
    window.addEventListener('resize',function(){if(innerWidth>BP&&root.classList.contains('menu-open'))setMenu(false)});
  }

  /* появление при прокрутке */
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){io.observe(el)});
    /* подстраховка: если наблюдатель не сработал (печать, якорь), показываем всё, что уже выше экрана */
    setTimeout(function(){rv.forEach(function(el){if(el.getBoundingClientRect().top<innerHeight)el.classList.add('in')})},1200);
  }else rv.forEach(function(el){el.classList.add('in')});

  /* лайтбокс */
  var lb=d.querySelector('.lb');
  if(lb){
    var img=lb.querySelector('img'),cap=lb.querySelector('.lb-cap'),cnt=lb.querySelector('.lb-count'),list=[],idx=0,last=null;
    function show(i){idx=(i+list.length)%list.length;var it=list[idx];img.src=it.src;img.alt=it.alt;cap.textContent=it.alt;cnt.textContent=(idx+1)+' / '+list.length;
      [1,-1].forEach(function(k){var n=list[(idx+k+list.length)%list.length];if(n){var im=new Image();im.src=n.src}})}
    function visible(group){return [].filter.call(group.querySelectorAll('[data-lb]'),function(b){return !b.closest('[hidden]')&&!b.closest('.slider')})}
    function open(group,el){
      var sl=el.closest('.slider');
      if(sl){var tb=[].slice.call(sl.querySelectorAll('.thumbs button'));list=tb.map(function(b){return{src:b.getAttribute('data-src'),alt:b.querySelector('img').alt}});
        last=el;show(Math.max(0,tb.findIndex(function(b){return b.getAttribute('aria-current')==='true'})));return openUI()}
      var vis=visible(group);list=vis.map(function(b){var i=b.querySelector('img');return{src:b.getAttribute('data-lb'),alt:(i&&i.alt)||b.getAttribute('aria-label')||''}});
      last=el;show(Math.max(0,vis.indexOf(el)));openUI();
    }
    function openUI(){
      lb.classList.add('open');lb.setAttribute('aria-hidden','false');lb.inert=false;
      [main,top,foot,mbar].forEach(function(x){if(x)x.inert=true});d.body.style.overflow='hidden';lb.querySelector('.lb-x').focus();
    }
    function close(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true');lb.inert=true;[main,top,foot,mbar].forEach(function(x){if(x)x.inert=false});d.body.style.overflow='';if(last)last.focus()}
    lb.inert=true;
    d.addEventListener('click',function(e){var b=e.target.closest('[data-lb]');if(b&&!lb.contains(b)){e.preventDefault();open(b.closest('[data-lb-group]')||d,b)}});
    lb.querySelector('.lb-x').onclick=close;lb.querySelector('.lb-prev').onclick=function(){show(idx-1)};lb.querySelector('.lb-next').onclick=function(){show(idx+1)};
    lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lb-stage'))close()});
    d.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(idx+1);if(e.key==='ArrowLeft')show(idx-1)});
    var sx=null;lb.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
    lb.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(idx+(dx<0?1:-1));sx=null});
  }

  /* слайдеры номеров */
  d.querySelectorAll('.slider').forEach(function(s){
    var m=s.querySelector('.slide-main'),pic=m.querySelector('img'),btns=[].slice.call(s.querySelectorAll('.thumbs button')),c=s.querySelector('.slide-count'),i=0;
    function go(n){i=(n+btns.length)%btns.length;var b=btns[i],src=b.getAttribute('data-src');pic.style.opacity=.3;
      var tmp=new Image();tmp.onload=tmp.onerror=function(){pic.src=src;pic.alt=b.querySelector('img').alt;pic.style.opacity=1};tmp.src=src;
      btns.forEach(function(x,k){x.setAttribute('aria-current',k===i?'true':'false')});c.textContent=(i+1)+' / '+btns.length;m.setAttribute('data-lb',src)}
    btns.forEach(function(b,k){b.addEventListener('click',function(){go(k)})});
    s.querySelector('.prev').addEventListener('click',function(e){e.stopPropagation();go(i-1)});
    s.querySelector('.next').addEventListener('click',function(e){e.stopPropagation();go(i+1)});
    var sx=null;m.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
    m.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));m.dataset.swiped=1;setTimeout(function(){delete m.dataset.swiped},60)}sx=null});
    m.addEventListener('click',function(e){if(m.dataset.swiped){e.stopImmediatePropagation();e.preventDefault()}},true);
  });

  /* фильтр галереи */
  d.querySelectorAll('.filters').forEach(function(f){
    var g=d.querySelector(f.getAttribute('data-for'));
    f.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
      f.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      var k=b.getAttribute('data-f');g.querySelectorAll('[data-cat]').forEach(function(it){it.hidden=!(k==='all'||it.getAttribute('data-cat').split(' ').indexOf(k)>-1)});
    });
  });

  /* длинные отзывы */
  d.querySelectorAll('.rev-more').forEach(function(p){
    if(p.scrollHeight<=p.clientHeight+8){p.classList.add('open');return}
    var b=d.createElement('button');b.type='button';b.className='rev-tg';b.textContent='Читать полностью';b.setAttribute('aria-expanded','false');
    b.addEventListener('click',function(){var o=p.classList.toggle('open');b.textContent=o?'Свернуть':'Читать полностью';b.setAttribute('aria-expanded',o)});
    p.after(b);
  });

  /* заявка на бронирование */
  var form=d.getElementById('book');
  if(form){
    var $=function(id){return d.getElementById(id)},state={adults:2,kids:0};
    var inD=$('date-in'),outD=$('date-out');
    function iso(dt){return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0')}
    function pd(v){var p=v.split('-');return new Date(+p[0],p[1]-1,+p[2])}
    var today=new Date();today.setHours(0,0,0,0);inD.min=iso(today);var tm=new Date(today);tm.setDate(tm.getDate()+1);outD.min=iso(tm);
    function nights(){if(!inD.value||!outD.value)return 0;return Math.round((pd(outD.value)-pd(inD.value))/864e5)}
    function fmt(v){if(!v)return '';var p=v.split('-');return p[2]+'.'+p[1]+'.'+p[0]}
    function plural(n,a,b,c){var m=n%10,h=n%100;return m===1&&h!==11?a:(m>=2&&m<=4&&(h<10||h>=20)?b:c)}
    /* выбранный номер из ссылки ?room= */
    var q=(location.search.match(/[?&]room=([a-z]+)/)||[])[1];if(q){var r=form.querySelector('[name=room][data-key="'+q+'"]');if(r)r.checked=true}
    form.querySelectorAll('.step').forEach(function(st){
      var k=st.getAttribute('data-k'),o=st.querySelector('output'),min=+st.getAttribute('data-min'),max=+st.getAttribute('data-max');
      st.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;state[k]=Math.min(max,Math.max(min,state[k]+(+b.getAttribute('data-d'))));o.textContent=state[k];
        st.querySelector('[data-d="-1"]').disabled=state[k]<=min;st.querySelector('[data-d="1"]').disabled=state[k]>=max;upd()});
      st.querySelector('[data-d="-1"]').disabled=state[k]<=min;
    });
    /* даты правим только на change (не перезаписываем при наборе) */
    inD.addEventListener('change',function(){if(!inD.value)return upd();if(inD.value<inD.min)inD.value=inD.min;var t=pd(inD.value);t.setDate(t.getDate()+1);outD.min=iso(t);if(!outD.value||outD.value<=inD.value){t.setDate(t.getDate()+6);outD.value=iso(t)}upd()});
    outD.addEventListener('change',upd);
    form.addEventListener('change',upd);form.addEventListener('input',function(e){if(e.target.tagName==='TEXTAREA'||e.target.type==='text')upd()});
    form.addEventListener('submit',function(e){e.preventDefault()});
    var text='';
    function upd(){
      var n=nights(),room=form.querySelector('[name=room]:checked'),roomTxt=room?room.value:'',pet=form.querySelector('[name=pet]:checked'),late=form.querySelector('[name=late]:checked'),name=$('b-name').value.trim(),com=$('b-com').value.trim();
      var g=state.adults+state.kids,guests=state.adults+' '+plural(state.adults,'взрослый','взрослых','взрослых')+(state.kids?', '+state.kids+' '+plural(state.kids,'ребёнок','ребёнка','детей'):'');
      var bad=!!(inD.value&&outD.value&&n<=0);outD.setAttribute('aria-invalid',bad?'true':'false');$('d-err').hidden=!bad;
      $('s-dates').textContent=inD.value&&outD.value&&n>0?fmt(inD.value)+' — '+fmt(outD.value):(bad?'выезд раньше заезда':'не выбраны');
      $('s-n').textContent=n>0?n+' '+plural(n,'ночь','ночи','ночей'):'—';
      $('s-g').textContent=guests;$('s-r').textContent=roomTxt||'подберут хозяева';
      var warn=$('g-warn');if(warn){var cap=room?+room.getAttribute('data-cap'):6;warn.hidden=g<=cap;warn.textContent=cap>=6?'Больше 6 гостей — понадобится два номера, Светлана подберёт варианты.':'В этом номере до '+cap+' гостей — для вашей компании подойдёт семейный номер или два номера.'}
      text='Здравствуйте, Светлана! Хотим отдохнуть в «Воздухе».\n'+
        (inD.value&&n>0?'Даты: '+fmt(inD.value)+' — '+fmt(outD.value)+' ('+n+' '+plural(n,'ночь','ночи','ночей')+')\n':'Даты: подскажите свободные\n')+
        'Гостей: '+guests+'\n'+(roomTxt?'Номер: '+roomTxt+'\n':'')+(pet?'С нами питомец — можно ли?\n':'')+(late?'Приедем поздно вечером\n':'')+(com?'Пожелания: '+com+'\n':'')+(name?'Меня зовут '+name+'.\n':'')+'Подскажите, пожалуйста, есть ли свободный номер и сколько будет стоить?';
      $('s-msg').textContent=text;
      $('b-wa').href='https://wa.me/'+WA+'?text='+encodeURIComponent(text);
      var mw=d.querySelector('.mbar .btn-wa');if(mw)mw.href=$('b-wa').href;
    }
    var toast=d.querySelector('.toast');
    function say(t){toast.textContent=t;toast.classList.add('show');clearTimeout(say.t);say.t=setTimeout(function(){toast.classList.remove('show')},2600)}
    $('b-copy').addEventListener('click',function(){
      var done=function(){say('Текст заявки скопирован')};
      if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(done,fallback);else fallback();
      function fallback(){var t=d.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity=0;d.body.appendChild(t);t.select();try{d.execCommand('copy')}catch(e){}t.remove();done()}
    });
    upd();
  }

  var y=d.getElementById('year');if(y)y.textContent=new Date().getFullYear();
})();
