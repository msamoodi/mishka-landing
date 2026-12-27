(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [];
  function group(selector, stagger = 0) {
    document.querySelectorAll(selector).forEach(node => {
      node.classList.add('in-view-motion');
      const index = [...node.parentElement.children].indexOf(node);
      targets.push({node, delay: index * stagger});
    });
  }
  group('.block > h2, .closing > div, .questions details, .path-copy > *, .goal-pick, .route-link');
  group('.growth-stop, .candidate, .split > div:not(.growth-story,.candidate), .workbench, .person-detail, .metric-detail');
  group('.connected-tools article', .055);
  group('.route li, .proof-track li', .035);
  group('.roster tbody tr, .measures button', .014);
  const shapes = [...document.querySelectorAll('.page-hero .visual,.closing > svg,.path-stage,.tool-link')];
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = x => x*x*(3-2*x);
  let frame = 0;
  function paint() {
    frame = 0;
    if (preference.matches) return;
    const height = innerHeight;
    const band = Math.min(260, height*.29);
    const wide = innerWidth > 1100;
    // Read all positions before updating styles. Scrolling backwards retraces the same curve.
    const updates = [];
    for (const {node, delay} of targets) {
      const box = node.getBoundingClientRect();
      if (!box.height || box.bottom < -band || box.top > height+band) continue;
      const distance = Math.min(box.bottom, height-box.top);
      const offset = wide ? delay*band*1.8 : 0;
      const amount = smooth(clamp((distance-offset)/band));
      updates.push([node,'--focus-amount',amount.toFixed(3)]);
    }
    for (const node of shapes) {
      const box = node.getBoundingClientRect();
      if (!box.height || box.bottom<0 || box.top>height) continue;
      const copy = node.closest('.path-chapter')?.querySelector('.path-copy');
      const bounds = copy && wide ? copy.getBoundingClientRect() : box;
      const amount = clamp((height-bounds.top)/(height+bounds.height));
      updates.push([node,'--scroll-turn',((amount-.5)*95).toFixed(2)+'deg']);
      updates.push([node,'--shape-focus',smooth(clamp(Math.min(amount,1-amount)*3)).toFixed(3)]);
    }
    for (const [node,key,value] of updates) {
      if (node.style.getPropertyValue(key)!==value) node.style.setProperty(key,value);
    }
  }
  function queue() {
    if (!frame && !preference.matches) frame=requestAnimationFrame(paint);
  }
  for(const event of ['scroll','resize','pageshow']) window.addEventListener(event,queue,{passive:true});
  preference.addEventListener('change',queue);
  document.addEventListener('click',queue);
  const observer = new ResizeObserver(queue);
  document.querySelectorAll('main > section,.path-walk,.workbench').forEach(el=>observer.observe(el));
  document.fonts.ready.then(queue);
  paint();
})();
