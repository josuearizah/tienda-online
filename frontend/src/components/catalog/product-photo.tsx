'use client'

import Image from 'next/image'
import { useState } from 'react'

type Props = {
  src: string | null
  name: string
  /** Widths the photo takes on screen, so the browser downloads a suitable size. */
  sizes: string
}

/**
 * Product photo at 4:5 (DESIGN.md, «Formas»). Without a photo, or when it does not load, shows a
 * placeholder with alternative text so the page stays usable.
 */
export function ProductPhoto({ src, name, sizes }: Props) {
  const [failed, setFailed] = useState(false)

  return (
    <div className="relative aspect-[4/5] w-full border border-border">
      {src && !failed ? (
        <Image src={src} alt={`Foto de ${name}`} fill sizes={sizes} className="object-cover" onError={() => setFailed(true)} />
      ) : (
        <div
          role="img"
          aria-label={`Foto no disponible de ${name}`}
          className="grid h-full place-items-center text-sm text-muted-foreground"
        >
          Sin foto
        </div>
      )}
    </div>
  )
}
