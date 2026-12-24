import { describe, expect, test } from 'vitest'
import {
  BRAND_NAME,
  BRAND_PHRASE,
  BRAND_PHRASE_ACCENT,
  HOME_BLOCKS,
  MARQUEE_WORDS,
  SITE_DESCRIPTION,
  SITE_TITLE,
} from './copy'

describe('home texts, provisional until the final ones (RF-019)', () => {
  test('keeps together the titles, the strip and the closing phrase', () => {
    expect(HOME_BLOCKS).toEqual({
      newest: 'Recién llegado',
      categories: 'Categorías',
      street: 'La calle',
      streetAccent: 'manda',
      warm: 'Pa’l frío',
    })
    expect(MARQUEE_WORDS).toEqual(['Calle', 'Música', 'Ciudad', 'Hombre', 'Mujer'])
    expect(`${BRAND_PHRASE} ${BRAND_PHRASE_ACCENT}`).toBe(
      'Ropa de calle para moverte por la ciudad a tu ritmo, con tu música y con tu estilo.',
    )
  })
})

describe('brand copy', () => {
  test('the visible name is RG4L Urban, in the page title and description', () => {
    expect(BRAND_NAME).toBe('RG4L Urban')
    expect(SITE_TITLE).toBe('RG4L Urban — tienda de demostración')
    expect(SITE_DESCRIPTION).toContain('RG4L Urban')
    expect(SITE_DESCRIPTION).toContain('no se hacen envíos ni cobros reales')
  })
})
