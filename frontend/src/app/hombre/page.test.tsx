import { describe, expect, test } from 'vitest'
import MenPage, { metadata } from './page'

describe('/hombre', () => {
  test('lists the men section under its own title', () => {
    const searchParams = Promise.resolve({})

    const page = MenPage({ params: Promise.resolve({}), searchParams })

    expect(page.props).toEqual({ title: 'Hombre', section: 'men', basePath: '/hombre', searchParams })
    expect(metadata.title).toBe('Hombre — RG4L Urban')
  })
})
