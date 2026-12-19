// TEMPORARY: fails on purpose to check that CI blocks the merge (spec 001, T023). Never merge.
import { expect, test } from 'vitest'

test('fails on purpose', () => {
  expect(1).toBe(2)
})
