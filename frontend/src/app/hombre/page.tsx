import type { Metadata } from 'next'
import { SectionListing } from '@/components/catalog/section-listing'
import { BRAND_NAME } from '@/lib/copy'

export const metadata: Metadata = {
  title: `Hombre — ${BRAND_NAME}`,
}

export default function MenPage({ searchParams }: PageProps<'/hombre'>) {
  return <SectionListing title="Hombre" section="men" basePath="/hombre" searchParams={searchParams} />
}
