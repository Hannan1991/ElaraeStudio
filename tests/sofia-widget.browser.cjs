'use strict';
// Browser regression for the local widget assets, isolated from the public site.
// Run with PLAYWRIGHT_MODULE and optionally SOFIA_BROWSER set to an installed Chromium.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const startLabels=['Website ontwikkelen','Branding & identiteit','Groei & strategie','Portfolio bekijken','Tarieven','Kennismaken'];
const utilityLabels=['Nog een vraag stellen','Portfolio bekijken','Tarieven bekijken','Nieuw gesprek'];
const rgb=css=>css.match(/[\d.]+/g).slice(0,3).map(Number);
const luminance=channels=>channels.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>{const vals=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (vals[0]+.05)/(vals[1]+.05)};
const blend=(foreground,background,opacity)=>foreground.map((x,i)=>x*opacity+background[i]*(1-opacity));
const mime={'.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff'};
const fixture='<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/style.css"><body style="background:#f4efe8"><main><h1>Elarae Studio</h1></main><script>window.ElaraePrivacy={hasChoice:()=>true}</script><script src="/sofia-widget.js"></script></body></html>';
(async()=>{
 const browser=await chromium.launch({headless:true,chromiumSandbox:true,...(process.env.SOFIA_BROWSER?{executablePath:process.env.SOFIA_BROWSER}:{})});
 try{
  const widths=process.env.SOFIA_TEST_VIEWPORTS?.split(',').map(Number);
  for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:360,height:800},{width:320,height:568},{width:844,height:390}].filter(v=>!widths||widths.includes(v.width))){
   const mobile=viewport.width<650||viewport.height<500;
   const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
   const activate=(locator,options)=>mobile?locator.tap(options):locator.click(options);
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.hostname!=='sofia.test')return route.abort();
    if(url.pathname==='/')return route.fulfill({contentType:'text/html',body:fixture});
    const target=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!target.startsWith(root+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile())return route.fulfill({status:404,body:''});
    return route.fulfill({contentType:mime[path.extname(target)]||'application/octet-stream',body:fs.readFileSync(target)});
   });
   await page.goto('https://sofia.test/');
   await activate(page.getByRole('button',{name:'Open Sofia, digitale gids'}),{timeout:15000});
   const start=page.locator('.sofia-widget-opening-card');
   await start.first().waitFor();
   assert.deepEqual(await start.locator('span:first-child').allTextContents(),startLabels);
   assert.deepEqual(await start.allTextContents(),startLabels);
   assert.equal(await page.locator('.sofia-widget svg').count(),0);
   assert.equal(await page.locator('.sofia-widget-launch img, .sofia-widget-panel header img').count(),0);
   assert.equal(await page.locator('.sofia-widget-panel header strong').textContent(),'Sofia');
   assert.equal(await page.locator('.sofia-widget-panel header small').textContent(),'Digitale gids · Elarae Studio');
   assert.equal(await page.locator('.sofia-widget-launch small').textContent(),'Digitale gids · Elarae Studio');
   const headerSpacing=await page.locator('.sofia-widget-panel header').evaluate(e=>parseFloat(getComputedStyle(e).paddingTop));
   assert(headerSpacing>=(viewport.height<500?5:mobile?20:25),'appropriate header spacing for each viewport');
   assert.equal(await page.locator('.sofia-widget-intro-title').textContent(),'Vertel me wat u wilt bereiken.\nIk help u graag de juiste richting te vinden.');
   assert.equal(await page.locator('.sofia-widget-intro-title').evaluate(e=>getComputedStyle(e).whiteSpace),'normal');
   assert.equal(await page.locator('.sofia-widget-intro-welcome').textContent(),'Welkom bij Elarae Studio.');
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message p').count(),2);
   const bounds=await page.locator('.sofia-widget-panel').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}});
   assert(bounds.x>=0&&bounds.y>=0&&bounds.right<=viewport.width+1&&bounds.bottom<=viewport.height+1,'panel fits viewport');
   const cards=await start.evaluateAll(els=>els.map(e=>({x:e.offsetLeft,height:e.offsetHeight,radius:getComputedStyle(e).borderRadius,border:getComputedStyle(e).borderTopWidth,font:getComputedStyle(e.firstElementChild).fontSize,weight:getComputedStyle(e.firstElementChild).fontWeight})));
   assert(cards.every(card=>card.height===44&&card.radius==='12px'&&card.border==='1px'&&card.font==='13px'&&card.weight==='500'),JSON.stringify(cards));
   assert.equal(new Set(cards.map(card=>card.x)).size,2);
   const suggestions = page.locator('.sofia-widget-options.is-start');
   assert.equal(await suggestions.evaluate(e=>getComputedStyle(e).gap),'4px');
   const openingLayout=await suggestions.evaluate(grid=>{
    const panel=grid.parentElement;
    const area=panel.querySelector('.sofia-widget-conversation-space').getBoundingClientRect();
    const tray=grid.getBoundingClientRect();
    const input=panel.querySelector('form').getBoundingClientRect();
    return {
      space:area.height/panel.clientHeight,
      ordered:area.top>=input.bottom-1&&tray.top>=area.bottom-1,
      visible:tray.bottom<=panel.getBoundingClientRect().bottom+1&&grid.scrollHeight<=grid.clientHeight+1
    };
   });
   assert(openingLayout.ordered&&openingLayout.visible,JSON.stringify(openingLayout));
   assert(openingLayout.space>=(viewport.height>=840?.40:.02),JSON.stringify(openingLayout));
   const hierarchy=await page.locator('.sofia-widget-panel').evaluate(el=>({formTop:el.querySelector('form').getBoundingClientRect().top,cardTop:el.querySelector('.sofia-widget-options').getBoundingClientRect().top}));
   assert(hierarchy.formTop<hierarchy.cardTop);
   assert.match(await page.locator('.sofia-widget-intro-title').evaluate(e=>getComputedStyle(e).fontFamily),/DM Sans/);
   const introBounds=await page.locator('.sofia-widget-log').evaluate(el=>({top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom,welcome:el.querySelector('.sofia-widget-intro-welcome').getBoundingClientRect().top,title:el.querySelector('.sofia-widget-intro-title').getBoundingClientRect().top,titleBottom:el.querySelector('.sofia-widget-intro-title').getBoundingClientRect().bottom}));
   assert(introBounds.welcome-introBounds.top>=(viewport.height<500?10:17)&&introBounds.titleBottom<=introBounds.bottom+1,'welcome and question have breathing room without clipped text');
   assert(hierarchy.formTop-introBounds.titleBottom>=(viewport.height<500?6:15),'the introduction and composer have distinct breathing space: '+(hierarchy.formTop-introBounds.titleBottom));
   assert.equal(await page.getByRole('button',{name:'Nieuw gesprek',exact:true}).getAttribute('title'),'Start een nieuw gesprek');
   assert.equal((await page.locator('.sofia-widget-note').innerText()).trim(),'Privacy & gegevens');
   assert.equal(await page.getByRole('link',{name:'Privacy & gegevens',exact:true}).count(),1);
   const colors=await page.locator('.sofia-widget-panel').evaluate(el=>{
    const header=getComputedStyle(el.querySelector('header small')),welcome=getComputedStyle(el.querySelector('.sofia-widget-intro-welcome')),chip=getComputedStyle(el.querySelector('.sofia-widget-opening-card')),form=getComputedStyle(el.querySelector('form'));
    return {bg:getComputedStyle(el).backgroundColor,header:header.color,opacity:Number(header.opacity),welcome:welcome.color,chip:chip.color,formBg:form.backgroundColor,formBorder:form.borderTopColor};
   });
   const bg=rgb(colors.bg);
   const subtitleContrast=contrast(blend(rgb(colors.header),bg,colors.opacity),bg);
   const chipContrast=contrast(rgb(colors.chip),bg);
   assert(subtitleContrast>=4.5&&contrast(rgb(colors.welcome),bg)>=4.5&&chipContrast>=4.5,'WCAG AA minimum contrast for secondary text and chips');
   assert(contrast(rgb(colors.formBorder),bg)>=3&&contrast(rgb(colors.formBorder),rgb(colors.formBg))>=3,'WCAG AA distinguishable input boundary');
   assert(!/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(await page.locator('.sofia-widget-panel').innerText()));
   if(process.env.SOFIA_SCREENSHOTS&&(viewport.width===1440||viewport.width===390)){
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('.sofia-widget-panel').screenshot({path:path.join(process.env.SOFIA_SCREENSHOTS,'sofia-'+viewport.width+'-start.png')});
   }
   await page.locator('.sofia-widget-close').focus();
   await page.keyboard.press('Tab');
   assert(await page.locator('.sofia-widget-log').evaluate(e=>e===document.activeElement));
   await page.keyboard.press('Tab');
   assert(await page.locator('#sofia-widget-input').evaluate(e=>e===document.activeElement));
   const formFocus=await page.locator('.sofia-widget-panel form').evaluate(e=>{const s=getComputedStyle(e);return {color:s.outlineColor,width:parseFloat(s.outlineWidth),style:s.outlineStyle}});
   assert(formFocus.width>=2&&formFocus.style==='solid'&&contrast(rgb(formFocus.color),bg)>=3,'visible contrasting keyboard focus for composer');
   await page.keyboard.press('Tab');
   assert(await page.locator('.sofia-widget-panel form button').evaluate(e=>e===document.activeElement));
   await page.keyboard.press('Tab');
   assert(await start.first().evaluate(e=>e===document.activeElement));
   const chipFocus=await start.first().evaluate(e=>{const s=getComputedStyle(e);return {color:s.outlineColor,width:parseFloat(s.outlineWidth),style:s.outlineStyle}});
   assert(chipFocus.width>=2&&chipFocus.style==='solid'&&contrast(rgb(chipFocus.color),bg)>=3,'visible contrasting keyboard focus for chips');
   await page.evaluate(()=>{
    window.__sofiaSelectionAudit=[];
    const root=document.querySelector('.sofia-widget'),log=root.querySelector('.sofia-widget-log');
    const observer=new MutationObserver(records=>{
      for(const record of records){
        if(record.type==='attributes'&&record.target.dataset.selected==='true'){
          const button=record.target;
          const style=getComputedStyle(button.classList.contains('sofia-widget-opening-card')?button:button.querySelector('span'));
          const entry={label:button.getAttribute('aria-label')||button.innerText,busy:button.getAttribute('aria-busy'),messages:log.querySelectorAll('.sofia-widget-message').length,background:style.backgroundColor,border:style.borderTopColor,color:style.color,transition:style.transitionDuration,transform:style.transform};
          window.__sofiaSelectionAudit.push(entry);
        }
      }
    });
    observer.observe(root,{subtree:true,attributes:true,attributeFilter:['data-selected']});
   });
   await activate(start.first());
   await page.getByRole('button',{name:'Nieuwe onderneming',exact:true}).waitFor();
   const firstSelection=await page.evaluate(()=>window.__sofiaSelectionAudit[0]);
   assert.equal(firstSelection.label,'Website ontwikkelen');
   assert.equal(firstSelection.busy,'true');
   assert.equal(firstSelection.messages,1,'chip acknowledges selection while the old conversation is still visible');
   assert.deepEqual(rgb(firstSelection.background),[243,231,216],'selected chip receives the requested soft beige');
   assert.deepEqual(rgb(firstSelection.border),[215,192,167]);
   assert.deepEqual(rgb(firstSelection.color),[110,87,67]);
   assert(contrast(rgb(firstSelection.color),rgb(firstSelection.background))>=4.5,'selection text remains readable');
   assert.equal(firstSelection.transition,'0s','chip feedback appears without animation');
   assert.equal(firstSelection.transform,'none','no scaling or bouncing effect');
   assert.equal(await page.locator('.sofia-widget [data-selected="true"]').count(),0,'selection clears when the response arrives');
   await activate(page.getByRole('button',{name:'Nieuwe onderneming',exact:true}));
   await activate(page.getByRole('button',{name:'Nee, nog niet',exact:true}));
   await activate(page.getByRole('button',{name:'Professioneler overkomen',exact:true}));
   await page.getByText('Ik help u graag verder indien u nog andere vragen heeft.',{exact:true}).waitFor();
   assert(await page.locator('.sofia-widget-panel form + .sofia-widget-log').isVisible());
   assert.deepEqual(await page.locator('.sofia-widget-utility button').allTextContents(),utilityLabels);
   const sharedChipAppearance=await page.locator('.sofia-widget-panel').evaluate(panel=>{
    const get=el=>{
      const span=el.querySelector('span'),style=getComputedStyle(span),outer=getComputedStyle(el);
      return {font:style.fontSize,weight:style.fontWeight,border:style.borderColor,radius:style.borderRadius,padding:style.padding,background:style.backgroundColor,decoration:outer.textDecorationLine};
    };
    const base=get(panel.querySelector('.sofia-widget-choice'));
    return [...panel.querySelectorAll('.sofia-widget-utility-button,.sofia-widget-link')].map(get).every(s=>Object.keys(base).every(k=>s[k]===base[k]));
   });
   assert(sharedChipAppearance,'suggestions, follow-up actions and answer links share the exact same chip styling');
   assert.equal(await page.locator('.sofia-widget svg').count(),0);
   assert(await page.locator('.sofia-widget-utility').isVisible());
   assert((await page.locator('.sofia-widget-log').innerText()).includes('Elarae Start'));
   if(process.env.SOFIA_SCREENSHOTS&&(viewport.width===1440||viewport.width===390)){
    await page.locator('.sofia-widget-panel').screenshot({path:path.join(process.env.SOFIA_SCREENSHOTS,'sofia-'+viewport.width+'-advies.png')});
   }
   await activate(page.getByRole('button',{name:'Nog een vraag stellen',exact:true}));
   assert(await page.locator('#sofia-widget-input').evaluate(e=>e===document.activeElement));
   assert((await page.locator('.sofia-widget-log').innerText()).includes('Elarae Start'));
   await activate(page.getByRole('button',{name:'Portfolio bekijken',exact:true}));
   await activate(page.getByRole('button',{name:'Vastgoed',exact:true}));
   assert.equal(await page.locator('.sofia-widget-case strong').last().textContent(),'Elarae Property');
   assert.equal(await page.locator('.sofia-widget-case a').last().getAttribute('href'),'elarae-property.html');
   await activate(page.getByRole('button',{name:'Tarieven bekijken',exact:true}));
   await page.getByRole('button',{name:'Website',exact:true}).waitFor();
   assert((await page.locator('.sofia-widget-log').innerText()).includes('€99'));
   const auditedLabels=await page.evaluate(()=>window.__sofiaSelectionAudit.map(entry=>entry.label));
   assert(auditedLabels.includes('Portfolio bekijken')&&auditedLabels.includes('Tarieven bekijken'),'follow-up chips use the same pending selection feedback');
   await activate(page.locator('.sofia-widget-utility').getByRole('button',{name:'Nieuw gesprek',exact:true}));
   assert.deepEqual(await start.locator('span:first-child').allTextContents(),startLabels);
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message').count(),1);
   await activate(page.getByRole('button',{name:'Nieuw gesprek',exact:true}));
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message').count(),1);
   await page.evaluate(()=>{const b=document.querySelector('.sofia-widget-options button');b.click();b.click()});
   await page.getByRole('button',{name:'Nieuwe onderneming',exact:true}).waitFor();
   assert.equal(await page.locator('.sofia-widget-log .is-user').count(),1,'rapid repeated taps cannot produce duplicate replies');
   await activate(page.locator('.sofia-widget-panel header').getByRole('button',{name:'Nieuw gesprek',exact:true}));
   await page.evaluate(()=>{document.querySelector('.sofia-widget-options button').click();document.querySelector('.sofia-widget-reset').click()});
   await page.waitForTimeout(300);
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message').count(),1,'reset cancels a pending selected response');
   assert.equal(await page.locator('.sofia-widget [data-selected="true"]').count(),0);
   assert.deepEqual(errors,[]);
   await activate(start.last());
   await page.locator('.sofia-widget-log a[href$="#contact"]').waitFor();
   console.log('PASS browser',viewport.width+'×'+viewport.height,mobile?'touch/mobile':'mouse/desktop','six cards, keyboard focus, selection and conversation flow');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
