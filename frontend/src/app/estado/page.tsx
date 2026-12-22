import type { Metadata } from 'next'
import { SystemStatus } from '@/components/system-status'
import { BRAND_NAME } from '@/lib/copy'

export const metadata: Metadata = {
  title: `Estado de la tienda — ${BRAND_NAME}`,
}

/** System status indicator of spec 001, moved out of the home page (spec 002, RF-003). */
export default function StatusPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-8 px-4 py-12">
      <h1 className="font-graffiti text-4xl">Estado de la tienda</h1>
      <SystemStatus />
    </main>
  )
}
