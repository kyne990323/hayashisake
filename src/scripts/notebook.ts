import { copyText, get, openDialog } from './shared';

type Entry = {id:string; date:number; bottle:string; tastes:number[]; note:string};
const studio = get<HTMLDialogElement>('#studio');
const journal = get<HTMLDialogElement>('#journal');
const confirm = get<HTMLDialogElement>('#confirm');
const form = get<HTMLFormElement>('#tasting');
const name = get<HTMLInputElement>('[name=bottle]');
const note = get<HTMLTextAreaElement>('[name=note]');
const scales = Array.from(form.querySelectorAll<HTMLInputElement>('[name=taste]'));
const labels = scales.map(input => input.getAttribute('aria-label')!);
const remove = get<HTMLButtonElement>('#remove-print');
const save = form.querySelector('button[type=submit]')!;
const copy = get<HTMLButtonElement>('#copy-print');
const key = 'hayashi.journal.v1';
const stamp = (date:number) => new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});

function read(): Entry[] {
  try {
    const entries = JSON.parse(localStorage.getItem(key) || '[]');
    return entries.filter((e:Entry) => e && typeof e.bottle === 'string' && typeof e.note === 'string'
      && typeof e.id === 'string' && Number.isFinite(e.date) && Array.isArray(e.tastes)
      && e.tastes.length === scales.length && e.tastes.every(v => Number.isInteger(v) && v >= 0 && v <= 5));
  } catch { return []; }
}

// Each spoke represents a sensation. Repeated, offset curves form the engraving.
// Only scale values, fixed labels and geometric constants enter the SVG markup.
function flower(values:number[], small=false) {
  const count = small ? 4 : 11;
  const rays = values.map((v,i) => {
    const rotation = i * 72;
    const length = 41 + 17*v;
    const width = 24 + 8*v;
    const petals = Array.from({length:count}, (_,j) => {
      const offset = j/(count-1);
      const h = length*(1-offset*.25);
      const w = width*(1-offset*.68);
      return `<path transform="rotate(${offset*14-7})" d="M0 0 C${-w} ${-h*.4} ${-w*.33} ${-h*.74} 0 ${-h} C${w*.34} ${-h*.78} ${w} ${-h*.41} 0 0Z"/>`;
    }).join('');
    const label = small ? '' : `<text y="-148" transform="rotate(${-rotation} 0 -148)" text-anchor="middle" dominant-baseline="central" fill="currentColor" stroke="none">${labels[i]}</text>`;
    return `<g transform="rotate(${rotation})">
      <g opacity=".6" transform="rotate(36) scale(.76)">${petals}</g>
      ${petals}<circle cy="${-length-5}" r="2" fill="currentColor"/>${label}
    </g>`;
  }).join('');
  return `<svg viewBox="${small?'-137 -137 274 274':'-172 -167 344 318'}" fill="none" stroke="currentColor" stroke-width="${small?2.5:.86}">
    <circle r="135" stroke-dasharray="1 4" opacity=".7"/><circle r="103" opacity=".18"/>
    <circle r="70" opacity=".16"/>${rays}<circle r="13" fill="var(--paper)"/>
    <circle r="6" fill="currentColor"/></svg>`;
}

let current: Entry;
let baseline = '';
function draft(): Entry {
  return { ...current, bottle:name.value, note:note.value, tastes:scales.map(input=>input.valueAsNumber) };
}
function redraw() {
  const entry = draft();
  get('.print-name').textContent = entry.bottle || 'Untitled sake';
  get('#flower').innerHTML = flower(entry.tastes);
  scales.forEach(input => {
    input.style.setProperty('--amount',input.valueAsNumber*20+'%');
    input.nextElementSibling!.textContent = input.value;
  });
}
function edit(entry?:Entry) {
  form.reset();
  name.setCustomValidity('');
  current = entry ?? {
    id:'', date:Date.now(), bottle:document.body.dataset.sakeName || 'Ohmine 3 Grain Yamadanishiki', note:'',
    tastes:scales.map(input => +input.defaultValue)
  };
  name.value = current.bottle;
  note.value = current.note;
  scales.forEach((input,i)=>input.value = String(current.tastes[i]));
  baseline = JSON.stringify(draft());
  get('.impression time').textContent = stamp(current.date);
  get('.notice').textContent = entry ? 'Private to this browser.' : 'Example scores. Your notes stay in this browser.';
  remove.hidden = !entry;
  save.textContent = entry ? 'Save changes' : 'Save to journal';
  redraw();
  openDialog(studio);
}
function updateCount(entries:Entry[]) {
  const count = get('#count');
  count.hidden = !entries.length;
  count.textContent = entries.length > 99 ? '99+' : String(entries.length);
}
function refresh() {
  const entries = read();
  updateCount(entries);
  const list = get('#entries');
  list.replaceChildren();
  get('#empty').hidden = entries.length > 0;
  for (const entry of entries) {
    const row = get<HTMLTemplateElement>('#journal-row').content.firstElementChild!.cloneNode(true) as HTMLButtonElement;
    row.querySelector('.miniature')!.innerHTML = flower(entry.tastes,true);
    row.querySelector('strong')!.textContent = entry.bottle;
    row.querySelector('small')!.textContent = stamp(entry.date);
    row.onclick = () => edit(entry);
    list.append(row);
  }
}
function storeEntry(entry:Entry, deleting=false) {
  const all = read().filter(item => item.id !== entry.id);
  if (!deleting) all.unshift(entry);
  try {
    localStorage.setItem(key, JSON.stringify(all));
  } catch {
    get('.notice').textContent = 'Browser storage is unavailable. Copy your note to keep it.';
    return;
  }
  studio.close();
  refresh();
  if (!journal.open) openDialog(journal);
}
function ask(deleting:boolean) {
  get('#confirm-title').textContent = deleting ? 'Delete this print?' : 'Discard changes?';
  get('#explain').textContent = deleting ? 'This entry will be removed from this browser.' : 'Your unsaved edits will be lost.';
  const proceed = get('#proceed');
  proceed.textContent = deleting ? 'Delete print' : 'Discard';
  proceed.onclick = () => {
    confirm.close();
    if (deleting) storeEntry(current,true);
    else studio.close();
  };
  openDialog(confirm);
}
studio.addEventListener('cancel', e => {
  if (baseline !== JSON.stringify(draft())) {
    e.preventDefault();
    ask(false);
  }
});
form.oninput = event => {
  name.setCustomValidity('');
  if (event.target !== note) redraw();
  if (event.target instanceof HTMLInputElement && event.target.type === 'range') {
    get('.notice').textContent = 'Private to this browser.';
  }
};
form.onsubmit = e => {
  e.preventDefault();
  const entry = draft();
  entry.bottle = entry.bottle.trim();
  if (!entry.bottle) {
    name.setCustomValidity('Enter a sake name.');
    name.reportValidity();
    return;
  }
  if (!entry.id) entry.id = crypto.randomUUID();
  storeEntry(entry);
};
copy.onclick = () => {
  const entry = draft();
  const ratings = labels.map((label,i)=>label+' '+entry.tastes[i]+'/5').join(' · ');
  copyText(copy, [entry.bottle, stamp(entry.date), ratings, entry.note].join('\n'));
};
remove.onclick = () => ask(true);
document.querySelectorAll<HTMLElement>('[data-new]').forEach(button => button.onclick = () => edit());
get('[data-journal]').onclick = () => {
  refresh();
  openDialog(journal);
};
updateCount(read());
window.addEventListener('storage', event => {
  if (!event.key || event.key === key) refresh();
});
