(() => {
  'use strict';
  if (/\/(privacy|cookiebeleid|voorwaarden)\.html$/i.test(location.pathname)) return;
  const asset = name => new URL(name, document.currentScript?.src || location.href).href;
  const engineUrl=asset('sofia-guide.js?v=guide-2'), kbUrl=asset('sofia-kennisbank.json?v=guide-1');
  const style=document.createElement('link');style.rel='stylesheet';style.href=asset('sofia-widget.css?v=guide-2');document.head.append(style);
  const artwork={
    monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    palette:'<path d="M12 3a9 9 0 1 0 0 18h1.1a2 2 0 0 0 1.4-3.4 1 1 0 0 1 .7-1.6H17a4 4 0 0 0 4-4c0-5-4-9-9-9Z"/><circle cx="7.5" cy="10" r=".7"/><circle cx="11" cy="6.8" r=".7"/><circle cx="15.5" cy="8" r=".7"/>',
    'trending-up':'<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
    gallery:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 16-5-5L5 21"/>',
    wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9V7a2 2 0 0 1 2-2l13-2v2M21 11h-5a2 2 0 0 0 0 4h5"/>',
    message:'<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3V6a2 2 0 0 1 1-2Z"/>',
    refresh:'<path d="M3 11a9 9 0 1 1 2.5 6.3M3 4v7h7"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    arrow:'<path d="M7 17 17 7M7 7h10v10"/>',
    plus:'<path d="M12 5v14M5 12h14"/>'
  };
  function icon(name){
    if(!artwork[name])return null;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');
    svg.setAttribute('stroke-width','1.65');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
    svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.classList.add('sofia-widget-icon');svg.innerHTML=artwork[name];
    return svg;
  }
  const root=document.createElement('aside');
  root.className='sofia-widget';root.setAttribute('aria-label','Sofia, digitale gids');root.hidden=true;
  root.innerHTML=`
    <button class="sofia-widget-launch" type="button" aria-label="Open Sofia, digitale gids" aria-expanded="false" aria-controls="sofia-widget-panel">
      <img src="assets/sofia/sofia-portrait-20261123-160.webp" alt=""><span><strong>Sofia</strong><small>Uw digitale gids</small></span>
    </button>
    <section class="sofia-widget-panel" id="sofia-widget-panel" aria-label="Gesprek met Sofia" hidden>
      <header><img src="assets/sofia/sofia-portrait-20261123-160.webp" alt=""><div><strong>Sofia</strong><small>Digitale gids · Elarae Studio</small></div>
        <button type="button" class="sofia-widget-reset" aria-label="Nieuw gesprek" title="Start een nieuw gesprek"><span>Nieuw gesprek</span></button>
        <button type="button" class="sofia-widget-close" aria-label="Sluit Sofia" title="Sluit Sofia"></button></header>
      <div class="sofia-widget-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Gespreksverloop" tabindex="0"></div>
      <div class="sofia-widget-options" aria-label="Voorgestelde vervolgstappen"></div>
      <nav class="sofia-widget-utility" aria-label="Verder met Sofia" hidden></nav>
      <form><label class="sofia-widget-sr" for="sofia-widget-input">Uw vraag aan Sofia</label><input id="sofia-widget-input" maxlength="600" placeholder="Stel uw vraag" autocomplete="off"><button type="submit">Verstuur</button></form>
      <div class="sofia-widget-note"><p>Sofia helpt u bij het verkennen van de mogelijkheden van Elarae Studio.</p><a href="privacy.html#sofia-privacy">Privacy &amp; gegevens</a></div>
    </section>`;
  document.body.append(root);
  const launch=root.querySelector('.sofia-widget-launch'),panel=root.querySelector('.sofia-widget-panel'),close=root.querySelector('.sofia-widget-close'),reset=root.querySelector('.sofia-widget-reset'),log=root.querySelector('.sofia-widget-log'),options=root.querySelector('.sofia-widget-options'),utility=root.querySelector('.sofia-widget-utility'),input=root.querySelector('input'),send=root.querySelector('form button');
  reset.prepend(icon('refresh'));close.append(icon('close'));
  let guide=null,loading=null,ready=false,open=false,inDemo=false,timer=null,visibleReady=false;
  function node(tag,cls,text,parent){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;if(parent)parent.append(n);return n;}
  function link(parent,info,cls='sofia-widget-link'){const a=node('a',cls,info.label,parent);a.href=info.href;return a;}
  const cleanText=text=>String(text||'').replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D\u20E3\u{1F3FB}-\u{1F3FF}]/gu,'').trim();
  function add(text,user=false){const message=node('div','sofia-widget-message'+(user?' is-user':''),null,log);node('span','sofia-widget-sr',user?'U: ':'Sofia: ',message);node('p','',cleanText(text),message);return message;}
  function card(parent,c){
    const article=node('article','sofia-widget-case',null,parent);
    const image=node('img','',null,article);image.src=c.image;image.alt='Conceptbeeld van '+c.name;image.loading='lazy';image.decoding='async';image.addEventListener('error',()=>image.remove(),{once:true});
    const content=node('div','sofia-widget-case-content',null,article);
    node('small','sofia-widget-case-label','PORTFOLIO · ZELFSTANDIG CONCEPT',content);
    node('strong','',c.name,content);node('p','',c.description,content);
    link(content,{label:'Bekijk de case',href:c.href}).append(icon('arrow'));
  }
  function control(parent,cls,label,iconName,action){
    const b=node('button',cls,null,parent);b.type='button';
    const graphic=icon(iconName);if(graphic)b.append(graphic);
    node('span','',cleanText(label),b);b.addEventListener('click',action);return b;
  }
  function newConversation(){
    if(!guide){initialize();return}
    guide.reset();log.replaceChildren();options.replaceChildren();utility.hidden=true;
    render(guide.greeting(),true);input.value='';options.querySelector('button')?.focus({preventScroll:true});
  }
  function newQuestion(){
    if(!guide||!ready)return;
    guide.reset();options.replaceChildren();options.classList.remove('is-start');
    input.value='';input.focus({preventScroll:true});
  }
  control(utility,'sofia-widget-utility-button','Nieuwe vraag stellen','plus',newQuestion);
  control(utility,'sofia-widget-utility-button','Portfolio bekijken','gallery',event=>submit('Ik wil voorbeelden bekijken',true,'Portfolio bekijken',event.detail===0));
  control(utility,'sofia-widget-utility-button','Projectprijs bekijken','wallet',event=>submit('Wat kost een project?',true,'Projectprijs bekijken',event.detail===0));
  control(utility,'sofia-widget-utility-button','Opnieuw beginnen','refresh',newConversation);
  function render(reply,initial=false){
    panel.classList.toggle('is-intro',initial);
    const m=add(reply.text);
    if(reply.card)card(m,reply.card);
    for(const l of reply.links||[])link(m,l);
    if(reply.complete)add('Ik help u graag verder indien u nog andere vragen heeft.');
    options.replaceChildren();utility.hidden=initial||!guide;
    if(reply.choices?.length){
      options.classList.toggle('is-start',initial);
      for(const choice of reply.choices){
        control(options,'sofia-widget-choice',choice.label,choice.icon,event=>submit(choice.value,true,choice.label,event.detail===0));
      }
    }else options.classList.remove('is-start');
    requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight});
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
    const q=String(value||'').trim();if(!q||!guide||!ready)return;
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
