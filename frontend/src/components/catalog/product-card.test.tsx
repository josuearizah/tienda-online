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
}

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
