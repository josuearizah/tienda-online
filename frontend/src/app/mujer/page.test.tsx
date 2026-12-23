import { describe, expect, test } from 'vitest'
import WomenPage, { metadata } from './page'

describe('/mujer', () => {
  test('lists the women section under its own title', () => {
    const searchParams = Promise.resolve({})

    const page = WomenPage({ params: Promise.resolve({}), searchParams })

    expect(page.props).toEqual({ title: 'Mujer', section: 'women', basePath: '/mujer', searchParams })
    expect(metadata.title).toBe('Mujer — RG4L Urban')
  })
})
