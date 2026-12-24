import { fireEvent, render, screen, within } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import { parseFilters, type SearchParams } from '@/lib/catalog-params'
import { Filters } from './filters'

vi.mock('next/navigation', () => ({ useRouter: vi.fn() }))

const replace = vi.fn()

const options = {
  categories: [
    { slug: 'camisetas-y-tops', name: 'Camisetas y tops' },
    { slug: 'accesorios', name: 'Accesorios' },
  ],
  sizes: ['M', 'L'],
  colors: [{ slug: 'negro', name: 'Negro' }],
}

beforeEach(() => {
  replace.mockReset()
  vi.mocked(useRouter).mockReturnValue({ replace } as unknown as ReturnType<typeof useRouter>)
})

function renderFilters(params: SearchParams = {}, total = 5) {
  render(
    <Filters options={options} filters={parseFilters(params)} basePath="/hombre" total={total}>
      <p>productos</p>
    </Filters>,
  )
}

/** The same listing once the address has changed, as when the new list arrives. */
function listing(params: SearchParams) {
  return (
    <Filters options={options} filters={parseFilters(params)} basePath="/hombre" total={5}>
      <p>productos</p>
    </Filters>
  )
}

describe('Filters while the list is still loading', () => {
  const maximum = () => column().getByRole('textbox', { name: 'Precio máximo' })

  test('keeps the price being typed when the list of the previous mark arrives', () => {
    const { rerender } = render(listing({}))
    fireEvent.click(column().getByRole('checkbox', { name: 'Negro' }))
    fireEvent.change(maximum(), { target: { value: '150000' } })

    rerender(listing({ color: 'negro' }))

    expect(maximum()).toHaveValue('150000')
    fireEvent.keyDown(maximum(), { key: 'Enter' })
    goesTo('/hombre?color=negro&precio_max=150000')
  })

  test('follows the price of the address when nothing was being typed', () => {
    const { rerender } = render(listing({ precio_max: '90000' }))

    rerender(listing({}))

    expect(maximum()).toHaveValue('')
  })
})

/** The column of wide screens, where every change applies at once. */
const column = () => within(screen.getByRole('complementary', { name: 'Filtros' }))

/** The panel of phones, where changes wait for «Ver resultados». */
function openPanel() {
  fireEvent.click(screen.getByRole('button', { name: /^Filtrar/ }))
  return within(screen.getByRole('dialog', { name: 'Filtrar' }))
}

const goesTo = (address: string) => expect(replace).toHaveBeenLastCalledWith(address, { scroll: false })

describe('Filters on wide screens', () => {
  test('shows the options and marks what the address asks for', () => {
    renderFilters({ talla: 'M', precio_max: '90000' })

    expect(column().getByRole('checkbox', { name: 'Camisetas y tops' })).not.toBeChecked()
    expect(column().getByRole('checkbox', { name: 'M' })).toBeChecked()
    expect(column().getByRole('checkbox', { name: 'Negro' })).not.toBeChecked()
    expect(column().getByRole('textbox', { name: 'Precio máximo' })).toHaveValue('90000')
    expect(screen.getByText('productos')).toBeInTheDocument()
  })

  test('applies each mark at once, replacing the address and going back to page 1', () => {
    renderFilters({ pagina: '3' })

    fireEvent.click(column().getByRole('checkbox', { name: 'Negro' }))
    goesTo('/hombre?color=negro')
    expect(column().getByRole('checkbox', { name: 'Negro' })).toBeChecked()

    fireEvent.click(column().getByRole('checkbox', { name: 'M' }))
    goesTo('/hombre?talla=M&color=negro')
  })

  test.each(['blur', 'Enter'])('applies the price on %s, accepting thousand separators', (how) => {
    renderFilters()
    const maximum = column().getByRole('textbox', { name: 'Precio máximo' })

    fireEvent.change(maximum, { target: { value: '$ 150.000' } })
    expect(replace).not.toHaveBeenCalled()
    if (how === 'blur') fireEvent.blur(maximum)
    else fireEvent.keyDown(maximum, { key: 'Enter' })

    goesTo('/hombre?precio_max=150000')
  })

  test.each([
    ['abc', ''],
    ['90000', '10000'],
  ])('warns about the price range %j to %j and does not apply it', (minimum, maximum) => {
    renderFilters()

    fireEvent.change(column().getByRole('textbox', { name: 'Precio mínimo' }), { target: { value: minimum } })
    const last = column().getByRole('textbox', { name: 'Precio máximo' })
    fireEvent.change(last, { target: { value: maximum } })
    fireEvent.blur(last)

    expect(column().getByRole('alert')).toHaveTextContent('Revisa el rango de precios.')
    expect(replace).not.toHaveBeenCalled()
  })

  test('leaving a price field unchanged does not reload the list', () => {
    renderFilters({ precio_min: '1000' })

    fireEvent.blur(column().getByRole('textbox', { name: 'Precio mínimo' }))

    expect(replace).not.toHaveBeenCalled()
  })
})

describe('Filters on phones', () => {
  test('waits for «Ver resultados» to apply what was marked', () => {
    renderFilters()
    const panel = openPanel()

    fireEvent.click(panel.getByRole('checkbox', { name: 'Accesorios' }))
    fireEvent.click(panel.getByRole('checkbox', { name: 'L' }))
    fireEvent.change(panel.getByRole('textbox', { name: 'Precio máximo' }), { target: { value: '90000' } })
    expect(replace).not.toHaveBeenCalled()
    fireEvent.click(panel.getByRole('button', { name: 'Ver resultados' }))

    goesTo('/hombre?categoria=accesorios&talla=L&precio_max=90000')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('Enter in a price field applies and closes the panel', () => {
    renderFilters()
    const maximum = openPanel().getByRole('textbox', { name: 'Precio máximo' })

    fireEvent.change(maximum, { target: { value: '90000' } })
    fireEvent.keyDown(maximum, { key: 'Enter' })

    goesTo('/hombre?precio_max=90000')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('keeps the panel open with a warning when the price range is wrong', () => {
    renderFilters()
    const panel = openPanel()

    fireEvent.change(panel.getByRole('textbox', { name: 'Precio mínimo' }), { target: { value: 'x' } })
    fireEvent.click(panel.getByRole('button', { name: 'Ver resultados' }))

    expect(panel.getByRole('alert')).toHaveTextContent('Revisa el rango de precios.')
    expect(replace).not.toHaveBeenCalled()
  })

  test('forgets what was marked when the panel closes without applying', () => {
    renderFilters()
    fireEvent.click(openPanel().getByRole('checkbox', { name: 'L' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }))

    expect(openPanel().getByRole('checkbox', { name: 'L' })).not.toBeChecked()
    expect(replace).not.toHaveBeenCalled()
  })

  test('«Quitar filtros» removes them, keeps the order and closes the panel', () => {
    renderFilters({ color: 'negro', orden: 'precio-asc' })

    fireEvent.click(openPanel().getByRole('button', { name: 'Quitar filtros' }))

    goesTo('/hombre?orden=precio-asc')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  test('says how many filters are applied', () => {
    renderFilters({ color: 'negro', talla: ['M', 'L'], precio_min: '1000' })

    expect(screen.getByRole('button', { name: 'Filtrar · 4' })).toBeInTheDocument()
  })
})

describe('order, applied filters and no results', () => {
  test('changes the order at once', () => {
    renderFilters({ talla: 'M' })
    const order = screen.getByRole('combobox', { name: 'Ordenar' })
    expect(order).toHaveValue('novedades')

    fireEvent.change(order, { target: { value: 'precio-desc' } })

    goesTo('/hombre?talla=M&orden=precio-desc')
  })

  test('lists what is applied, each with a way to remove it', () => {
    renderFilters({ color: 'negro', categoria: 'accesorios', precio_min: '50000', precio_max: '90000' })

    for (const name of ['Quitar Accesorios', 'Quitar Negro', 'Quitar Desde $50.000', 'Quitar Hasta $90.000']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument()
    }
    fireEvent.click(screen.getByRole('button', { name: 'Quitar Negro' }))

    goesTo('/hombre?categoria=accesorios&precio_min=50000&precio_max=90000')
  })

  test('with no result, says so and offers to remove the filters', () => {
    renderFilters({ color: 'negro' }, 0)

    expect(screen.getByRole('status')).toHaveTextContent('No hay prendas con esos filtros.')
    expect(screen.queryByText('productos')).not.toBeInTheDocument()
    fireEvent.click(within(screen.getByRole('status')).getByRole('button', { name: 'Quitar filtros' }))

    goesTo('/hombre')
  })

  test('without filters, an empty list is left to the product grid', () => {
    renderFilters({}, 0)

    expect(screen.getByText('productos')).toBeInTheDocument()
  })
})
