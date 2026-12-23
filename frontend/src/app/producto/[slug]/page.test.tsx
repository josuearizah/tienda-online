import { describe, expect, test, vi } from 'vitest'
import { fetchProduct } from '@/lib/catalog-api'
import { generateMetadata } from './page'

vi.mock('@/lib/catalog-api', () => ({ fetchProduct: vi.fn() }))

const props = { params: Promise.resolve({ slug: 'gorra-cumbre' }), searchParams: Promise.resolve({}) }

describe('/producto/[slug] title', () => {
  test('uses the product name', async () => {
    vi.mocked(fetchProduct).mockResolvedValue({ status: 'OK', product: { name: 'Gorra Cumbre' } as never })

    await expect(generateMetadata(props)).resolves.toEqual({ title: 'Gorra Cumbre — RG4L Urban' })
  })

  test('keeps the store title when there is no product to name', async () => {
    vi.mocked(fetchProduct).mockResolvedValue({ status: 'NOT_FOUND' })

    await expect(generateMetadata(props)).resolves.toEqual({})
  })
})
