# Investigación: Catálogo público (002)

Las marcadas con **(aprobada)** las eligió la persona responsable el 2026-12-21; el resto se aprueban
junto con el plan.

## D1. Fotos en el repositorio **(aprobada)** — RF-015
- **Decisión**: archivos WebP comprimidos en `frontend/public/products/`, servidos con `next/image`.
  La base guarda la ruta. El origen, autor y licencia de cada foto van en
  `frontend/public/products/CREDITS.md`.
- `LICENSE` reserva todos los derechos: se añade que las fotos de terceros conservan su propia
  licencia.
- **Descartado**: almacén externo (cuenta y claves). La spec de administración de productos decide las subidas.

## D2. Componentes: shadcn/ui **(aprobada)** — RNF-001, RNF-002
- **Decisión**: se añaden solo los componentes usados (botón, casilla, campo, selector, grupo de
  opciones y panel lateral para filtros en móvil).

## D3. Pruebas de navegador con Playwright en la CI **(aprobada)** — RNF-007
- **Decisión**: `@playwright/test` en `frontend/e2e/`, solo recorridos clave y en Chromium móvil y de
  escritorio. Trabajo nuevo `e2e` en `ci.yml` (PostgreSQL, backend y frontend).

## D4. Filtro de precio y Principio II **(aprobada)** — RF-007
- **Decisión**: no lo incumple. El mínimo y el máximo solo filtran; nunca fijan precios ni totales.
  La constitución no cambia. La persona escribe pesos; el frontend los pasa a centavos.

## D5. Consultas y protección contra inyección — RF-007, RF-009, RNF-004
- **Decisión**: Criteria/Specification de Spring Data JPA (ya incluido): todos los valores van como
  parámetros. El orden sale de una lista cerrada, nunca del texto recibido. La búsqueda localiza el
  texto dentro del nombre (`position`), así `%`, `_` y `\` no tienen significado especial.
- **Descartado**: SQL armado concatenando textos.

## D6. Búsqueda sin tildes — RF-011
- **Decisión**: extensión `unaccent` de PostgreSQL (incluida con PostgreSQL; el dueño de la base
  puede crearla) con `lower`, y coincidencia parcial. Sin índice especial: son unos 24 productos.
- **Descartado**: columna normalizada mantenida a mano.

## D7. Datos de ejemplo como migración — RF-014
- **Decisión**: `V3__demo_catalog.sql`. Las pruebas vacían las tablas dentro de su transacción e
  insertan sus propios datos, así no dependen del catálogo de ejemplo.
- Quitar los datos de ejemplo algún día será otra migración.

## D8. XSS — RNF-005
- **Decisión**: React escapa los textos; queda prohibido `dangerouslySetInnerHTML`. Las rutas de foto
  salen de la base, nunca de la dirección. Las pruebas usan textos de ataque.

## D9. Lectura de datos en el frontend — RF-005, RF-012, RNF-003
- **Decisión**: componentes de servidor que llaman al backend (`BACKEND_URL`), como en la 001 (D3):
  el navegador no conoce el backend. Sin caché (el stock debe ser actual): cada lectura va dentro de
  `<Suspense>` con `await connection()`, así la construcción no necesita backend.
- **Espera máxima: 10 s** para el catálogo; después, mensaje de problema temporal. (La 001 usa 70 s
  solo para el indicador de estado, que no cambia.)
- Con `cacheComponents`, una ficha inexistente muestra «no encontrada», pero la respuesta puede
  salir con estado 200 porque la página ya empezó a enviarse. La spec solo exige la página.

## D10. «Ver más», filtros y volver atrás — RF-006, RF-010
- **Decisión**: todo el estado va en la dirección (`?pagina=2` muestra 24). Se actualiza sin saltar
  al principio. Next.js conserva la página anterior (guía `preserving-ui-state`), así que al volver
  se ve igual; Playwright lo comprueba.

## D11. Diseño con Impeccable — RNF-006
- **Decisión**: antes de las pantallas, definir la dirección de diseño de RG4L Urban (`PRODUCT.md` y
  `DESIGN.md`, en español) y aprobarla. Las pantallas se revisan con capturas.

## Versiones instaladas (T001, 2026-12-21)
- shadcn 4.24.1 (desarrollo; estilo `radix-nova`), `radix-ui` 1.9, `class-variance-authority` 0.7,
  `clsx` 2.1, `tailwind-merge` 3.7, `lucide-react` 1.x y `tw-animate-css` 1.5.
- La herramienta intenta instalar el paquete `cn`, que no está aprobado. Tras cada
  `npx shadcn add`, cambiar el `import` a `@/lib/utils` y ejecutar `npm uninstall cn`.
- `@playwright/test` 1.66.1 con Chromium (T002).
- Diseño (T010 y T011): base provisional en `DESIGN.md`. Letras aprobadas el 2026-12-21: Pirata One,
  Rubik Wet Paint, Anton y Archivo, desde Google Fonts con `next/font`, sin librerías nuevas.
