const rail = document.querySelector('.rail');
const controls = document.querySelector('.arrows');
const [previous,next] = controls.querySelectorAll('button');

function updateControls() {
  const max = rail.scrollWidth - rail.clientWidth;
  controls.hidden = max < 2;
  previous.disabled = rail.scrollLeft <= 2;
  next.disabled = rail.scrollLeft >= max - 2;
}
function scrollCard(direction) {
  const [first,second] = rail.children;
  if (!second) return;
  const width = second.offsetLeft - first.offsetLeft;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  rail.scrollBy({left:direction * width,behavior:reduced?'instant':'smooth'});
}
for (const button of [previous,next]) {
  button.addEventListener('click',()=>scrollCard(Number(button.dataset.scroll)));
}
rail.addEventListener('scroll',updateControls,{passive:true});
new ResizeObserver(updateControls).observe(rail);
updateControls();
