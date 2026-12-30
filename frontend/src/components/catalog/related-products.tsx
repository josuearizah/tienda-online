import { connection } from 'next/server'
import { fetchProducts, type Product } from '@/lib/catalog-api'
import { ProductGrid } from './product-grid'

/** How many are shown; one more is asked for, in case the one in sight comes back (research.md, D3). */
const SHOWN = 4

type Props = { slug: string; category: string; section: Product['section'] }

/**
 * The newest garments of the same category, for the section of the one in sight or unisex; a unisex
 * one sees the whole category. Without others, nothing is shown (RF-013).
 */
export async function RelatedProducts({ slug, category, section }: Props) {
  await connection()
  const result = await fetchProducts({
    category: [category],
    limit: SHOWN + 1,
    ...(section !== 'unisex' && { section }),
  })
  const others =
    result.status === 'OK'
      ? { ...result, items: result.items.filter((product) => product.slug !== slug).slice(0, SHOWN) }
      : result
  if (others.status === 'OK' && others.items.length === 0) return null

  return (
    <section aria-label="También te puede gustar" className="py-14 lg:py-20">
      <h2 className="mb-8 border-b border-border pb-3 font-graffiti text-4xl leading-none lg:text-7xl">
        También te puede gustar
      </h2>
      <ProductGrid result={others} />
    </section>
  )
}
