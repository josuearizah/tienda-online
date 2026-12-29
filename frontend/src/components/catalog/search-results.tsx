import { parseQuery, type SearchParams } from '@/lib/catalog-params'
import { searchTitle } from '@/lib/copy'
import { SectionProducts } from './section-listing'

/** Results of the header search: the whole store, listed like a section (RF-011). */
export async function SearchResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = parseQuery((await searchParams).q)

  return SectionProducts({ title: searchTitle(query), basePath: '/buscar', searchParams, query })
}
