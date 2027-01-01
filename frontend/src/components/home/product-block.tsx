import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { connection } from 'next/server'
import { ProductGrid } from '@/components/catalog/product-grid'
import { Reveal } from '@/components/motion/reveal'
import { fetchProducts, type ProductQuery } from '@/lib/catalog-api'

type Props = { title: string; query: ProductQuery; href: string }

/** A titled row of products of the home page; without products it is not shown (RF-006). */
export async function ProductBlock({ title, query, href }: Props) {
  // The stock must be current: read at request time, never while the store is built (D9).
  await connection()
  const result = await fetchProducts(query)
  if (result.status === 'OK' && result.items.length === 0) return null

  return (
    <section aria-label={title} className="mx-auto w-full max-w-[1440px] px-4 py-14 lg:px-14 lg:py-28">
      <Reveal id={`block-${title}`} className="mb-8 flex items-end justify-between gap-4 border-b border-border pb-3">
        <h2 className="font-graffiti text-4xl leading-none lg:text-7xl">{title}</h2>
        <Link
          href={href}
          className="flex min-h-11 items-center gap-2 text-[13px] font-extrabold whitespace-nowrap uppercase hover:underline active:text-accent-red"
        >
          Ver todo
          <ArrowRight aria-hidden="true" className="size-5" />
        </Link>
      </Reveal>
      <ProductGrid result={result} />
    </section>
  )
}
