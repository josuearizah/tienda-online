import { fireEvent, render, screen } from '@testing-library/react'
import { connection } from 'next/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProducts, type ProductsResult } from '@/lib/catalog-api'
import type { SearchParams } from '@/lib/catalog-params'
import { SearchResults } from './search-results'

const replace = vi.fn()

vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }))
vi.mock('@/lib/catalog-api', () => ({ fetchProducts: vi.fn() }))

function found(shown: number, total: number): ProductsResult {
  const items = Array.from({ length: shown }, (_, index) => ({
    slug: `gorra-${index}`,
    name: `Gorra ${index}`,
    priceCents: 4_990_000,
    imagePath: null,
    colorSlug: null,
    soldOut: false,
    isNew: false,
    colors: [],
  }))
  const filters = total
    ? { categories: [{ slug: 'accesorios', name: 'Accesorios' }], sizes: ['Única'], colors: [{ slug: 'negro', name: 'Negro' }] }
    : { categories: [], sizes: [], colors: [] }
  return { status: 'OK', total, items, filters }
}

async function renderResults(params: SearchParams) {
  render(await SearchResults({ searchParams: Promise.resolve(params) }))
}

beforeEach(() => {
  replace.mockReset()
  vi.mocked(connection).mockReset()
  vi.mocked(fetchProducts).mockReset()
})

describe('SearchResults', () => {
  test('searches the whole store for the text of the address and names it in the title', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(found(1, 1))

    await renderResults({ q: '  gorra ' })

    expect(fetchProducts).toHaveBeenCalledWith({ q: 'gorra', limit: 12, category: [], size: [], color: [] })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Resultados para «gorra»')
    expect(screen.getByRole('complementary', { name: 'Filtros' })).toBeInTheDocument()
  })

  test.each([[{}], [{ q: '   ' }]])('without text (%j) shows the whole store', async (params) => {
    vi.mocked(fetchProducts).mockResolvedValue(found(12, 24))

    await renderResults(params)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Toda la tienda')
    expect(fetchProducts).toHaveBeenCalledWith({ limit: 12, category: [], size: [], color: [] })
    expect(screen.getByRole('link', { name: 'Ver más' })).toHaveAttribute('href', '/buscar?pagina=2')
  })

  test('keeps the searched text in the category accesses', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(found(1, 1))

    await renderResults({ q: 'gorra' })

    expect(screen.getByRole('link', { name: 'Accesorios' })).toHaveAttribute('href', '/buscar?q=gorra&categoria=accesorios')
  })

  test('names the only chosen category when nothing was searched', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(found(1, 1))

    await renderResults({ categoria: 'accesorios' })

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Accesorios')
  })

  test('keeps what was searched in «Ver más», filters and order', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(found(12, 24))

    await renderResults({ q: 'gorra', talla: 'Única' })

    expect(screen.getByRole('link', { name: 'Ver más' })).toHaveAttribute(
      'href',
      '/buscar?q=gorra&talla=%C3%9Anica&pagina=2',
    )
    fireEvent.change(screen.getByRole('combobox', { name: 'Ordenar' }), { target: { value: 'precio-asc' } })
    expect(replace).toHaveBeenLastCalledWith('/buscar?q=gorra&talla=%C3%9Anica&orden=precio-asc', { scroll: false })
  })

  test('with no match, says so and leads to the sections, without filters', async () => {
    vi.mocked(fetchProducts).mockResolvedValue(found(0, 0))

    await renderResults({ q: '<script>alert(1)</script>' })

    expect(screen.getByRole('status')).toHaveTextContent('No encontramos prendas con ese nombre.')
    expect(screen.getByRole('link', { name: 'Hombre' })).toHaveAttribute('href', '/hombre')
    expect(screen.getByRole('link', { name: 'Mujer' })).toHaveAttribute('href', '/mujer')
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Filtrar por categoría' })).not.toBeInTheDocument()
    expect(screen.queryByText(/prendas?$/)).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('<script>alert(1)</script>')
    expect(document.querySelector('script')).toBeNull()
  })

  test('when only the filters leave nothing, offers to remove them instead', async () => {
    const options = found(1, 1)
    vi.mocked(fetchProducts).mockResolvedValue({ ...options, total: 0, items: [] } as ProductsResult)

    await renderResults({ q: 'gorra', color: 'negro' })

    expect(screen.getByText('No hay prendas con esos filtros.')).toBeInTheDocument()
    // The newest ones come from the whole store, not from what was searched.
    expect(fetchProducts).toHaveBeenLastCalledWith({ limit: 4 })
  })

  test('shows the temporary problem when the catalog fails', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'UNAVAILABLE', cause: 'network' })

    await renderResults({ q: 'gorra' })

    expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal.')
  })
})
