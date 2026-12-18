/**
 * Permanent demo-store notice shown on every page (spec 001, RF-002). It is sticky (not fixed) so
 * that at 200 % zoom it never covers the page content, and it has no close button on purpose.
 */
export function DemoBanner() {
  return (
    <aside
      aria-label="Aviso de tienda de demostración"
      className="sticky top-0 z-50 bg-neutral-900 px-4 py-2 text-center text-sm font-medium text-white"
    >
      <p>Tienda de demostración: no se hacen envíos ni cobros reales.</p>
    </aside>
  )
}
