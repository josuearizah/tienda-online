import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import NotFound from './not-found'

describe('NotFound page', () => {
  test('tells the visitor in Spanish that the page does not exist', () => {
    render(<NotFound />)

    expect(screen.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeInTheDocument()
  })

  test('links back to the home page', () => {
    render(<NotFound />)

    expect(screen.getByRole('link', { name: 'Volver a la portada' })).toHaveAttribute('href', '/')
  })
})
