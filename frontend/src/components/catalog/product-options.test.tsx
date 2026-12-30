import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { ProductColor } from '@/lib/catalog-api'
import { ProductOptions } from './product-options'

const color = (slug: string, name: string, sizes: [string, boolean][]): ProductColor => ({
  slug,
  name,
  imagePath: `/products/camiseta-${slug}.webp`,
  sizes: sizes.map(([size, available]) => ({ size, available })),
})

const COLORS = [
  color('negro', 'Negro', [['S', true], ['M', true], ['L', false]]),
  color('gris', 'Gris', [['S', false], ['M', true], ['L', false]]),
  color('blanco', 'Blanco', [['S', false], ['M', false], ['L', false]]),
]

function renderOptions(initialColor = 'negro') {
  render(
    <ProductOptions slug="camiseta" name="Camiseta" colors={COLORS} initialColor={initialColor}>
      <h1>Camiseta</h1>
    </ProductOptions>,
  )
}

const colorRadio = (name: string) => within(screen.getByRole('group', { name: /^Color/ })).getByRole('radio', { name })
const sizeRadio = (name: string) => within(screen.getByRole('group', { name: 'Talla' })).getByRole('radio', { name })
const photo = () => screen.getByRole('img', { name: 'Foto de Camiseta' })

beforeEach(() => {
  vi.spyOn(window.history, 'replaceState')
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ProductOptions', () => {
  test('starts with the given color and no size chosen', () => {
    renderOptions('gris')

    expect(colorRadio('Gris')).toBeChecked()
    expect(photo()).toHaveAttribute('src', expect.stringContaining('camiseta-gris'))
    expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(1)
  })

  test('only the drawing shows the keyboard focus, not the control over it too', () => {
    renderOptions('gris')

    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toHaveClass('focus-visible:outline-hidden')
    }
  })

  test('changing the color changes the photo and the address, without a new history entry', () => {
    const entries = window.history.length
    renderOptions()

    fireEvent.click(colorRadio('Gris'))

    expect(photo()).toHaveAttribute('src', expect.stringContaining('camiseta-gris'))
    expect(window.history.replaceState).toHaveBeenLastCalledWith(null, '', '/producto/camiseta?color=gris')
    expect(window.history.length).toBe(entries)
  })

  test('marks sold out sizes with text and does not let them be chosen', () => {
    renderOptions()

    expect(sizeRadio('L, agotada')).toBeDisabled()
    expect(sizeRadio('M')).toBeEnabled()
    expect(screen.getByText('Uy, la L voló: está agotada.')).toBeInTheDocument()
  })

  test('lists several sold out sizes plainly', () => {
    renderOptions('gris')

    expect(screen.getByText('Agotadas: S y L.')).toBeInTheDocument()
  })

  test('says when a whole color is sold out', () => {
    renderOptions('blanco')

    expect(screen.getByText('Color agotado.')).toBeInTheDocument()
  })

  test('keeps the chosen size when the new color has it in stock', () => {
    renderOptions()
    fireEvent.click(sizeRadio('M'))

    fireEvent.click(colorRadio('Gris'))

    expect(sizeRadio('M')).toBeChecked()
  })

  test('forgets the chosen size when it is sold out in the new color', () => {
    renderOptions()
    fireEvent.click(sizeRadio('S'))

    fireEvent.click(colorRadio('Gris'))
    fireEvent.click(colorRadio('Negro'))

    expect(sizeRadio('S')).not.toBeChecked()
  })
})
