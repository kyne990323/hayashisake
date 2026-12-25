export function get<T extends HTMLElement = HTMLElement>(selector: string) {
  return document.querySelector<T>(selector)!;
}

const feedback = new WeakMap<HTMLButtonElement, number>();
export async function copyText(button: HTMLButtonElement, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    const original = button.dataset.label ??= button.textContent!;
    button.textContent = 'Copied ✓';
    clearTimeout(feedback.get(button));
    feedback.set(button, window.setTimeout(() => { button.textContent = original; }, 1800));
  } catch {
    const dialog = get<HTMLDialogElement>('#copy-fallback');
    const field = dialog.querySelector('textarea')!;
    field.value = text;
    dialog.showModal();
    field.select();
  }
}

export function openDialog(dialog: HTMLDialogElement) {
  dialog.showModal();
  dialog.scrollTop = 0;
}
