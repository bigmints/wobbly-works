const reel = document.querySelector('.reel');
const posters = [...reel.querySelectorAll('[data-film]')];
const arrows = [...document.querySelectorAll('[data-scroll]')];
const dialog = document.querySelector('.theatre');
const video = dialog.querySelector('video');
const groups = [...document.querySelectorAll('.company')];
const companyLinks = [...document.querySelectorAll('[data-company]')];
const filters = [...document.querySelectorAll('[data-status]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let returnLink = null;
let activeFilm = null;

function updateArrows() {
  arrows[0].disabled = reel.scrollLeft < 2;
  arrows[1].disabled = reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 2;
}
for (const button of arrows) {
  button.addEventListener('click', () => {
    const width = posters[1].offsetLeft - posters[0].offsetLeft;
    const cards = Math.max(1, Math.round(reel.clientWidth / width));
    reel.scrollBy({left: Number(button.dataset.scroll) * cards * width, behavior: motion.matches ? 'instant' : 'smooth'});
  });
}
reel.addEventListener('scroll', updateArrows, {passive:true});
new ResizeObserver(updateArrows).observe(reel);
updateArrows();

function selectCompany(id) {
  for (const group of groups) group.hidden = group.id !== id;
  for (const link of companyLinks) {
    if (link.dataset.company === id) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
}
selectCompany(groups[0].id);
for (const link of companyLinks) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectCompany(link.dataset.company);
    history.replaceState(history.state,'',link.hash);
  });
}
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const button of filters) button.setAttribute('aria-pressed',String(button === filter));
    for (const row of document.querySelectorAll('.entry')) row.hidden = filter.dataset.status !== 'All' && row.dataset.state !== filter.dataset.status;
  });
}

function openFilm(poster) {
  if (activeFilm === poster && dialog.open) return;
  const name = poster.querySelector('h3').textContent;
  dialog.querySelector('#playing-title').textContent = name;
  dialog.querySelector('[data-series]').textContent = poster.querySelector('.label').textContent;
  dialog.querySelector('[data-summary]').textContent = poster.dataset.description;
  const following = posters[(posters.indexOf(poster)+1)%posters.length];
  const next = dialog.querySelector('.next-film');
  next.href = '#film/'+following.dataset.film;
  next.setAttribute('aria-label','Play next film, '+following.querySelector('h3').textContent);
  video.setAttribute('aria-label',name);
  video.poster = poster.querySelector('img').src;
  video.src = poster.dataset.video;
  activeFilm = poster;
  if (!dialog.open) dialog.showModal();
  video.play().catch(() => { /* Native controls allow playback when autoplay is disabled. */ });
}
function endFilm() {
  if (!dialog.open) return;
  video.pause();
  video.removeAttribute('src');
  video.load();
  activeFilm = null;
  dialog.close();
  returnLink?.focus({preventScroll:true});
}
function route() {
  const key = location.hash.slice(1);
  const film = posters.find(p=>key === 'film/'+p.dataset.film);
  if (film) { openFilm(film); return; }
  endFilm();
  const target = document.getElementById(key);
  const company = target?.closest('.company');
  if (company) {
    selectCompany(company.id);
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
}
function dismiss() {
  if (history.state?.screening) history.back();
  else {
    history.replaceState(null,'','#watch');
    route();
    document.getElementById('watch').scrollIntoView({behavior:'instant'});
  }
}
document.addEventListener('click',event=>{
  const link = event.target.closest('a[href^="#film/"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (dialog.open) history.replaceState(history.state,'',link.hash);
  else {
    returnLink = link;
    history.pushState({screening:true},'',link.hash);
  }
  route();
});
dialog.querySelector('.close').addEventListener('click',dismiss);
dialog.addEventListener('cancel', event=>{event.preventDefault();dismiss();});
dialog.addEventListener('click',event=>{
  if(event.target!==dialog) return;
  const bounds=dialog.getBoundingClientRect();
  if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom) dismiss();
});
window.addEventListener('hashchange',route);
route();
