import { describe, expect, test } from 'vitest'
import { changeFilters, parseFilters, parsePage, parseQuery, toProductFilters, toSearch } from './catalog-params'

describe('parsePage', () => {
  test.each([
    [undefined, 1],
    ['2', 2],
    ['20', 20],
    ['21', 20],
    ['999999999999999999999', 20],
    ['0', 1],
    ['-3', 1],
    ['', 1],
    ['abc', 1],
    ['2.5', 1],
    [['3', '5'], 3],
  ])('reads %j as page %i', (value, expected) => {
    expect(parsePage(value)).toBe(expected)
  })
})

const none = {
  categories: [],
  sizes: [],
  colors: [],
  minPrice: null,
  maxPrice: null,
  sort: 'novedades' as const,
  page: 1,
}

describe('parseFilters', () => {
  test('reads nothing from an address without parameters', () => {
    expect(parseFilters({})).toEqual(none)
  })

  test('reads every parameter, repeated ones included', () => {
    const filters = parseFilters({
      categoria: 'accesorios',
      talla: ['M', 'Única', '30'],
      color: ['negro', 'verde-oliva'],
      precio_min: '50000',
      precio_max: '150000',
      orden: 'precio-desc',
      pagina: '2',
    })

    expect(filters).toEqual({
      categories: ['accesorios'],
      sizes: ['M', 'Única', '30'],
      colors: ['negro', 'verde-oliva'],
      minPrice: 50_000,
      maxPrice: 150_000,
      sort: 'precio-desc',
      page: 2,
    })
  })

  test.each([
    ['text with symbols', { categoria: "' OR 1=1", talla: '<script>', color: 'a b' }],
    ['prices that are not whole numbers', { precio_min: '-1', precio_max: '1.5' }],
    ['prices with letters or absurd length', { precio_min: 'abc', precio_max: '9999999999999999' }],
    ['an unknown order', { orden: 'barato' }],
    ['empty values', { categoria: '', talla: '', color: '', precio_min: '', orden: '' }],
  ])('ignores %s', (_case, params) => {
    expect(parseFilters(params)).toEqual(none)
  })

  test('counts a repeated value once', () => {
    expect(parseFilters({ color: ['negro', 'negro'] }).colors).toEqual(['negro'])
  })

  test('takes the first price and order when they come twice', () => {
    const filters = parseFilters({ precio_min: ['10', '20'], orden: ['precio-asc', 'precio-desc'] })

    expect(filters).toMatchObject({ minPrice: 10, sort: 'precio-asc' })
  })
})

describe('toSearch', () => {
  test('writes nothing when nothing is chosen', () => {
    expect(toSearch(none)).toBe('')
  })

  test('writes what is chosen, so that reading it back gives the same', () => {
    const filters = {
      ...none,
      categories: ['accesorios', 'camisetas-y-tops'],
      sizes: ['Única'],
      colors: ['negro'],
      minPrice: 0,
      maxPrice: 90_000,
      sort: 'precio-asc' as const,
      page: 3,
    }

    const search = toSearch(filters)

    expect(search).toBe(
      '?categoria=accesorios&categoria=camisetas-y-tops&talla=%C3%9Anica&color=negro&precio_min=0&precio_max=90000&orden=precio-asc&pagina=3',
    )
    const written = new URLSearchParams(search)
    const read = Object.fromEntries([...new Set(written.keys())].map((key) => [key, written.getAll(key)]))
    expect(parseFilters(read)).toEqual(filters)
  })
})

describe('changeFilters', () => {
  test('goes back to the first page on any change', () => {
    expect(changeFilters({ ...none, page: 3 }, { colors: ['negro'] })).toEqual({ ...none, colors: ['negro'] })
    expect(changeFilters({ ...none, page: 3 }, { sort: 'precio-asc' }).page).toBe(1)
  })
})

describe('toProductFilters', () => {
  test('turns pesos into cents and the order into the backend values', () => {
    const filters = { ...none, sizes: ['M'], minPrice: 50_000, maxPrice: 150_000, sort: 'precio-asc' as const }

    expect(toProductFilters(filters)).toEqual({
      category: [],
      size: ['M'],
      color: [],
      minPriceCents: 5_000_000,
      maxPriceCents: 15_000_000,
      sort: 'price_asc',
    })
  })

  test('sends no price nor order when they are not chosen', () => {
    expect(toProductFilters(none)).toEqual({ category: [], size: [], color: [] })
  })
})

describe('search text', () => {
  test.each([
    [undefined, ''],
    ['  gorra ', 'gorra'],
    [['uno', 'dos'], 'uno'],
    ['a'.repeat(150), 'a'.repeat(100)],
    ['😀'.repeat(101), '😀'.repeat(100)],
  ])('reads %j', (value, expected) => {
    expect(parseQuery(value)).toBe(expected)
  })

  test('goes first in the address, before filters and page', () => {
    expect(toSearch({ ...none, colors: ['negro'], page: 2 }, 'a&b')).toBe('?q=a%26b&color=negro&pagina=2')
    expect(toSearch(none, 'gorra')).toBe('?q=gorra')
  })
})
