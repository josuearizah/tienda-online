import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { NewestProducts } from '@/components/catalog/newest-products'
import { HOME_HEADLINE, HOME_HEADLINE_ACCENT } from '@/lib/copy'

/** Decorative photos of the approved mockup: phones show only the first one. */
const HERO_PHOTOS = [
  '/products/camiseta-oversize-asfalto-negro.webp',
  '/products/buzo-con-capota-nocturno-gris.webp',
  '/products/chaqueta-bomber-metro-negro.webp',
]

const SECTION_BUTTON =
  'flex-1 border-2 border-white py-3 text-center font-button tracking-widest uppercase focus-visible:outline-2 focus-visible:outline-offset-4 md:w-56 md:flex-none'

/** Store home page (DESIGN.md, «Pantallas»): tinted photos, the two sections and what is new. */
export default function Home() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <div className="relative grid h-[440px] grid-cols-1 overflow-hidden md:h-[500px] md:grid-cols-3">
        {HERO_PHOTOS.map((src, index) => (
          <div key={src} className={`relative ${index === 0 ? '' : 'hidden md:block'}`}>
            <Image
              src={src}
              alt=""
              fill
              sizes="(min-width: 768px) 34vw, 100vw"
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'auto'}
              className="object-cover contrast-125 grayscale"
            />
          </div>
        ))}
        {/* Blue tint, used only here, fading to black behind the headline. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 mix-blend-multiply"
          style={{ background: 'linear-gradient(transparent 35%, #000), var(--brand-bright)' }}
        />
      </div>

      <div className="relative -mt-32 flex flex-col items-center gap-4 px-4 md:-mt-44">
        <h1 className="text-center font-display text-5xl leading-none md:text-7xl">
          {HOME_HEADLINE} <br className="md:hidden" />
          <span className="font-graffiti text-6xl text-accent-red md:text-7xl">{HOME_HEADLINE_ACCENT}</span>
        </h1>
        <div className="flex w-full gap-3 md:w-auto md:gap-4">
          <Link href="/hombre" className={SECTION_BUTTON}>
            Hombre
          </Link>
          <Link href="/mujer" className={SECTION_BUTTON}>
            Mujer
          </Link>
        </div>
      </div>

      <section aria-labelledby="nuevos-titulo" className="mx-auto w-full max-w-6xl px-4 py-6 md:px-10">
        <h2 id="nuevos-titulo" className="sr-only">
          Productos nuevos
        </h2>
        <Suspense fallback={<p className="py-8 text-center">Cargando…</p>}>
          <NewestProducts />
        </Suspense>
      </section>
    </main>
  )
}
