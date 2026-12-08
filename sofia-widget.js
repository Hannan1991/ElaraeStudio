(() => {
  'use strict';
  if (/\/(privacy|cookiebeleid|voorwaarden)\.html$/i.test(location.pathname)) return;
  const asset = name => new URL(name, document.currentScript?.src || location.href).href;
  const engineUrl=asset('sofia-guide.js?v=welcome-9'), kbUrl=asset('sofia-kennisbank.json?v=guide-1');
  const style=document.createElement('link');style.rel='stylesheet';style.href=asset('sofia-widget.css?v=compact-17');document.head.append(style);
  const root=document.createElement('aside');
  root.className='sofia-widget';root.setAttribute('aria-label','Sofia, digitale gids');root.hidden=true;
  root.innerHTML=`
    <button class="sofia-widget-launch" type="button" aria-label="Open Sofia, digitale gids" aria-expanded="false" aria-controls="sofia-widget-panel">
      <span><strong>Sofia</strong><small>Digitale gids · Elarae Studio</small></span>
    </button>
    <section class="sofia-widget-panel" id="sofia-widget-panel" aria-label="Gesprek met Sofia" hidden>
      <header><div><strong>Sofia</strong><small>Digitale gids · Elarae Studio</small></div>
        <button type="button" class="sofia-widget-reset" aria-label="Nieuw gesprek" title="Start een nieuw gesprek"><span>Nieuw gesprek</span></button>
        <button type="button" class="sofia-widget-close" aria-label="Sluit Sofia" title="Sluit Sofia">Sluiten</button></header>
      <div class="sofia-widget-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Gespreksverloop" tabindex="0"></div>
      <form><label class="sofia-widget-sr" for="sofia-widget-input">Uw vraag aan Sofia</label><input id="sofia-widget-input" maxlength="600" placeholder="Stel uw vraag" autocomplete="off"><button type="submit">Verstuur</button></form>
      <div class="sofia-widget-conversation-space" aria-hidden="true"></div>
      <div class="sofia-widget-options" aria-label="Voorgestelde vervolgstappen"></div>
      <nav class="sofia-widget-utility" aria-label="Verder met Sofia" hidden></nav>
      <div class="sofia-widget-note"><a href="privacy.html#sofia-privacy">Privacy &amp; gegevens</a></div>
    </section>`;
  document.body.append(root);
  const launch=root.querySelector('.sofia-widget-launch'),panel=root.querySelector('.sofia-widget-panel'),close=root.querySelector('.sofia-widget-close'),reset=root.querySelector('.sofia-widget-reset'),log=root.querySelector('.sofia-widget-log'),options=root.querySelector('.sofia-widget-options'),utility=root.querySelector('.sofia-widget-utility'),input=root.querySelector('input'),send=root.querySelector('form button');
  const mobileLayout=matchMedia('(max-width:650px)');
  let guide=null,loading=null,ready=false,open=false,inDemo=false,timer=null,visibleReady=false,pendingChoice=null;
  function node(tag,cls,text,parent){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;if(parent)parent.append(n);return n;}
  function link(parent,info,cls='sofia-widget-link'){const a=node('a',cls,null,parent);a.href=info.href;node('span','',info.label,a);return a;}
  const cleanText=text=>String(text||'').replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u20E3\u{1F3FB}-\u{1F3FF}]/gu,'').trim();
  function add(text,user=false,intro=false){
    const message=node('div','sofia-widget-message'+(user?' is-user':'')+(intro?' is-intro-message':''),null,log);
    node('span','sofia-widget-sr',user?'U: ':'Sofia: ',message);
    const copy=cleanText(text);
    if(intro){
      const [welcome,...question]=copy.split('\n');
      if(question.length)node('p','sofia-widget-intro-welcome',welcome,message);
      const title=node('p','sofia-widget-intro-title',null,message);
      node('span','sofia-widget-intro-full',question.length?question.join('\n'):welcome,title);
      node('span','sofia-widget-intro-short','Wat wilt u graag bereiken?',title);
    }else node('p','',copy,message);
    return message;
  }
  function card(parent,c){
    const article=node('article','sofia-widget-case',null,parent);
    const image=node('img','',null,article);image.src=c.image;image.alt='Conceptbeeld van '+c.name;image.loading='lazy';image.decoding='async';image.addEventListener('error',()=>image.remove(),{once:true});
    const content=node('div','sofia-widget-case-content',null,article);
    node('small','sofia-widget-case-label','PORTFOLIO · ZELFSTANDIG CONCEPT',content);
    node('strong','',c.name,content);node('p','',c.description,content);
    link(content,{label:'Bekijk de case',href:c.href});
  }
  function control(parent,cls,label,action){
    const b=node('button',cls,null,parent);b.type='button';
    node('span','',cleanText(label),b);b.addEventListener('click',action);return b;
  }
  const openingCards = {
    Website: 'Website ontwikkelen',
    Branding: 'Branding & identiteit',
    Groei: 'Groei & strategie',
    Portfolio: 'Portfolio bekijken',
    Tarieven: 'Tarieven',
    Kennismaken: 'Kennismaken'
  };
  function openingCard(choice, title) {
    control(options, 'sofia-widget-opening-card', title, event => {
      selectChoice(event, choice.value, title);
    });
  }
  function clearSelection(){
    if(!pendingChoice)return;
    clearTimeout(pendingChoice.timer);
    pendingChoice.button.removeAttribute('data-selected');
    pendingChoice.button.removeAttribute('aria-busy');
    pendingChoice=null;
  }
  function selectChoice(event,value,label){
    if(!guide||!ready||pendingChoice)return;
    const selection={button:event.currentTarget,timer:null};
    pendingChoice=selection;
    selection.button.dataset.selected='true';
    selection.button.setAttribute('aria-busy','true');
    const keyboard=event.detail===0;
    // Let the selected treatment be visible briefly before rendering the local reply.
    selection.timer=setTimeout(()=>{
      if(pendingChoice!==selection)return;
      clearSelection();
      submit(value,true,label,keyboard);
    },240);
  }
  function newConversation(){
    if(!guide){initialize();return}
    clearSelection();
    guide.reset();log.replaceChildren();options.replaceChildren();utility.hidden=true;
    render(guide.greeting(),true);input.value='';options.querySelector('button')?.focus({preventScroll:true});
  }
  function newQuestion(){
    if(!guide||!ready)return;
    clearSelection();
    guide.reset();options.replaceChildren();options.classList.remove('is-start');
    input.value='';input.focus({preventScroll:true});
  }
  control(utility,'sofia-widget-utility-button','Nog een vraag stellen',newQuestion);
  control(utility,'sofia-widget-utility-button','Portfolio bekijken',event=>selectChoice(event,'Ik wil voorbeelden bekijken','Portfolio bekijken'));
  control(utility,'sofia-widget-utility-button','Tarieven bekijken',event=>selectChoice(event,'Wat kost een project?','Tarieven bekijken'));
  control(utility,'sofia-widget-utility-button','Nieuw gesprek',newConversation);
  function placeForm(){
    const form=input.form;
    const header=panel.firstElementChild;
    const initial=panel.classList.contains('is-intro');
    if(initial){
      if(header.nextElementSibling!==log)header.after(log);
      if(log.nextElementSibling!==form)log.after(form);
    }else{
      if(header.nextElementSibling!==form)header.after(form);
      if(form.nextElementSibling!==log)form.after(log);
    }
  }
  function fitAboveKeyboard(){
    const viewport=window.visualViewport;
    const obscured=viewport && mobileLayout.matches && document.activeElement===input
      ? Math.max(0,window.innerHeight-viewport.height-viewport.offsetTop)
      : 0;
    root.style.setProperty('--sf-keyboard-offset',obscured+'px');
    if(obscured>80)root.style.setProperty('--sf-panel-lift','0px');
    else root.style.removeProperty('--sf-panel-lift');
    if(obscured>80)root.style.setProperty('--sf-keyboard-height',Math.max(0,viewport.height-32)+'px');
    else root.style.removeProperty('--sf-keyboard-height');
  }
  window.visualViewport?.addEventListener('resize',fitAboveKeyboard);
  window.visualViewport?.addEventListener('scroll',fitAboveKeyboard);
  input.addEventListener('focus',fitAboveKeyboard);
  input.addEventListener('blur',fitAboveKeyboard);
  placeForm();
  function render(reply,initial=false){
    panel.classList.toggle('is-intro',initial);
    placeForm();
    const m=add(reply.text,false,initial);
    if(reply.card)card(m,reply.card);
    for(const l of reply.links||[])link(m,l);
    if(reply.complete)add('Ik help u graag verder indien u nog andere vragen heeft.');
    options.replaceChildren();utility.hidden=initial||!guide;
    if(reply.choices?.length){
      options.classList.toggle('is-start',initial);
      for(const choice of reply.choices){
        if(initial && openingCards[choice.label]){
          openingCard(choice, openingCards[choice.label]);
          continue;
        }
        control(options,'sofia-widget-choice',choice.label,event=>selectChoice(event,choice.value,choice.label));
      }
    }else options.classList.remove('is-start');
    panel.scrollTop=0;
    options.scrollTop=0;
    requestAnimationFrame(()=>{
      if(initial)log.scrollTop=0;
      else if(mobileLayout.matches)log.scrollTop+=m.getBoundingClientRect().top-log.getBoundingClientRect().top;
      else log.scrollTop=log.scrollHeight;
    });
  }
  async function load(){
    if(guide)return guide;
    if(!loading)loading=Promise.all([
      new Promise((resolve,reject)=>{if(window.ElaraeSofiaGuide){resolve();return}const s=document.createElement('script');s.src=engineUrl;s.onload=resolve;s.onerror=reject;document.head.append(s)}),
      fetch(kbUrl,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw new Error('Kennisbank niet beschikbaar');return r.json()})
    ]).then(([,kb])=>{guide=window.ElaraeSofiaGuide.createGuide(kb);return guide}).catch(error=>{loading=null;throw error});
    return loading;
  }
  async function initialize(){
    if(ready)return;
    input.disabled=send.disabled=true;
    log.replaceChildren();add('Sofia maakt zich klaar om u te helpen.');
    try {const g=await load();log.replaceChildren();render(g.greeting(),true);input.disabled=send.disabled=false;ready=true;}
    catch(_){log.replaceChildren();render({text:'Ik kan de informatie momenteel niet laden. U kunt de mogelijkheden rechtstreeks bekijken of uw vraag later opnieuw stellen.',links:[{label:'Bekijk de pakketten',href:'index.html#pakketten'},{label:'Contactformulier',href:'index.html#contact'}]});}
  }
  function submit(value,fromChoice=false,displayLabel='',keyboard=false){
    const q=String(value||'').trim();if(!q||!guide||!ready||pendingChoice)return;
    options.replaceChildren();const sensitive=/\b(iban|rijksregisternummer|creditcard|wachtwoord|paswoord|password)\b/i.test(q)||/\S+@\S+\.\S+/.test(q);
    add(sensitive?'[Persoonlijke gegevens niet getoond]':(displayLabel||q),true);
    render(guide.reply(q));input.value='';
    if(fromChoice&&keyboard&&document.activeElement===document.body)(options.querySelector('button')||utility.querySelector('button')||input).focus({preventScroll:true});
  }
  function showPanel(){
    open=true;panel.hidden=false;launch.hidden=true;launch.setAttribute('aria-expanded','true');close.focus({preventScroll:true});initialize();
  }
  function hidePanel(){
    open=false;panel.hidden=true;launch.hidden=false;launch.setAttribute('aria-expanded','false');
    if(inDemo)root.hidden=true;else launch.focus({preventScroll:true});
  }
  launch.addEventListener('click',showPanel);close.addEventListener('click',hidePanel);
  reset.addEventListener('click',newConversation);
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.preventDefault();hidePanel()}});
  root.querySelector('form').addEventListener('submit',e=>{e.preventDefault();submit(input.value)});
  function visibility(){root.hidden=!(visibleReady&&(!inDemo||open))}
  const demo=document.querySelector('#ervaring[data-sofia], #ervaring .sf-chat, #ervaring');
  if(demo&&'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{inDemo=entries.some(e=>e.isIntersecting&&e.intersectionRatio>.12);if(inDemo&&open){open=false;panel.hidden=true;launch.hidden=false;launch.setAttribute('aria-expanded','false')}visibility()},{threshold:[0,.12,.25]});
    observer.observe(demo);
  }
  function maybeShow(){if(timer||!window.ElaraePrivacy?.hasChoice())return;timer=setTimeout(()=>{visibleReady=true;visibility()},6000)}
  window.addEventListener('elarae-privacy-choice',maybeShow);maybeShow();
})();
