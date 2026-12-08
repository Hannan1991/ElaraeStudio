/* Local, deterministic conversation engine. No chat data is transmitted. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ElaraeSofiaGuide = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const normalize = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9€]+/g, ' ').trim();
  const words = s => normalize(s).split(' ').filter(Boolean);
  const match = (s, re) => re.test(normalize(s));
  const contact = {label:'Bespreek uw idee',href:'index.html#contact'};
  const packages = {label:'Bekijk de mogelijkheden',href:'index.html#pakketten'};
  const ambassador = {label:'Ontdek uw merkambassadeur',href:'sofia.html'};
  const portfolio = {label:'Bekijk het portfolio',href:'portfolio.html'};
  const startActions = [
    {label:'Website',value:'Ik wil een website'},
    {label:'Branding',value:'Ik wil mijn merk versterken'},
    {label:'Groei',value:'Ik wil meer klanten aantrekken'},
    {label:'Portfolio',value:'Ik wil voorbeelden bekijken'},
    {label:'Tarieven',value:'Wat kost een project?'},
    {label:'Kennismaken',value:'Ik wil mijn idee bespreken'}
  ];
  const cases = [
    {id:'property',name:'Elarae Property',test:/\b(vastgoed(makelaar|kantoor|bedrijf)?|makelaar(s|skantoor)?|immobilien|woning(en)?|immo|verhuur)\b/,href:'elarae-property.html',image:'assets/cases/property/home.webp',description:'Woningontdekking, digitale begeleiding en persoonlijke kantooropvolging in één UX-concept.'},
    {id:'aureon',name:'Aureon Construct',test:/\b(bouw(bedrijf|firma)?|aannemer(s)?|renovatie|construct|afwerking|vakmanschap)\b/,href:'aureon-construct.html',image:'assets/cases/aureon/home.webp',description:'Zichtbaar vakmanschap via werkbeelden, dienstenstructuur en een interactieve voor-en-na-vergelijking.'},
    {id:'gloss',name:'Elyra Gloss',test:/\b(cosmetica|make up|lipgloss|gloss|skincare|beautyproducten|cosmetics)\b/,href:'elyra-gloss.html',image:'assets/cases/gloss-home.webp',description:'Een expressieve productpresentatie met herkenbare informatie, keuze en winkelacties.'},
    {id:'elan',name:'Élan Nail Studio',test:/\b(beauty|schoonheid(s)?salon|beautysalon|salon|nagelstudio|nagels|wellness|kapper|kapsalon|behandeling(en)?)\b/,href:'elan-nail-studio.html',image:'assets/Portfolio/Élan Nail Studio/Mockups/Desktop Website.png',description:'Een verzorgde identiteit met een duidelijke behandelingen- en afspraakroute.'},
    {id:'shop',name:'Elyra Shop',test:/\b(fashion|mode|kleding|collectie|modest|webshop|e commerce|online winkel|producten verkopen)\b/,href:'elyra-shop.html',image:'assets/cases/shop-home.webp',description:'Een samenhangende winkelervaring met varianten, beelden en productkeuze.'},
    {id:'urban',name:'Urban Bites',test:/\b(horeca|restaurant|lunchzaak|bistro|cafe|food|takeaway|menu|eetcafe|brasserie)\b/,href:'urban-bites.html',image:'assets/Portfolio/Urban Bites/Mockups/Website Desktop.png',description:'Een scanbaar menu, herkenbare visuele identiteit en duidelijke categorieën.'},
    {id:'lumora',name:'Lumora Coaching',test:/\b(coach(es|ing)?|coachingpraktijk|therapeut|praktijk|wellbeing|consultant|begeleider)\b/,href:'lumora-coaching.html',image:'assets/Portfolio/Lumora Coaching/Mockups/desktopwebsite.png',description:'Een rustige presentatie van aanbod, begeleiding en kennismaking.'}
  ];
  const goals = [
    ['sell', /\b(webshop|verkopen|verkoop|online winkel|e commerce|shop|producten|collectie)\b/],
    ['appointments', /\b(afspraak|afspraken|boeken|boekingen|reserveren|reservering(en)?|kennismakingen)\b/],
    ['trust', /\b(vertrouwen|geloofwaardig|betrouwbaar|geloofwaardigheid)\b/],
    ['find', /\b(vinden|gevonden|zichtbaarheid|vindbaarheid|google|seo)\b/],
    ['clients', /\b(klanten|leads|aanvragen|conversie|contactaanvragen)\b/],
    ['professional', /\b(professioneel|professioneler|uitstraling|herkenbaar|merk versterken|consistent)\b/],
    ['guide', /\b(ambassadeur|assistent|chatbot|bezoekers begeleiden|faq|klantenservice)\b/]
  ];
  const labels = {
    sell:'producten online verkopen', appointments:'meer afspraken voorbereiden', trust:'vertrouwen opbouwen',
    find:'beter gevonden worden', clients:'meer gerichte aanvragen ontvangen', professional:'professioneler overkomen', guide:'bezoekers beter begeleiden'
  };
  const chips = vals => vals.map(value=>({label:({'Ik wil mijn idee bespreken':'Kennismaken','Bekijk de mogelijkheden':'Mogelijkheden bekijken','Ik wil een website':'Website','Ik wil mijn merk versterken':'Branding'}[value]||value),value}));
  const goalChoices = chips(['Meer klanten aantrekken','Professioneler overkomen','Beter gevonden worden','Producten verkopen','Afspraken genereren','Meer vertrouwen opbouwen','Bezoekers begeleiden']);
  const stop = new Set('de het een van voor met op aan in ik mijn uw u jullie je jouw is zijn kan kunt kunnen wat hoe waar welke welk er ook mee of en om te dat die dit daar wel niet meer graag wil wil ik jullie wordt worden bij nog al'.split(' '));
  const tokens = s => [...new Set(words(s).filter(x=> !stop.has(x) && x.length>2))];
  const entryLink = (entry, kb) => {
    const source = kb.source_registry?.[entry.source_ids?.[0]]?.url;
    if (!source) return null;
    const url = new URL(source);
    if (url.hostname !== 'elaraestudio.be') return null;
    return { label: entry.intent.label==='bewijs'?'Bekijk het voorbeeld':'Lees meer', href:url.pathname==='/'?'index.html':url.pathname.slice(1)+url.hash };
  };
  function indexKnowledge(kb) {
    const result = [];
    for (const q of kb.questions || []) {
      result.push({...q, term:normalize(q.question), tokens:tokens(q.question)});
      for (const f of q.follow_ups || []) result.push({...f,category:q.category,parent:q.id,term:normalize(f.question),tokens:tokens(f.question)});
    }
    return result;
  }
  function lookup(q,entries,context) {
    const n=normalize(q), t=tokens(q);
    if(!n) return null;
    let best=null,high=0;
    for (const e of entries) {
      if(n===e.term) return e;
      const overlap=t.filter(w=>e.tokens.some(v=>w===v||(w.length>4&&v.length>4&&(w.startsWith(v)||v.startsWith(w))))).length;
      const coverage=overlap/Math.max(1,t.length), target=overlap/Math.max(1,e.tokens.length);
      if(overlap<2 || coverage<.55 || target<.4) continue;
      const score=(coverage*.6+target*.4)+(e.category===context?.service?.category?.toLowerCase()?0.06:0);
      if(score>high){high=score;best=e}
    }
    return high>=.64?best:null;
  }
  const formality = t => String(t).replace(/\bJouw\b/g,'Uw').replace(/\bjouw\b/g,'uw').replace(/\bJe\b/g,'U').replace(/\bje\b/g,'u').replace(/\bJij\b/g,'U').replace(/\bjij\b/g,'u').replace(/\bu wilt\b/g,'u wilt');
  function createGuide(kb={questions:[],source_registry:{}}) {
    const entries=indexKnowledge(kb);
    const state={service:null,sector:null,situation:null,identity:null,goal:null,step:null,shownCase:null,advised:false,lastQuestion:null};
    const getCase = text => cases.find(x=>x.test.test(normalize(text))) || cases.find(x=>normalize(text).includes(normalize(x.name)));
    function learn(text) {
      const n=normalize(text);
      const sector=getCase(text);
      if(sector && (!state.sector || sector.id!=='shop' || state.sector.id==='shop' || /\b(fashion|mode|kleding|collectie|modest)\b/.test(n))) state.sector=sector;
      if(/\b(ambassadeur|chatbot|digitale gids|digitale assistent)\b/.test(n)) state.service={id:'guide',category:'sofia'};
      else if(/\b(webshop|online winkel|e commerce|shop)\b/.test(n)) state.service={id:'shop',category:'shop'};
      else if(/\b(website|webdesign|onepager|onepage|site)\b/.test(n)) state.service={id:'web',category:'web'};
      else if(/\b(branding|merk versterken|huisstijl|logo ontwerp|logo vernieuwen)\b/.test(n)) state.service={id:'branding',category:'branding'};
      else if(/\b(fotografie|productfoto|visuals)\b/.test(n)) state.service={id:'visuals',category:'visuals'};
      else if(/\b(social media|instagram|reels|templates)\b/.test(n)) state.service={id:'social',category:'social'};
      if(/\b(start(er|end|ende)?|nieuwe onderneming|nieuw bedrijf|net begonnen|begin vanaf nul|begin ik|ik begin|opstart|nog geen onderneming)\b/.test(n)) state.situation='new';
      else if(/\b(bestaand(e)? (bedrijf|onderneming|website)|al (een|langer|jaren)|ik heb (een|al)|wij hebben|al actief|onderneming bestaat)\b/.test(n)) state.situation='existing';
      if(/\b(geen (logo|huisstijl|merkidentiteit)|logo nog niet|nog niet|vanaf nul|nog niks)\b/.test(n) && !/\b(geen website|geen webshop)\b/.test(n)) state.identity='none';
      else if(/\b(logo|huisstijl|merkidentiteit|branding)\b/.test(n)&&/\b(heb|hebben|bestaande|bestaat|behouden|ja)\b/.test(n)) state.identity='yes';
      const target=goals.find(([,r])=>r.test(n));
      if(target) state.goal=target[0];
    }
    function response(text, opts={}) {
      return {text:formality(text),choices:opts.choices||[],links:opts.links||[],card:opts.card||null,questionId:opts.questionId||null,complete:opts.complete===true};
    }
    function cardFor(force=false) {
      if(!state.sector || (!force && state.shownCase===state.sector.id)) return null;
      state.shownCase=state.sector.id;
      return state.sector;
    }
    function ask(step, text, choices) {
      state.step=step;
      return response(text,{choices,card:cardFor()});
    }
    function advice() {
      state.step=null;state.advised=true;
      const id=state.service?.id;
      let recommendation,link=packages;
      if(id==='guide'||state.goal==='guide') {
        recommendation='Een eigen digitale merkambassadeur kan een passende richting zijn. Vooraf bespreken we welke vragen, begeleiding en eventuele koppelingen uw bezoekers nodig hebben.';link=ambassador;
      } else if(id==='shop'||state.goal==='sell') {
        recommendation='Elarae Shop lijkt een passende richting: een Shopify- of Wix-webshop met productpresentatie en basisconfiguratie. Betalingen, verzending en eventuele koppelingen worden afzonderlijk afgesproken.';
      } else if(id==='branding'||(!id&&state.identity==='none'&&state.goal==='professional')) {
        recommendation='Elarae Branding kan een sterk uitgangspunt zijn voor een consistente identiteit. Als u ook online wilt groeien, kunnen we daarna de vertaling naar uw website bespreken.';
      } else if(id==='visuals') {
        recommendation='Elarae Visuals kan uw beeldmateriaal ondersteunen met fotografie, nabewerking en passende website- of socialbeelden.';
      } else if(id==='social') {
        recommendation='Elarae Social kan een herkenbare visuele basis voor uw sociale kanalen bieden. Doorlopend beheer is niet als standaardpakket bevestigd.';
      } else if(state.situation==='new'&&state.goal!=='appointments'&&state.goal!=='guide'&&!state.sector) {
        recommendation='Elarae Start kan een passende eerste stap zijn als één pagina volstaat: een onepage-website met basisbranding, contactmogelijkheden, WhatsApp en QR-code, vanaf €99.';
      } else {
        recommendation='Elarae Web lijkt een goede richting om uw aanbod duidelijk te presenteren en een herkenbare contactroute te maken.';
        if(state.goal==='find') recommendation+=' Specifieke SEO-werkzaamheden moeten we vooraf bespreken; een zoekmachineranking is niet gegarandeerd.';
        else if(state.goal==='clients'||state.goal==='appointments') recommendation+=' Een gerichte vervolgstap kan bezoekers helpen, maar resultaten zijn niet gegarandeerd.';
      }
      const cards=cardFor(true);
      return response('Dat geeft een duidelijk uitgangspunt. '+recommendation+' Wilt u de mogelijkheden eerst verkennen of uw idee persoonlijk bespreken?',{card:cards,choices:chips(['Bekijk de mogelijkheden','Ik wil mijn idee bespreken']),links:[link],complete:true});
    }
    function advance() {
      if(!state.situation) return ask('situation','Ik help u graag de juiste richting te vinden. Gaat het om een nieuwe onderneming of een bestaand bedrijf?',chips(['Nieuwe onderneming','Bestaand bedrijf']));
      if(!state.identity) return ask('identity','Heeft u al een logo of huisstijl waar u tevreden over bent?',chips(['Ja, die wil ik behouden','Nee, nog niet','Ik wil mijn huisstijl vernieuwen']));
      if(!state.goal) return ask('goal','Wat wilt u vooral bereiken met uw digitale aanwezigheid?',goalChoices);
      return advice();
    }
    function sensitiveCheck(n) { return /\b(iban|rijksregisternummer|creditcard|wachtwoord|paswoord|password)\b/i.test(n)||/\S+@\S+\.\S+/.test(n); }
    function answerEntry(entry) {
      const link=entryLink(entry,kb);
      state.lastQuestion=entry.id;
      const next = entry.requires_human ? ['Ik wil mijn idee bespreken'] : (entry.follow_ups||[]).slice(0,3).map(f=>f.question);
      return response(entry.answer,{questionId:entry.id,choices:chips(next),links:link?[link]:[],card:entry.intent?.label==='bewijs'?cardFor(true):null});
    }
    function reply(value) {
      const given=String(value||'').trim();
      const text=startActions.find(action=>normalize(action.label)===normalize(given))?.value||given, n=normalize(text);
      if(!n) return response('Stel gerust uw vraag of kies een onderwerp.');
      if(sensitiveCheck(text)) return response('Deel hier liever geen persoonlijke gegevens, wachtwoorden of betalingsinformatie. U kunt uw projectidee zonder gevoelige gegevens bespreken.',{links:[{label:'Privacyverklaring',href:'privacy.html'}]});
      if(/^(bedankt|dank u|dankuwel|dank je|merci|nee bedankt|ik kijk alleen|ik wil nog niet)$/.test(n)) return response('Graag gedaan. Neem rustig de tijd om de mogelijkheden te verkennen.',{links:[portfolio]});
      if(/^(opnieuw|begin opnieuw|nieuw gesprek)$/.test(n)){reset();return greeting()}
      if(/^(ik wil mijn idee bespreken|idee bespreken|bespreek uw idee|contact opnemen|contact|kennismaking|plan een kennismaking|offerte aanvragen)$/.test(n)) return response('Natuurlijk. Via het contactformulier deelt u uw projectidee wanneer u daar klaar voor bent. Het team bespreekt daarna de mogelijkheden met u.',{links:[contact]});
      if(/^(bekijk de mogelijkheden|bekijk pakketten)$/.test(n)) return response('Hier vindt u de verschillende mogelijkheden van Elarae Studio. Wilt u een voorstel op basis van uw eigen project, dan kunt u dat ook later bespreken.',{links:[packages]});
      if(/^(ik wil voorbeelden bekijken|portfolio bekijken|bekijk voorbeelden|voorbeelden|portfolio)$/.test(n)) return ask('sector','Graag. In welke sector is uw onderneming actief?',chips(['Vastgoed','Bouwbedrijf','Beauty','Cosmetica','Fashion','Horeca','Coaching','Andere sector']));
      if(/^(wat kost een project|wat kost het|projectprijs|projectprijs bekijken|prijs|kosten)$/.test(n)) return ask('price','De investering hangt af van uw project. Elarae Start begint vanaf €99; overige pakketten zijn op aanvraag. Wat wilt u laten ontwikkelen?',chips(['Website','Branding','Webshop','Digitale merkambassadeur']));
      if(state.step==='sector' && n==='andere sector'){
        state.sector=null;
        state.shownCase=null;
        return ask('custom-sector','Welke sector of activiteit omschrijft uw onderneming het best?');
      }
      if(state.step==='sector'||state.step==='custom-sector'){
        const c=getCase(text);
        if(c){state.sector=c;state.step=null;return response('Dit concept sluit mooi aan bij uw sector. '+c.description+' Wilt u ontdekken welke richting bij uw eigen onderneming past?',{card:cardFor(true),choices:chips(['Ik wil een website','Ik wil mijn merk versterken','Ik wil mijn idee bespreken'])})}
        if(state.step==='custom-sector'){
          state.step=null;
          return response('Dank u. Er is geen passend concept gevonden voor deze sector. Wat wilt u voor uw onderneming bereiken?',{choices:chips(['Ik wil een website','Ik wil mijn merk versterken','Ik wil mijn idee bespreken']),links:[portfolio]});
        }
        return response('Ik kan uw sector nog niet aan één concept koppelen. Vertel gerust welk soort onderneming u hebt.',{links:[portfolio]});
      }
      const exact=entries.find(e=>e.term===n);
      // Answer direct, concrete questions even while an advisory conversation is underway.
      if(exact && !(state.step==='price') && !/\b(ik weet nog niet|welke dienst past)\b/.test(n)) {if(exact.category==='case'||exact.category==='property') {const c=getCase(text);if(c)state.sector=c;}return answerEntry(exact)}
      if(/\b(duurt|doorlooptijd|planning|revisie|revisies)\b/.test(n)&&/\b(revisie|revisies)\b/.test(n)&&/\b(duurt|doorlooptijd|planning)\b/.test(n)) return response('Er is geen algemene doorlooptijd gepubliceerd; planning wordt vastgelegd in de offerte. Ook het aantal inbegrepen revisierondes staat in die offerte. Wilt u uw gewenste oplevermoment vooraf bespreken?',{choices:chips(['Ik wil mijn idee bespreken'])});
      if(/\b(prijs|kost|kosten|investering|bedrag|btw)\b/.test(n)&&/\b(website|webdesign|onepage|webshop|branding|ambassadeur)\b/.test(n)) {
        if(/\b(website|webdesign|onepage)\b/.test(n))return response('Elarae Start begint vanaf €99 voor een onepage-basis. Een uitgebreidere website is op aanvraag; exacte scope, btw en externe kosten staan in het voorstel. Wilt u een eerste digitale basis of een uitgebreidere website?',{choices:chips(['Eerste digitale basis','Uitgebreide website'])});
        return response('Voor deze dienst is de prijs op aanvraag. De concrete scope, btw en eventuele externe kosten staan in het voorstel. Wilt u eerst uw mogelijkheden verkennen?',{choices:chips(['Ik wil mijn idee bespreken','Bekijk de mogelijkheden'])});
      }
      if(state.step==='price') {
        state.step=null;learn(text);
        const category=state.service?.id;
        if(category==='web')return ask('situation','Elarae Start begint vanaf €99 voor een onepage-website. Voor Elarae Web wordt een voorstel op maat gemaakt. Gaat het om een nieuwe onderneming of een bestaand bedrijf?',chips(['Nieuwe onderneming','Bestaand bedrijf']));
        if(category)return ask('goal','Voor deze dienst publiceert Elarae Studio geen vaste prijs; de investering wordt vooraf afgestemd. Wilt u vertellen wat u wilt bereiken?',goalChoices);
      }
      const info= /^(wat|hoe|waar|wie|wanneer|waarom|welke|hoeveel|mag|is|zijn|kan|kunnen|krijg|krijgen|doen|hebben|wordt|worden|werkt|maken|leveren)\b/.test(n)||text.endsWith('?');
      if(info){
        const found=lookup(text, entries,state);
        if(found){if(found.intent.label==='bewijs'){const c=getCase(text);if(c)state.sector=c;}return answerEntry(found)}
        if(/\b(live ai|echte persoon|mens|opgeslagen|privacy|verzonden)\b/.test(n))return response('Ik ben de digitale gids van Elarae Studio. De huidige ervaring werkt lokaal met voorbereide antwoorden; chatinhoud wordt niet opgeslagen of naar een AI-dienst verzonden. Deel hier geen persoonlijke gegevens.',{links:[{label:'Lees de privacyverklaring',href:'privacy.html#sofia-privacy'}]});
      }
      const pending=state.step;
      const newRequest=/\b(ik wil|ik zoek|ik heb|wij willen|we willen|we zoeken|website|merk versterken|meer klanten|webshop)\b/.test(n);
      if(pending||newRequest||getCase(text)||goals.some(([,re])=>re.test(n))){
        if(state.advised&&!pending){state.advised=false;state.service=null;state.goal=null;state.situation=null;state.identity=null;state.sector=null;state.shownCase=null;}
        learn(text);
        if(pending==='situation'&&!state.situation&&/\b(nieuw|starter|start|begin)\b/.test(n))state.situation='new';
        if(pending==='situation'&&!state.situation&&/\b(bestaand|actief|al)\b/.test(n))state.situation='existing';
        if(pending==='identity'){
          if(/^(ja|ja .*)$/.test(n)||/\b(behouden|tevreden)\b/.test(n))state.identity='yes';
          else if(/\b(nee|geen|vernieuwen|nog niet)\b/.test(n))state.identity='none';
        }
        if(pending==='goal'&&!state.goal)return ask('goal','Ik wil uw doel goed begrijpen. Wilt u vooral zichtbaarheid, meer aanvragen, verkoop of iets anders bereiken?',goalChoices);
        if(state.situation&&state.identity&&state.goal) return advice();
        return advance();
      }
      const found=lookup(text,entries,state);if(found)return answerEntry(found);
      return response('Dat kan ik niet met zekerheid bevestigen. Als u wilt, licht het team dit graag persoonlijk toe. Wilt u eerst iets verkennen over uw merk, website of project?',{choices:startActions.slice(0,3),links:[contact]});
    }
    function greeting(){return response('Welkom bij Elarae Studio.\nVertel me wat u wilt bereiken.\nIk help u graag de juiste richting te vinden.',{choices:startActions})}
    function reset(){Object.assign(state,{service:null,sector:null,situation:null,identity:null,goal:null,step:null,shownCase:null,advised:false,lastQuestion:null});}
    return {reply,greeting,reset,state,lookup:q=>lookup(q,entries,state),knowledgeCount:entries.length};
  }
  return {createGuide,cases,startActions};
});
