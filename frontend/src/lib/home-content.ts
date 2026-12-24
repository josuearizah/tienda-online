/**
 * Content chosen by hand for the header, the home page and the footer (specs/003-store-design,
 * research.md D2). The names match the categories of the catalog; each photo is one of its products.
 */
export const HOME_CATEGORIES = [
  { slug: 'camisetas-y-tops', name: 'Camisetas y tops', photo: '/products/camiseta-oversize-asfalto-blanco.webp' },
  { slug: 'buzos-y-chaquetas', name: 'Buzos y chaquetas', photo: '/products/chaqueta-bomber-metro-negro.webp' },
  { slug: 'pantalones-y-shorts', name: 'Pantalones y shorts', photo: '/products/pantalon-cargo-parque-beige.webp' },
  { slug: 'accesorios', name: 'Accesorios', photo: '/products/morral-jornada-negro.webp' },
]

/** «La calle manda» (RF-008): three for women and three for men, approved on 2026-12-24. */
export const STREET_SLUGS = [
  'top-acanalado-luna',
  'pantalon-cargo-parque',
  'short-denim-verano',
  'chaqueta-bomber-metro',
  'camiseta-manga-larga-neon',
  'bermuda-cancha',
]

/** A category opens the whole store filtered by it (RF-009). */
export function categoryHref(slug: string): string {
  return `/buscar?categoria=${slug}`
}
