'use client'

import { type ReactNode, useId, useState } from 'react'
import type { ProductColor } from '@/lib/catalog-api'
import { swatch } from '@/lib/colors'
import { soldOutMessage } from '@/lib/copy'
import { useHeaderBottom } from '@/lib/header'
import { ProductPhoto } from './product-photo'

/** The input covers its drawing, so clicks and focus reach a real radio button. */
const RADIO =
  'peer absolute inset-0 z-10 cursor-pointer appearance-none focus-visible:outline-hidden disabled:cursor-not-allowed'
const FOCUS = 'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white'

type Props = {
  slug: string
  name: string
  colors: ProductColor[]
  initialColor: string
  /** Name and price, shown between the photo and the options on phones. */
  children: ReactNode
  /** Shown under the sizes. */
  details?: ReactNode
}

/**
 * Photo, colors and sizes of a product (RF-012, RF-013). The chosen color stays in the address
 * without adding history entries, so «atrás» leaves the product. No size starts chosen.
 */
export function ProductOptions({ slug, name, colors, initialColor, children, details }: Props) {
  // Unique radio group names: Next keeps left pages in the document.
  const group = useId()
  const [colorSlug, setColorSlug] = useState(initialColor)
  const [size, setSize] = useState<string | null>(null)
  const below = useHeaderBottom()
  const color =colors.find((option) => option.slug === colorSlug) ?? colors[0]

  function chooseColor(next: ProductColor) {
    setColorSlug(next.slug)
    // The chosen size stays only if the new color has it in stock.
    setSize((current) => (next.sizes.some((s) => s.size === current && s.available) ? current : null))
    window.history.replaceState(null, '', `/producto/${slug}?color=${next.slug}`)
  }

  const message = color && soldOutMessage(color.sizes)

  return (
    <div className="grid gap-6 md:grid-cols-2 md:items-start md:gap-10">
      <ProductPhoto
        key={color?.imagePath}
        src={color?.imagePath ?? null}
        name={name}
        sizes="(min-width: 768px) 50vw, 100vw"
      />
      {/* Beside the photo on wide screens, the data stays in sight while the page goes down. */}
      <div style={{ top: below + 16 }} className="flex flex-col gap-6 md:sticky">
        {children}
        {color && (
          <>
            <fieldset>
              <legend className="mb-2 text-sm font-bold">Color: {color.name}</legend>
              <div className="flex flex-wrap gap-2">
                {colors.map((option) => (
                  <label key={option.slug} className="relative grid size-11 place-items-center">
                    <input
                      type="radio"
                      name={`${group}-color`}
                      aria-label={option.name}
                      checked={option.slug === color.slug}
                      onChange={() => chooseColor(option)}
                      className={RADIO}
                    />
                    <span
                      className={`size-6 rounded-full border border-input peer-checked:ring-2 peer-checked:ring-accent-red peer-checked:ring-offset-2 peer-checked:ring-offset-black ${FOCUS}`}
                      style={{ background: swatch(option.slug) }}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-bold">Talla</legend>
              <div className="flex flex-wrap gap-2">
                {color.sizes.map((option) => (
                  <label key={option.size} className="relative grid h-12 min-w-12">
                    <input
                      type="radio"
                      name={`${group}-talla`}
                      aria-label={option.available ? option.size : `${option.size}, agotada`}
                      checked={option.size === size}
                      disabled={!option.available}
                      onChange={() => setSize(option.size)}
                      className={RADIO}
                    />
                    <span
                      className={`grid place-items-center border-2 border-white px-3 text-sm font-bold peer-checked:bg-white peer-checked:text-black peer-disabled:border-input peer-disabled:text-muted-foreground peer-disabled:line-through ${FOCUS}`}
                    >
                      {option.size}
                    </span>
                  </label>
                ))}
              </div>
              {message && <p className="mt-3 text-sm">{message}</p>}
            </fieldset>
          </>
        )}
        {details}
      </div>
    </div>
  )
}
