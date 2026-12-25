import { seasons } from '../seasons';
import { copyText, get, openDialog } from './shared';
import { motion, setMotion } from './scroll';

const root = document.documentElement;
const options = get<HTMLDialogElement>('#options');
const seasonButtons = document.querySelectorAll<HTMLButtonElement>('[data-season-choice]');
const themeButtons = document.querySelectorAll<HTMLButtonElement>('[data-choice]');
const gallery = get('#gallery .panel');
const sky = get('.landscape');

function select(key: 'season' | 'theme', value: string, updateUrl = true) {
  const changing = root.dataset[key] !== value;
  root.dataset[key] = value;
  if (changing && key === 'season' && updateUrl && root.classList.contains('scrolling') && sky.closest('.onscreen')) {
    // Keep scroll transforms on the orb independent of this brief transition.
    sky.querySelector('.flock')!.animate([
      { transform:'translate(-65px, 18px)', opacity:0 },
      { transform:'translate(0, 0)', opacity:.89 },
    ], { duration:1300, easing:'ease-out' });
  }
  const buttons = key === 'season' ? seasonButtons : themeButtons;
  buttons.forEach(btn => btn.setAttribute('aria-pressed', String(value === (btn.dataset.seasonChoice || btn.dataset.choice))));
  if (updateUrl) {
    const url = new URL(location.href);
    url.searchParams.set(key, value);
    history.replaceState(history.state, '', url);
  }
}

function restore() {
  const params = new URLSearchParams(location.search);
  const theme = params.get('theme');
  select('theme', theme === 'washi' || theme === 'indigo' ? theme : 'cedar', false);
  select('season', seasons.find(s => s.id === params.get('season'))?.id ?? 'autumn', false);
}
restore();
window.addEventListener('popstate', restore);
themeButtons.forEach(button => button.onclick = () => select('theme', button.dataset.choice!));
seasonButtons.forEach(button => button.onclick = () => select('season', button.dataset.seasonChoice!));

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

const share = get<HTMLButtonElement>('#share-pairing');
share.onclick = () => {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('season', root.dataset.season!);
  if (root.dataset.theme !== 'cedar') url.searchParams.set('theme', root.dataset.theme!);
  url.hash = 'gallery';
  copyText(share, url.href);
};

const switcher = get<HTMLButtonElement>('.motion-pref');
function reflectMotion() {
  switcher.setAttribute('aria-checked', String(root.classList.contains('scrolling')));
  switcher.disabled = !motion.matches;
  get('#motion-hint').textContent = motion.matches
    ? 'Turn off moving scenery and overlapping sections.'
    : 'Your device’s reduced motion setting is on.';
}
switcher.onclick = () => {
  setMotion(!root.classList.contains('scrolling'));
  reflectMotion();
};
motion.addEventListener('change', reflectMotion);
reflectMotion();

get('.menu').onclick = () => openDialog(options);
options.querySelectorAll('a').forEach(a => a.onclick = () => options.close());
document.querySelectorAll<HTMLElement>('[data-close]').forEach(btn => btn.onclick = () => {
  const dialog = btn.closest('dialog')!;
  if (typeof dialog.requestClose === 'function') dialog.requestClose();
  else if (dialog.dispatchEvent(new Event('cancel', {cancelable:true}))) dialog.close();
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]') ||
      (e.target instanceof HTMLElement && e.target.matches('input,textarea,[contenteditable]'))) return;
  if (e.key.toLowerCase() === 'm') openDialog(options);
  if (e.key.toLowerCase() === 'j') get('[data-journal]').click();
});

const water = get<HTMLButtonElement>('.water');
const questions = ['What do you smell before you sip?', 'Where do you feel the first sip?', 'Does the flavor change with food?', 'What lingers when the glass is empty?'];
let question = 0;
water.onclick = () => {
  const prompt = questions[question++ % questions.length];
  get('.water-prompt').textContent = prompt;
  water.setAttribute('aria-label', prompt + ' Tap for another prompt.');
  if (!root.classList.contains('scrolling')) return;
  const ripple = document.createElement('i');
  ripple.className = 'wave';
  get('.ripples').appendChild(ripple);
  const wave = ripple.animate([{scale:'.08',opacity:1}, {scale:'1',opacity:0}],{duration:1450,easing:'ease-out'});
  wave.onfinish = wave.oncancel = () => ripple.remove();
  get('.drop').animate([{translate:'0 0'},{translate:'0 275%', opacity:0, offset:.32},{translate:'0 -20%',opacity:0,offset:.33},{translate:'0 0',opacity:1}],{duration:900});
};

// The pointer only shifts composited layers, with no perpetual JavaScript loop.
for (const panel of [get('.hero'), get('#sake .panel')]) {
  const layer = panel.querySelector<HTMLElement>('.landscape,.alcove')!;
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
const view = new IntersectionObserver(entries => {
  entries.forEach(entry => entry.target.classList.toggle('onscreen', entry.isIntersecting));
});
view.observe(get('.hero'));
