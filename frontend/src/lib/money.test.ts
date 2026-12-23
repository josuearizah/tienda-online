import { describe, expect, test } from 'vitest'
import { formatPrice } from './money'

describe('formatPrice', () => {
  test.each([
    [6_990_000, '$69.900'],
    [13_990_000, '$139.900'],
    [990_000, '$9.900'],
    [123_456_700, '$1.234.567'],
    [0, '$0'],
  ])('shows %i cents as %s', (cents, expected) => {
    expect(formatPrice(cents)).toBe(expected)
  })
})
