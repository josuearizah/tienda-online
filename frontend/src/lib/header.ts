/** Where the fixed demo notice and header end, so what sticks below them does not hide under them. */
export function headerBottom(): number {
  return document.querySelector('header')?.parentElement?.getBoundingClientRect().bottom ?? 0
}
