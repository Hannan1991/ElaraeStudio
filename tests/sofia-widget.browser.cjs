'use strict';
// Browser regression for the local widget assets, isolated from the public site.
// Run with PLAYWRIGHT_MODULE and optionally SOFIA_BROWSER set to an installed Chromium.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..');
const startLabels=['Website laten maken','Merk versterken','Meer klanten aantrekken','Portfolio bekijken','Projectprijs','Idee bespreken'];
const utilityLabels=['Nieuwe vraag stellen','Portfolio bekijken','Projectprijs bekijken','Opnieuw beginnen'];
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
   await page.getByRole('button',{name:'Website laten maken',exact:true}).waitFor();
   const start=page.locator('.sofia-widget-options button');
   assert.deepEqual(await start.allTextContents(),startLabels);
   assert.equal(await start.locator('svg').count(),6);
   assert.equal(await start.locator('svg[fill="none"][stroke="currentColor"][aria-hidden="true"]').count(),6);
   const bounds=await page.locator('.sofia-widget-panel').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}});
   assert(bounds.x>=0&&bounds.y>=0&&bounds.right<=viewport.width+1&&bounds.bottom<=viewport.height+1,'panel fits viewport');
   const cardSizes=await start.evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return {height:r.height,scroll:e.scrollWidth,client:e.clientWidth}}));
   assert(cardSizes.every(x=>x.height>=44&&x.scroll<=x.client+1),'cards meet touch size and avoid horizontal overflow');
   assert(Math.max(...cardSizes.map(x=>x.height))-Math.min(...cardSizes.map(x=>x.height))<2,'equal card height');
   assert.equal(await page.getByRole('button',{name:'Nieuw gesprek',exact:true}).getAttribute('title'),'Start een nieuw gesprek');
   assert.equal(await page.getByText('Sofia helpt u bij het verkennen van de mogelijkheden van Elarae Studio.',{exact:true}).count(),1);
   assert.equal(await page.getByRole('link',{name:'Privacy & gegevens',exact:true}).count(),1);
   assert(!/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(await page.locator('.sofia-widget-panel').innerText()));
   if(process.env.SOFIA_SCREENSHOTS&&(viewport.width===1440||viewport.width===390)){
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('.sofia-widget-panel').screenshot({path:path.join(process.env.SOFIA_SCREENSHOTS,'sofia-'+viewport.width+'-start.png')});
   }
   await activate(page.getByRole('button',{name:'Website laten maken',exact:true}));
   await activate(page.getByRole('button',{name:'Nieuwe onderneming',exact:true}));
   await activate(page.getByRole('button',{name:'Nee, nog niet',exact:true}));
   await activate(page.getByRole('button',{name:'Professioneler overkomen',exact:true}));
   await page.getByText('Ik help u graag verder indien u nog andere vragen heeft.',{exact:true}).waitFor();
   assert.deepEqual(await page.locator('.sofia-widget-utility button').allTextContents(),utilityLabels);
   assert(await page.locator('.sofia-widget-utility').isVisible());
   assert((await page.locator('.sofia-widget-log').innerText()).includes('Elarae Start'));
   if(process.env.SOFIA_SCREENSHOTS&&(viewport.width===1440||viewport.width===390)){
    await page.locator('.sofia-widget-panel').screenshot({path:path.join(process.env.SOFIA_SCREENSHOTS,'sofia-'+viewport.width+'-advies.png')});
   }
   await activate(page.getByRole('button',{name:'Nieuwe vraag stellen',exact:true}));
   assert(await page.locator('#sofia-widget-input').evaluate(e=>e===document.activeElement));
   assert((await page.locator('.sofia-widget-log').innerText()).includes('Elarae Start'));
   await activate(page.getByRole('button',{name:'Portfolio bekijken',exact:true}));
   await activate(page.getByRole('button',{name:'Vastgoed',exact:true}));
   assert.equal(await page.locator('.sofia-widget-case strong').last().textContent(),'Elarae Property');
   assert.equal(await page.locator('.sofia-widget-case a').last().getAttribute('href'),'elarae-property.html');
   await activate(page.getByRole('button',{name:'Projectprijs bekijken',exact:true}));
   assert((await page.locator('.sofia-widget-log').innerText()).includes('€99'));
   await activate(page.getByRole('button',{name:'Opnieuw beginnen',exact:true}));
   assert.deepEqual(await start.allTextContents(),startLabels);
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message').count(),1);
   await activate(page.getByRole('button',{name:'Nieuw gesprek',exact:true}));
   assert.equal(await page.locator('.sofia-widget-log .sofia-widget-message').count(),1);
   assert.deepEqual(errors,[]);
   console.log('PASS browser',viewport.width+'×'+viewport.height,mobile?'touch/mobile':'mouse/desktop','six icons, equal cards, end advice, four actions, portfolio, price, new conversation, footer');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
