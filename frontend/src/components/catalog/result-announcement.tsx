'use client'

import { useEffect, useState } from 'react'
import { type Filters, type SortOrder, toSearch } from '@/lib/catalog-params'

const ORDER_NAMES: Record<SortOrder, string> = {
  novedades: 'novedades',
  'precio-asc': 'precio: menor a mayor',
  'precio-desc': 'precio: mayor a menor',
}

type Props = { total: number; filters: Filters; query?: string }

/**
 * What a screen reader hears after filtering or ordering (specs/003-store-design, RF-021). The
 * region stays on the page and only its words change (research.md, D11); it starts empty, so
 * arriving says nothing.
 */
export function ResultAnnouncement({ total, filters, query }: Props) {
  const { sort } = filters
  // The page of «Ver más» is left out: it neither filters nor orders.
  const address = toSearch({ ...filters, page: 1 }, query)
  const [said, setSaid] = useState({ address, sort, text: '' })

  useEffect(() => {
    if (said.address === address) return
    const count = `${total} ${total === 1 ? 'prenda' : 'prendas'}`
    const text = said.sort === sort ? count : `${count}, ordenadas por ${ORDER_NAMES[sort]}`
    // A moment empty, so that the same words are read again.
    const later = window.setTimeout(() => setSaid({ address, sort, text }), 100)
    return () => window.clearTimeout(later)
  }, [address, sort, total, said])

  return (
    <p role="status" className="sr-only">
      {said.address === address ? said.text : ''}
    </p>
  )
}
