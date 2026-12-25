import { seasons } from '../seasons';
import { copyText, get } from './shared';
import { select } from './club';

const root = document.documentElement;
const gallery = get('#gallery .panel');
const sky = get('.landscape');

function step(delta: number) {
  const i = seasons.findIndex(s => s.id === root.dataset.season);
  select('season', seasons[(i + delta + seasons.length) % seasons.length].id);
}
document.querySelectorAll<HTMLButtonElement>('[data-direction]').forEach(btn => btn.onclick = () => step(Number(btn.dataset.direction)));
for (const group of [get('.seasons'), get('.paging')]) {
  group.addEventListener('keydown', event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
    if (group.matches('.seasons')) get('[data-season-choice][aria-pressed=true]').focus({preventScroll:true});
  });
}
// A common gesture for touch, pen and mouse. Vertical panning stays native.
function swipe(target: HTMLElement) {
  let start: PointerEvent | undefined;
  target.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('a,button,input')) {
      start = undefined;
      return;
    }
    start = event;
    target.setPointerCapture(event.pointerId);
  });
  target.addEventListener('pointerup', event => {
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6)) step(dx < 0 ? 1 : -1);
    start = undefined;
  });
  target.addEventListener('lostpointercapture', () => { start = undefined; });
}
swipe(gallery);
swipe(sky);

const share = get<HTMLButtonElement>('#share-style');
share.onclick = () => {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('season', root.dataset.season!);
  if (root.dataset.theme !== 'cedar') url.searchParams.set('theme', root.dataset.theme!);
  url.hash = 'gallery';
  copyText(share, url.href);
};

const water = get<HTMLButtonElement>('.water');
water.onclick = () => {
  if (!root.classList.contains('scrolling')) {
    water.classList.toggle('lit');
    return;
  }
  const ripple = document.createElement('i');
  ripple.className = 'wave';
  get('.ripples').appendChild(ripple);
  const wave = ripple.animate([{scale:'.08',opacity:1}, {scale:'1',opacity:0}],{duration:1450,delay:210,fill:'backwards',easing:'ease-out'});
  wave.onfinish = wave.oncancel = () => ripple.remove();
  // Travel from the tip of the hanging drop to the centre of the pool.
  const drop = water.querySelector<SVGSVGElement>('.drop')!;
  const fall = water.clientHeight * .575 - parseFloat(getComputedStyle(drop).top) - drop.getBoundingClientRect().height;
  drop.animate([
    {translate:'0 0', opacity:1, easing:'ease-in'},
    {translate:'0 ' + fall + 'px', opacity:1, offset:.29},
    {translate:'0 ' + fall + 'px', opacity:0, offset:.32},
    {translate:'0 -20%', opacity:0, offset:.33},
    {translate:'0 0', opacity:1}
  ], {duration:840});
};

// The pointer only shifts composited layers, with no perpetual JavaScript loop.
for (const panel of [get('.hero'), get('#sake .panel'), gallery]) {
  const layer = panel.querySelector<HTMLElement>('.landscape,.stationery,.still-life')!;
  let frame = 0;
  panel.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !root.classList.contains('scrolling') || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const rect = panel.getBoundingClientRect();
      layer.style.setProperty('--px', String((e.clientX - rect.left) / rect.width - .5));
      layer.style.setProperty('--py', String((e.clientY - rect.top) / rect.height - .5));
    });
  });
  panel.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    layer.style.removeProperty('--px');
    layer.style.removeProperty('--py');
  });
}
