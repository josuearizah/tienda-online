/**
 * Brand texts, kept together so a phrase can be changed without looking for it in the screens
 * (DESIGN.md, «Voz»).
 */
export const BRAND_NAME = 'RG4L Urban'

/** How the name is drawn in the header; screen readers and titles use BRAND_NAME. */
export const BRAND_WORDMARK = 'Rg4l Urban'

export const SITE_TITLE = `${BRAND_NAME} — tienda de demostración`

/** Shown on every page while payments are not real (constitution, «Flujo de trabajo»). */
export const DEMO_NOTICE = 'Tienda de demostración: no se hacen envíos ni cobros reales.'

export const SITE_DESCRIPTION = `${BRAND_NAME}: ropa urbana para hombre y mujer, en Colombia. ${DEMO_NOTICE}`

/** Listing messages: errors and states are said plainly (DESIGN.md, «Voz»). */
export const EMPTY_LIST_MESSAGE = 'Todavía no hay productos aquí.'

export const TEMPORARY_PROBLEM_MESSAGE = 'Hay un problema temporal. Inténtalo de nuevo en unos minutos.'

/** Home headline; the second part is painted as a red graffiti accent. */
export const HOME_HEADLINE = 'Lo más nuevo,'

export const HOME_HEADLINE_ACCENT = 'parce'

// Titles, strip and phrase of the home page: provisional until the final ones are given (RF-019).
export const HOME_BLOCKS = {
  newest: 'Recién llegado',
  categories: 'Categorías',
  street: 'La calle',
  streetAccent: 'manda',
  warm: 'Pa’l frío',
}

export const MARQUEE_WORDS = ['Calle', 'Música', 'Ciudad', 'Hombre', 'Mujer']

/** The closing phrase; the accent is painted red. */
export const BRAND_PHRASE = 'Ropa de calle para moverte por la ciudad a tu ritmo, con tu música y con'

export const BRAND_PHRASE_ACCENT = 'tu estilo.'

/** What to say about the sold out sizes of a color, or nothing when all are in stock. */
export function soldOutMessage(sizes: { size: string; available: boolean }[]): string | null {
  const soldOut = sizes.filter((size) => !size.available).map((size) => size.size)
  if (soldOut.length === 0) return null
  if (soldOut.length === sizes.length) return 'Color agotado.'
  if (soldOut.length === 1) return `Uy, la ${soldOut[0]} voló: está agotada.`
  return `Agotadas: ${soldOut.slice(0, -1).join(', ')} y ${soldOut.at(-1)}.`
}

export const NO_RESULTS_MESSAGE = 'No hay prendas con esos filtros.'

export const INVALID_PRICE_MESSAGE = 'Revisa el rango de precios.'

export const NO_MATCH_MESSAGE = 'No encontramos prendas con ese nombre.'

/** Title of the results page: what was searched or, without text, the whole store. */
export function searchTitle(query: string): string {
  return query ? `Resultados para «${query}»` : 'Toda la tienda'
}
