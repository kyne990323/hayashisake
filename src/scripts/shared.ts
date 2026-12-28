export function get<T extends HTMLElement = HTMLElement>(selector: string) {
  return document.querySelector<T>(selector)!;
}

export function openDialog(dialog: HTMLDialogElement) {
  dialog.showModal();
  dialog.scrollTop = 0;
}
