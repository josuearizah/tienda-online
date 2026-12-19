import Link from 'next/link'

/**
 * Spanish page for addresses that do not exist. It renders inside the root layout, so the demo
 * notice is shown here too (spec 001, edge case «página no encontrada»).
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold">Página no encontrada</h1>
      <p>La dirección que buscas no existe o ya no está disponible.</p>
      <Link
        href="/"
        className="rounded underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Volver a la portada
      </Link>
    </main>
  )
}
