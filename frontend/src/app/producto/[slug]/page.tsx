import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ProductDetail } from '@/components/catalog/product-detail'
import { fetchProduct } from '@/lib/catalog-api'
import { BRAND_NAME } from '@/lib/copy'

/** The tab shows the product name; without a product, the store title stays. */
export async function generateMetadata({ params }: PageProps<'/producto/[slug]'>): Promise<Metadata> {
  const result = await fetchProduct((await params).slug)
  return result.status === 'OK' ? { title: `${result.product.name} — ${BRAND_NAME}` } : {}
}

export default function ProductPage({ params, searchParams }: PageProps<'/producto/[slug]'>) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-10">
      <Suspense fallback={<p className="py-8 text-center">Cargando…</p>}>
        <ProductDetail params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
