'use client'

import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Reveal } from '@/components/motion/reveal'
import { HOME_BLOCKS } from '@/lib/copy'
import { categoryHref, HOME_CATEGORIES } from '@/lib/home-content'

/** The four categories with their photo: 2 by 2 on phones, in a row from tablets up. */
export function Categories() {
  return (
    <section aria-label={HOME_BLOCKS.categories}>
      <h2 className="sr-only">{HOME_BLOCKS.categories}</h2>
      <ul className="grid grid-cols-2 gap-0.5 md:grid-cols-4">
        {HOME_CATEGORIES.map((category, index) => (
          <Reveal as="li" key={category.slug} id={`category-${category.slug}`} index={index}>
            <Category {...category} />
          </Reveal>
        ))}
      </ul>
    </section>
  )
}

function Category({ slug, name, photo }: (typeof HOME_CATEGORIES)[number]) {
  const [failed, setFailed] = useState(false)

  return (
    <Link href={categoryHref(slug)} aria-label={name} className="group relative block aspect-[3/4] overflow-hidden bg-surface">
      {failed ? (
        <span role="img" aria-label={`No se pudo cargar la foto de ${name}`} className="block h-full" />
      ) : (
        // The product keeps its real color: the blue tint is only for the big photos (RF-016).
        <Image
          src={photo}
          alt=""
          fill
          sizes="(min-width: 768px) 25vw, 50vw"
          className="object-cover motion-safe:transition-[scale] motion-safe:duration-800 motion-safe:group-hover:scale-[1.07]"
          onError={() => setFailed(true)}
        />
      )}
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/90 to-transparent p-3 pt-16 lg:p-5 lg:pt-24">
        <span className="font-display text-[28px] leading-none lg:text-5xl">{name}</span>
        <span className="flex items-center justify-between border-t-2 border-white pt-2 text-[13px] font-extrabold uppercase group-hover:underline">
          Ver prendas
          <ArrowRight aria-hidden="true" className="size-5" />
        </span>
      </span>
    </Link>
  )
}
