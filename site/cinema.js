const rails = [...document.querySelectorAll('.rail')];
const posters = [...document.querySelectorAll('[data-film]')];
const arrows = [...document.querySelectorAll('[data-scroll]')];
const dialog = document.querySelector('.theatre');
const video = dialog.querySelector('video');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let activeRail = rails[0];
let returnLink = null;
let activeFilm = null;

function updateArrows() {
  arrows[0].disabled = activeRail.scrollLeft <= 2;
  arrows[1].disabled = activeRail.scrollLeft + activeRail.clientWidth >= activeRail.scrollWidth - 2;
}
function showRail(rail) {
  activeRail = rail;
  for (const candidate of rails) candidate.hidden = candidate !== rail;
  for (const link of document.querySelectorAll('[data-collection]')) {
    if (link.dataset.collection === rail.id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  updateArrows();
}
function scrollCard(direction) {
  const [first, second] = activeRail.children;
  if (!second) return;
  const step = second.offsetLeft - first.offsetLeft;
  activeRail.scrollBy({left:direction*step,behavior:motion.matches?'instant':'smooth'});
}
for (const link of document.querySelectorAll('[data-collection]')) {
  link.addEventListener('click', event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState(null,'',link.hash);
    route();
  });
}
for (const button of arrows) button.addEventListener('click',()=>scrollCard(Number(button.dataset.scroll)));
const resize = new ResizeObserver(updateArrows);
for (const rail of rails) {
  resize.observe(rail);
  rail.addEventListener('scroll',updateArrows,{passive:true});
  rail.addEventListener('keydown',event=>{
    if (event.target!==rail || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    scrollCard(event.key==='ArrowLeft'?-1:1);
  });
}
showRail(activeRail);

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
  if (returnLink?.checkVisibility()) returnLink.focus({preventScroll:true});
}
function route() {
  const key = location.hash.slice(1);
  const film = posters.find(p=>key === 'film/'+p.dataset.film);
  if (film) { openFilm(film); return; }
  endFilm();
  const actor = document.getElementById(key)?.closest('.actor') ||
    [...document.querySelectorAll('.actor')].find(a=>a.dataset.company===key);
  const rail = actor?.closest('.rail') || rails.find(r=>r.id===key) || rails[0];
  showRail(rail);
  if (actor) rail.scrollLeft = actor.offsetLeft - rail.firstElementChild.offsetLeft;

}
function dismiss() {
  if (history.state?.screening) history.back();
  else {
    history.replaceState(null,'','#watch');
    route();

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
