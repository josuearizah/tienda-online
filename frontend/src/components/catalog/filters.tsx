'use client'

import { ArrowUpDown, SlidersHorizontal } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { type ReactNode, useEffect, useState } from 'react'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import type { FilterOptions } from '@/lib/catalog-api'
import { changeFilters, type Filters as Applied, type SortOrder, toSearch } from '@/lib/catalog-params'
import { swatch } from '@/lib/colors'
import { INVALID_PRICE_MESSAGE, NO_RESULTS_MESSAGE } from '@/lib/copy'
import { headerBottom } from '@/lib/header'
import { formatPrice } from '@/lib/money'

type Option = { slug: string; name: string }

type Group = 'categories' | 'sizes' | 'colors'

/** What is marked and typed, before or while it is applied. */
type Draft = { filters: Applied; minimum: string; maximum: string; invalid: boolean }

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-4'
const BOX_INPUT = 'peer absolute inset-0 z-10 cursor-pointer appearance-none focus-visible:outline-hidden'
const BOX_FOCUS = 'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white'

const NOTHING = { categories: [], sizes: [], colors: [], minPrice: null, maxPrice: null }

const toDraft = (filters: Applied): Draft => ({
  filters,
  minimum: filters.minPrice?.toString() ?? '',
  maximum: filters.maxPrice?.toString() ?? '',
  invalid: false,
})

/**
 * The draft for a new address. A price typed and not yet applied stays: the list of the previous
 * mark can arrive while the visitor is writing it.
 */
function followAddress(draft: Draft, before: Applied, now: Applied): Draft {
  const was = toDraft(before)
  const next = toDraft(now)
  return {
    ...next,
    minimum: draft.minimum === was.minimum ? next.minimum : draft.minimum,
    maximum: draft.maximum === was.maximum ? next.maximum : draft.maximum,
  }
}

/** Pesos as people write them («$ 150.000»): `null` when empty, `undefined` when not an amount. */
function readPesos(text: string): number | null | undefined {
  const digits = text.replace(/[\s.$]/g, '')
  if (digits === '') return null
  return /^\d{1,12}$/.test(digits) ? Number(digits) : undefined
}

/** The draft with its typed prices, or nothing when the range makes no sense. */
function withPrices({ filters, minimum, maximum }: Draft): Applied | null {
  const minPrice = readPesos(minimum)
  const maxPrice = readPesos(maximum)
  if (minPrice === undefined || maxPrice === undefined) return null
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) return null
  return { ...filters, minPrice, maxPrice }
}

function toggle(filters: Applied, group: Group, value: string): Applied {
  const values = filters[group]
  return { ...filters, [group]: values.includes(value) ? values.filter((v) => v !== value) : [...values, value] }
}

const count = ({ categories, sizes, colors, minPrice, maxPrice }: Applied) =>
  categories.length + sizes.length + colors.length + (minPrice !== null ? 1 : 0) + (maxPrice !== null ? 1 : 0)

type Props = {
  options: FilterOptions
  /** What the address asks for. */
  filters: Applied
  basePath: string
  /** Products found with those filters. */
  total: number
  /** The searched text, kept in the address by every change. */
  query?: string
  /** What follows the notice when the filters leave nothing. */
  empty?: ReactNode
  children: ReactNode
}

/**
 * Filters and order of a listing (RF-007, RF-009). Wide screens show a column where each change
 * applies at once; phones a panel that waits for «Ver resultados». Everything goes to the address,
 * replacing the history entry, so «atrás» leaves the listing.
 */
export function Filters({ options, filters, basePath, total, query, empty, children }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [column, setColumn] = useState(() => toDraft(filters))
  const [panel, setPanel] = useState(() => toDraft(filters))

  // When the address changes, the controls follow it (React's «adjust state while rendering»).
  const [seen, setSeen] = useState(filters)
  if (toSearch(seen) !== toSearch(filters)) {
    setSeen(filters)
    setColumn(followAddress(column, seen, filters))
  }

  function apply(next: Applied) {
    setColumn(toDraft(next))
    router.replace(basePath + toSearch(changeFilters(next, {}), query), { scroll: false })
  }

  /** The marks of the column, keeping prices already applied rather than half typed ones. */
  const current = column.filters
  const clear = () => apply({ ...current, ...NOTHING })

  function applyColumnPrice() {
    const next = withPrices(column)
    if (!next) {
      setColumn({ ...column, invalid: true })
    } else if (next.minPrice !== current.minPrice || next.maxPrice !== current.maxPrice) {
      apply(next)
    } else {
      setColumn({ ...column, invalid: false })
    }
  }

  function applyPanel() {
    const next = withPrices(panel)
    if (!next) {
      setPanel({ ...panel, invalid: true })
      return
    }
    apply(next)
    setOpen(false)
  }

  function openPanel(wanted: boolean) {
    if (wanted) setPanel(toDraft(current))
    setOpen(wanted)
  }

  const active = count(current)
  const below = useHeaderBottom()
  const marked = useCount(open ? countAddress(panel, basePath, query) : null)

  return (
    <div className="flex flex-col gap-4 md:grid md:grid-cols-[13rem_1fr] md:items-start md:gap-8">
      <aside
        aria-label="Filtros"
        style={{ top: below + 16, maxHeight: `calc(100vh - ${below + 32}px)` }}
        className="hidden flex-col gap-6 md:sticky md:flex md:overflow-y-auto md:overscroll-contain"
      >
        <h2 className="flex items-center gap-2 text-[13px] font-extrabold uppercase">
          <SlidersHorizontal aria-hidden="true" className="size-5" />
          Filtrar
        </h2>
        <Fields
          id="column"
          options={options}
          draft={column}
          onToggle={(group, value) => apply(toggle(current, group, value))}
          onPrice={(changes) => setColumn({ ...column, ...changes })}
          onPriceDone={applyColumnPrice}
        />
        {active > 0 && <ClearButton onClick={clear} />}
      </aside>

      <div className="flex min-w-0 flex-col gap-5">
        {/* On phones the bar stays under the header, so filtering and ordering are always at hand. */}
        <div
          style={{ top: below }}
          className="sticky z-30 flex flex-wrap items-center justify-between gap-2 border-b border-border bg-black py-2 md:static md:justify-end md:border-0"
        >
          <Sheet open={open} onOpenChange={openPanel}>
            <SheetTrigger
              aria-label={active > 0 ? `Filtrar · ${active}` : 'Filtrar'}
              className={`relative grid size-11 cursor-pointer place-items-center border-2 border-white md:hidden ${active > 0 ? 'bg-white text-black' : ''} ${FOCUS}`}
            >
              <SlidersHorizontal aria-hidden="true" className="size-5" />
              {active > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-2 -right-2 grid size-5 place-items-center bg-action-red text-xs font-bold text-white"
                >
                  {active}
                </span>
              )}
            </SheetTrigger>
            <SheetContent
              side="bottom"
              className="max-h-[85svh] gap-6 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <SheetTitle className="font-display text-3xl font-normal">Filtrar</SheetTitle>
              <SheetDescription className="sr-only">Elige y confirma abajo.</SheetDescription>
              <Fields
                id="panel"
                options={options}
                draft={panel}
                onToggle={(group, value) => setPanel({ ...panel, filters: toggle(panel.filters, group, value) })}
                onPrice={(changes) => setPanel({ ...panel, ...changes })}
                onEnter={applyPanel}
              />
              <button
                type="button"
                onClick={applyPanel}
                className={`bg-action-red py-3 font-button tracking-widest text-white uppercase ${FOCUS}`}
              >
                {marked === null ? 'Ver resultados' : `Ver ${marked} ${marked === 1 ? 'prenda' : 'prendas'}`}
              </button>
              {active > 0 && (
                <ClearButton
                  onClick={() => {
                    clear()
                    setOpen(false)
                  }}
                />
              )}
            </SheetContent>
          </Sheet>

          {active > 0 && (
            <div className="order-last flex basis-full flex-wrap gap-2 md:order-none md:flex-1 md:basis-0">
              <Chips options={options} filters={current} onRemove={apply} />
            </div>
          )}

          {/* On phones only the icon shows, with the native list over it. */}
          <label className="relative grid size-11 place-items-center border-2 border-white focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-white md:flex md:size-auto md:gap-2 md:border-0 md:focus-within:outline-0">
            <ArrowUpDown aria-hidden="true" className="size-5" />
            <span className="hidden text-[13px] font-extrabold uppercase md:inline">Ordenar</span>
            <select
              aria-label="Ordenar"
              value={current.sort}
              onChange={(event) => apply({ ...current, sort: event.target.value as SortOrder })}
              className="absolute inset-0 cursor-pointer bg-black text-xs font-black uppercase opacity-0 md:static md:border-2 md:border-white md:px-2 md:py-2 md:opacity-100"
            >
              <option value="novedades">Novedades</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
            </select>
          </label>
        </div>

        {total === 0 && count(filters) > 0 ? (
          <>
            <div role="status" className="flex flex-col items-center gap-4 py-8 text-center">
              <p>{NO_RESULTS_MESSAGE}</p>
              <ClearButton onClick={clear} />
            </div>
            {empty}
          </>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

/** Where the fixed header ends, which changes when it gets smaller. */
function useHeaderBottom() {
  const [bottom, setBottom] = useState(0)

  useEffect(() => {
    const measure = () => setBottom(Math.round(headerBottom()))
    // The header finishes shrinking a moment after the scroll that started it.
    const later = () => {
      measure()
      window.setTimeout(measure, 350)
    }
    later()
    window.addEventListener('scroll', later, { passive: true })
    window.addEventListener('resize', later)
    return () => {
      window.removeEventListener('scroll', later)
      window.removeEventListener('resize', later)
    }
  }, [])

  return bottom
}

/** The address that counts what the panel has marked, or nothing when its prices make no sense. */
function countAddress(panel: Draft, basePath: string, query?: string): string | null {
  const marked = withPrices(panel)
  if (!marked) return null
  const params = new URLSearchParams(toSearch(changeFilters(marked, {}), query))
  params.delete('orden')
  if (basePath === '/hombre') params.set('section', 'men')
  if (basePath === '/mujer') params.set('section', 'women')
  return `/api/products/count${params.size > 0 ? `?${params}` : ''}`
}

/** The total the store answers for that address, or nothing while it is not known. */
function useCount(address: string | null): number | null {
  const [answer, setAnswer] = useState<{ address: string; total: number | null } | null>(null)

  useEffect(() => {
    if (!address) return
    const controller = new AbortController()
    fetch(address, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => setAnswer({ address, total: typeof body?.total === 'number' ? body.total : null }))
      .catch(() => {})
    return () => controller.abort()
  }, [address])

  return answer && answer.address === address ? answer.total : null
}

function ClearButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`self-center py-1 text-sm underline underline-offset-4 ${FOCUS}`}>
      Quitar filtros
    </button>
  )
}

/** One button per applied filter, to remove it. */
function Chips({
  options,
  filters,
  onRemove,
}: {
  options: FilterOptions
  filters: Applied
  onRemove: (next: Applied) => void
}) {
  const named = (list: Option[], slug: string) => list.find((option) => option.slug === slug)?.name ?? slug
  const chips = [
    ...filters.categories.map((v) => ({ label: named(options.categories, v), next: toggle(filters, 'categories', v) })),
    ...filters.sizes.map((v) => ({ label: v, next: toggle(filters, 'sizes', v) })),
    ...filters.colors.map((v) => ({ label: named(options.colors, v), next: toggle(filters, 'colors', v) })),
    ...(filters.minPrice === null
      ? []
      : [{ label: `Desde ${formatPrice(filters.minPrice * 100)}`, next: { ...filters, minPrice: null } }]),
    ...(filters.maxPrice === null
      ? []
      : [{ label: `Hasta ${formatPrice(filters.maxPrice * 100)}`, next: { ...filters, maxPrice: null } }]),
  ]

  return chips.map(({ label, next }) => (
    <button
      key={label}
      type="button"
      aria-label={`Quitar ${label}`}
      onClick={() => onRemove(next)}
      className={`border border-accent-red px-3 py-2 text-xs font-bold text-accent-red uppercase ${FOCUS}`}
    >
      {label} <span aria-hidden="true">×</span>
    </button>
  ))
}

type FieldsProps = {
  id: string
  options: FilterOptions
  draft: Draft
  onToggle: (group: Group, value: string) => void
  onPrice: (changes: { minimum?: string; maximum?: string }) => void
  /** Leaving a price field or pressing Enter in it. */
  onPriceDone?: () => void
  /** Only Enter. */
  onEnter?: () => void
}

/** Category, size, color and price, shared by the column and the panel. */
function Fields({ id, options, draft, onToggle, onPrice, onPriceDone, onEnter }: FieldsProps) {
  const { filters } = draft
  const done = onPriceDone ?? onEnter
  const legend = 'mb-2 text-sm font-bold'

  const price = (name: 'minimum' | 'maximum', label: string, placeholder: string) => (
    <input
      type="text"
      inputMode="numeric"
      aria-label={label}
      aria-invalid={draft.invalid}
      aria-describedby={draft.invalid ? `${id}-price-error` : undefined}
      placeholder={placeholder}
      value={draft[name]}
      onChange={(event) => onPrice({ [name]: event.target.value })}
      onBlur={onPriceDone}
      onKeyDown={(event) => event.key === 'Enter' && done?.()}
      className={`w-full min-w-0 border-2 border-input bg-black px-2 py-2 text-sm ${FOCUS}`}
    />
  )

  return (
    <>
      <fieldset>
        <legend className={legend}>Categoría</legend>
        {options.categories.map(({ slug, name }) => (
          <label key={slug} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filters.categories.includes(slug)}
              onChange={() => onToggle('categories', slug)}
              className={`size-5 accent-action-red ${FOCUS}`}
            />
            {name}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend className={legend}>Talla</legend>
        <div className="flex flex-wrap gap-2">
          {options.sizes.map((size) => (
            <label key={size} className="relative grid h-12 min-w-12">
              <input
                type="checkbox"
                aria-label={size}
                checked={filters.sizes.includes(size)}
                onChange={() => onToggle('sizes', size)}
                className={BOX_INPUT}
              />
              <span
                className={`grid place-items-center border-2 border-white px-2 text-sm font-bold peer-checked:bg-white peer-checked:text-black ${BOX_FOCUS}`}
              >
                {size}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Color</legend>
        <div className="flex flex-wrap gap-1">
          {options.colors.map(({ slug, name }) => (
            <label key={slug} title={name} className="relative grid size-11 place-items-center">
              <input
                type="checkbox"
                aria-label={name}
                checked={filters.colors.includes(slug)}
                onChange={() => onToggle('colors', slug)}
                className={BOX_INPUT}
              />
              <span
                className={`size-6 rounded-full border border-input peer-checked:ring-2 peer-checked:ring-accent-red peer-checked:ring-offset-2 peer-checked:ring-offset-black ${BOX_FOCUS}`}
                style={{ background: swatch(slug) }}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={legend}>Precio (pesos)</legend>
        <div className="flex gap-2">
          {price('minimum', 'Precio mínimo', 'Mínimo')}
          {price('maximum', 'Precio máximo', 'Máximo')}
        </div>
        {draft.invalid && (
          <p id={`${id}-price-error`} role="alert" className="mt-2 text-sm text-accent-red">
            {INVALID_PRICE_MESSAGE}
          </p>
        )}
      </fieldset>
    </>
  )
}
