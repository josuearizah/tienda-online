import type { Metadata } from 'next'
import { Suspense } from 'react'
import { SearchResults } from '@/components/catalog/search-results'
import { parseQuery } from '@/lib/catalog-params'
import { BRAND_NAME, searchTitle } from '@/lib/copy'

export async function generateMetadata({ searchParams }: PageProps<'/buscar'>): Promise<Metadata> {
  return { title: `${searchTitle(parseQuery((await searchParams).q))} — ${BRAND_NAME}` }
}

export default function SearchPage({ searchParams }: PageProps<'/buscar'>) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:px-10">
      <Suspense fallback={<p className="py-8 text-center">Cargando…</p>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
