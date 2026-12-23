import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import type { ProductSummary } from '@/lib/catalog-api'
import { ProductCard } from './product-card'

const product: ProductSummary = {
  slug: 'gorra-cumbre',
  name: 'Gorra Cumbre',
  priceCents: 4_990_000,
  imagePath: '/products/gorra-cumbre-negro.webp',
  colorSlug: 'negro',
  soldOut: false,
  isNew: false,
  colors: [],
}

const twoColors: ProductSummary = {
  ...product,
  colors: [
    { slug: 'negro', name: 'Negro', imagePath: '/products/gorra-cumbre-negro.webp', soldOut: false },
    { slug: 'beige', name: 'Beige', imagePath: '/products/gorra-cumbre-beige.webp', soldOut: true },
  ],
}

const photo = () => screen.getByRole('img', { name: 'Foto de Gorra Cumbre' })

describe('ProductCard colors and marks', () => {
  test('offers each color as an option outside the link, with the shown one chosen', () => {
    render(<ProductCard product={twoColors} />)

    expect(screen.getByRole('group', { name: 'Color de Gorra Cumbre' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Negro' })).toBeChecked()
    expect(screen.getByRole('link')).not.toContainElement(screen.getByRole('radio', { name: 'Beige' }))
  })

  test('changes photo, «Agotado» and link when another color is chosen', () => {
    render(<ProductCard product={twoColors} />)

    fireEvent.click(screen.getByRole('radio', { name: 'Beige' }))

    expect(photo()).toHaveAttribute('src', expect.stringContaining('gorra-cumbre-beige.webp'))
    expect(screen.getByRole('link')).toHaveTextContent('Agotado')
    expect(screen.getByRole('link')).toHaveAttribute('href', '/producto/gorra-cumbre?color=beige')
  })

  test('goes back to the color of the listing when the filters change it', () => {
    const { rerender } = render(<ProductCard product={twoColors} />)
    fireEvent.click(screen.getByRole('radio', { name: 'Beige' }))

    rerender(<ProductCard product={{ ...twoColors, colorSlug: 'beige', soldOut: true }} />)
    rerender(<ProductCard product={twoColors} />)

    expect(screen.getByRole('radio', { name: 'Negro' })).toBeChecked()
  })

  test('has a touch area of 44 px for each color', () => {
    render(<ProductCard product={twoColors} />)

    expect(screen.getByRole('radio', { name: 'Negro' }).closest('label')).toHaveClass('size-11')
  })

  test('draws the keyboard focus only around the circle, not also around its touch area', () => {
    render(<ProductCard product={twoColors} />)

    expect(screen.getByRole('radio', { name: 'Negro' })).toHaveClass('focus-visible:outline-hidden')
  })

  test('adds the second color as a decorative photo, only where there is a pointer', () => {
    const { container } = render(<ProductCard product={twoColors} />)

    const second = container.querySelector('img[alt=""]')
    expect(second).toHaveAttribute('src', expect.stringContaining('gorra-cumbre-beige.webp'))
    expect(second).toHaveClass('hidden', '[@media(hover:hover)]:block', 'opacity-0')
  })

  test('has no second photo with a single color', () => {
    const { container } = render(<ProductCard product={{ ...twoColors, colors: [twoColors.colors[0]] }} />)

    expect(container.querySelector('img[alt=""]')).toBeNull()
  })

  test('marks the new products with «Nuevo», and only them', () => {
    const { rerender } = render(<ProductCard product={{ ...product, isNew: true }} />)
    expect(screen.getByRole('link')).toHaveTextContent('Nuevo')

    rerender(<ProductCard product={product} />)
    expect(screen.queryByText('Nuevo')).not.toBeInTheDocument()
  })
})

describe('ProductCard', () => {
  test('shows photo, name and price, linking to the product page', () => {
    render(<ProductCard product={product} />)

    expect(screen.getByRole('link')).toHaveAttribute('href', '/producto/gorra-cumbre')
    expect(screen.getByRole('img', { name: 'Foto de Gorra Cumbre' })).toHaveAttribute(
      'src',
      expect.stringContaining('gorra-cumbre-negro.webp'),
    )
    expect(screen.getByText('Gorra Cumbre')).toBeInTheDocument()
    expect(screen.getByText('$49.900')).toBeInTheDocument()
    expect(screen.queryByText('Agotado')).not.toBeInTheDocument()
  })

  test('says «Agotado» with text when the product is sold out', () => {
    render(<ProductCard product={{ ...product, soldOut: true }} />)

    expect(screen.getByRole('link')).toHaveTextContent('Agotado')
  })

  test('shows a placeholder with alternative text when there is no photo', () => {
    render(<ProductCard product={{ ...product, imagePath: null }} />)

    expect(screen.getByRole('img', { name: 'Foto no disponible de Gorra Cumbre' })).toHaveTextContent('Sin foto')
  })

  test('shows the same placeholder when the photo does not load', () => {
    render(<ProductCard product={product} />)

    fireEvent.error(screen.getByRole('img', { name: 'Foto de Gorra Cumbre' }))

    expect(screen.getByRole('img', { name: 'Foto no disponible de Gorra Cumbre' })).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/producto/gorra-cumbre')
  })
})
