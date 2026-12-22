import { connection } from 'next/server'
import { fetchProducts } from '@/lib/catalog-api'
import { ProductGrid } from './product-grid'

/** Products the home page shows (spec 002, RF-002). */
const NEWEST_COUNT = 4

/** The latest products of the whole store. */
export async function NewestProducts() {
  // The stock must be current: read at request time, never while the store is built (D9).
  await connection()
  const result = await fetchProducts({ limit: NEWEST_COUNT })

  return <ProductGrid result={result} />
}
