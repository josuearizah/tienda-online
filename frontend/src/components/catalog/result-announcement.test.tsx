import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { parseFilters, type SearchParams } from '@/lib/catalog-params'
import { ResultAnnouncement } from './result-announcement'

const announcement = (total: number, params: SearchParams = {}) => (
  <ResultAnnouncement total={total} filters={parseFilters(params)} />
)

const says = (text: string) => screen.findByText(text, { selector: '[role="status"]' })

describe('ResultAnnouncement', () => {
  test('says nothing on arriving', () => {
    render(announcement(18))

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  test('says how many are left after filtering, also when the number repeats', async () => {
    const { rerender } = render(announcement(18))

    rerender(announcement(6, { categoria: 'accesorios' }))
    expect(await says('6 prendas')).toBeInTheDocument()

    rerender(announcement(6, { color: 'negro' }))
    // Emptied first, so that the same words are read again.
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(await says('6 prendas')).toBeInTheDocument()
  })

  test.each([
    ['precio-asc', '18 prendas, ordenadas por precio: menor a mayor'],
    ['precio-desc', '18 prendas, ordenadas por precio: mayor a menor'],
  ])('names the order %s', async (orden, text) => {
    const { rerender } = render(announcement(18))

    rerender(announcement(18, { orden }))

    expect(await says(text)).toBeInTheDocument()
  })

  test('names the order when going back to the newest first', async () => {
    const { rerender } = render(announcement(18, { orden: 'precio-asc' }))

    rerender(announcement(18))

    expect(await says('18 prendas, ordenadas por novedades')).toBeInTheDocument()
  })

  test('uses the singular', async () => {
    const { rerender } = render(announcement(18))

    rerender(announcement(1, { color: 'negro' }))

    expect(await says('1 prenda')).toBeInTheDocument()
  })

  test('«Ver más» is neither filtering nor ordering', async () => {
    const { rerender } = render(announcement(18))

    rerender(announcement(18, { pagina: '2' }))
    await new Promise((resolve) => setTimeout(resolve, 200))

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })
})
