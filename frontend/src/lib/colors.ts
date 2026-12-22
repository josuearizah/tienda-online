/** How each catalog color is painted. */
const SWATCHES: Record<string, string> = {
  negro: '#0b0b0b',
  blanco: '#ffffff',
  gris: '#8d8d8d',
  beige: '#d7c3a0',
  'verde-oliva': '#59622f',
  vinotinto: '#6d1f2e',
  azul: '#3566b0',
}

/** An unknown color is shown gray. */
export function swatch(slug: string): string {
  return SWATCHES[slug] ?? '#8d8d8d'
}
