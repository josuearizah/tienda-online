import { SystemStatus } from "@/components/system-status";

/**
 * Placeholder home page for spec 001: it only shows what the store is and the system status.
 * The catalog (spec 002) will replace it.
 */
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-8 px-4 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold wrap-anywhere">
          Tienda
          <wbr />
          Online
        </h1>
        <p>Tienda de ropa online para hombre y mujer, en Colombia.</p>
        <p>Muy pronto: el catálogo.</p>
      </header>
      <SystemStatus />
    </main>
  );
}
