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
const energy = window.mountEnergy?.({
  canvas: $('#flow'), core: $('#core'), toggle: $('#motion-toggle'), projects: active
});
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
$('#live-count').textContent=count(active.length);
$('#reserved-count').textContent=count(reserved.length);
$('#total-count').textContent=count(worlds.length);
const projectCount = active.length + (active.length===1 ? ' live project' : ' live projects');
$('#totals').textContent=projectCount+' · '+worlds.length+' worlds';
$('#about-copy').textContent='This portfolio brings together my web applications and conversational AI work. Explore '+projectCount+' across '+worlds.length+' illustrated worlds.';
const dialog=$('#project-dialog');
let lastFocus;
function showWorld(w, control) {
  const live=isLive(w);
  lastFocus=control;
  $('#dialog-status').textContent=live?'LIVE PROJECT':'RESERVED WORLD';
  $('#dialog-status').classList.toggle('reserved',!live);
  $('#dialog-title').textContent=live?w.name:w.theme;
  $('#dialog-description').textContent=live?w.description:'This illustrated world is reserved for a future project. No project has been published here yet.';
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
  button.setAttribute('aria-label',count(w.id)+' '+(isLive(w) ? w.name : w.theme+' (reserved world)')+', show details');
  button.addEventListener('click',()=>showWorld(w,button));
  if (!isLive(w)) return;
  const update = () => energy?.highlight(button.matches(':hover, :focus-visible') ? w.id : 0);
  for (const event of ['pointerenter','pointerleave','focus','blur']) {
    button.addEventListener(event,update);
  }
}
worlds.forEach(w=>{
  const live=isLive(w);
  const button=node('button','world-marker '+w.color+(live?' live-world':' reserved-world'));
  bindIsland(button,w);
  if (live) {
    const pin = node('button','map-pin '+w.color,count(w.id));
    bindIsland(pin,w);
    $('#map-pins').append(pin);
  }
  const main=node('span','world-label');
  main.append(node('span','world-number',count(w.id)));
  const text=node('span','world-text');
  text.append(node('strong','world-name',live?w.name:w.theme),node('small','world-subtitle',live?w.subtitle:'Reserved'));
  main.append(text); button.append(main);
  if(live){ const tags=node('span','marker-tech');tags.append(...w.technologies.map(t=>techBadge(t,true)));button.append(tags); }
  $('#worlds').append(button);
});
const unique=[...new Set(active.flatMap(w=>w.technologies))];
$('#tech-list').append(...unique.map(t=>techBadge(t)));
const projectCards=[];
active.forEach(w=>{
  const card=node('article','project-card');
  card.append(node('span','status','LIVE PROJECT'),node('h3','',w.name),node('p','',w.description));
  const tags=node('div','tags');tags.append(...w.technologies.map(t=>techBadge(t)));card.append(tags);
  const actions=node('div','card-actions');
  const details=node('button','outline-link','Details');details.type='button';details.addEventListener('click',()=>showWorld(w,details));
  const link=node('a','primary-link','Visit website ↗');link.href=w.liveUrl;link.target='_blank';link.rel='noopener noreferrer';
  actions.append(details,link);card.append(actions);$('#project-grid').append(card);
  projectCards.push({world:w,card});
  const exp=node('article','experience-card');
  const expDetails=node('button','outline-link','Project details');
  expDetails.type='button';expDetails.addEventListener('click',()=>showWorld(w,expDetails));
  exp.append(node('h3','',w.name),node('p','',w.description),node('p','tech-summary',w.technologies.join(' · ')),expDetails);
  $('#experience-grid').append(exp);
});
const search=$('#project-search');
const clear=$('#clear-filter');
const skillCards=[];
let technology='';
function updateFilter() {
  const query=(search.value||'').trim().toLowerCase();
  let shown=0;
  for (const {world,card} of projectCards) {
    const haystack=[world.name,world.subtitle,world.description,...world.technologies].join(' ').toLowerCase();
    const matches=(!technology||world.technologies.includes(technology))&&haystack.includes(query);
    card.hidden=!matches;
    if(matches) shown++;
  }
  clear.hidden=!technology&&!query;
  $('#filter-result').textContent=(technology?technology+' · ':'')+shown+' of '+active.length+' projects';
  $('#empty-projects').hidden=shown!==0;
  skillCards.forEach(({skill,card})=>card.setAttribute('aria-pressed',String(skill===technology)));
}
search.addEventListener('input',updateFilter);
clear.addEventListener('click',()=>{search.value='';technology='';updateFilter();search.focus();});
unique.forEach(t=>{
  const card=node('button','skill-card');
  card.type='button';
  const uses=active.filter(w=>w.technologies.includes(t)).length;
  card.append(techBadge(t),node('small','',uses+(uses===1?' project':' projects')));
  card.setAttribute('aria-label','Filter projects using '+t);
  card.setAttribute('aria-pressed','false');
  card.addEventListener('click',()=>{
    technology=technology===t?'':t;
    search.value='';
    updateFilter();
    if (typeof $('#projects').scrollIntoView==='function') {
      $('#projects').scrollIntoView({block:'start'});
    }
  });
  skillCards.push({skill:t,card});
  $('#skills-grid').append(card);
});
updateFilter();

// Track visible sections as the visitor scrolls, including a direct anchor visit.
const navLinks=[...document.querySelectorAll('.nav-link')];
function highlightNav(hash){
  const selected=hash||location.hash||'#home';
  navLinks.forEach(a=>{
    const chosen=a.hash===selected;
    a.classList.toggle('active',chosen);
    if(chosen)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
let scrollQueued=false;
function syncScroll(){
  scrollQueued=false;
  let selected='#home';
  const threshold=Math.max(120,(window.innerHeight||700)*0.25);
  for(const id of ['projects','skills','experience','about']){
    const section=$('#'+id);
    if(section.getBoundingClientRect().top<=threshold) selected='#'+id;
  }
  // The last section may be shorter than the viewport.
  if(window.scrollY>0 && window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-4) selected='#about';
  highlightNav(selected);
}
function onScroll(){
  if(!scrollQueued){scrollQueued=true;requestAnimationFrame(syncScroll);}
}
window.addEventListener('hashchange',()=>highlightNav(location.hash));
if(typeof $('#projects').getBoundingClientRect==='function'){
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
}
highlightNav();
