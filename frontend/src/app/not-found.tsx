import Link from 'next/link'

/**
 * Spanish page for addresses that do not exist. It renders inside the root layout, so the demo
 * notice is shown here too (spec 001, edge case «página no encontrada»).
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center text-center gap-4 px-4 py-16">
      <h1 className="font-graffiti text-4xl">Página no encontrada</h1>
      <p>La dirección que buscas no existe o ya no está disponible.</p>
      <Link
        href="/"
        className="border-2 border-white px-6 py-3 font-button uppercase tracking-widest focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        Volver a la portada
      </Link>
    </main>
  )
}
