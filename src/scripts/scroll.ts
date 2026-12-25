const root = document.documentElement;
const header = document.querySelector('header')!;
const progress = header.querySelector<HTMLElement>('.progress')!;
export const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let allowMotion = true;
try { allowMotion = localStorage.getItem('hayashi.motion') !== 'off'; } catch { /* Session only. */ }
export function setMotion(enabled: boolean) {
  allowMotion = enabled;
  try { localStorage.setItem('hayashi.motion', enabled ? 'on' : 'off'); } catch { /* Session only. */ }
  refresh();
}

const chapters = Array.from(document.querySelectorAll<HTMLElement>('.scene'), scene => ({
  scene,
  panel: scene.querySelector<HTMLElement>('.panel')!,
  link: scene.id ? header.querySelector<HTMLAnchorElement>('nav a[data-section="' + scene.id + '"]') : null,
  previous: NaN,
}));

const unit = (n: number) => Math.max(0, Math.min(1, n));
let pending = false;
let active = -1;

function render() {
  pending = false;
  const top = header.getBoundingClientRect().bottom;
  const height = Math.max(1, innerHeight - top);
  const distance = root.scrollHeight - innerHeight;
  const bounds = chapters.map(({ scene, panel }) => ({
    y: scene.getBoundingClientRect().top - top,
    size: panel.offsetHeight,
  }));

  // A tall panel scrolls normally until its last line has entered the view.
  // The outer section stays in document flow even while the panel is pinned.
  let current = 0;
  bounds.forEach(({ y, size }, i) => {
    if (y <= height * .42) current = i;
    const { scene } = chapters[i];
    if (!root.classList.contains('scrolling')) return;
    const excess = Math.max(0, size - height);
    const arriving = unit(y / height);
    const leaving = unit((-y - excess) / height);
    const position = leaving - arriving;
    if (chapters[i].previous === position) return;
    chapters[i].previous = position;
    scene.style.setProperty('--arriving', arriving.toFixed(4));
    scene.style.setProperty('--leaving', leaving.toFixed(4));
    scene.style.setProperty('--curve', (Math.sin(arriving * Math.PI / 2) * Math.min(170, height * .21)).toFixed(1) + 'px');
    scene.style.setProperty('--excess', excess + 'px');
  });

  if (current !== active) {
    chapters[active]?.link?.removeAttribute('aria-current');
    chapters[current]?.link?.setAttribute('aria-current', 'location');
    active = current;
  }
  progress.style.setProperty('--progress', String(distance > 0 ? unit(scrollY / distance) : 0));
}

function requestFrame() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(render);
}

function refresh() {
  root.classList.toggle('scrolling', motion.matches && allowMotion);
  for (const chapter of chapters) {
    chapter.previous = NaN;
    if (!root.classList.contains('scrolling')) {
      for (const key of ['--arriving', '--leaving', '--curve', '--excess']) chapter.scene.style.removeProperty(key);
    }
  }
  requestFrame();
}

const observer = new ResizeObserver(refresh);
observer.observe(header);
chapters.forEach(({ panel }) => observer.observe(panel));
motion.addEventListener('change', refresh);
window.addEventListener('resize', refresh);
window.addEventListener('pageshow', refresh);
window.addEventListener('scroll', requestFrame, { passive: true });

// Restore the corresponding panel when tabbing back into a covered control.
document.addEventListener('focusin', event => {
  if (!(event.target instanceof HTMLElement) || !event.target.matches(':focus-visible')) return;
  const chapter = event.target.closest<HTMLElement>('.scene');
  if (chapter && root.classList.contains('scrolling') && chapter !== chapters[active]?.scene) {
    chapter.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
});
refresh();
