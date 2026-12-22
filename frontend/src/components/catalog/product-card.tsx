import Link from 'next/link'
import type { ProductSummary } from '@/lib/catalog-api'
import { formatPrice } from '@/lib/money'
import { ProductPhoto } from './product-photo'

/** Two cards per row on phones, four on wide screens (product-grid.tsx). */
const PHOTO_SIZES = '(min-width: 768px) 25vw, 50vw'

/** A product in a listing: the whole card leads to its page (task T023 builds that page). */
export function ProductCard({ product }: { product: ProductSummary }) {
  const { slug, name, priceCents, imagePath, soldOut } = product

  return (
    <Link
      href={`/producto/${slug}`}
      className="relative flex flex-col items-center gap-1 text-center focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <ProductPhoto key={imagePath} src={imagePath} name={name} sizes={PHOTO_SIZES} />
      <span className="mt-1 text-sm">{name}</span>
      <span className="text-sm font-bold">{formatPrice(priceCents)}</span>
      {soldOut && (
        <span className="absolute top-2 left-2 bg-action-red px-2 py-1 text-xs font-bold text-white uppercase">
          Agotado
        </span>
      )}
    </Link>
  )
}
