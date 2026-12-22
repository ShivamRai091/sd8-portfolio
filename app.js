'use strict';
const { worlds, githubUrl } = window.SD8_CONFIG;
const $ = s => document.querySelector(s);
const node = (tag, cls, txt) => { const el = document.createElement(tag); if (cls) el.className=cls; if(txt) el.textContent=txt; return el; };
function isLive(world) {
  if (world.live === false || !world.name?.trim() || !world.liveUrl?.trim()) return false;
  try { return ['https:', 'http:'].includes(new URL(world.liveUrl).protocol); }
  catch { return false; }
}
const active = worlds.filter(isLive);
const reserved = worlds.filter(w => !isLive(w));
const energy = $('#flow') ? window.mountEnergy?.({
  canvas: $('#flow'), core: $('#core'), toggle: $('#motion-toggle'), projects: active
}) : null;
const count = n => String(n).padStart(2,'0');
const abbreviations = { 'Python':'Py','PHP':'PHP','JavaScript':'JS','HTML':'5','CSS':'3','PostgreSQL':'PG','Docker':'▦','Cloudflare Workers':'CF','D1':'D1' };
const cssClasses = { 'Python':'python','PHP':'php','JavaScript':'javascript','HTML':'html','CSS':'css','PostgreSQL':'postgres','Docker':'docker','Cloudflare Workers':'cloudflare','D1':'d1' };
function techBadge(tech, compact=false) {
  let tag=node('span','tech-badge '+(cssClasses[tech]||''));
  tag.title=tech;
  tag.append(node('b','tech-icon',abbreviations[tech]||tech.slice(0,2)));
  if (!compact) tag.append(node('span','tech-name',tech));
  else tag.setAttribute('aria-label',tech);
  return tag;
}
$('#github-link').href=githubUrl;
if ($('#live-count')) $('#live-count').textContent=count(active.length);
if ($('#reserved-count')) $('#reserved-count').textContent=count(reserved.length);
if ($('#total-count')) $('#total-count').textContent=count(worlds.length);
const projectCount = active.length + (active.length===1 ? ' live project' : ' live projects');

if ($('#about-copy')) $('#about-copy').textContent='This portfolio brings together my web applications and conversational AI work. Explore '+projectCount+' across '+worlds.length+' illustrated branches.';
const dialog=$('#project-dialog');
let lastFocus;
function showWorld(w, control) {
  const live=isLive(w);
  lastFocus=control;
  $('#dialog-status').textContent=live?'LIVE PROJECT':'UPCOMING BRANCH';
  $('#dialog-status').classList.toggle('reserved',!live);
  $('#dialog-title').textContent=live?w.name:w.theme;
  $('#dialog-description').textContent=live?w.description:'This illustrated branch is reserved for a future project. No project has been published here yet.';
  $('#dialog-tags').replaceChildren(...(live ? w.technologies : []).map(t=>techBadge(t)));
  const link=$('#dialog-live');
  link.hidden=!live;
  if(live) link.href=w.liveUrl; else link.removeAttribute('href');
  dialog.showModal();
  $('.close-dialog').focus();
}
$('.close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
dialog.addEventListener('close',()=>lastFocus?.focus());
function bindIsland(button, w) {
  button.type='button';
  button.style.setProperty('--x',w.x+'%');
  button.style.setProperty('--y',w.y+'%');
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-label',count(w.id)+' '+(isLive(w) ? w.name : w.theme+' (upcoming branch)')+', show details');
  button.addEventListener('click',()=>showWorld(w,button));
  if (!isLive(w)) return;
  const update = () => energy?.highlight(button.matches(':hover, :focus-visible') ? w.id : 0);
  for (const event of ['pointerenter','pointerleave','focus','blur']) {
    button.addEventListener(event,update);
  }
}
if ($('#worlds')) worlds.forEach(w=>{
  const live=isLive(w);
  const button=node('button','world-marker '+w.color+(live?' live-world':' reserved-world'));
  bindIsland(button,w);
  const pin = node('button','map-pin '+w.color+(live?'':' upcoming-pin'),count(w.id));
  bindIsland(pin,w);
  $('#map-pins').append(pin);
  const main=node('span','world-label');
  main.append(node('span','world-number',count(w.id)));
  const text=node('span','world-text');
  text.append(node('strong','world-name',live?w.name:w.theme),node('small','world-subtitle',live?w.subtitle:'Upcoming'));
  main.append(text); button.append(main);
  if(live){ const tags=node('span','marker-tech');tags.append(...w.technologies.map(t=>techBadge(t,true)));button.append(tags); }
  $('#worlds').append(button);
});
const unique=['Python','JavaScript','HTML','CSS','PHP','PostgreSQL','Docker','Cloudflare Workers','D1'].filter(t=>active.some(w=>w.technologies.includes(t)));
for(const t of new Set(active.flatMap(w=>w.technologies))) if(!unique.includes(t)) unique.push(t);
$('#tech-list')?.append(...unique.map(t=>techBadge(t)));
const projectCards=[];
const experienceCards=[];
active.forEach(w=>{
  const card=node('article','project-card');
  card.append(node('span','status','LIVE PROJECT'),node('h3','',w.name),node('p','',w.description));
  const tags=node('div','tags');tags.append(...w.technologies.map(t=>techBadge(t)));card.append(tags);
  const actions=node('div','card-actions');
  const details=node('button','outline-link','Details');details.type='button';details.addEventListener('click',()=>showWorld(w,details));
  const link=node('a','primary-link','Visit website ↗');link.href=w.liveUrl;link.target='_blank';link.rel='noopener noreferrer';
  actions.append(details,link);card.append(actions);$('#project-grid')?.append(card);
  projectCards.push({world:w,card});
  const exp=node('article','experience-card');
  const expDetails=node('button','outline-link','Project details');
  expDetails.type='button';expDetails.addEventListener('click',()=>showWorld(w,expDetails));
  exp.append(node('h3','',w.name),node('p','',w.description),node('p','tech-summary',w.technologies.join(' · ')),expDetails);
  $('#experience-grid')?.append(exp);
  experienceCards.push(exp);
});
const search=$('#project-search');
const clear=$('#clear-filter');
let technology='';
try {
 const requested = new URLSearchParams(location.search).get('technology');
 if (unique.includes(requested)) technology=requested;
} catch {}
let current=0;
const compact=window.matchMedia('(max-width: 860px), (max-height: 650px)');
const pager=$('#page-switcher');
const previous=$('#prev-card');
const next=$('#next-card');
let matched=[];
function renderCards(){
 if (!pager) return;
 const list=search ? projectCards.map(x=>x.card) : experienceCards;
 current=Math.min(Math.max(current,0), Math.max(0,matched.length-1));
 for(const card of list) card.hidden=!matched.includes(card)||(compact.matches&&matched[current]!==card);
 pager.hidden=!compact.matches||matched.length<2;
 $('#page-position').textContent=matched.length ? (current+1)+' / '+matched.length : '';
 previous.disabled=current===0;
 next.disabled=current>=matched.length-1;
}
function updateFilter(){
 const query=(search?.value||'').trim().toLowerCase();
 matched=search ? projectCards.filter(({world})=>{
  const haystack=[world.name,world.subtitle,world.description,...world.technologies].join(' ').toLowerCase();
  return (!technology||world.technologies.includes(technology))&&haystack.includes(query);
 }).map(x=>x.card) : experienceCards;
 if(search){
  clear.hidden=!technology&&!query;
  $('#filter-result').textContent=(technology?technology+' · ':'')+matched.length+' of '+active.length+' projects';
  $('#empty-projects').hidden=matched.length!==0;
 }
 current=0;renderCards();
}
search?.addEventListener('input',updateFilter);
clear?.addEventListener('click',()=>{search.value='';technology='';updateFilter();search.focus();});
previous?.addEventListener('click',()=>{current--;renderCards();});
next?.addEventListener('click',()=>{current++;renderCards();});
compact.addEventListener('change',renderCards);
if($('#skills-grid')) unique.forEach(t=>{
 const card=node('a','skill-card');
 card.href='projects.html?technology='+encodeURIComponent(t);
 const uses=active.filter(w=>w.technologies.includes(t)).length;
 card.append(techBadge(t),node('small','',uses+(uses===1?' project':' projects')));
 card.setAttribute('aria-label','Show projects using '+t);
 $('#skills-grid').append(card);
});
updateFilter();

// Old portfolio links using #projects etc still open their new individual pages.
const alias={'#projects':'projects.html','#skills':'skills.html','#experience':'experience.html','#about':'about.html'};
if ($('#flow') && alias[location.hash]) location.replace(alias[location.hash]);
