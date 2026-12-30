import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProducts, type ProductSummary } from '@/lib/catalog-api'
import { RelatedProducts } from './related-products'

vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('@/lib/catalog-api', () => ({ fetchProducts: vi.fn() }))
vi.mock('./product-card', () => ({
  ProductCard: ({ product }: { product: ProductSummary }) => <a href={`/producto/${product.slug}`}>{product.name}</a>,
}))

const garment = (slug: string) => ({ slug, name: slug }) as ProductSummary

const found = (...slugs: string[]) =>
  vi.mocked(fetchProducts).mockResolvedValue({
    status: 'OK',
    total: slugs.length,
    items: slugs.map(garment),
    filters: { categories: [], sizes: [], colors: [] },
  })

async function renderRelated(section: 'men' | 'women' | 'unisex' = 'women') {
  return render(await RelatedProducts({ slug: 'actual', category: 'accesorios', section }))
}

const shown = () => screen.queryAllByRole('link').map((link) => link.textContent)

beforeEach(() => {
  vi.mocked(fetchProducts).mockReset()
  found('actual', 'uno', 'dos', 'tres', 'cuatro')
})

describe('RelatedProducts', () => {
  test.each([
    ['men', { section: 'men' }],
    ['women', { section: 'women' }],
    ['unisex', {}],
  ] as const)('asks for one more of the category for a %s garment', async (section, narrowed) => {
    await renderRelated(section)

    expect(fetchProducts).toHaveBeenCalledWith({ category: ['accesorios'], limit: 5, ...narrowed })
  })

  test('shows them under their title, without the one in sight', async () => {
    await renderRelated()

    expect(screen.getByRole('region', { name: 'También te puede gustar' })).toBeInTheDocument()
    expect(shown()).toEqual(['uno', 'dos', 'tres', 'cuatro'])
  })

  test('shows four at most when the one in sight is not among them', async () => {
    found('uno', 'dos', 'tres', 'cuatro', 'cinco')

    await renderRelated()

    expect(shown()).toEqual(['uno', 'dos', 'tres', 'cuatro'])
  })

  test('is not shown without other garments', async () => {
    found('actual')

    const { container } = await renderRelated()

    expect(container).toBeEmptyDOMElement()
  })

  test('says there is a temporary problem when the catalog fails, like the home blocks', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'UNAVAILABLE', cause: 'timeout' })

    await renderRelated()

    expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal.')
  })
})
