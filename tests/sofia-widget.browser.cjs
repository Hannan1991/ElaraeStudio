'use strict';
// Browser regression for the local widget assets, isolated from the public site.
// Run with PLAYWRIGHT_MODULE and optionally SOFIA_BROWSER set to an installed Chromium.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const startLabels=['Website','Branding','Groei','Portfolio','Tarieven','Kennismaken'];
const utilityLabels=['Nog een vraag stellen','Portfolio bekijken','Tarieven bekijken','Nieuw gesprek'];
const mime={'.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.woff':'font/woff'};
const fixture='<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/style.css"><body style="background:#f4efe8"><main><h1>Elarae Studio</h1></main><script>window.ElaraePrivacy={hasChoice:()=>true}</script><script src="/sofia-widget.js"></script></body></html>';
(async()=>{
 const browser=await chromium.launch({headless:true,chromiumSandbox:true,...(process.env.SOFIA_BROWSER?{executablePath:process.env.SOFIA_BROWSER}:{})});
 try{
  for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:360,height:800},{width:320,height:568},{width:844,height:390}]){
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
   await page.getByRole('button',{name:'Website',exact:true}).waitFor();
   const start=page.locator('.sofia-widget-options button');
   assert.deepEqual(await start.allTextContents(),startLabels);
   assert.equal(await page.locator('.sofia-widget svg').count(),0);
   assert.equal(await page.locator('.sofia-widget-launch img, .sofia-widget-panel header img').count(),0);
   assert.equal(await page.locator('.sofia-widget-panel header strong').textContent(),'Sofia');
   assert.equal(await page.locator('.sofia-widget-panel header small').textContent(),'Digitale gids · Elarae Studio');
   assert.equal(await page.locator('.sofia-widget-launch small').textContent(),'Digitale gids · Elarae Studio');
   const headerSpacing=await page.locator('.sofia-widget-panel header').evaluate(e=>parseFloat(getComputedStyle(e).paddingTop));
   assert(headerSpacing>=(viewport.height<500?9:mobile?20:25),'generous header spacing for each viewport');
   assert.equal(await page.locator('.sofia-widget-intro-title').textContent(),'Wat wilt u vandaag bereiken?');
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message p').count(),1);
   const bounds=await page.locator('.sofia-widget-panel').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}});
   assert(bounds.x>=0&&bounds.y>=0&&bounds.right<=viewport.width+1&&bounds.bottom<=viewport.height+1,'panel fits viewport');
   const chipSizes=await start.evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect(),span=e.querySelector('span'),pill=span.getBoundingClientRect(),s=getComputedStyle(span);return {height:r.height,pillHeight:pill.height,width:r.width,scroll:e.scrollWidth,client:e.clientWidth,font:parseFloat(s.fontSize),weight:Number(s.fontWeight),radius:parseFloat(s.borderRadius)}}));
   assert(chipSizes.every(x=>x.height>=(mobile?44:28)&&x.pillHeight>=18&&x.pillHeight<=21&&x.scroll<=x.client+1),'low-profile visible chips and accessible touch targets');
   assert(chipSizes.every(x=>x.font>=14&&x.font<=15&&[400,500].includes(x.weight)&&x.radius<=4),'subtle regular-weight typography and compact radius');
   assert(new Set(chipSizes.map(x=>Math.round(x.width))).size>2,'typographic labels have natural, varying widths');
   const hierarchy=await page.locator('.sofia-widget-panel').evaluate(el=>({name:parseFloat(getComputedStyle(el.querySelector('header strong')).fontSize),title:parseFloat(getComputedStyle(el.querySelector('.sofia-widget-intro-title')).fontSize),chip:parseFloat(getComputedStyle(el.querySelector('.sofia-widget-choice')).fontSize),input:parseFloat(getComputedStyle(el.querySelector('input')).fontSize),formTop:el.querySelector('form').getBoundingClientRect().top,chipTop:el.querySelector('.sofia-widget-options').getBoundingClientRect().top,opacity:Number(getComputedStyle(el.querySelector('header small')).opacity)}));
   assert(hierarchy.name>hierarchy.title&&hierarchy.title>hierarchy.input&&hierarchy.input>hierarchy.chip&&hierarchy.formTop<hierarchy.chipTop&&hierarchy.opacity<.76,'brand and single question lead, input precedes quieter suggestions');
   const introBounds=await page.locator('.sofia-widget-log').evaluate(el=>({top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom,title:el.querySelector('.sofia-widget-intro-title').getBoundingClientRect().top,titleBottom:el.querySelector('.sofia-widget-intro-title').getBoundingClientRect().bottom}));
   assert(introBounds.title-introBounds.top>=(viewport.height<500?10:17)&&introBounds.titleBottom<=introBounds.bottom+1,'welcome has breathing room without clipped text');
   assert(hierarchy.formTop-introBounds.titleBottom>=(viewport.height<500?6:15),'the question and composer have distinct breathing space');
   assert.equal(await page.getByRole('button',{name:'Nieuw gesprek',exact:true}).getAttribute('title'),'Start een nieuw gesprek');
   assert.equal((await page.locator('.sofia-widget-note').innerText()).trim(),'Privacy & gegevens');
   assert.equal(await page.getByRole('link',{name:'Privacy & gegevens',exact:true}).count(),1);
   assert(!/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(await page.locator('.sofia-widget-panel').innerText()));
   if(process.env.SOFIA_SCREENSHOTS&&(viewport.width===1440||viewport.width===390)){
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('.sofia-widget-panel').screenshot({path:path.join(process.env.SOFIA_SCREENSHOTS,'sofia-'+viewport.width+'-start.png')});
   }
   await activate(page.getByRole('button',{name:'Website',exact:true}));
   await activate(page.getByRole('button',{name:'Nieuwe onderneming',exact:true}));
   await activate(page.getByRole('button',{name:'Nee, nog niet',exact:true}));
   await activate(page.getByRole('button',{name:'Professioneler overkomen',exact:true}));
   await page.getByText('Ik help u graag verder indien u nog andere vragen heeft.',{exact:true}).waitFor();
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
   assert((await page.locator('.sofia-widget-log').innerText()).includes('€99'));
   await activate(page.locator('.sofia-widget-utility').getByRole('button',{name:'Nieuw gesprek',exact:true}));
   assert.deepEqual(await start.allTextContents(),startLabels);
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message').count(),1);
   await activate(page.getByRole('button',{name:'Nieuw gesprek',exact:true}));
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message').count(),1);
   assert.deepEqual(errors,[]);
   console.log('PASS browser',viewport.width+'×'+viewport.height,mobile?'touch/mobile':'mouse/desktop','six compact text chips, no icons, typographic hierarchy, end advice, four actions, portfolio, price, new conversation, footer');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
