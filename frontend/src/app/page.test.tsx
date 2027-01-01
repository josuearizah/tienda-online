import { render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import Home from './page'

vi.mock('@/components/home/product-block', () => ({
  ProductBlock: ({ title, query, href }: { title: string; query: object; href: string }) => (
    <p>{`${title} ${JSON.stringify(query)} ${href}`}</p>
  ),
}))

vi.mock('@/components/home/street-block', () => ({
  StreetBlock: () => <p>La calle manda</p>,
}))

describe('home page', () => {
  test('shows the headline and the access to both sections', () => {
    render(<Home />)

    expect(screen.getByRole('heading', { level: 1, name: 'Lo más nuevo, parce' })).toBeInTheDocument()
    const main = within(screen.getByRole('main'))
    expect(main.getByRole('link', { name: 'Hombre' })).toHaveAttribute('href', '/hombre')
    expect(main.getByRole('link', { name: 'Mujer' })).toHaveAttribute('href', '/mujer')
  })

  test('asks for the 8 newest and the 4 newest to keep warm, each with its access', () => {
    render(<Home />)

    expect(screen.getByText('Recién llegado {"limit":8} /buscar')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Pa’l frío {"category":["buzos-y-chaquetas"],"limit":4} /buscar?categoria=buzos-y-chaquetas',
      ),
    ).toBeInTheDocument()
  })

  test('puts the categories between both and closes with the brand phrase', () => {
    render(<Home />)

    const text = screen.getByRole('main').textContent!
    const places = ['Recién llegado', 'Categorías', 'La calle manda', 'Pa’l frío', 'Ropa de calle'].map((part) =>
      text.indexOf(part),
    )
    expect(places).toEqual([...places].sort((a, b) => a - b))
    expect(text).toContain('con tu música y con tu estilo.')
    for (const word of ['tu', 'estilo.']) {
      expect(screen.getAllByText(word).at(-1)).toHaveClass('text-accent-red')
    }
  })

  test('no longer shows the system status, which moved to /estado', () => {
    render(<Home />)

    expect(screen.queryByRole('button', { name: 'Volver a comprobar' })).not.toBeInTheDocument()
  })
})
