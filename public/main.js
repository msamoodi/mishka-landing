'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = v => Math.min(1, Math.max(0, v));

// Keep navigation keyboard focus inside the full-screen menu.
const menu = $('#menu'), toggle = $('#toggle');
const desktopNavigation = matchMedia('(width > 1080px)');
function openMenu(open) {
  document.body.classList.toggle('menu-open', open);
  $('main').inert = open;
  $('footer').inert = open;
  menu.inert = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (!open) {
    const focusTarget = desktopNavigation.matches ? $('.brand') : toggle;
    focusTarget.focus({preventScroll: true});
  }
}
toggle.onclick = () => openMenu(menu.inert);
desktopNavigation.addEventListener('change', event => {
  if (event.matches && !menu.inert) openMenu(false);
});
document.addEventListener('keydown', e => {
  if (menu.inert) return;
  if (e.key === 'Escape') openMenu(false);
  if (e.key === 'Tab') {
    const first = $('.brand'), last = $('.menu-foot .btn');
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
window.addEventListener('pageshow',()=>{if(!menu.inert) openMenu(false)});
const meet = $('#meet');
const cat = $('.cat');
const constellation = $('.constellation');
const word = $('#word');
const words = [['Hire','better.'], ['Keep','talent.'], ['See','impact.']];
function showHeadline() {
  word.firstChild.nodeValue = words[index][0]+' ';
  word.lastElementChild.textContent = words[index][1];
}
let index = 0;
function look(x,y) {
  if(constellation) constellation.style.translate = -9*x+'px '+(-7*y)+'px';
}
document.addEventListener('pointermove',e=>{
  if (e.pointerType!=='mouse'||reduced.matches||(menu.inert && (!cat||scrollY>innerHeight)))return;
  look((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2);
});
document.documentElement.addEventListener('pointerleave',()=>look(0,0));
if(meet){
  const video = meet.querySelector('video');
  const status = meet.querySelector('[role="status"]');
  cat.onclick = () => {
    status.hidden = true;
    meet.showModal();
    video.currentTime = 0;
    video.play().catch(error => {
      if (!meet.open || error.name === 'AbortError') return;
      status.textContent = error.name === 'NotAllowedError'
        ? 'Press play to start the video.'
        : 'The video could not play. Please check your connection and try again.';
      status.hidden = false;
    });
  };
  video.addEventListener('playing', () => status.hidden = true);
  meet.addEventListener('close', () => {
    video.pause();
    video.currentTime = 0;
  });
  meet.querySelector('.close').onclick = () => meet.close();
  meet.onclick=e=>{
    const r=meet.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)meet.close();
  };
  async function rotateWord(){
    if(!reduced.matches&&!document.hidden&&scrollY<innerHeight&&!meet.open&&menu.inert){
      const motion={duration:320,easing:'cubic-bezier(.35,0,.25,1)'};
      await word.animate([{opacity:1},{transform:'translateY(-25%) rotateX(75deg)',opacity:0}],motion).finished;
      index=(index+1)%words.length;
      showHeadline();
      word.animate([{transform:'translateY(30%) rotateX(-75deg)',opacity:0},{opacity:1}],motion);
    }
    setTimeout(rotateWord,index===0?5200:3000);
  }
  setTimeout(rotateWord,5200);
  const ticker=$('.ticker div');
  for(const name of ['Role requirements','Skills assessment','AI career companion','Practical projects','Team reporting','Skills-based hiring']){
    const item=document.createElement('span');
    item.innerHTML='<svg><use href="#burst"/></svg>';
    item.append(name);ticker.append(item);
  }
  ticker.append(...[...ticker.children].map(i=>i.cloneNode(true)));
}

// The wave scrolls in front of the illustration. Only its vertical offset changes.
const wave = $('.feature-wave'), hero = $('.hero');
const easeInOut = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
function moveHero() {
  if (!wave) return;
  const box = wave.getBoundingClientRect();
  if (box.bottom < 0 && hero.classList.contains('faded')) return;
  const height = Math.min(hero.offsetHeight, innerHeight);
  const scrolled = Math.max(0, -hero.getBoundingClientRect().top);
  const progress = Math.max(0, 1 - box.top / height);
  // Dim the whole scene together. Keep a faint image behind the lettering
  // until the lower rail is close to the top of the viewport.
  const dim = easeInOut((progress - .10) / .40);
  const exit = easeInOut((box.bottom / height - .12) / .42);
  const alpha = (1 - .82 * dim) * exit;
  hero.style.setProperty('--scrolled',scrolled + 'px');
  hero.style.setProperty('--hero-alpha',alpha);
  hero.classList.toggle('faded',alpha === 0);
  wave.style.setProperty('--wave-alpha',.63 + .37 * easeInOut((progress - .49) / .33));
}

if (wave) {
  const path = $('#wave-line');
  const words = wave.querySelector('.wave-labels');
  const labels = all('.feature-wave li').map(el=>el.textContent.toUpperCase());
  let repeat = 0, distance = 0, last = 0, frame = 0, inView = false;
  const ns = 'http://www.w3.org/2000/svg';
  const stars = wave.querySelector('.wave-stars');
  const items = [];
  let pathLength = 0;
  let fontSize = 0;
  let gap = 0;

  function positionWave() {
    for (const { label, star, offset } of items) {
      const at = offset - distance;
      label.setAttribute('startOffset', at + gap / 2);
      if (at < 0 || at > pathLength) {
        star.setAttribute('visibility', 'hidden');
        continue;
      }
      const point = path.getPointAtLength(at);
      const tangent = path.getPointAtLength(at + 1);
      const angle = Math.atan2(tangent.y - point.y, tangent.x - point.x) * 180 / Math.PI;
      star.removeAttribute('visibility');
      star.setAttribute('transform',
        `translate(${point.x} ${point.y}) rotate(${angle}) translate(0 ${-fontSize * .36}) scale(${fontSize * .028})`);
    }
  }

  function layoutWave(){
    if (reduced.matches) {
      wave.style.removeProperty('--wave-alpha');
      hero.classList.remove('faded');
      wave.classList.remove('ready');
      return;
    }
    const initial = !wave.classList.contains('ready');
    wave.classList.add('ready');
    const w = wave.clientWidth;
    const em = parseFloat(getComputedStyle(words).fontSize);
    // Extend both sides of the baseline beyond the edge masks.
    const half = Math.max(w*.234,em*6.25);
    const start = w*.57 - 3*half;
    const rise = 1.49*em;
    const bend = dy => ' c '+half*.36+' 0 '+half*.64+' '+dy+' '+half+' '+dy;
    path.setAttribute('d', 'M '+start+' '+(1.39*em)+(bend(rise)+bend(-rise)).repeat(3));
    fontSize = em;
    pathLength = path.getTotalLength();
    // Give each label its own path offset so spacing never accumulates across
    // words. The star and its label share the same position along the curve.
    words.replaceChildren();
    stars.replaceChildren();
    items.length = 0;
    gap = em * 1.36;
    const templates = labels.map(name => {
      const text = document.createElementNS(ns, 'text');
      const label = document.createElementNS(ns, 'textPath');
      label.setAttribute('href', '#wave-line');
      label.textContent = name;
      text.append(label);
      words.append(text);
      return text;
    });
    const widths = templates.map(text => text.getComputedTextLength());
    words.replaceChildren();
    if (widths.some(width => !width)) {
      repeat = 0;
      wave.classList.remove('ready');
      return;
    }
    repeat = widths.reduce((sum, width) => sum + width + gap, 0);
    const count = 1 + Math.ceil(pathLength / repeat);
    let offset = 0;
    for (let i = 0; i < count; i++) {
      templates.forEach((template, index) => {
        const text = template.cloneNode(true);
        const star = document.createElementNS(ns, 'use');
        star.setAttribute('href', '#wave-star');
        words.append(text);
        stars.append(star);
        items.push({ label: text.firstElementChild, star, offset });
        offset += widths[index] + gap;
      });
    }
    // Start at the AI companion label, leaving some space for its star.
    if (initial) {
      const lead = w > 760 ? w*.48 : w*.36;
      distance = (lead - path.getTotalLength()/2 + repeat) % repeat;
    }
    distance %= repeat;
    positionWave();
    queueScroll();
  }
  function animateWave(now){
    if (last) distance = (distance + Math.min(now-last,64) * repeat/32000) % repeat;
    last=now;
    positionWave();
    frame=requestAnimationFrame(animateWave);
  }
  function playWave(){
    cancelAnimationFrame(frame);
    last=0;
    if(repeat && inView && !reduced.matches && !document.hidden && menu.inert && !meet.open)
      frame=requestAnimationFrame(animateWave);
  }
  function refreshWave(){layoutWave();playWave()}
  new ResizeObserver(refreshWave).observe(wave);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;playWave()}).observe(wave);
  reduced.addEventListener('change',refreshWave);
  document.fonts.ready.then(refreshWave);
  document.addEventListener('visibilitychange',playWave);
  new MutationObserver(playWave).observe(menu,{attributes:true,attributeFilter:['inert']});
  new MutationObserver(playWave).observe(meet,{attributes:true,attributeFilter:['open']});
}

const story = $('.story');
function prepareStory() {
  const stage = $('.stage'), wipe = $('.story-wipe');
  const [first,second] = all('.story-row');
  const slots = all('.phrase'), [burst,spark] = all('.divider');
  const masks = all('.rise');
  const runs = masks.map(mask=>{
    // Split text nodes only, keeping the accent words and word spaces intact.
    const walker = document.createTreeWalker(mask, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node=>node.replaceWith(...[...node.data].map(char=>{
      if (char===' ') return char;
      const glyph = document.createElement('i');
      glyph.textContent = char;
      return glyph;
    })));
    return [...mask.querySelectorAll('i')];
  });
  const [square,glint,flower,sun] = all('.story-shapes svg');
  const step = (p,start,end)=>easeInOut((p-start)/(end-start));
  let layout;
  function measure(){
    story.classList.toggle('animated',!reduced.matches);
    if(reduced.matches){
      stage.classList.remove('light-scene');
      story.querySelectorAll('[style]').forEach(el=>el.removeAttribute('style'));
      return;
    }
    const {top,left,width,height} = stage.getBoundingClientRect();
    // The parent slots never transform, so resizing mid-scroll is reversible.
    layout = slots.map(phrase=>{
      const cell = phrase.parentElement.getBoundingClientRect();
      return {
        x:left+width/2-cell.left-cell.width/2,
        y:top+height*.55-cell.top-cell.height/2,
        scale:Math.min(width*.86/phrase.offsetWidth,height*.42/cell.height)
      };
    });
    queueScroll();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(first);
  document.fonts.ready.then(measure);
  reduced.addEventListener('change',measure);
  measure();

  function closeup(i,amount,lead){
    const {x,y,scale} = layout[i];
    slots[i].style.transform = 'translate('+(x*amount)+'px,'+(y*amount-lead)+'px) scale('+(1+(scale-1)*amount)+')';
  }
  function rise(run,t){
    run.forEach((glyph,i)=>{
      const start = .54*i/Math.max(1,run.length-1);
      glyph.style.opacity = step(t,start,start+.46);
    });
  }
  function drift(shape,x,y,angle,amount){
    shape.style.transform = 'translate('+x+'vw,'+y+'svh) rotate('+angle+'deg) scale('+amount+')';
  }
  return (bounds)=>{
    const height = stage.offsetHeight;
    const p = clamp(-bounds.top / Math.max(1,bounds.height-height));
    const lead = Math.max(0,bounds.top)*.32;
    const light = p>=.185 && p<.60;
    stage.classList.toggle('light-scene',light);
    // A burst sweeps over the outgoing close-up before changing the palette.
    const sweep = clamp((p-.08)/.105)**1.75;
    wipe.style.display = p>.08 && p<.185 ? 'block' : 'none';
    wipe.style.color='var(--lilac)';
    wipe.style.transform='rotate('+(sweep*55)+'deg) scale('+sweep+')';

    const settle = step(p,.30,.415);
    const brighten = step(p,.365,.425);
    const finish = step(p,.82,.94);
    const dim = 1-.84*(step(p,.59,.619)-finish);
    closeup(0,1-step(p,.14,.185),lead);
    // Leave space above the second phrase until it has moved across the row.
    const offset = -42*step(p,.14,.185)*(1-settle);
    slots[0].style.translate = '0 '+offset+'%';
    burst.style.translate = '0 '+offset*1.43+'%';
    slots[0].style.opacity = p<.185 ? 1 : .16+.84*brighten;
    burst.style.opacity = p<.185 ? 0 : .16+.84*brighten;
    closeup(1,1-settle,-height*.06*(1-settle));
    slots[1].style.opacity = step(p,.185,.205);
    first.style.opacity = second.style.opacity = dim;
    rise(runs[0],(p-.395)/.12);
    rise(runs[1],(p-.46)/.08);
    spark.style.transform='scale('+step(p,.49,.55)+') rotate('+(p*150)+'deg)';

    // Reveal the closing words in place.
    rise(runs[2],(p-.605)/.17);
    rise(runs[3],(p-.745)/.14);

    const change = step(p,.185,.52), turn = step(p,.48,.87);
    drift(square,3+5*p,-4*p,-8+26*p,1-step(p,.15,.185));
    drift(glint, -4+4*turn, 4-6*turn,-4+34*p,1-step(p,.15,.185)+step(p,.46,.62));
    drift(flower,-3+6*change,-1+3*change,-7+20*change,step(p,.185,.26)-step(p,.68,.83));
    drift(sun,3-78*turn,2*Math.sin(p*7),-12+24*turn,step(p,.185,.26));
  };
}
// Crossfade content near either edge of the viewport without moving its layout.
const fades = all([
  'main > section:not(.story) > :not(.rubric,.employer-flow,.compare,.questions,.principles,.founders,svg)',
  '.rubric-intro', '.rubric-levels li', '.employer-flow li', '.compare tbody tr',
  '.questions details', '.principles article', '.founders article', '.ticker', 'footer'
].join(','));
fades.forEach(element => element.classList.add('scroll-fade'));
const levels = all('.rubric-levels li');
function renderFades() {
  const height = innerHeight;
  const band = Math.min(210, height * .22);
  const levelsOnScreen = levels.map(level =>
    easeInOut((.95 - level.getBoundingClientRect().top / height) / .32)
  );
  const visibility = fades.map(element => {
    const box = element.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= height || !box.height) return null;
    return easeInOut(Math.min(box.bottom, height - box.top) / band);
  });
  fades.forEach((element,i) => {
    if (visibility[i] === null) return;
    const value = visibility[i].toFixed(3);
    if (element.style.getPropertyValue('--presence') !== value)
      element.style.setProperty('--presence',value);
  });
  levels.forEach((level,i) => {
    if (i) levels[i-1].style.setProperty('--link',levelsOnScreen[i]);
  });
}

let queued = false;
const renderStory = story && prepareStory();
function onScroll(){
  queued = false;
  document.body.classList.toggle('pinned',scrollY>60);
  if (reduced.matches) return;
  renderFades();
  if (!story) return;
  moveHero();
  const bounds = story.getBoundingClientRect();
  if (bounds.top <= innerHeight && bounds.bottom >= 0) renderStory(bounds);
}
function queueScroll(){ if(!queued){ queued=true; requestAnimationFrame(onScroll); } }
window.addEventListener('scroll',queueScroll,{passive:true});
window.addEventListener('resize',queueScroll);
const layoutObserver = new ResizeObserver(queueScroll);
layoutObserver.observe($('main'));
layoutObserver.observe($('footer'));
document.fonts.ready.then(queueScroll);
reduced.addEventListener('change',()=>{
  if(reduced.matches && word){look(0,0);index=0;showHeadline();}
  queueScroll();
});
onScroll();

// Keep one screen in front with its neighbours on either side.
const stack = $('.screen-stack');
if (stack) {
  const options = all('.preview-choices button');
  const screens = options.map(option=>document.getElementById(option.getAttribute('aria-controls')));
  const [previous,next] = all('.preview-nav button');
  const count = $('.preview-count span');
  const status = $('.preview-status');
  const total = screens.length;
  let current = 0;

  function selectScreen(index) {
    current = (index + total) % total;
    screens.forEach((screen,i)=>{
      const offset = (i-current+total)%total;
      screen.dataset.position = offset===0 ? 'front' : offset===1 ? 'right' : offset===total-1 ? 'left' : 'back';
      screen.setAttribute('aria-hidden',String(i!==current));
      options[i].setAttribute('aria-pressed',String(i===current));
    });
    count.textContent = String(current+1).padStart(2,'0');
    status.textContent = ' '+options[current].getAttribute('aria-label');
  }
  previous.onclick=()=>selectScreen(current-1);
  next.onclick=()=>selectScreen(current+1);
  options.forEach((option,i)=>{
    option.onclick=()=>selectScreen(i);
    option.onkeydown=e=>{
      const keys={ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:total-1};
      if(!Object.hasOwn(keys,e.key)) return;
      e.preventDefault();
      selectScreen(keys[e.key]);
      options[current].focus({preventScroll:true});
    };
  });
  stack.addEventListener('click',e=>{
    const side = e.target.closest('.app-screen')?.dataset.position;
    if (side==='left') selectScreen(current-1);
    if (side==='right') selectScreen(current+1);
  });
  let start;
  stack.addEventListener('touchstart',e=>{
    start=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  stack.addEventListener('touchend',e=>{
    if (!start) return;
    const {clientX,clientY}=e.changedTouches[0];
    const dx=clientX-start.clientX, dy=clientY-start.clientY;
    start=null;
    if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.5) {
      if (e.cancelable) e.preventDefault();
      selectScreen(current+(dx<0?1:-1));
    }
  },{passive:false});
}

// Keep the journey, its call to action and the contact topic in sync.
const goals = all('.employer-options button');
goals.forEach(button => {
  button.onclick = () => {
    goals.forEach(option => {
      const active = option === button;
      option.setAttribute('aria-pressed',String(active));
      document.getElementById(option.getAttribute('aria-controls')).hidden = !active;
    });
    const hiring = button.getAttribute('aria-controls') === 'hiring-flow';
    queueScroll();
    const path = hiring ? '/contact' : '/employers';
    const link = $('#goal-link');
    link.href = path + (hiring ? '?topic=hiring' : '');
    link.querySelector('span').textContent = hiring ? 'Discuss hiring' : 'See employer benefits';
  };
});

// Each illustrated face represents one person meeting the selected skill standard.
const skills = all('.skills button');
const periods = all('.period button');
const people = all('.crowd .portrait');
function updateAssessment(selected) {
  const group = selected.closest('.skills') ? skills : periods;
  group.forEach(button => button.setAttribute('aria-pressed',String(button===selected)));
  const skill = $('.skills [aria-pressed=true]');
  const after = periods[1].getAttribute('aria-pressed')==='true';
  const score = Number(skill.dataset[after ? 'after' : 'before']);
  const counter = $('#quantity');
  const previous = Number(counter.textContent);
  for(const [i,person] of people.entries()) {
    const delay = Math.abs(i-(score<previous ? previous-1 : previous));
    person.style.setProperty('--delay',delay*37+'ms');
    person.classList.toggle('dim',i>=score);
  }
  $('.skill-label').textContent=skill.querySelector('span').textContent;
  counter.textContent=score;
  $('.standard').lastChild.textContent=after?'after practice':'before practice';
  if(!reduced.matches && score!==previous) {
    counter.animate([{transform:'translateY(12%)',opacity:.25},{transform:'translateY(0)',opacity:1}],{duration:380,easing:'ease-out'});
  }
}
for(const buttons of [skills,periods]) {
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>updateAssessment(button));
    button.addEventListener('keydown',e=>{
      if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const direction=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;
      const next=buttons[(i+direction+buttons.length)%buttons.length];
      next.focus();
      updateAssessment(next);
    });
  });
}

const steps=all('.steps button');
steps.forEach((button,i)=>{
  button.onclick=()=>{
    steps.forEach((b,k)=>{
      b.setAttribute('aria-pressed',String(k===i));
      $('#case-'+k).hidden=k!==i;
    });
  };
  button.onkeydown=e=>{
    if(!['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key))return;
    e.preventDefault();
    const step=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;
    const next=steps[(i+step+steps.length)%steps.length];
    next.focus();next.click();
  };
});

const seats=$('#seats'), slider=$('#slider');
if(seats){
  const money=(n,digits=0)=>n.toLocaleString('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:digits,maximumFractionDigits:digits});
  const perSeat=Number(seats.dataset.price);
  function estimate(n){
    const seatCost=n*perSeat;
    seats.value=n;
    slider.max=Math.max(500,n);
    slider.value=n;
    $('.scale span:last-child').textContent=slider.max;
    slider.setAttribute('aria-label','Employee seats, 20 to '+slider.max);
    $('#total').value=money(seatCost);
    $('#monthly').textContent=money(perSeat/12,2)+' per employee per month';
    const link=new URL($('#estimate').href);
    link.searchParams.set('seats',n);
    $('#estimate').href=link.href;
  }
  slider.oninput=()=>estimate(slider.valueAsNumber);
  seats.oninput=()=>{if(seats.validity.valid && Number.isSafeInteger(seats.valueAsNumber))estimate(seats.valueAsNumber)};
  seats.onchange=()=>estimate(Math.max(20,Number.isSafeInteger(seats.valueAsNumber)?seats.valueAsNumber:20));
  estimate(Number(seats.value));
}

// The enquiry stays on the device until the visitor sends it in their mail app.
const form=$('#enquiry');
if(form){
  const args=new URLSearchParams(location.search);
  const topic=$('#topic'),status=$('#draft-status'),message=$('#message');
  const email='info@mishkaapp.com';
  const amount=Number(args.get('seats'));
  if([...topic.options].some(o=>o.value===args.get('topic')))topic.value=args.get('topic');
  if(topic.value==='pricing'&&Number.isSafeInteger(amount)&&amount>=20){
    message.value='We’re interested in an annual subscription for '+amount+' employees. Could we discuss the estimate and what’s included?';
  }
  const defaultPrompt = message.placeholder;
  function updatePrompt(){
    if (topic.value === 'hiring') message.placeholder = 'Which role are you hiring for? What skills should candidates be able to demonstrate?';
    else if (['pilot','employers'].includes(topic.value)) message.placeholder = 'Which roles and skills would you like to assess? How many employees would take part?';
    else message.placeholder = defaultPrompt;
  }
  topic.addEventListener('change',updatePrompt);
  updatePrompt();
  function draft(){
    const data=new FormData(form);
    const subject='Mishka — '+topic.selectedOptions[0].text+' — '+data.get('company').trim();
    const body='Hello Mishka team,\n\n'+message.value.trim()+'\n\n'+data.get('person').trim()+'\n'+data.get('company').trim();
    return {subject,body};
  }
  function valid(){
    for(const field of form.querySelectorAll('input,textarea')){
      field.setCustomValidity(field.value.trim()?'':'Please fill in this field.');
      field.oninput=()=>field.setCustomValidity('');
    }
    return form.reportValidity();
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if(!valid())return;
    const {subject,body}=draft();
    status.textContent='Send the draft in your email app. If it didn’t open, copy the message and email '+email+'.';
    location.href='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  };
  $('#copy-brief').onclick=async()=>{
    if(!valid())return;
    const {subject,body}=draft();
    try{
      await navigator.clipboard.writeText(subject+'\n\n'+body);
      status.textContent='Message copied. Paste it into an email to '+email+'.';
    }catch{
      status.textContent='Select and copy the draft below.';
      const draftText=document.createElement('textarea');
      draftText.readOnly=true;draftText.value=subject+'\n\n'+body;
      status.append(draftText);draftText.select();
    }
  };
  $('#copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(email);$('#copy').textContent='Email copied ✓'}
    catch{getSelection().selectAllChildren($('.contact-email'));$('#copy').textContent='Email selected'}
    setTimeout(()=>$('#copy').textContent='Copy email',2300);
  };
}
