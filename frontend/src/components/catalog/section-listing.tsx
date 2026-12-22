import Link from 'next/link'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { fetchProducts, type ProductQuery } from '@/lib/catalog-api'
import { MAX_PAGE, PAGE_SIZE, parsePage, type SearchParams } from '@/lib/catalog-params'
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
 * The first `?pagina=` pages of the section, with «Ver más» while products remain. The link
 * replaces the history entry and keeps the scroll, so «atrás» leaves the listing (research.md, D10).
 */
export async function SectionProducts({ section, basePath, searchParams }: Props) {
  // The stock must be current: read at request time, never while the store is built (D9).
  await connection()
  const page = parsePage((await searchParams).pagina)
  const result = await fetchProducts({ section, limit: page * PAGE_SIZE })
  const hasMore = result.status === 'OK' && result.items.length < result.total && page < MAX_PAGE

  return (
    <>
      <ProductGrid result={result} />
      {hasMore && (
        <Link
          href={`${basePath}?pagina=${page + 1}`}
          replace
          scroll={false}
          className="self-center border-2 border-white px-8 py-3 font-button tracking-widest uppercase focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Ver más
        </Link>
      )}
    </>
  )
}
