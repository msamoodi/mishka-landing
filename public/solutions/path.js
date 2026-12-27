(() => {
  const walk = document.querySelector('.path-walk');
  const chapters = [...walk.querySelectorAll('.path-chapter')];
  const descriptions = chapters.map(chapter => chapter.querySelector('.path-copy'));
  const phone = walk.querySelector('.path-stage');
  let current = 0;
  let queued = false;

  function showChapter(index) {
    if (current === index) return;
    chapters[current].dataset.current = 'false';
    chapters[index].dataset.current = 'true';
    current = index;
  }

  // Switch when the boundary between chapters crosses the centre of the phone.
  function syncChapter() {
    queued = false;
    if (getComputedStyle(phone).position !== 'sticky') return;
    const bounds = phone.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
    const centre = (bounds.top + bounds.bottom) / 2;
    const index = descriptions.findIndex(el => el.getBoundingClientRect().bottom > centre);
    showChapter(index < 0 ? chapters.length - 1 : index);
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(syncChapter);
  }

  chapters.forEach((chapter,index) => {
    const buttons = [...chapter.querySelectorAll('.path-switch button')];
    buttons.forEach((button,i) => {
      button.addEventListener('focus', () => showChapter(index));
      button.addEventListener('click', () => {
        showChapter(index);
        buttons.forEach(option => {
          const image = document.getElementById(option.getAttribute('aria-controls'));
          option.setAttribute('aria-pressed',String(option === button));
          image.setAttribute('aria-hidden',String(option !== button));
        });
      });
      button.addEventListener('keydown',event => {
        if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        const dir = event.key === 'ArrowLeft' ? -1 : 1;
        const target = buttons[(i+dir+buttons.length)%buttons.length];
        target.focus();
        target.click();
      });
    });
  });
  walk.classList.add('enhanced');
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('pageshow',schedule);
  new ResizeObserver(schedule).observe(walk);
  syncChapter();
})();
