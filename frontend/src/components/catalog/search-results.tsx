import { parseQuery, type SearchParams } from '@/lib/catalog-params'
import { searchTitle } from '@/lib/copy'
import { SectionProducts } from './section-listing'

/** Results of the header search: the whole store, listed like a section (RF-011). */
export async function SearchResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = parseQuery((await searchParams).q)

  return (
    <>
      <h1 className="text-center font-graffiti text-3xl break-words md:text-4xl">{searchTitle(query)}</h1>
      {await SectionProducts({ basePath: '/buscar', searchParams, query })}
    </>
  )
}
