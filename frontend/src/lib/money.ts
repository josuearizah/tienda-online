const PESOS = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0, useGrouping: 'always' })

/** Shows an amount in COP cents as whole pesos, for example «$69.900». */
export function formatPrice(cents: number): string {
  return `$${PESOS.format(cents / 100)}`
}
