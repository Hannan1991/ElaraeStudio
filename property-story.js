/* Property case only: quiet motion, compact visual chapters and original-image zoom. */
(() => {
  if (!document.body.classList.contains('case-property')) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const opening = document.querySelector('.property-opening-video');
  const motionButton = document.querySelector('.property-motion-toggle');
  if (opening && motionButton) {
    let wantsMotion = !reduced.matches, inView = false;
    opening.muted = true;
    motionButton.hidden = false;
    const update = () => {
      const playing = wantsMotion && inView && !document.hidden;
      if (playing) opening.play().catch(() => { wantsMotion = false; update(); });
      else opening.pause();
      motionButton.textContent = wantsMotion ? 'Pauzeren' : 'Afspelen';
      motionButton.setAttribute('aria-label', wantsMotion ? 'Pauzeer de openingsanimatie' : 'Speel de openingsanimatie');
      motionButton.setAttribute('aria-pressed', String(wantsMotion));
    };
    motionButton.addEventListener('click', () => { wantsMotion = !wantsMotion; update(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); }, {threshold: .12}).observe(opening);
    else { inView = true; update(); }
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener?.('change', event => { if (event.matches) { wantsMotion = false; update(); } });
  }

  const labels = {
    'Woning in acht beelden': ['Exterieur','Leefruimte','Keuken','Slaapkamer','Tweede slaapkamer','Badkamer','Terras','Uitzicht'],
    'Ruimte en indeling': ['Leefruimte','Plattegrond','Ruimte-indeling'],
    'De digitale woonervaring': ['Woningdetail','Kamer & indeling','Tweede voorbeeldwoning','Homepage','Digitale bezichtiging','Mobiele homepage','Mobiele kantoorlogin']
  };
  for (const [sliderIndex, slider] of [...document.querySelectorAll('[data-story-slider]')].entries()) {
    const track = slider.querySelector('.story-track');
    const slides = [...track.querySelectorAll(':scope > figure')];
    if (slides.length < 2) continue;
    const title = slider.dataset.storySlider, names = labels[title] || slides.map((slide, i) => `Beeld ${i+1}`);
    const control = document.createElement('div'); control.className = 'property-story-controls';
    const status = document.createElement('p'); status.className = 'story-position'; status.setAttribute('aria-live','polite');
    const nav = document.createElement('div'); nav.className = 'story-navigation';
    const prev = document.createElement('button'), next = document.createElement('button');
    prev.type = next.type = 'button'; prev.textContent = 'Vorige'; next.textContent = 'Volgende';
    prev.setAttribute('aria-label', `Vorig beeld: ${title}`); next.setAttribute('aria-label', `Volgend beeld: ${title}`);
    nav.append(prev, status, next);
    const choices = document.createElement('div'); choices.className = 'story-choices'; choices.setAttribute('aria-label', `Kies een beeld: ${title}`);
    const buttons = slides.map((slide,i) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'story-choice';
      const thumb = document.createElement('img'); thumb.src = slide.querySelector('img').getAttribute('src'); thumb.alt = ''; thumb.loading = 'lazy';
      const name = document.createElement('span'); name.textContent = names[i]; button.append(thumb,name);
      button.setAttribute('aria-label', `Toon ${names[i]}`); button.setAttribute('aria-pressed','false');
      slide.id = `property-story-${sliderIndex}-${i}`; button.setAttribute('aria-controls',slide.id);
      button.addEventListener('click', () => select(i)); choices.append(button); return button;
    });
    control.append(nav, choices); slider.append(control); slider.classList.add('story-ready');
    slider.setAttribute('role','region');slider.setAttribute('aria-label',title);
    let active = 0;
    function select(index, initial = false) {
      const old = active; active = (index + slides.length) % slides.length;
      slides.forEach((slide,i) => { slide.hidden = i !== active; slide.classList.toggle('story-active',i === active); });
      buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i===active)));
      status.textContent = `${String(active+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')} · ${names[active]}`;
      if (!initial) {
        const selected = buttons[active];
        const behavior=reduced.matches?'auto':'smooth';
        if (getComputedStyle(choices).flexDirection==='column') {
          if (selected.offsetTop < choices.scrollTop) choices.scrollTo({top:selected.offsetTop,behavior});
          else if (selected.offsetTop + selected.offsetHeight > choices.scrollTop + choices.clientHeight) choices.scrollTo({top:selected.offsetTop + selected.offsetHeight - choices.clientHeight,behavior});
        } else if (selected.offsetLeft < choices.scrollLeft) choices.scrollTo({left:selected.offsetLeft,behavior});
        else if (selected.offsetLeft + selected.offsetWidth > choices.scrollLeft + choices.clientWidth) choices.scrollTo({left:selected.offsetLeft + selected.offsetWidth - choices.clientWidth,behavior});
        if (!reduced.matches && old !== active) slides[active].animate([{opacity:0,transform:`translateX(${index>old?18:-18}px)`},{opacity:1,transform:'translateX(0)'}],{duration:380,easing:'cubic-bezier(.22,.7,.25,1)'});
      }
    }
    prev.addEventListener('click',()=>select(active-1)); next.addEventListener('click',()=>select(active+1));
    slider.addEventListener('keydown',event => { if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();select(active+(event.key==='ArrowRight'?1:-1));} });
    let start = null, suppressClick = 0;
    track.addEventListener('pointerdown', event => { if(event.pointerType==='touch'||event.pointerType==='pen') start={x:event.clientX,y:event.clientY,id:event.pointerId}; });
    track.addEventListener('pointercancel',()=>{start=null;});
    track.addEventListener('pointerup', event => { if(!start||start.id!==event.pointerId)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){suppressClick=Date.now()+400;select(active+(dx<0?1:-1));} });
    track.addEventListener('click',event=>{if(Date.now()<suppressClick){event.preventDefault();event.stopPropagation();}},true);
    select(0,true);
  }
})();
