/* Keep this lossless screen capture separate from the previous cached export. */
document.querySelectorAll('img[src$="assets/cases/property/kandidaatstelling.webp"]').forEach(image => {
 image.src = 'assets/cases/property/kandidaatstelling.webp?v=quality-20261130';
});

/* ELARAE PROPERTY — showcasecopy, kept separate from the shared case layout. */
if (document.body.classList.contains('case-property')) {
 const heroDescription = document.querySelector('.hero-summary > div > p:not(.lead)');
 if (heroDescription) heroDescription.textContent = 'Eén digitale ervaring voor woningontdekking en opvolging.';
 const livingCopy = document.querySelector('#woonervaring .section-copy p');
 if (livingCopy) livingCopy.textContent = 'Het exterieur geeft de eerste context. Woonoppervlakte, prijs en buitenruimte helpen vergelijken. Via kamerkeuzes ontdekt de bezoeker vervolgens de leefruimte, keuken, slaapkamer en het terras.';
 const livingCaption = document.querySelector('#woonervaring > figure.screen figcaption');
 if (livingCaption) livingCaption.textContent = 'Kamer voor kamer ontdekken, via een heldere plattegrond.';
 const noaCopy = document.querySelector('#noa .section-copy p');
 if (noaCopy) noaCopy.textContent = 'Noa is de digitale woonbegeleider binnen het concept. Ze helpt bezoekers de woninginformatie te begrijpen en een volgende stap te vinden.';
 const contactCopy = document.querySelector('#contact .section-copy p');
 if (contactCopy) contactCopy.textContent = 'Werk je als makelaar, projectontwikkelaar of vastgoedorganisatie? Laten we bekijken hoe woningontdekking, kandidaatopvolging en digitale beleving kunnen samenkomen in één ervaring.';
 const projectDisclosure = document.querySelector('#over-project .property-disclosure');
 if (projectDisclosure) projectDisclosure.textContent = 'Dit is een zelfstandig concept, geen klantenproject, actueel vastgoedaanbod of operationeel vastgoedplatform. De plattegronden zijn illustratief. Noa gebruikt voorbereide voorbeeldantwoorden; er is geen live AI-dienst of centrale kandidaatverwerking. De case toont geen volledige Street View-dekking of gemeten klantresultaten.';
 document.querySelector('#werkruimte .property-disclosure')?.remove();
 const attributeReplacements = new Map([
  ['ELARAE PROPERTY: de bestaande homepage met exterieur en woonintroductie', 'ELARAE PROPERTY: homepage met exterieur en woonintroductie'],
  ['Bestaande woningkaarten met een appartementsgebouw en gezinswoning', 'Woningkaarten met een appartementsgebouw en gezinswoning'],
  ['Bestaande digitale ontdekking met kamerkeuzes en plattegrond', 'Digitale ontdekking met kamerkeuzes en plattegrond'],
  ['Het bestaande kandidaatformulier met lege velden', 'Het kandidaatformulier met lege velden'],
  ['Bestaande woningstatus bij het maximum van 30 actieve kandidaten', 'Woningstatus bij het maximum van 30 actieve kandidaten'],
  ['Het bestaande werkruimteoverzicht', 'Het werkruimteoverzicht'],
  ['De bestaande verhuurworkflow met handmatige kandidaatkeuze', 'De verhuurworkflow met handmatige kandidaatkeuze'],
  ['Bestaande meldingen voor afzonderlijke huur- en koopdossiers', 'Meldingen voor afzonderlijke huur- en koopdossiers']
 ]);
 document.querySelectorAll('img[alt]').forEach(image => { if (attributeReplacements.has(image.alt)) image.alt = attributeReplacements.get(image.alt); });
 const designSection = document.querySelector('#ontwerp');
 if (designSection && !document.querySelector('#ontwerpbeslissingen')) {
  designSection.insertAdjacentHTML('afterend', '<section class="case-section" id="ontwerpbeslissingen"><div class="section-intro"><span class="section-index">ONTWERPBESLISSINGEN</span><div class="section-copy"><h2>Belangrijke<br>ontwerpbeslissingen.</h2><p>Drie keuzes die de ervaring richting geven.</p></div></div><div class="design-notes"><div><h3>Beheersbare opvolging</h3><p>De conceptlimiet van 30 actieve kandidaten per woning houdt de opvolging overzichtelijk voor het kantoor.</p></div><div><h3>Een menselijke beslissing</h3><p>Noa ondersteunt bezoekers; de makelaar bepaalt de volgende stap in het kandidaatbeheer.</p></div><div><h3>Exterieur eerst</h3><p>De buitenzijde geeft bezoekers context voordat ze de ruimtes ontdekken.</p></div></div></section>');
 }
 if (designSection && !document.querySelector('#rol-en-uitvoering')) {
  designSection.insertAdjacentHTML('afterend', '<section class="case-section" id="rol-en-uitvoering"><div class="section-intro"><span class="section-index">ELARAE STUDIO</span><div class="section-copy"><h2>Rol en uitvoering.</h2><p>Conceptontwikkeling · UX/UI Design · Product Design · Storytelling · Motion Design</p><p>Tools: Codex</p></div></div></section>');
 }
 const workspaceSection = document.querySelector('#werkruimte');
 const workspaceScreens = workspaceSection?.querySelector('.split-screens');
 if (workspaceScreens) {
  workspaceScreens.insertAdjacentHTML('beforebegin', '<figure class="screen property-dashboard-v3"><img src="assets/cases/property/dashboard-v3.png" width="1196" height="650" alt="Dashboard V3 met kandidaatgroei en voorbeeldgegevens" loading="lazy" decoding="async"><figcaption>Dashboard V3 brengt kandidaatgroei en dagelijkse opvolging samen in de werkruimte.</figcaption></figure>');
 }
 const showcase = document.querySelector('#showcase');
 if (showcase) {
  const video = showcase.querySelector('video');
  const source = video?.querySelector('source');
  if (source) { source.src = 'assets/cases/property/showcase-v3-kader.mp4'; video.load(); }
  const copy = showcase.querySelector('.section-copy');
  const heading = copy?.querySelector('h2');
  const intro = copy?.querySelector('p');
  const caption = showcase.querySelector('.video-stage figcaption');
  if (heading) heading.innerHTML = 'Niet gebouwd rond functies.<br>Gebouwd rond mensen.';
  if (intro) intro.textContent = 'Elarae Property werd ontworpen als één doorlopende ervaring. Van het eerste moment van ontdekking tot de opvolging achter de schermen. Eén verhaal waarin woningen, bezoekers en medewerkers elkaar op een natuurlijke manier ontmoeten.';
  if (intro && !copy.querySelector('.property-film-context')) intro.insertAdjacentHTML('afterend', '<p class="property-film-context">Een stille showcase van 58 seconden die toont hoe woningontdekking, kandidaatopvolging en werkruimte samenkomen in één productconcept.</p>');
  if (caption) caption.innerHTML = '<strong>Van eerste indruk tot persoonlijke opvolging.</strong><p>Een digitale ervaring waarin ontdekken, begeleiden en opvolgen één geheel vormen. Rust in de zoektocht. Overzicht in de opvolging.</p>';
 }
}

/* Progressive enhancement: each screenshot link remains usable without JavaScript. */
(() => {
 const links = [...document.querySelectorAll('a.screen-expand')];
 if (!links.length || typeof HTMLDialogElement === 'undefined') return;
 const dialog = document.createElement('dialog');
 dialog.className = 'image-viewer';
 dialog.setAttribute('aria-labelledby', 'viewer-title');
 dialog.innerHTML = '<header class="viewer-head"><h2 id="viewer-title"></h2><div class="viewer-actions"><button type="button" data-zoom aria-pressed="false">1:1</button><button type="button" data-close aria-label="Afbeelding sluiten" autofocus>Sluiten ×</button></div></header><div class="viewer-canvas"><img alt=""></div><nav class="viewer-nav" aria-label="Screenshotgalerij"><button type="button" data-prev>← Vorige</button><span class="viewer-count" role="status" aria-live="polite"></span><button type="button" data-next>Volgende →</button></nav>';
 document.body.append(dialog);
 const image = dialog.querySelector('img');
 const canvas = dialog.querySelector('.viewer-canvas');
 const zoom = dialog.querySelector('[data-zoom]');
 let active = 0, trigger = null, scrollLock = '';
 function paint() {
  const link = links[active];
  const source = link.querySelector('img');
  image.src = link.href;
  image.alt = source.alt;
  dialog.querySelector('#viewer-title').textContent = source.alt;
  dialog.querySelector('.viewer-count').textContent = `${active + 1} / ${links.length}`;
  canvas.removeAttribute('data-zoomed');
  canvas.scrollTo(0, 0);
  zoom.setAttribute('aria-pressed', 'false');
  zoom.textContent = '1:1';
 }
 links.forEach((link, index) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  active = index; trigger = link; paint();
  scrollLock = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  dialog.showModal();
 }));
 dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
 dialog.querySelector('[data-prev]').addEventListener('click', () => { active = (active - 1 + links.length) % links.length; paint(); });
 dialog.querySelector('[data-next]').addEventListener('click', () => { active = (active + 1) % links.length; paint(); });
 zoom.addEventListener('click', () => {
  const on = canvas.toggleAttribute('data-zoomed');
  zoom.setAttribute('aria-pressed', String(on));
  zoom.textContent = on ? 'Passend' : '1:1';
 });
 dialog.addEventListener('keydown', event => {
  if (canvas.hasAttribute('data-zoomed')) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
   event.preventDefault(); active = (active + (event.key === 'ArrowRight' ? 1 : -1) + links.length) % links.length; paint();
  }
 });
 dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
 });
 dialog.addEventListener('close', () => {
  document.documentElement.style.overflow = scrollLock;
  trigger?.focus({ preventScroll: true });
 });
})();
