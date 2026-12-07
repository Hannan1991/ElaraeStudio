(() => {
  'use strict';
  if (/\/(privacy|cookiebeleid|voorwaarden)\.html$/i.test(location.pathname)) return;
  const asset = name => new URL(name, document.currentScript?.src || location.href).href;
  const engineUrl=asset('sofia-guide.js?v=guide-1'), kbUrl=asset('sofia-kennisbank.json?v=guide-1');
  const style=document.createElement('link');style.rel='stylesheet';style.href=asset('sofia-widget.css?v=guide-1');document.head.append(style);
  const root=document.createElement('aside');
  root.className='sofia-widget';root.setAttribute('aria-label','Sofia, digitale gids');root.hidden=true;
  root.innerHTML=`
    <button class="sofia-widget-launch" type="button" aria-label="Open Sofia, digitale gids" aria-expanded="false" aria-controls="sofia-widget-panel">
      <img src="assets/sofia/sofia-portrait-20261123-160.webp" alt=""><span><strong>Sofia</strong><small>Uw digitale gids</small></span>
    </button>
    <section class="sofia-widget-panel" id="sofia-widget-panel" aria-label="Gesprek met Sofia" hidden>
      <header><img src="assets/sofia/sofia-portrait-20261123-160.webp" alt=""><div><strong>Sofia</strong><small>Digitale gids · Elarae Studio</small></div>
        <button type="button" class="sofia-widget-reset" aria-label="Begin opnieuw" title="Begin opnieuw">↻</button>
        <button type="button" class="sofia-widget-close" aria-label="Sluit Sofia" title="Sluit Sofia">×</button></header>
      <div class="sofia-widget-log" role="log" aria-live="polite" aria-relevant="additions" aria-label="Gespreksverloop" tabindex="0"></div>
      <div class="sofia-widget-options" aria-label="Voorgestelde vervolgstappen"></div>
      <form><label class="sofia-widget-sr" for="sofia-widget-input">Uw vraag aan Sofia</label><input id="sofia-widget-input" maxlength="600" placeholder="Stel uw vraag" autocomplete="off"><button type="submit">Verstuur</button></form>
      <p class="sofia-widget-note"><span>Sofia helpt u de mogelijkheden van Elarae Studio te ontdekken.</span> <a href="privacy.html#sofia-privacy">Over uw gegevens</a></p>
    </section>`;
  document.body.append(root);
  const launch=root.querySelector('.sofia-widget-launch'),panel=root.querySelector('.sofia-widget-panel'),close=root.querySelector('.sofia-widget-close'),reset=root.querySelector('.sofia-widget-reset'),log=root.querySelector('.sofia-widget-log'),options=root.querySelector('.sofia-widget-options'),input=root.querySelector('input'),send=root.querySelector('form button');
  let guide=null,loading=null,ready=false,open=false,inDemo=false,timer=null,visibleReady=false;
  function node(tag,cls,text,parent){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;if(parent)parent.append(n);return n;}
  function link(parent,info,cls='sofia-widget-link'){const a=node('a',cls,info.label,parent);a.href=info.href;return a;}
  function add(text,user=false){const message=node('div','sofia-widget-message'+(user?' is-user':''),null,log);node('span','sofia-widget-sr',user?'U: ':'Sofia: ',message);node('p','',text,message);return message;}
  function card(parent,c){
    const article=node('article','sofia-widget-case',null,parent);
    const image=node('img','',null,article);image.src=c.image;image.alt='Conceptbeeld van '+c.name;image.loading='lazy';image.decoding='async';image.addEventListener('error',()=>image.remove(),{once:true});
    const content=node('div','sofia-widget-case-content',null,article);
    node('small','sofia-widget-case-label','PORTFOLIO · ZELFSTANDIG CONCEPT',content);
    node('strong','',c.name,content);node('p','',c.description,content);
    link(content,{label:'Bekijk de case ↗',href:c.href});
  }
  function render(reply,initial=false){
    const m=add(reply.text);
    if(reply.card)card(m,reply.card);
    for(const l of reply.links||[])link(m,l);
    options.replaceChildren();
    if(reply.choices?.length){
      options.classList.toggle('is-start',initial);
      for(const choice of reply.choices){
        const b=node('button','sofia-widget-choice',choice.label,options);b.type='button';
        b.addEventListener('click',()=>submit(choice.value,true));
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
  function submit(value,fromChoice=false){
    const q=String(value||'').trim();if(!q||!guide||!ready)return;
    options.replaceChildren();const sensitive=/\b(iban|rijksregisternummer|creditcard|wachtwoord|paswoord|password)\b/i.test(q)||/\S+@\S+\.\S+/.test(q);
    add(sensitive?'[Persoonlijke gegevens niet getoond]':q,true);
    render(guide.reply(q));input.value='';
    if(fromChoice&&document.activeElement===document.body)input.focus({preventScroll:true});
  }
  function showPanel(){
    open=true;panel.hidden=false;launch.hidden=true;launch.setAttribute('aria-expanded','true');close.focus({preventScroll:true});initialize();
  }
  function hidePanel(){
    open=false;panel.hidden=true;launch.hidden=false;launch.setAttribute('aria-expanded','false');
    if(inDemo)root.hidden=true;else launch.focus({preventScroll:true});
  }
  launch.addEventListener('click',showPanel);close.addEventListener('click',hidePanel);
  reset.addEventListener('click',()=>{if(!guide){initialize();return}guide.reset();log.replaceChildren();render(guide.greeting(),true);input.value='';input.focus({preventScroll:true})});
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
