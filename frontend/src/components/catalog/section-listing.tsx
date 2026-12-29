import Link from 'next/link'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { fetchProducts, type ProductQuery, type ProductsResult } from '@/lib/catalog-api'
import {
  changeFilters,
  type Filters as Applied,
  MAX_PAGE,
  PAGE_SIZE,
  parseFilters,
  type SearchParams,
  toProductFilters,
  toSearch,
} from '@/lib/catalog-params'
import { INVALID_PRICE_MESSAGE, NO_MATCH_MESSAGE } from '@/lib/copy'
import { HOME_CATEGORIES } from '@/lib/home-content'
import { CategoryRow } from './category-row'
import { Filters } from './filters'
import { ResultAnnouncement } from './result-announcement'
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
      <Suspense
        fallback={
          <>
            <Title basePath={props.basePath}>{title}</Title>
            <p className="py-8 text-center">Cargando…</p>
          </>
        }
      >
        <SectionProducts title={title} {...props} />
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
  title,
  section,
  basePath,
  searchParams,
  query,
}: Omit<Props, 'section'> & { title: string; section?: Props['section']; query?: string }) {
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

  // With one category chosen and nothing searched, the listing takes its name (RF-009).
  const only = applied.categories.length === 1 ? applied.categories[0] : undefined
  const heading = (!query && HOME_CATEGORIES.find((category) => category.slug === only)?.name) || title

  if (result.status === 'UNAVAILABLE') {
    return (
      <>
        <Title basePath={basePath}>{heading}</Title>
        <ProductGrid result={result} />
      </>
    )
  }

  // The options come from what the search found, so none means that nothing has that name.
  if (query && result.filters.categories.length === 0) {
    return (
      <>
        <Title basePath={basePath}>{heading}</Title>
        <NoMatches />
      </>
    )
  }

  const marked =
    applied.categories.length + applied.sizes.length + applied.colors.length > 0 ||
    applied.minPrice !== null ||
    applied.maxPrice !== null
  const newest = result.total === 0 && marked ? await fetchProducts({ ...(section && { section }), limit: 4 }) : null

  const hasMore = result.items.length < result.total && page < MAX_PAGE
  return (
    <>
      <ResultAnnouncement total={result.total} filters={applied} query={query} />
      <div className="flex flex-col items-center gap-3">
        <Title basePath={basePath}>{heading}</Title>
        <p className="text-sm text-muted-foreground">
          {result.total} {result.total === 1 ? 'prenda' : 'prendas'}
        </p>
      </div>
      <CategoryAccesses basePath={basePath} filters={applied} query={query} />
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
        empty={newest?.status === 'OK' && newest.items.length > 0 && <Newest result={newest} />}
      >
        <ProductGrid result={result} linkWithColor={applied.colors.length + applied.sizes.length > 0} />
        {result.total > 0 && (
          <p className="text-center text-sm text-muted-foreground">{`Viendo ${result.items.length} de ${result.total}`}</p>
        )}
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

function Title({ basePath, children }: { basePath: string; children: string }) {
  // A searched text makes a longer title than a section or a category.
  const size = basePath === '/buscar' ? 'text-3xl md:text-4xl' : 'text-4xl md:text-5xl'
  return <h1 className={`text-center font-graffiti break-words ${size}`}>{children}</h1>
}

/**
 * «Todo» and one access per category, over the same listing (RF-012). Color, price, order and the
 * searched text stay; sizes go, because they change with the category. Like any filter, it replaces
 * the history entry, so «atrás» leaves the listing.
 */
function CategoryAccesses({ basePath, filters, query }: { basePath: string; filters: Applied; query?: string }) {
  const { categories } = filters
  const accesses = [{ slug: null, name: 'Todo' }, ...HOME_CATEGORIES]

  return (
    <nav aria-label="Filtrar por categoría">
      <CategoryRow chosen={categories.join()}>
        {accesses.map(({ slug, name }) => {
          const chosen = slug === null ? categories.length === 0 : categories.length === 1 && categories[0] === slug
          const next = changeFilters(filters, { categories: slug === null ? [] : [slug], sizes: [] })
          return (
            <li key={name} className="shrink-0">
              <Link
                href={basePath + toSearch(next, query)}
                replace
                scroll={false}
                aria-current={chosen ? 'page' : undefined}
                className={`flex min-h-11 items-center border-2 border-white px-4 text-[13px] font-extrabold uppercase hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 ${chosen ? 'bg-white text-black' : ''}`}
              >
                {name}
              </Link>
            </li>
          )
        })}
      </CategoryRow>
    </nav>
  )
}

/** What to look at when the filters leave nothing (RF-012). */
function Newest({ result }: { result: ProductsResult }) {
  return (
    <section aria-labelledby="newest-title" className="flex flex-col gap-4">
      <h2 id="newest-title" className="text-center font-display text-3xl">
        Lo más nuevo
      </h2>
      <ProductGrid result={result} />
    </section>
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
