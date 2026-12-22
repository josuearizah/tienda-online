import { describe, expect, test } from 'vitest'
import { parsePage } from './catalog-params'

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
