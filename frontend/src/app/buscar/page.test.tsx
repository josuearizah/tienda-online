import { describe, expect, test, vi } from 'vitest'
import { generateMetadata } from './page'

vi.mock('@/components/catalog/search-results', () => ({ SearchResults: () => null }))

const metadata = (params: Record<string, string>) =>
  generateMetadata({ params: Promise.resolve({}), searchParams: Promise.resolve(params) })

describe('/buscar title', () => {
  test('names what was searched', async () => {
    await expect(metadata({ q: 'gorra' })).resolves.toEqual({ title: 'Resultados para «gorra» — RG4L Urban' })
  })

  test('without text is the whole store', async () => {
    await expect(metadata({})).resolves.toEqual({ title: 'Toda la tienda — RG4L Urban' })
  })
})
