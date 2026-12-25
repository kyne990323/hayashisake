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
const region = get<HTMLSelectElement>('[data-select="region"]');
const brand = get<HTMLSelectElement>('[data-select="brand"]');
const facets = all('[data-facet]');
const map = all('.map-link');
const pins = Array.from(document.querySelectorAll<SVGGElement>('[data-pin]'));
const layouts = all('[data-layout]');
let current: HTMLElement | undefined;
let visible = cards;

function syncAddress() {
  const url = new URL(location.href);
  const state = {
    region: region.value, brand: brand.value,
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
  const area = region.value;
  const words = fold(search.value).split(' ');
  for (const item of Array.from(brand.options)) {
    item.disabled = !!(area && item.value && item.dataset.area !== area);
  }
  if (brand.selectedOptions[0]?.disabled) brand.value = '';
  for (const button of facets) {
    const isBrand = button.dataset.facet === 'brand';
    button.hidden = !!(isBrand && area && button.dataset.value && button.dataset.area !== area);
    button.setAttribute('aria-pressed', String(button.dataset.value === (isBrand ? brand.value : area)));
  }
  for (const pin of map) pin.setAttribute('aria-pressed', String(pin.dataset.region === area));
  for (const pin of pins) pin.classList.toggle('chosen', pin.dataset.pin === area);
  for (const btn of layouts) btn.setAttribute('aria-pressed', String(btn.dataset.layout === shelf.dataset.view));
  visible = cards.filter((card, i) => {
    card.hidden = !!((area && card.dataset.area !== area) || (brand.value && card.dataset.brand !== brand.value)
      || !words.every(word => keywords[i].includes(word)));
    return !card.hidden;
  });
  get('#results').textContent = visible.length + (visible.length === 1 ? ' sake' : ' sakes');
  get('#no-results').hidden = visible.length !== 0;
  syncAddress();
}

function choose(key: string, value: string) {
  if (key === 'region') {
    region.value = value;
    brand.value = '';
  } else brand.value = value;
  render();
}
facets.forEach(btn => btn.onclick = () => choose(btn.dataset.facet!, btn.dataset.value!));
function selectOnMap(area: string) {
  choose('region', region.value === area ? '' : area);
  get('#selection').scrollIntoView({ block: 'start' });
}
map.forEach(btn => btn.onclick = () => selectOnMap(btn.dataset.region!));
pins.forEach(pin => pin.onclick = () => selectOnMap(pin.dataset.pin!));
region.onchange = () => choose('region', region.value);
brand.onchange = () => choose('brand', brand.value);
search.oninput = render;
layouts.forEach(btn => btn.onclick = () => {
  shelf.dataset.view = btn.dataset.layout;
  render();
});
get('#clear-sake').onclick = () => {
  search.value = '';
  choose('region', '');
  search.focus({ preventScroll: true });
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
  region.value = params.get('region') || '';
  brand.value = params.get('brand') || '';
  if (!region.value) region.value = '';
  if (!brand.value) brand.value = '';
  shelf.dataset.view = params.get('view') === 'list' ? 'list' : 'grid';
  current = undefined;
  render();
  const requested = visible.find(c => c.dataset.bottle === params.get('bottle'));
  if (requested) show(requested);
  else if (dialog.open) dialog.close();
}
restore();
window.addEventListener('popstate', restore);
