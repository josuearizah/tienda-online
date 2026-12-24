import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { categoryHref, HOME_CATEGORIES } from './home-content'

describe('HOME_CATEGORIES', () => {
  test('holds the four categories of the catalog, in its order', () => {
    expect(HOME_CATEGORIES.map(({ slug, name }) => [slug, name])).toEqual([
      ['camisetas-y-tops', 'Camisetas y tops'],
      ['buzos-y-chaquetas', 'Buzos y chaquetas'],
      ['pantalones-y-shorts', 'Pantalones y shorts'],
      ['accesorios', 'Accesorios'],
    ])
  })

  test.each(HOME_CATEGORIES.map(({ photo }) => photo))('the photo %s is in public/', (photo) => {
    expect(existsSync(join(process.cwd(), 'public', photo))).toBe(true)
  })

  test('leads to the whole store filtered by the category', () => {
    expect(categoryHref('accesorios')).toBe('/buscar?categoria=accesorios')
  })
})
