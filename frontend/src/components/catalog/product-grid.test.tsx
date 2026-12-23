import { render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { ProductGrid } from './product-grid'

const item = (slug: string) => ({
  slug,
  name: slug,
  priceCents: 4_990_000,
  imagePath: null,
  colorSlug: null,
  soldOut: false,
  isNew: false,
  colors: [],
})

const filters = { categories: [], sizes: [], colors: [] }

describe('ProductGrid', () => {
  test('links each card in its shown color when the list is filtered by color or size', () => {
    const inBlack = { ...item('uno'), colorSlug: 'negro' }

    render(<ProductGrid result={{ status: 'OK', total: 1, items: [inBlack], filters }} linkWithColor />)

    expect(screen.getByRole('link')).toHaveAttribute('href', '/producto/uno?color=negro')
  })

  test('lists one card per product, in the order received', () => {
    render(<ProductGrid result={{ status: 'OK', total: 2, items: [item('uno'), item('dos')], filters }} />)

    const links = within(screen.getByRole('list')).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/producto/uno', '/producto/dos'])
  })

  test('says so when there are no products', () => {
    render(<ProductGrid result={{ status: 'OK', total: 0, items: [], filters }} />)

    expect(screen.getByRole('status')).toHaveTextContent('Todavía no hay productos aquí.')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  test('shows a temporary problem in Spanish, without technical details', () => {
    render(<ProductGrid result={{ status: 'UNAVAILABLE', cause: 'http-503' }} />)

    const message = screen.getByRole('status')
    expect(message).toHaveTextContent('Hay un problema temporal. Inténtalo de nuevo en unos minutos.')
    expect(message).not.toHaveTextContent('503')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
