import Link from 'next/link'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { fetchProduct, type Product } from '@/lib/catalog-api'
import type { SearchParams } from '@/lib/catalog-params'
import { TEMPORARY_PROBLEM_MESSAGE } from '@/lib/copy'
import { formatPrice } from '@/lib/money'
import { ProductOptions } from './product-options'
import { RelatedProducts } from './related-products'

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

  const { name, description, priceCents, category, section, colors } = result.product
  // The color of the address or, without a valid one, the first with stock (RF-012).
  const requested = (await searchParams).color
  const initial =
    colors.find((color) => color.slug === requested) ??
    colors.find((color) => color.sizes.some((size) => size.available)) ??
    colors[0]

  return (
    <>
      <WayBack section={section} category={category} />
      <ProductOptions
        key={`${slug}-${initial?.slug}`}
        slug={slug}
        name={name}
        colors={colors}
        initialColor={initial?.slug ?? ''}
        details={<p className="max-w-prose">{description}</p>}
      >
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[32px] leading-tight md:text-5xl">{name}</h1>
          <p className="text-2xl font-extrabold md:text-[28px]">{formatPrice(priceCents)}</p>
        </div>
      </ProductOptions>
      {/* The garment does not wait for the similar ones. */}
      <Suspense>
        <RelatedProducts slug={slug} category={category.slug} section={section} />
      </Suspense>
    </>
  )
}

const SECTIONS = {
  men: { href: '/hombre', label: 'Hombre' },
  women: { href: '/mujer', label: 'Mujer' },
}

/** Links to the listings the product belongs to; a unisex one has no section of its own (RF-013). */
function WayBack({ section, category }: Pick<Product, 'section' | 'category'>) {
  const own = section === 'unisex' ? null : SECTIONS[section]
  const links = [
    ...(own ? [own] : []),
    { href: `${own?.href ?? '/buscar'}?categoria=${category.slug}`, label: category.name },
  ]

  return (
    <nav aria-label="Ruta de regreso" className="mb-4 text-sm">
      <ol className="flex flex-wrap items-center gap-x-2">
        {links.map(({ href, label }, position) => (
          <li key={href} className="flex items-center gap-x-2">
            {position > 0 && (
              <span aria-hidden="true" className="text-muted-foreground">
                /
              </span>
            )}
            <Link href={href} className="py-1 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4">
              {label}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
