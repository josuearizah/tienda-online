import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { fetchProduct } from '@/lib/catalog-api'
import type { SearchParams } from '@/lib/catalog-params'
import { TEMPORARY_PROBLEM_MESSAGE } from '@/lib/copy'
import { formatPrice } from '@/lib/money'
import { ProductOptions } from './product-options'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<SearchParams>
}

/** The product page content: everything about one product, as it is right now. */
export async function ProductDetail({ params, searchParams }: Props) {
  // The stock must be current: read at request time, never while the store is built (D9).
  await connection()
  const { slug } = await params
  const result = await fetchProduct(slug)

  if (result.status === 'NOT_FOUND') {
    notFound()
  }
  if (result.status === 'UNAVAILABLE') {
    return (
      <p role="status" className="py-8 text-center">
        {TEMPORARY_PROBLEM_MESSAGE}
      </p>
    )
  }

  const { name, description, priceCents, category, colors } = result.product
  // The color of the address or, without a valid one, the first with stock (RF-012).
  const requested = (await searchParams).color
  const initial =
    colors.find((color) => color.slug === requested) ??
    colors.find((color) => color.sizes.some((size) => size.available)) ??
    colors[0]

  return (
    <ProductOptions
      key={`${slug}-${initial?.slug}`}
      slug={slug}
      name={name}
      colors={colors}
      initialColor={initial?.slug ?? ''}
      details={<p className="max-w-prose">{description}</p>}
    >
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">{category.name}</p>
        <h1 className="font-display text-3xl leading-tight md:text-5xl">{name}</h1>
        <p className="text-2xl font-bold">{formatPrice(priceCents)}</p>
      </div>
    </ProductOptions>
  )
}
