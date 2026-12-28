import { get, openDialog } from './shared';

function browse(root: HTMLElement, selector: string, surface: HTMLElement) {
  const items = Array.from(root.querySelectorAll<HTMLElement>(selector));
  const counter = root.querySelector('[data-counter]');
  if (items.length < 2 || !counter) return;
  let index = 0;
  function turn(delta: number) {
    items[index].hidden = true;
    index = (index + delta + items.length) % items.length;
    items[index].hidden = false;
    counter!.textContent = String(index + 1).padStart(2, '0');
  }
  root.querySelectorAll<HTMLButtonElement>('[data-turn]').forEach(button => {
    button.onclick = () => turn(Number(button.dataset.turn));
  });
  root.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const focused = document.activeElement;
    const moveFocus = items[index].contains(focused);
    turn(event.key === 'ArrowRight' ? 1 : -1);
    if (moveFocus) {
      const link = focused?.matches('.link') ? '.link' : '.g-open-poster';
      items[index].querySelector<HTMLElement>(link)?.focus({ preventScroll: true });
    }
  });
  let start: PointerEvent | undefined;
  let swiped = false;
  surface.addEventListener('pointerdown', event => {
    swiped = false;
    if (event.button !== 0 || !event.isPrimary || (event.target as Element).closest('[data-turn], .link')) return;
    start = event;
  });
  surface.addEventListener('pointercancel', () => { start = undefined; });
  surface.addEventListener('pointerup', event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    start = undefined;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) {
      swiped = true;
      turn(dx < 0 ? 1 : -1);
    }
  });
  surface.addEventListener('click', event => {
    if (swiped && event.detail) {
      event.stopPropagation();
      swiped = false;
    }
  }, true);
}

browse(get('.g-upcoming'), '.g-feature', get('.g-features'));
document.querySelectorAll<HTMLElement>('.g-viewer').forEach(dialog => {
  browse(dialog, 'figure', dialog.querySelector<HTMLElement>('.g-album')!);
});
document.querySelectorAll<HTMLButtonElement>('[data-open]').forEach(button => {
  button.onclick = () => openDialog(get<HTMLDialogElement>('#g-' + button.dataset.open));
});
