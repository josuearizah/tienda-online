import type { Metadata } from 'next'
import { SectionListing } from '@/components/catalog/section-listing'
import { BRAND_NAME } from '@/lib/copy'

export const metadata: Metadata = {
  title: `Mujer — ${BRAND_NAME}`,
}

export default function WomenPage({ searchParams }: PageProps<'/mujer'>) {
  return <SectionListing title="Mujer" section="women" basePath="/mujer" searchParams={searchParams} />
}
