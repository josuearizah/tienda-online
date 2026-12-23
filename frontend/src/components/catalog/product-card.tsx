'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import type { ProductSummary } from '@/lib/catalog-api'
import { swatch } from '@/lib/colors'
import { formatPrice } from '@/lib/money'
import { ProductPhoto } from './product-photo'

/** Two cards per row on phones, four on wide screens (product-grid.tsx). */
const PHOTO_SIZES = '(min-width: 768px) 25vw, 50vw'

type Props = { product: ProductSummary; linkWithColor?: boolean }

/** A product in a listing: photo, name and price lead to its page; the colors change the photo. */
export function ProductCard(props: Props) {
  // When the filters change the color the listing shows, the visitor's choice is dropped.
  return <Card key={props.product.colorSlug} {...props} />
}

function Card({ product, linkWithColor }: Props) {
  const { slug, name, priceCents, colorSlug, colors, isNew } = product
  // Unique radio group names: Next keeps left pages in the document.
  const group = useId()
  const [chosen, setChosen] = useState<string | null>(null)
  const picked = colors.find((option) => option.slug === chosen)
  const imagePath = picked ? picked.imagePath : product.imagePath
  const soldOut = picked ? picked.soldOut : product.soldOut
  // In a list filtered by color or size the page opens on the color the card shows (RF-008).
  const color = picked?.slug ?? (linkWithColor ? colorSlug : null)

  return (
    <div className="flex flex-col gap-1">
      <Link
        href={`/producto/${slug}${color ? `?color=${color}` : ''}`}
        className="group/photo relative flex flex-col gap-2"
      >
        <ProductPhoto
          key={imagePath}
          src={imagePath}
          hoverSrc={colors[1]?.imagePath}
          name={name}
          sizes={PHOTO_SIZES}
          framed={false}
        />
        <span className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:justify-between lg:gap-3">
          <span className="text-sm lg:text-[15px]">{name}</span>
          <span className="text-[15px] font-extrabold">{formatPrice(priceCents)}</span>
        </span>
        {(isNew || soldOut) && (
          <span className="absolute top-2 left-2 flex flex-col items-start gap-1 text-xs font-extrabold uppercase">
            {isNew && <span className="bg-white px-2 py-1 text-black">Nuevo</span>}
            {soldOut && <span className="bg-action-red px-2 py-1 text-white">Agotado</span>}
          </span>
        )}
      </Link>
      {colors.length > 0 && (
        <fieldset>
          <legend className="sr-only">Color de {name}</legend>
          {/* The negative margin lines the first circle up with the name. */}
          <div className="-ml-2.5 flex flex-wrap">
            {colors.map((option) => (
              <label key={option.slug} className="relative grid size-11 place-items-center">
                <input
                  type="radio"
                  name={`${group}-color`}
                  aria-label={option.name}
                  checked={option.slug === (picked?.slug ?? colorSlug)}
                  onChange={() => setChosen(option.slug)}
                  className="peer absolute inset-0 z-10 cursor-pointer appearance-none focus-visible:outline-hidden"
                />
                <span
                  className="size-6 rounded-full border border-input peer-checked:ring-2 peer-checked:ring-accent-red peer-checked:ring-offset-2 peer-checked:ring-offset-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white"
                  style={{ background: swatch(option.slug) }}
                />
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  )
}
