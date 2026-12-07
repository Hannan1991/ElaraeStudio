'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createGuide,cases}=require('../sofia-guide.js');
const kb=require('../sofia-kennisbank.json');
const tests=[
  {name:'Vastgoedmakelaar',start:'Ik ben vastgoedmakelaar en wil een website',suggest:'Elarae Web',sector:'property',goal:'Meer klanten aantrekken'},
  {name:'Coach',start:'Ik ben coach en wil professioneler overkomen',suggest:'Elarae Web',sector:'lumora',goal:'Professioneler overkomen'},
  {name:'Starter',start:'Ik wil een website voor een nieuwe onderneming',suggest:'Elarae Start',sector:null,goal:'Professioneler overkomen',new:true},
  {name:'Beautyondernemer',start:'Ik heb een schoonheidssalon en wil mijn merk versterken',suggest:'Elarae Branding',sector:'elan',goal:'Professioneler overkomen'},
  {name:'Webshopeigenaar',start:'Ik wil een fashion webshop',suggest:'Elarae Shop',sector:'shop',goal:'Producten verkopen'},
  {name:'Horecaondernemer',start:'Ik heb een restaurant en wil meer reserveringen',suggest:'Elarae Web',sector:'urban',goal:'Afspraken genereren'}
];
for(const t of tests){
 const g=createGuide(kb);
 let replies=[g.reply(t.start)];
 assert(!/lijkt een goede richting|kan een passende eerste stap|lijkt een passende richting/.test(replies[0].text),'no advice before discovery');
 for(let i=0;i<5&&!g.state.advised;i++){
   const step=g.state.step;
   assert(step,'conversation should have a pending discovery step');
   const input=step==='situation'?(t.new?'Nieuwe onderneming':'Bestaand bedrijf'):step==='identity'?(t.new?'Nee, nog niet':'Ja, die wil ik behouden'):t.goal;
   replies.push(g.reply(input));
 }
 assert(g.state.advised,t.name+' reaches advice');
 assert.equal(replies.at(-1).complete,true,t.name+' marks end advice');
 assert(replies.at(-1).text.includes(t.suggest),t.name+' relevant advice: '+replies.at(-1).text);
 if(t.sector)assert(replies.some(x=>x.card?.id===t.sector),t.name+' relevant case card');
 assert(replies.at(-1).choices.some(x=>x.value==='Ik wil mijn idee bespreken'));
 assert(g.reply('Ik wil mijn idee bespreken').links.some(x=>x.href==='index.html#contact'));
 console.log('PASS',t.name,'→',t.suggest,t.sector||'(geen sectorcase)');
}
const guide=createGuide(kb);
assert.equal(guide.greeting().choices.length,6);
assert.equal(guide.greeting().text,'Welkom bij Elarae Studio.\nVertel me wat u wilt bereiken.\nIk help u graag de juiste richting te vinden.');
assert.deepEqual(guide.greeting().choices.map(x=>x.label),['Website','Branding','Groei','Portfolio','Tarieven','Kennismaken']);
assert(guide.greeting().choices.every(x=>!('icon' in x)));
for(const action of guide.greeting().choices){
 const typed=createGuide(kb).reply(action.label);
 const clicked=createGuide(kb).reply(action.value);
 assert.deepEqual(typed,clicked,'typed short label routes like its chip: '+action.label);
}
assert(!/[\p{Extended_Pictographic}\p{Regional_Indicator}]/u.test(JSON.stringify(guide.greeting().choices)));
assert.equal(guide.knowledgeCount,228);
for(const q of kb.questions){
 for(const e of [q,...q.follow_ups])assert(guide.lookup(e.question),e.id+' knowledge routing');
}
for(const c of cases){
 assert(fs.existsSync(path.resolve(__dirname,'..',c.image)),c.image+' exists');
 assert(fs.existsSync(path.resolve(__dirname,'..',c.href)),c.href+' exists');
 const g=createGuide(kb);g.reply('Ik wil voorbeelden bekijken');
 const result=g.reply(c.name);assert.equal(result.card?.id,c.id,c.name);
}
assert.match(guide.reply('Wat kost een website?').text,/€99/);
const double=guide.reply('Hoe lang duurt een project en hoeveel revisies zijn inbegrepen?').text;
assert.match(double,/doorlooptijd/);assert.match(double,/revisie/);
assert.match(guide.reply('Mijn wachtwoord is geheim').text,/Deel hier liever geen/);
assert.match(guide.reply('Wat is het weer op Mars?').text,/niet met zekerheid/);
assert.match(guide.reply('Zijn dit echte projecten?').text,/concept|niet met zekerheid/);
guide.reset();assert.equal(guide.greeting().choices.length,6);assert.equal(guide.state.step,null);
console.log('PASS 228 vraagrecords; 7 case-assets en links; prijs, gecombineerde vragen, onbekend, privacy, reset.');
