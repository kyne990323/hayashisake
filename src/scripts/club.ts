import { seasons } from '../seasons';
import { get, openDialog } from './shared';
import { motion, setMotion } from './scroll';

const root = document.documentElement;
const options = get<HTMLDialogElement>('#options');
const view = new IntersectionObserver(entries => {
  entries.forEach(entry => entry.target.classList.toggle('onscreen', entry.isIntersecting));
});
document.querySelectorAll('.hero').forEach(panel => view.observe(panel));
const seasonButtons = document.querySelectorAll<HTMLButtonElement>('[data-season-choice]');
const themeButtons = document.querySelectorAll<HTMLButtonElement>('[data-choice]');

const toggle = get<HTMLButtonElement>('.theme-toggle');
// Bottle detail links live in templates until a tasting note opens.
const scopes = [document, ...Array.from(document.querySelectorAll('template'), t => t.content)];
const links = scopes.flatMap(scope => Array.from(scope.querySelectorAll<HTMLAnchorElement>('a[data-club-link]')));
function updateLinks() {
  const search = new URLSearchParams(location.search);
  for (const link of links) {
    if (link.getAttribute('href')?.startsWith('#')) continue;
    const url = new URL(link.getAttribute('href')!, location.href);
    for (const key of ['season','theme']) {
      if (search.has(key) || key === 'theme') url.searchParams.set(key, root.dataset[key]!);
      else url.searchParams.delete(key);
    }
    link.href = url.href;
  }
}

export function select(key: 'season' | 'theme', value: string, updateUrl = true) {
  const sky = document.querySelector('.landscape');
  const changing = root.dataset[key] !== value;
  root.dataset[key] = value;
  if (key === 'theme') {
    toggle.title = value === 'dark' ? 'Switch to Bright theme' : 'Switch to Dark theme';
    toggle.setAttribute('aria-label', toggle.title);
    if (updateUrl) {
      try { localStorage.setItem('hayashi.theme', value); } catch { /* Keep the choice in the URL. */ }
    }
  }
  if (changing && key === 'season' && updateUrl && root.classList.contains('scrolling') && sky?.closest('.onscreen')) {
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
    if (key === 'theme') url.searchParams.delete('backdrop');
    url.searchParams.set(key, value);
    history.replaceState(history.state, '', url);
    updateLinks();
  }
}

function restore() {
  const params = new URLSearchParams(location.search);
  select('theme', root.dataset.theme!, false);
  select('season', seasons.find(s => s.id === params.get('season'))?.id ?? 'autumn', false);
  updateLinks();
}
restore();
window.addEventListener('popstate', restore);
window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
toggle.onclick = () => select('theme', root.dataset.theme === 'dark' ? 'bright' : 'dark');
themeButtons.forEach(button => button.onclick = () => select('theme', button.dataset.choice!));
seasonButtons.forEach(button => button.onclick = () => select('season', button.dataset.seasonChoice!));

const switcher = get<HTMLButtonElement>('.motion-pref');
function reflectMotion() {
  switcher.setAttribute('aria-checked', String(root.classList.contains('scrolling')));
  switcher.disabled = !motion.matches;
  get('[data-motion-on]').hidden = !motion.matches;
  get('[data-motion-reduced]').hidden = motion.matches;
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
