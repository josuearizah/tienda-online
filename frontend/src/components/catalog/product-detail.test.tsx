import { render, screen } from '@testing-library/react'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { fetchProduct, type Product } from '@/lib/catalog-api'
import { ProductDetail } from './product-detail'

vi.mock('next/server', () => ({ connection: vi.fn() }))
vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND')
  }),
}))
vi.mock('@/lib/catalog-api', () => ({ fetchProduct: vi.fn() }))

const color = (slug: string, name: string, available: boolean) => ({
  slug,
  name,
  imagePath: `/products/gorra-${slug}.webp`,
  sizes: [{ size: 'Única', available }],
})

const product: Product = {
  slug: 'gorra-cumbre',
  name: 'Gorra Cumbre',
  description: 'Gorra de seis paneles.',
  priceCents: 4_990_000,
  category: { slug: 'accesorios', name: 'Accesorios' },
  colors: [color('negro', 'Negro', false), color('beige', 'Beige', true)],
}

async function renderDetail(colorParam?: string) {
  render(
    await ProductDetail({
      params: Promise.resolve({ slug: 'gorra-cumbre' }),
      searchParams: Promise.resolve(colorParam ? { color: colorParam } : {}),
    }),
  )
}

beforeEach(() => {
  vi.mocked(connection).mockReset()
  vi.mocked(fetchProduct).mockReset()
  vi.mocked(fetchProduct).mockResolvedValue({ status: 'OK', product })
})

describe('ProductDetail', () => {
  test('shows name, price, category and description, read at request time', async () => {
    await renderDetail()

    expect(fetchProduct).toHaveBeenCalledWith('gorra-cumbre')
    expect(vi.mocked(connection).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(fetchProduct).mock.invocationCallOrder[0],
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Gorra Cumbre')
    expect(screen.getByText('$49.900')).toBeInTheDocument()
    expect(screen.getByText('Accesorios')).toBeInTheDocument()
    expect(screen.getByText('Gorra de seis paneles.')).toBeInTheDocument()
  })

  test.each([
    [undefined, 'Beige'],
    ['negro', 'Negro'],
    ['no-existe', 'Beige'],
  ])('with ?color=%s starts on %s', async (colorParam, expected) => {
    await renderDetail(colorParam)

    expect(screen.getByRole('radio', { name: expected })).toBeChecked()
  })

  test('shows the not found page for an unknown product', async () => {
    vi.mocked(fetchProduct).mockResolvedValue({ status: 'NOT_FOUND' })

    await expect(renderDetail()).rejects.toThrow('NEXT_NOT_FOUND')
    expect(notFound).toHaveBeenCalled()
  })

  test('shows the temporary problem when the catalog fails', async () => {
    vi.mocked(fetchProduct).mockResolvedValue({ status: 'UNAVAILABLE', cause: 'timeout' })

    await renderDetail()

    expect(screen.getByRole('status')).toHaveTextContent('Hay un problema temporal.')
  })
})
