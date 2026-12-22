import { describe, expect, test } from 'vitest'
import { BRAND_NAME, SITE_DESCRIPTION, SITE_TITLE } from './copy'

describe('brand copy', () => {
  test('the visible name is RG4L Urban, in the page title and description', () => {
    expect(BRAND_NAME).toBe('RG4L Urban')
    expect(SITE_TITLE).toBe('RG4L Urban — tienda de demostración')
    expect(SITE_DESCRIPTION).toContain('RG4L Urban')
    expect(SITE_DESCRIPTION).toContain('no se hacen envíos ni cobros reales')
  })
})
