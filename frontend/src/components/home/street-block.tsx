import { connection } from 'next/server'
import { ProductCard } from '@/components/catalog/product-card'
import { Reveal } from '@/components/motion/reveal'
import { fetchProducts } from '@/lib/catalog-api'
import { HOME_BLOCKS, TEMPORARY_PROBLEM_MESSAGE } from '@/lib/copy'
import { STREET_SLUGS } from '@/lib/home-content'
import { StreetTrack } from './street-track'

/** «La calle manda» (RF-008): the six products chosen by hand, in their order. */
export async function StreetBlock() {
  // The stock must be current: read at request time, never while the store is built (D9).
  await connection()
  const result = await fetchProducts({ slug: STREET_SLUGS, limit: STREET_SLUGS.length })
  if (result.status === 'UNAVAILABLE') {
    return (
      <p role="status" className="py-8 text-center">
        {TEMPORARY_PROBLEM_MESSAGE}
      </p>
    )
  }
  const products = STREET_SLUGS.flatMap((slug) => result.items.filter((item) => item.slug === slug))
  if (products.length === 0) return null

  return (
    <StreetTrack
      title={`${HOME_BLOCKS.street} ${HOME_BLOCKS.streetAccent}`}
      heading={
        <Reveal as="span" id="street" className="inline-block">
          {HOME_BLOCKS.street} <span className="font-graffiti text-accent-red">{HOME_BLOCKS.streetAccent}</span>
        </Reveal>
      }
    >
      {products.map((product) => (
        <li key={product.slug} className="shrink-0 snap-start">
          <ProductCard product={product} />
        </li>
      ))}
    </StreetTrack>
  )
}
