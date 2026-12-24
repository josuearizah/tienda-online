import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { categoryHref, HOME_CATEGORIES, STREET_SLUGS } from './home-content'

const catalog = readFileSync(
  join(process.cwd(), '../backend/src/main/resources/db/migration/V3__demo_catalog.sql'),
  'utf8',
)

/** The section of a product in the demo catalog. */
const sectionOf = (slug: string) =>
  catalog.match(new RegExp(`\\('${slug}', .*'(MEN|WOMEN|UNISEX)', TIMESTAMPTZ`))?.[1]

describe('STREET_SLUGS', () => {
  test('are 6 different products of the catalog: 3 for women and 3 for men', () => {
    expect(new Set(STREET_SLUGS).size).toBe(6)
    expect(STREET_SLUGS.map(sectionOf)).toEqual(['WOMEN', 'WOMEN', 'WOMEN', 'MEN', 'MEN', 'MEN'])
  })
})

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
