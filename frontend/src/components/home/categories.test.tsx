import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { Categories } from './categories'

const region = () => within(screen.getByRole('region', { name: 'Categorías' }))

describe('Categories', () => {
  test('leads to each of the four categories, with its photo', () => {
    const { container } = render(<Categories />)

    expect(region().getAllByRole('link')).toHaveLength(4)
    expect(region().getByRole('link', { name: 'Accesorios' })).toHaveAttribute('href', '/buscar?categoria=accesorios')
    expect(container.querySelectorAll('img[alt=""]')).toHaveLength(4)
  })

  test('puts a marker with a description where a photo does not load', () => {
    const { container } = render(<Categories />)

    fireEvent.error(container.querySelector('img')!)

    expect(screen.getByRole('img', { name: 'No se pudo cargar la foto de Camisetas y tops' })).toBeInTheDocument()
  })
})
