import { Reveal } from '@/components/motion/reveal'
import type { ProductsResult } from '@/lib/catalog-api'
import { EMPTY_LIST_MESSAGE, TEMPORARY_PROBLEM_MESSAGE } from '@/lib/copy'
import { ProductCard } from './product-card'

/** The products of a listing, or why there are none to show. */
export function ProductGrid({ result, linkWithColor }: { result: ProductsResult; linkWithColor?: boolean }) {
  if (result.status === 'UNAVAILABLE') {
    return <Notice message={TEMPORARY_PROBLEM_MESSAGE} />
  }
  if (result.items.length === 0) {
    return <Notice message={EMPTY_LIST_MESSAGE} />
  }
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-4 md:gap-x-5">
      {result.items.map((product, index) => (
        <Reveal as="li" key={product.slug} id={product.slug} index={index}>
          <ProductCard product={product} linkWithColor={linkWithColor} />
        </Reveal>
      ))}
    </ul>
  )
}

function Notice({ message }: { message: string }) {
  return (
    <p role="status" className="py-8 text-center">
      {message}
    </p>
  )
}
