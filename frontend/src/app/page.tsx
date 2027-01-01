import { Suspense } from 'react'
import { Categories } from '@/components/home/categories'
import { Hero } from '@/components/home/hero'
import { Marquee } from '@/components/home/marquee'
import { ProductBlock } from '@/components/home/product-block'
import { StreetBlock } from '@/components/home/street-block'
import { LitPhrase } from '@/components/motion/lit-phrase'
import { BRAND_PHRASE, BRAND_PHRASE_ACCENT, HOME_BLOCKS } from '@/lib/copy'
import { categoryHref } from '@/lib/home-content'

const WARM_CATEGORY = 'buzos-y-chaquetas'

const LOADING = <p className="py-8 text-center">Cargando…</p>

/** Store home page (RF-006, DESIGN.md, «Pantallas»). */
export default function Home() {
  return (
    <main className="flex w-full flex-1 flex-col">
      <Hero />
      <Marquee />
      <Suspense fallback={LOADING}>
        <ProductBlock title={HOME_BLOCKS.newest} query={{ limit: 8 }} href="/buscar" />
      </Suspense>
      <Categories />
      <Suspense fallback={LOADING}>
        <StreetBlock />
      </Suspense>
      <Suspense fallback={LOADING}>
        <ProductBlock
          title={HOME_BLOCKS.warm}
          query={{ category: [WARM_CATEGORY], limit: 4 }}
          href={categoryHref(WARM_CATEGORY)}
        />
      </Suspense>
      <LitPhrase
        text={BRAND_PHRASE}
        accent={BRAND_PHRASE_ACCENT}
        className="mx-auto max-w-[1100px] px-4 py-14 text-center font-display text-4xl leading-tight lg:py-28 lg:text-[88px]"
      />
    </main>
  )
}
