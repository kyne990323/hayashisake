import { get, openDialog } from './shared';

const all = <T extends HTMLElement = HTMLElement>(selector: string) =>
  Array.from(document.querySelectorAll<T>(selector));
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g,' ').trim();
const shelf = get('.sake-shelf');
const cards = all('.bottle-card');
const keywords = cards.map(card => fold(card.innerText + ' ' + card.dataset.keywords));
const search = get<HTMLInputElement>('#find-sake');
const dialog = get<HTMLDialogElement>('#bottle-details');
const body = get('#bottle-body');
const steps = all<HTMLButtonElement>('[data-step]');
const facets = all<HTMLButtonElement>('[data-facet]');
const layouts = all('[data-layout]');
const reset = get<HTMLButtonElement>('#reset-filters');
let prefecture = '';
let brand = '';
let legacyRegion = '';
let current: HTMLElement | undefined;
let visible = cards;

// Each track scrolls on its own. The native snap points also work with touch and trackpads.
const rails = all('.facet').map(group => {
  const rail = group.querySelector<HTMLElement>('.choices')!;
  const items = Array.from(rail.querySelectorAll('button'));
  const [previous, next] = group.querySelectorAll<HTMLButtonElement>('[data-shift]');
  const controls = group.querySelector<HTMLElement>('.rail-controls')!;
  function edges() {
    controls.hidden = rail.scrollWidth <= rail.clientWidth + 1;
    previous.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
  }
  function move(index: number, instant = false) {
    if (!items.length) return;
    const target = items[Math.max(0, Math.min(index, items.length - 1))];
    rail.scrollTo({
      left: target.offsetLeft - items[0].offsetLeft,
      behavior: !instant && document.documentElement.classList.contains('scrolling') ? 'smooth' : 'instant',
    });
  }
  for (const button of [previous, next]) {
    button.onclick = () => {
      if (items.length < 2) return;
      const stride = items[1].offsetLeft - items[0].offsetLeft;
      move(Math.round(rail.scrollLeft / stride) + Number(button.dataset.shift));
    };
  }
  function reveal() {
    const selected = items.findIndex(item => item.getAttribute('aria-pressed') === 'true');
    move(selected - 1, true);
    edges();
  }
  rail.addEventListener('scroll', edges, { passive: true });
  new ResizeObserver(edges).observe(rail);
  rail.addEventListener('keydown', event => {
    const index = items.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    const keys: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: items.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const target = Math.max(0, Math.min(keys[event.key], items.length - 1));
    items[target].focus({ preventScroll: true });
    move(target - 1);
  });

  // Allow grabbing a row with a mouse without triggering a filter on release.
  let startX: number | undefined;
  let origin = 0;
  let dragged = false;
  rail.addEventListener('pointerdown', event => {
    dragged = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    startX = event.clientX;
    origin = rail.scrollLeft;
  });
  rail.addEventListener('pointermove', event => {
    if (startX === undefined || event.pointerType !== 'mouse' || event.buttons !== 1) return;
    const distance = startX - event.clientX;
    if (!dragged && Math.abs(distance) > 6) {
      dragged = true;
      rail.setPointerCapture(event.pointerId);
      rail.classList.add('dragging');
    }
    if (dragged) rail.scrollLeft = origin + distance;
  });
  const release = () => { startX = undefined; rail.classList.remove('dragging'); };
  rail.addEventListener('lostpointercapture', release);
  rail.addEventListener('pointerup', release);
  rail.addEventListener('pointerleave', release);
  rail.addEventListener('click', event => {
    if (dragged && event.detail) event.stopPropagation();
  }, true);
  return { reveal };
});

function syncAddress() {
  const url = new URL(location.href);
  const state = {
    prefecture, brand,
    region: legacyRegion,
    view: shelf.dataset.view === 'list' ? 'list' : '',
    bottle: current?.dataset.bottle,
  };
  for (const [key, value] of Object.entries(state)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(history.state, '', url);
}

function render() {
  const words = fold(search.value).split(' ');
  reset.hidden = !(prefecture || brand || search.value);
  for (const button of facets) {
    const selected = button.dataset.facet === 'brand' ? brand : prefecture;
    button.setAttribute('aria-pressed', String(button.dataset.value === selected));
  }
  for (const btn of layouts) btn.setAttribute('aria-pressed', String(btn.dataset.layout === shelf.dataset.view));
  visible = cards.filter((card, i) => {
    card.hidden = !!((prefecture && card.dataset.prefecture !== prefecture) || (brand && card.dataset.brand !== brand)
      || !words.every(word => keywords[i].includes(word)));
    return !card.hidden;
  });
  get('#results').textContent = visible.length + (visible.length === 1 ? ' sake' : ' sakes');
  get('#no-results').hidden = visible.length !== 0;
  syncAddress();
}

facets.forEach(button => button.onclick = () => {
  const value = button.dataset.value!;
  if (legacyRegion) search.value = legacyRegion = '';
  if (button.dataset.facet === 'prefecture') {
    prefecture = prefecture === value ? '' : value;
    brand = '';
  } else {
    brand = brand === value ? '' : value;
    if (prefecture !== button.dataset.prefecture) prefecture = '';
  }
  render();
});
search.oninput = () => { legacyRegion = ''; render(); };
layouts.forEach(btn => btn.onclick = () => {
  shelf.dataset.view = btn.dataset.layout;
  render();
});
reset.onclick = get('#clear-sake').onclick = event => {
  search.value = legacyRegion = prefecture = brand = '';
  render();
  rails.forEach(rail => rail.reveal());
  if (event.detail === 0) search.focus({ preventScroll: true });
};

// Use the same filtered order in the quick view and on the shelf.
function show(card: HTMLElement) {
  current = card;
  body.replaceChildren(card.querySelector('template')!.content.cloneNode(true));
  const pos = visible.indexOf(card) + 1;
  get('#bottle-position').textContent = pos + ' / ' + visible.length;
  steps.forEach(button => button.disabled = visible.length < 2);
  if (!dialog.open) openDialog(dialog);
  dialog.scrollTop = 0;
  syncAddress();
}
function step(direction: number) {
  if (!current || visible.length < 2) return;
  show(visible[(visible.indexOf(current) + direction + visible.length) % visible.length]);
}
cards.forEach(card => card.querySelector('button')!.onclick = () => show(card));
steps.forEach(button => button.onclick = () => step(Number(button.dataset.step)));
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  }
});
dialog.addEventListener('close', () => {
  current = undefined;
  body.replaceChildren();
  syncAddress();
});

function restore() {
  const params = new URLSearchParams(location.search);
  // Older links used the broader Japanese region. Keep them usable via the search field.
  const area = params.get('region');
  const selected = params.get('prefecture') ?? area;
  prefecture = cards.find(c => c.dataset.prefecture === selected)?.dataset.prefecture ?? '';
  if (legacyRegion) search.value = '';
  legacyRegion = cards.find(c => !prefecture && c.dataset.area === area)?.dataset.area ?? '';
  if (legacyRegion) search.value = legacyRegion;
  brand = cards.find(c => c.dataset.brand === params.get('brand') && (!prefecture || c.dataset.prefecture === prefecture))?.dataset.brand ?? '';
  shelf.dataset.view = params.get('view') === 'list' ? 'list' : 'grid';
  current = undefined;
  render();
  rails.forEach(rail => rail.reveal());
  const requested = visible.find(c => c.dataset.bottle === params.get('bottle'));
  if (requested) show(requested);
  else if (dialog.open) dialog.close();
}
restore();
window.addEventListener('popstate', restore);
