import Link from 'next/link'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { fetchProducts, type ProductQuery } from '@/lib/catalog-api'
import { MAX_PAGE, PAGE_SIZE, parseFilters, type SearchParams, toProductFilters, toSearch } from '@/lib/catalog-params'
import { INVALID_PRICE_MESSAGE, NO_MATCH_MESSAGE } from '@/lib/copy'
import { Filters } from './filters'
import { ProductGrid } from './product-grid'

type Props = {
  section: NonNullable<ProductQuery['section']>
  basePath: string
  searchParams: Promise<SearchParams>
}

/** Listing of a store section: its title and, as they arrive, its products. */
export function SectionListing({ title, ...props }: Props & { title: string }) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:px-10">
      <h1 className="text-center font-graffiti text-4xl md:text-5xl">{title}</h1>
      <Suspense fallback={<p className="py-8 text-center">Cargando…</p>}>
        <SectionProducts {...props} />
      </Suspense>
    </main>
  )
}

/**
 * The first `?pagina=` pages of a section, or of a search, with the filters and order of the address, and «Ver
 * más» while products remain. The link replaces the history entry and keeps the scroll, so «atrás»
 * leaves the listing (research.md, D10).
 */
export async function SectionProducts({
  section,
  basePath,
  searchParams,
  query,
}: Omit<Props, 'section'> & { section?: Props['section']; query?: string }) {
  // The stock must be current: read at request time, never while the store is built (D9).
  await connection()
  const filters = parseFilters(await searchParams)
  const { minPrice, maxPrice, page } = filters
  // An impossible range is warned about and left out, so the page still shows products.
  const impossibleRange = minPrice !== null && maxPrice !== null && minPrice > maxPrice
  const applied = impossibleRange ? { ...filters, minPrice: null, maxPrice: null } : filters
  const result = await fetchProducts({
    ...(section && { section }),
    ...(query && { q: query }),
    limit: page * PAGE_SIZE,
    ...toProductFilters(applied),
  })

  if (result.status === 'UNAVAILABLE') {
    return <ProductGrid result={result} />
  }

  // The options come from what the search found, so none means that nothing has that name.
  if (query && result.filters.categories.length === 0) {
    return <NoMatches />
  }

  const hasMore = result.items.length < result.total && page < MAX_PAGE
  return (
    <>
      {impossibleRange && (
        <p role="alert" className="text-center text-sm text-accent-red">
          {INVALID_PRICE_MESSAGE}
        </p>
      )}
      <Filters
        key={query}
        query={query}
        options={result.filters}
        filters={applied}
        basePath={basePath}
        total={result.total}
      >
        <ProductGrid result={result} linkWithColor={applied.colors.length + applied.sizes.length > 0} />
        {hasMore && (
          <Link
            href={basePath + toSearch({ ...applied, page: page + 1 }, query)}
            replace
            scroll={false}
            className="self-center border-2 border-white px-8 py-3 font-button tracking-widest uppercase focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            Ver más
          </Link>
        )}
      </Filters>
    </>
  )
}

/** A search without results leads to the two sections (spec 002, HU-4). */
function NoMatches() {
  const button =
    'border-2 border-white px-8 py-3 font-button tracking-widest uppercase focus-visible:outline-2 focus-visible:outline-offset-4'

  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center">
      <p role="status">{NO_MATCH_MESSAGE}</p>
      <div className="flex gap-3">
        <Link href="/hombre" className={button}>
          Hombre
        </Link>
        <Link href="/mujer" className={button}>
          Mujer
        </Link>
      </div>
    </div>
  )
}
