'use strict';
const { worlds, githubUrl } = window.SD8_CONFIG;
const $ = s => document.querySelector(s);
const node = (tag, cls, txt) => { const el = document.createElement(tag); if (cls) el.className=cls; if(txt) el.textContent=txt; return el; };
const active = worlds.filter(w => w.name && w.liveUrl);
const reserved = worlds.filter(w => !w.name || !w.liveUrl);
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
const dialog=$('#project-dialog');
let lastFocus;
function showWorld(w, control) {
  const live=Boolean(w.name&&w.liveUrl);
  lastFocus=control;
  $('#dialog-status').textContent=live?'LIVE PROJECT':'RESERVED WORLD';
  $('#dialog-status').classList.toggle('reserved',!live);
  $('#dialog-title').textContent=live?w.name:w.theme;
  $('#dialog-description').textContent=live?w.description:'This illustrated world is reserved for a future project. No project has been published here yet.';
  $('#dialog-tags').replaceChildren(...w.technologies.map(t=>techBadge(t)));
  const link=$('#dialog-live');
  link.hidden=!live;
  if(live) link.href=w.liveUrl; else link.removeAttribute('href');
  dialog.showModal();
  $('.close-dialog').focus();
}
$('.close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
dialog.addEventListener('close',()=>lastFocus?.focus());
worlds.forEach(w=>{
  const live=Boolean(w.name&&w.liveUrl);
  const button=node('button','world-marker '+w.color+(live?' live-world':' reserved-world'));
  button.type='button';
  button.style.setProperty('--x',w.x+'%'); button.style.setProperty('--y',w.y+'%');
  button.setAttribute('aria-label', count(w.id)+' '+(live?w.name:w.theme+' (reserved world)')+', show details');
  const main=node('span','world-label');
  main.append(node('span','world-number',count(w.id)));
  const text=node('span','world-text');
  text.append(node('strong','world-name',live?w.name:w.theme),node('small','world-subtitle',live?w.subtitle:'Reserved · Coming later'));
  main.append(text); button.append(main);
  if(live){ const tags=node('span','marker-tech');tags.append(...w.technologies.map(t=>techBadge(t,true)));button.append(tags); }
  button.addEventListener('click',()=>showWorld(w,button));
  $('#worlds').append(button);
});
const unique=[...new Set(active.flatMap(w=>w.technologies))];
$('#tech-list').append(...unique.map(t=>techBadge(t)));
active.forEach(w=>{
  const card=node('article','project-card');
  card.append(node('span','status','LIVE PROJECT'),node('h3','',w.name),node('p','',w.description));
  const tags=node('div','tags');tags.append(...w.technologies.map(t=>techBadge(t)));card.append(tags);
  const actions=node('div','card-actions');
  const details=node('button','outline-link','Details');details.type='button';details.addEventListener('click',()=>showWorld(w,details));
  const link=node('a','primary-link','Visit website ↗');link.href=w.liveUrl;link.target='_blank';link.rel='noopener noreferrer';
  actions.append(details,link);card.append(actions);$('#project-grid').append(card);
  const exp=node('article','experience-card');exp.append(node('h3','',w.name),node('p','',w.description),node('p','tech-summary',w.technologies.join(' · ')));$('#experience-grid').append(exp);
});
unique.forEach(t=>{const card=node('div','skill-card');card.append(techBadge(t),node('small','',active.filter(w=>w.technologies.includes(t)).length+' project(s)'));$('#skills-grid').append(card);});
const navLinks=[...document.querySelectorAll('.nav-link')];
function highlightNav(){const hash=location.hash||'#home';navLinks.forEach(a=>{const chosen=a.hash===hash;a.classList.toggle('active',chosen);if(chosen)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
window.addEventListener('hashchange',highlightNav);highlightNav();
