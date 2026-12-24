import { render, screen, within } from '@testing-library/react'
import { connection } from 'next/server'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProducts, type ProductSummary } from '@/lib/catalog-api'
import { STREET_SLUGS } from '@/lib/home-content'
import { StreetBlock } from './street-block'

vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('@/lib/catalog-api', () => ({ fetchProducts: vi.fn() }))

const item = (slug: string): ProductSummary => ({
  slug,
  name: slug,
  priceCents: 4_990_000,
  imagePath: null,
  colorSlug: null,
  soldOut: false,
  isNew: false,
  colors: [],
})

const filters = { categories: [], sizes: [], colors: [] }

const answer = (slugs: string[]) =>
  vi.mocked(fetchProducts).mockResolvedValue({ status: 'OK', total: slugs.length, items: slugs.map(item), filters })

beforeEach(() => {
  vi.mocked(connection).mockReset()
  vi.mocked(fetchProducts).mockReset()
})

describe('StreetBlock', () => {
  test('asks for the six chosen products and shows them in the chosen order', async () => {
    answer([...STREET_SLUGS].reverse())

    render(await StreetBlock())

    expect(fetchProducts).toHaveBeenCalledWith({ slug: STREET_SLUGS, limit: 6 })
    const region = within(screen.getByRole('region', { name: 'La calle manda' }))
    expect(region.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(
      STREET_SLUGS.map((slug) => `/producto/${slug}`),
    )
    expect(region.getByText('manda')).toHaveClass('text-accent-red')
  })

  test('shows the others when one is gone, and nothing when there are none', async () => {
    answer(STREET_SLUGS.slice(0, 2))
    const { container, unmount } = render(await StreetBlock())
    expect(container.querySelectorAll('a')).toHaveLength(2)
    unmount()

    answer([])
    expect(render(await StreetBlock()).container).toBeEmptyDOMElement()
  })

  test('says there is a temporary problem when the catalog does not answer', async () => {
    vi.mocked(fetchProducts).mockResolvedValue({ status: 'UNAVAILABLE', cause: 'network' })

    render(await StreetBlock())

    expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal.')
  })
})
