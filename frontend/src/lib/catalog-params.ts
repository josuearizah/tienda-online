/** Products added by each «Ver más» (spec 002, RF-006). */
export const PAGE_SIZE = 12

/** Last page a listing address accepts (contracts/store-urls.md). */
export const MAX_PAGE = 20

export type SearchParams = { [key: string]: string | string[] | undefined }

/** Reads `?pagina=`: out of range is clamped to 1 to 20 and anything else means page 1. */
export function parsePage(value: string | string[] | undefined): number {
  const text = Array.isArray(value) ? value[0] : value
  if (!text || !/^\d+$/.test(text)) {
    return 1
  }
  return Math.min(Math.max(Number(text), 1), MAX_PAGE)
}
