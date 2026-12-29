(() => {
if (!document.querySelector("#directory") || window.__induraDesignReady) return;
window.__induraDesignReady = true;
const pageName = document.querySelector(".indura")?.dataset.page;
if (pageName) document.body.classList.add(pageName);
const trigger = document.querySelector('.fmenu');
const directory = document.querySelector('#directory');
const menus = [...directory.querySelectorAll('details')];

function closeSubmenus(except) {
  for (const menu of menus) {
    if (menu !== except) menu.open = false;
  }
}

function toggleNavigation(open) {
  trigger.setAttribute('aria-expanded', String(open));
  trigger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  directory.classList.toggle('visible', open);
  if (!open) closeSubmenus();
}
trigger.addEventListener('click', () => toggleNavigation(!directory.classList.contains('visible')));
for (const menu of menus) {
  menu.addEventListener('toggle', () => {
    if (!menu.open) return;
    closeSubmenus(menu);
    if (directory.classList.contains('visible')) {
      const top=menu.offsetTop;
      if (menu.getBoundingClientRect().top<directory.getBoundingClientRect().top) directory.scrollTop=Math.max(0,top);
    }
  });
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const active = menus.find(menu => menu.open);
  if (active) {
    active.open = false;
    active.querySelector('summary').focus();
  } else if (directory.classList.contains('visible')) {
    toggleNavigation(false);
    trigger.focus();
  }
});
function dismissNavigation(event) {
  if (!event.target.closest('.nav')) toggleNavigation(false);
  else if (!trigger.contains(event.target) && !directory.classList.contains('visible')) closeSubmenus(event.target.closest('details'));
}
document.addEventListener('pointerdown', dismissNavigation);
document.addEventListener('focusin', dismissNavigation);
matchMedia('(max-width:1000px)').addEventListener('change', () => toggleNavigation(false));
window.addEventListener('pageshow', () => toggleNavigation(false));

const $ = (selector, el=document)=>el.querySelector(selector);
const $$ = (selector, el=document)=>[...el.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = n=>Math.max(0,Math.min(1,n));
function freeze(control, paused) {
  control.classList.toggle('paused', paused);
  control.setAttribute('aria-label', (paused?'Play ':'Pause ')+control.dataset.name);
}
function displayExample(stage, current) {
  if (!stage) return;
  stage.dataset.active=String(current);
  $$('.slide',stage).forEach((view,i)=>view.hidden=i!==current);
}
const mosaic = $('.reels');
if(mosaic){
  const control=$('.feature .motion');
  const stop = paused=>{
    freeze(control,paused);
    mosaic.classList.toggle('still',paused);
  };
  stop(reduced.matches);
  control.addEventListener('click',()=>stop(!mosaic.classList.contains('still')));
  reduced.addEventListener('change',()=>stop(reduced.matches));
  if('IntersectionObserver'in window){
    new IntersectionObserver(([e])=>mosaic.classList.toggle('away',!e.isIntersecting)).observe(mosaic);
  }
}
const tour=$('.tour');
if(tour){
  const chapters=$$('.chapter',tour), skips=$$('[data-skip]',tour);
  const control=$('.motion',tour), back=$('[data-back]',tour), next=$('[data-next]',tour);
  const finish=$('.tour-nav a',tour);
  let which=0,playing=false,elapsed=0,time=0,frame=0;
  const delay=7100;
  function draw(){
    skips.forEach((b,i)=>{
      b.style.setProperty('--fill',i<which?1:i===which?clamp(elapsed/delay):0);
      b.setAttribute('aria-pressed',String(i===which));
    });
  }
  function tick(t){
    if(!playing)return;
    if(time) elapsed+=Math.min(t-time,180);
    time=t;
    if(elapsed>=delay){
      if(which===chapters.length-1){
        run(false);
        control.setAttribute('aria-label','Replay walkthrough');
        draw();
        return;
      }
      go(which+1);
    }else draw();
    frame=requestAnimationFrame(tick);
  }
  function run(yes){
    playing=yes;
    time=0;
    cancelAnimationFrame(frame);
    freeze(control,!yes);
    if(yes)frame=requestAnimationFrame(tick);
  }
  function go(index){
    which=index;
    elapsed=0;
    chapters.forEach((c,i)=>c.hidden=i!==index);
    const last=index===chapters.length-1;
    back.disabled=index===0;
    next.hidden=last;
    finish.hidden=!last;
    displayExample($('.showcase',tour),index);
    draw();
  }
  function navigate(index){
    run(false);
    go(index);
  }
  $$('[data-play]').forEach(opener=>opener.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey)return;
    event.preventDefault();
    go(0);
    tour.showModal();
    tour.scrollTop=0;
    run(!reduced.matches);
    mosaic?.classList.add('covered');
  }));
  tour.addEventListener('close',()=>{
    run(false);
    mosaic?.classList.remove('covered');
  });
  reduced.addEventListener('change',()=>run(false));
  back.addEventListener('click',()=>navigate(which-1));
  next.addEventListener('click',()=>navigate(which+1));
  control.addEventListener('click',()=>{
    if(elapsed>=delay)go(0);
    run(!playing);
  });
  skips.forEach((b,i)=>b.addEventListener('click',()=>navigate(i)));
  tour.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight' || e.key==='ArrowLeft'){
      e.preventDefault();
      navigate(Math.min(2,Math.max(which+(e.key==='ArrowLeft'?-1:1),0)));
    }
  });
}
for(const modal of $$('dialog:has([data-dismiss])')){
  $('[data-dismiss]',modal).addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
}
const finder=$('#finder'), query=$('#find');
if(finder){
  let index,loading;
  const status=$('[role=status]',finder),list=$('.results',finder);
  function result(item){
    const link=document.createElement('a');
    link.href=item.href;
    const mark=$('.lookup .ico').cloneNode(true);
    $('path',mark).setAttribute('d',item.path);
    const summary=document.createElement('span'),hint=document.createElement('small');
    hint.textContent=item.description;
    summary.append(item.name,hint);
    link.append(mark,summary);
    link.addEventListener('click',()=>finder.close());
    return link;
  }
  function update(){
    if(!index)return;
    const clean=query.value.toLowerCase().trim();
    const matches=clean?index.map(item=>{
      const name=item.name.toLowerCase(),desc=item.description.toLowerCase(),terms=item.terms.toLowerCase();
      const has=(a,t)=>t.length>2?a.includes(t):a.split(/[^a-z0-9]+/).some(w=>w===t);
      const scores=clean.split(/\s+/).map(t=>has(name,t)?5:has(desc,t)?2:has(terms,t)?1:0);
      return {item,score:scores.includes(0)?0:scores.reduce((n,v)=>n+v,0)+(name.includes(clean)?6:0)};
    }).filter(r=>r.score).sort((a,b)=>b.score-a.score).map(r=>r.item):index.slice(0,5);
    status.textContent=!clean?'Quick links':matches.length===0?'No matches. Try “wallet” or “clinic”.':matches.length+(matches.length===1?' result':' results');
    list.replaceChildren(...matches.map(result));
    $('#found').scrollTop=0;
  }
  async function open(){
    toggleNavigation(false);
    query.value='';
    finder.showModal();
    query.focus();
    if(!index){
      status.textContent='Loading…';
      try{
        loading??=fetch('/search.json').then(r=>r.json());
        index=await loading;
      }catch{
        loading=null;
        status.textContent='Search is unavailable. Please try again.';
        return;
      }
    }
    update();
  }
  $('.lookup').addEventListener('click',open);
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('dialog[open]')){
      e.preventDefault();
      open();
    }
  });
  query.addEventListener('input',update);
  finder.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target===query){$('a',list)?.click();return}
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    const links=$$('a',list),idx=links.indexOf(document.activeElement);
    e.preventDefault();
    if(e.key==='ArrowDown')(links[idx+1]||query).focus();
    else (idx===-1?links.at(-1):links[idx-1]||query)?.focus();
  });
}
function focusQuestion(){
  if(!location.hash.startsWith('#answer-'))return;
  const el=document.getElementById(location.hash.slice(1));
  if(!el||el.tagName!=='DETAILS')return;
  const input=$('#faq-query');
  if(input?.value){input.value='';input.dispatchEvent(new Event('input'))}
  el.open=true;
  requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}));
}
window.addEventListener('hashchange',focusQuestion);
window.addEventListener('pageshow',focusQuestion);
if(document.readyState==='complete')focusQuestion();

const timeline = $('.journey');
const cinema = $('.cinema#featured');
const reading = $('.reading');
const steps = $$('[data-step]');
const inlineDemo=$('.journey .showcase');
let scrollStep=-1;
function setStep(current) {
  steps.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
  displayExample(inlineDemo,current);
}
steps.forEach((button,i)=>button.addEventListener('click',()=>{
  setStep(i);
  const pin=$('.pin');
  if(getComputedStyle(pin).position==='sticky'){
    const nav=$('.nav').offsetHeight;
    const room=timeline.offsetHeight-innerHeight+nav;
    scrollStep=i;
    window.scrollBy({top:timeline.getBoundingClientRect().top-nav+room*i/2,behavior:'instant'});
  }
}));
function progress(){
  const y=window.scrollY;
  const height=document.documentElement.scrollHeight-window.innerHeight;
  const bounds=timeline?.getBoundingClientRect();
  const hero=cinema?.getBoundingClientRect();
  reading.style.setProperty('--progress',height>0?clamp(y/height):0);
  if(reduced.matches){
    mosaic?.style.removeProperty('--drift');
    cinema?.style.removeProperty('clip-path');
    cinema?.querySelector('img').style.removeProperty('transform');
    return;
  }
  if(mosaic && y<1400 && !mosaic.classList.contains('still'))mosaic.style.setProperty('--drift',Math.min(140,y*.21)+'px');
  if(bounds && getComputedStyle($('.pin')).position==='sticky' && !timeline.matches(':focus-within:has(button:focus-visible)')){
    const nav=$('.nav').offsetHeight;
    const next=Math.min(2,Math.floor(clamp((nav-bounds.top)/(bounds.height-window.innerHeight+nav))*3));
    if(next!==scrollStep){scrollStep=next;setStep(next);}
  }
  if(hero && hero.top<window.innerHeight && hero.bottom>0){
    const amount=clamp((window.innerHeight-hero.top)/(window.innerHeight*.82));
    cinema.style.clipPath='inset(0 '+(1-amount)*6+'% round '+(1-amount)*36+'px)';
    $('img',cinema).style.transform='scale('+(1.1-amount*.1)+')';
  }
}
let scheduled=false;
function onScroll(){
  if(scheduled)return;
  scheduled=true;
  requestAnimationFrame(()=>{scheduled=false;progress()});
}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
reduced.addEventListener('change',onScroll);
progress();
if('IntersectionObserver'in window&&!reduced.matches){
  const reveal=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('pending');reveal.unobserve(e.target)}});
  },{rootMargin:'0px 0px 20px 0px'});
  $$('[data-reveal]').forEach(el=>{
    if(el.getBoundingClientRect().top>window.innerHeight){
      el.classList.add('pending');
      reveal.observe(el);
    }
  });
}
const audiences=$$('.audience');
audiences.forEach(card=>{
  $('button',card).addEventListener('click',()=>{
    for(const el of audiences){
      el.classList.toggle('selected',el===card);
      $('button',el).setAttribute('aria-expanded',String(el===card));
    }
    if(matchMedia('(max-width:760px)').matches){
      card.parentElement.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    }
  });
});
const calc=$('.planner');
if(calc){
  const amount=$('#amount'),chart=$('.growth'),tip=$('.plot-tip');
  const naira=n=>'₦'+n.toLocaleString('en-NG');
  const modes={
    weekly:{min:500,max:25000,step:500,value:5000,label:'How much can you save each week?'},
    goal:{min:10000,max:1000000,step:5000,value:100000,label:'How much would you like to save?'}
  };
  let active='',weeks,weekly,total,cursor;
  function inspect(week){
    cursor=Math.max(1,Math.min(week,weeks));
    const amount=naira(Math.min(total,weekly*cursor));
    chart.setAttribute('aria-valuenow',cursor);
    tip.textContent='Week '+cursor+' · '+amount;
    chart.setAttribute('aria-valuetext',tip.textContent);
    chart.style.setProperty('--pos',(cursor-.5)/weeks*100+'%');
    chart.style.setProperty('--level',Math.min(total,weekly*cursor)/total*100+'%');
    $$('i',chart).forEach((bar,i)=>bar.classList.toggle('future',i>=cursor));
  }
  chart.addEventListener('pointermove',e=>{
    const bounds=chart.getBoundingClientRect();
    inspect(Math.floor((e.clientX-bounds.left)/bounds.width*weeks)+1);
  });
  chart.addEventListener('pointerdown',e=>{
    chart.focus({preventScroll:true});
    const bounds=chart.getBoundingClientRect();
    inspect(Math.floor((e.clientX-bounds.left)/bounds.width*weeks)+1);
  });
  chart.addEventListener('pointerleave',()=>{if(!chart.matches(':focus'))inspect(weeks)});
  chart.addEventListener('blur',()=>inspect(weeks));
  chart.addEventListener('keydown',event=>{
    const n={ArrowLeft:cursor-1,ArrowDown:cursor-1,ArrowRight:cursor+1,ArrowUp:cursor+1,Home:1,End:weeks}[event.key];
    if(n!==undefined){event.preventDefault();inspect(n)}
  });
  function update(){
    const method=$('input[name=method]:checked',calc).value;
    const params=modes[method];
    if(active!==method){
      active=method;
      const {min,max,step,value}=params;
      Object.assign(amount,{min,max,step,value});
      $('#amount-label').textContent=params.label;
      $('.settings .limits span').textContent=naira(params.min);
      $('.settings .limits span:last-child').textContent=naira(params.max);
    }
    const target=method==='goal';
    const value=Number(amount.value);
    params.value=value;
    amount.style.setProperty('--saved',(value-params.min)/(params.max-params.min)*100+'%');
    weeks=Number($('input[name=period]:checked',calc).value);
    weekly=target?Math.ceil(value/weeks):value;
    total=target?value:weekly*weeks;
    $('#weekly').value=naira(value);
    amount.setAttribute('aria-valuetext',naira(value)+(target?' target':' per week'));
    $('#result-label').textContent=target?'Set aside each week':'After '+weeks+' weeks you’ll have';
    $('#total').value=naira(target?weekly:total);
    const final=total-weekly*(weeks-1);
    $('#calc-detail').textContent=target?(final===weekly?'You’ll reach '+naira(total)+' in '+weeks+' weeks.':'Save '+naira(final)+' in the last week to reach '+naira(total)+'.'):naira(weekly)+' every week for '+weeks+' weeks.';
    if($$('i',chart).length!==weeks){
      chart.replaceChildren(tip);
      for(let i=1;i<=weeks;i++){
        const bar=document.createElement('i');
        bar.style.setProperty('--size',i/weeks*100+'%');
        bar.style.setProperty('--delay',i/weeks*.35+'s');
        chart.append(bar);
      }
      chart.setAttribute('aria-valuemax',weeks);
      $('.graph .limits span:last-child').textContent='Week '+weeks;
    }
    inspect(weeks);
  }
  calc.addEventListener('input',update);
  window.addEventListener('pageshow',update);
  update();
}
const viewer=$('#viewer');
if(viewer){
  const stage=$('.enlarged',viewer);
  const sizeButton=$('[data-size]',viewer);
  let focusX=.5;
  function setImageSize(zoomed,x,y=.5){
    stage.classList.toggle('is-zoomed',zoomed);
    sizeButton.textContent=zoomed?'Zoom out':'Zoom in';
    stage.tabIndex=zoomed?0:-1;
    if(zoomed){
      const img=$('img',stage);
      const focalPoint=x??(stage.clientWidth<840?focusX:.5);
      stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2+(focalPoint-.5)*img.offsetWidth;
      stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2+(y-.5)*img.offsetHeight;
    }else stage.scrollTo(0,0);
  }
  sizeButton.addEventListener('click',()=>setImageSize(!stage.classList.contains('is-zoomed')));
  stage.addEventListener('click',event=>{
    if(sizeButton.hidden||event.target.tagName!=='IMG')return;
    const box=event.target.getBoundingClientRect();
    setImageSize(!stage.classList.contains('is-zoomed'),(event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height);
  });
  $$('[data-zoom]').forEach(link=>link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey)return;
    event.preventDefault();
    const img=($('img',link)||$('img',link.parentElement)).cloneNode();
    focusX=Number(link.dataset.focusX??.5);
    img.loading='eager';
    if(link.closest('.mode0'))img.classList.add('vertical');
    sizeButton.hidden=img.classList.contains('vertical');
    stage.replaceChildren(img);
    setImageSize(false);
    $('h2',viewer).textContent=img.alt;
    viewer.showModal();
  }));
  $('[data-close-preview]',viewer).addEventListener('click',()=>viewer.close());
  viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
}
const search=$('#faq-query');
if(search){
  const groups=$$('.faq-group');
  function findQuestions(){
    const term=search.value.trim().toLowerCase();
    let count=0;
    for(const group of groups){
      const items=$$('details', group);
      for(const item of items){
        item.hidden=term!==''&&!item.textContent.toLowerCase().includes(term);
        if(!item.hidden)count++;
      }
      group.hidden=items.every(item=>item.hidden);
      $('.toc a[href="#'+group.id+'"]').hidden=group.hidden;
    }
    $('#faq-status').textContent=term?(count?count+' matching '+(count===1?'question':'questions'):'No matches. Try another search term or contact our team.'):'';
  }
  search.addEventListener('input',findQuestions);
  window.addEventListener('pageshow',findQuestions);
}
const contents=$$('.toc a');
if(contents.length){
  const headings=contents.map(a=>document.getElementById(a.hash.slice(1)));
  function highlight(){
    let last=-1;
    headings.forEach((el,i)=>{if(el&&!el.hidden&&el.getBoundingClientRect().top<innerHeight*.36)last=i});
    contents.forEach((a,i)=>{
      if(last===i)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',highlight,{passive:true});
  highlight();
}
const form=$('#contactForm');
if(form){
  const role=new URLSearchParams(location.search).get('role');
  if($$('#cf-role option').some(o=>o.value===role))$('#cf-role').value=role;
  let status=form.querySelector('.hint[data-status]');
  if(!status){
    status=document.createElement('p');
    status.className='hint';
    status.dataset.status='';
    status.setAttribute('role','status');
    form.appendChild(status);
  }
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const who=$('#cf-role').selectedOptions[0].textContent;
    const name=$('#cf-name').value.trim();
    const email=$('#cf-email').value.trim();
    const message=$('#cf-msg').value.trim();
    const data=[message,'',name,email,who].join('\n');
    const subject=encodeURIComponent('Indura enquiry — '+who);
    const body=encodeURIComponent(data);
    const buttons=[...form.querySelectorAll('button[type="submit"]')];
    buttons.forEach(button=>button.disabled=true);
    status.textContent='Sending your message…';
    let emailed=false;
    try{
      const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fullName:name,email,role:who,message})});
      emailed=response.ok;
    }catch{emailed=false}
    if(event.submitter?.value==='email'){
      status.textContent=emailed
        ?"Your message is on its way to hello@menderplus.com. We'll be in touch."
        :"We couldn't send that just now. Please email hello@menderplus.com directly.";
      if(!emailed)location.href='mailto:hello@menderplus.com?subject='+subject+'&body='+body;
    }else{
      window.open('https://wa.me/2349129701977?text='+body,'_blank','noopener');
      status.textContent=emailed
        ?'Your message is in our inbox, and WhatsApp has opened so you can send it there too.'
        :"We couldn't email the team just now. WhatsApp has opened so you can send the message there.";
    }
    buttons.forEach(button=>button.disabled=false);
  });
}
$$('[data-copy],[data-hex]').forEach(btn=>{
  const span=$('span',btn);
  const original=span.textContent;
  span.setAttribute('aria-live','polite');
  let timer;
  btn.addEventListener('click',async()=>{
    const text=btn.dataset.hex||document.getElementById(btn.dataset.copy).textContent.trim();
    try{
      await navigator.clipboard.writeText(text);
      span.textContent='Copied';
    }catch{
      const selected=window.getSelection(),range=document.createRange();
      range.selectNodeContents(btn.dataset.hex?span:document.getElementById(btn.dataset.copy));
      selected.removeAllRanges();selected.addRange(range);
      return;
    }
    clearTimeout(timer);
    timer=setTimeout(()=>{span.textContent=original},1800);
  });
});

for (const button of $$('[data-topic]')){
  button.addEventListener('click',()=>{
    search.value=button.dataset.topic;
    search.dispatchEvent(new Event('input'));
    search.focus({preventScroll:true});
  });
}
const split=$('.compare');
if(split){
  const handle=$('input',split);
  function slide(){
    split.style.setProperty('--split',handle.value+'%');
    handle.setAttribute('aria-valuetext',handle.value+'% cloudy');
  }
  handle.addEventListener('input',slide);
  window.addEventListener('pageshow',slide);
}

// Keep the selected picture in view as its destination replaces the page.
function sharedPhoto(otherPage){
  if(!otherPage || reduced.matches)return;
  const other=new URL(otherPage).pathname.split('/')[1]||'home';
  if(document.body.classList.contains('home')){
    if(other==='programmes')return $('#featured>img');
    return $('.audience.selected')?.dataset.route===other?$('.audience.selected>img'):null;
  }
  if(document.body.classList.contains('institutions')&&other==='programmes')return $('#featured>img');
  if(document.body.classList.contains('programmes')&&['home','institutions'].includes(other))return $('.cinema>img');
  if(other==='home')return $('.role-head .photo img');
}
window.addEventListener('pageswap',event=>{
  const transition=event.viewTransition;
  if(!transition)return;
  const image=sharedPhoto(event.activation?.entry?.url);
  if(!image)return;
  const rect=image.getBoundingClientRect();
  if(rect.bottom<140||rect.top>innerHeight-80)return;
  image.style.viewTransitionName='care-visual';
  transition.finished.finally(()=>image.style.removeProperty('view-transition-name'));
});
window.addEventListener('pagereveal',event=>{
  const transition=event.viewTransition;
  if(!transition)return;
  const image=sharedPhoto(window.navigation?.activation?.from?.url);
  if(!image)return;
  const rect=image.getBoundingClientRect();
  if(rect.bottom<140||rect.top>innerHeight-80)return;
  image.style.viewTransitionName='care-visual';
  transition.finished.finally(()=>image.style.removeProperty('view-transition-name'));
});

// The same navigation works on hover, by keyboard, and by touch.
const finePointer=matchMedia('(min-width:1001px) and (hover:hover) and (pointer:fine)');
let hoverTimer;
let hoverReady=true;
for (const dialog of $$('dialog')) {
  dialog.addEventListener('close',()=>{
    hoverReady=false;
    clearTimeout(hoverTimer);
    closeSubmenus();
    window.addEventListener('pointermove',()=>{hoverReady=true},{once:true,capture:true});
  });
}
window.addEventListener('scroll',()=>{
  if(!finePointer.matches)return;
  clearTimeout(hoverTimer);
  for(const menu of menus)if(menu.open&&!menu.matches(':has(:focus-visible)'))menu.open=false;
},{passive:true});
for(const menu of menus){
  const summary=$('summary',menu);
  let hoverOpened=false;
  menu.addEventListener('pointerenter',e=>{
    if(!finePointer.matches||e.pointerType==='touch')return;
    clearTimeout(hoverTimer);
    hoverTimer=setTimeout(()=>{
      if(hoverReady&&!menu.open&&menu.matches(':hover')&&!document.querySelector('dialog[open]')){
        closeSubmenus(menu);
        menu.open=true;
        hoverOpened=true;
      }
    },175);
  });
  menu.addEventListener('pointerleave',()=>{
    clearTimeout(hoverTimer);
    if(finePointer.matches)hoverTimer=setTimeout(()=>{
      if(!menu.matches(':hover,:focus-within')){menu.open=false;hoverOpened=false}
    },195);
  });
  summary.addEventListener('keydown',e=>{
    if(e.key!=='ArrowDown')return;
    e.preventDefault();
    menu.open=true;
    $('a',menu).focus();
  });
  summary.addEventListener('pointerdown',()=>clearTimeout(hoverTimer));
  summary.addEventListener('click',e=>{
    if(hoverOpened && menu.open && e.detail>0 && finePointer.matches)e.preventDefault();
    hoverOpened=false;
  });
}

})();
