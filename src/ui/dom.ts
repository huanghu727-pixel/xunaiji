export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

export function button(
  label: string,
  className = 'button',
  onClick?: () => void,
): HTMLButtonElement {
  const control = el('button', className, label);
  control.type = 'button';
  if (onClick) {
    control.addEventListener('click', onClick);
  }
  return control;
}
