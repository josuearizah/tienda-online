import { render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import Home from './page'

vi.mock('@/components/catalog/newest-products', () => ({
  NewestProducts: () => <p>productos nuevos</p>,
}))

describe('home page', () => {
  test('shows the headline and the access to both sections', () => {
    render(<Home />)

    expect(screen.getByRole('heading', { level: 1, name: 'Lo más nuevo, parce' })).toBeInTheDocument()
    const main = within(screen.getByRole('main'))
    expect(main.getByRole('link', { name: 'Hombre' })).toHaveAttribute('href', '/hombre')
    expect(main.getByRole('link', { name: 'Mujer' })).toHaveAttribute('href', '/mujer')
  })

  test('shows the newest products, under their own heading', () => {
    render(<Home />)

    expect(screen.getByRole('heading', { level: 2, name: 'Productos nuevos' })).toBeInTheDocument()
    expect(screen.getByText('productos nuevos')).toBeInTheDocument()
  })

  test('no longer shows the system status, which moved to /estado', () => {
    render(<Home />)

    expect(screen.queryByRole('button', { name: 'Volver a comprobar' })).not.toBeInTheDocument()
  })
})
