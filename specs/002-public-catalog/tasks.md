---
description: "Lista de tareas de la spec 002: catálogo público"
---

# Tareas: Catálogo público

**Entrada**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/catalog-api.md](./contracts/catalog-api.md),
[contracts/store-urls.md](./contracts/store-urls.md), [quickstart.md](./quickstart.md)

**Pruebas**: obligatorias (Principio VI, RNF-007). En cada tarea de lógica, primero se escribe la
prueba y se ve fallar; lo visual se verifica con capturas y tu revisión.

## Formato

`- [ ] T0NN [P] [HUx] [Responsable] Descripción con ruta — RF: … — Hecho cuando: …`

- **[P]**: se puede hacer en paralelo. **[HUx]**: historia de la spec.
- **[Responsable]**: la haces tú o necesita tu aprobación; Claude se detiene.
- **Commits**: al cerrar cada fase, pidiendo permiso para commit y `push`.
- Rutas cortas: `JAVA` = `backend/src/main/java/com/tiendaonline/catalog`, `TEST` =
  `backend/src/test/java/com/tiendaonline/catalog`.

---

## Fase 1: Preparación

- [X] T001 Configurar shadcn/ui en `frontend/` (`components.json`, `src/lib/utils.ts`) con las dependencias aprobadas en plan.md; anotar versiones en `research.md` — RF: RNF-001 — Hecho cuando: hay un botón de ejemplo que compila y pasan lint, tipos y pruebas.
- [X] T002 Añadir `@playwright/test` con `frontend/playwright.config.ts` (móvil y escritorio, Chromium), script `test:e2e`, una prueba de humo en `frontend/e2e/smoke.spec.ts` y excluir `e2e/` en `frontend/vitest.config.mts`; documentar el comando en `README.md` y en «Comandos» de `AGENTS.md` (D3) — RF: RNF-007 — Hecho cuando: la prueba de humo pasa en tu equipo y `npm test` no la ejecuta.
- [X] T003 Añadir el trabajo `e2e` en `.github/workflows/ci.yml` (PostgreSQL 18, backend, frontend construido y Playwright, con valores ficticios) — RF: RNF-007 — Hecho cuando: el trabajo está definido; se verá en verde al abrir la pull request.

## Fase 2: Base (bloquea las historias)

- [X] T004 Prueba primero en `backend/src/test/java/com/tiendaonline/MigrationsTest.java` (versión `2`, tablas y sus restricciones) y después `backend/src/main/resources/db/migration/V2__catalog_schema.sql` con `unaccent`, según data-model.md: `categories.slug`, `categories.size_type`, `categories.allows_unisex`, `products.slug`, `products.price_cents`, `products.section`, `colors.slug`, `product_colors.color_id`, `product_colors.image_path`, `variants.size`, `variants.stock` — RF: RF-014 — Hecho cuando: la base rechaza precios de 0, stock negativo y repetidos.
- [X] T005 Prueba primero en `TEST/CatalogRepositoryTest.java` y después entidades y repositorios en `JAVA/` para las cinco tablas — RF: RF-005, RF-013 — Hecho cuando: el servidor lee un producto con sus colores y tallas y arranca con `ddl-auto=validate`.
- [X] T006 [Responsable] Aprobar la lista de unos 24 productos (nombre, descripción, categoría, sección, precio, colores, tallas y agotados) que Claude propone en `specs/002-public-catalog/demo-catalog.md` — RF: RF-014 — Hecho cuando: das el visto bueno a la lista.
- [X] T007 Buscar las fotos en un banco libre, comprimirlas en `frontend/public/products/` y registrar origen, autor y licencia en `frontend/public/products/CREDITS.md`; si falta un color, parar y consultarte — RF: RF-015 — Hecho cuando: cada color de cada producto tiene foto y licencia anotada.
- [X] T008 [Responsable] Revisar las fotos — RF: RF-015 — Hecho cuando: las apruebas o pides cambios.
- [X] T009 Prueba primero `TEST/DemoCatalogTest.java` (cantidad, las cuatro categorías, hay agotados, cada foto existe, tallas y unisex según data-model.md `categories.size_type` y `categories.allows_unisex`) y después `V3__demo_catalog.sql` (D7) — RF: RF-004, RF-014, RF-015 — Hecho cuando: al arrancar, la base trae el catálogo aprobado.
- [X] T010 Definir con Impeccable la dirección de diseño de RG4L Urban en `PRODUCT.md` y `DESIGN.md` (en español), incluidos portada, listado, ficha y filtros en móvil — RF: RF-001, RNF-002, RNF-006 — Hecho cuando: hay una propuesta que puedes ver.
- [X] T011 [Responsable] Aprobar la dirección de diseño (tipografías y librerías extra se aprueban aparte) — RF: RNF-006 — Hecho cuando: das el visto bueno.
- [X] T012 Prueba primero (textos de marca, cabecera y «no encontrada») y después aplicar la marca: estilos en `frontend/src/app/globals.css`, cabecera con accesos a Hombre y Mujer, título y descripción en `layout.tsx`, `not-found.tsx`, conservando el aviso — RF: RF-001, RF-017 — Hecho cuando: toda la tienda dice «RG4L Urban» y el aviso sigue visible.

## Fase 3: HU-1 Recorrer el catálogo (P1) 🎯 MVP

**Prueba independiente**: desde la portada, entrar a cada sección y recorrer todos sus productos.

Empieza con HU-5 adelantada (T013), para que el indicador no desaparezca al cambiar la portada.

- [X] T013 [HU5] Prueba primero (página y `frontend/e2e/smoke.spec.ts` sobre `/estado`) y después `frontend/src/app/estado/page.tsx` con `system-status.tsx` — RF: RF-003 — Hecho cuando: el indicador de la spec 001 funciona en `/estado`.
- [X] T014 [HU1] Recorrido en `frontend/e2e/browse.spec.ts` (portada, sección y «Ver más») y verlo fallar — RF: RF-002, RF-006 — Hecho cuando: la prueba existe y está en rojo.
- [X] T015 [HU1] Prueba primero `TEST/ProductListIntegrationTest.java` (sección, unisex, novedades primero, `limit` y sus extremos, `total`, `soldOut`) y después el listado en `JAVA/CatalogController.java` y `CatalogService.java` según contracts/catalog-api.md — RF: RF-002, RF-004, RF-005, RF-006 — Hecho cuando: el servidor entrega los productos de cada sección.
- [X] T016 [P] [HU1] Prueba primero y después `frontend/src/lib/money.ts` (centavos a pesos) y `frontend/src/lib/catalog-api.ts` (espera máxima de 10 s, sin lanzar errores, registra causa y hora del fallo sin datos sensibles, D9) — RF: RF-005 — Hecho cuando: la tienda pide productos, distingue un fallo y lo registra.
- [X] T017 [HU1] Prueba primero y después `frontend/src/components/catalog/product-card.tsx` y `product-grid.tsx` (foto o marcador con texto alternativo, precio, «agotado», lista vacía y problema temporal) — RF: RF-005 — Hecho cuando: las tarjetas se ven bien y avisan de los fallos en español.
- [X] T018 [HU1] Prueba primero y después `frontend/src/app/hombre/page.tsx` y `mujer/page.tsx` con «Ver más» y `?pagina=` (D10) — RF: RF-004, RF-006, RF-016 — Hecho cuando: se ven 12 y el botón añade más.
- [X] T019 [HU1] Prueba primero y después la portada en `frontend/src/app/page.tsx`: accesos y 4 productos nuevos, sin el indicador — RF: RF-002, RF-003 — Hecho cuando: la portada es de tienda y el recorrido de T014 pasa.

## Fase 4: HU-2 Ficha de producto (P1)

**Prueba independiente**: abrir un producto, cambiar de color y revisar las tallas.

- [X] T020 [HU2] Recorrido en `frontend/e2e/product.spec.ts` (de la portada a una ficha en 3 pasos o menos, cambiar color, recargar, producto inexistente y volver atrás tras «Ver más») y verlo fallar — RF: RF-010, RF-012 — Hecho cuando: la prueba existe y está en rojo.
- [X] T021 [HU2] Prueba primero `TEST/ProductDetailIntegrationTest.java` (disponibilidad por talla sin revelar cantidades, 404 `PRODUCT_NOT_FOUND`, `slug` con texto de ataque) y después `GET /api/products/{slug}` en `JAVA/` — RF: RF-012, RF-013, RNF-004 — Hecho cuando: el servidor entrega la ficha completa.
- [X] T022 [HU2] Prueba primero y después `frontend/src/components/catalog/product-options.tsx` (color, talla sin preselección, «agotado» con texto, `?color=`, teclado) — RF: RF-012, RF-013, RNF-001 — Hecho cuando: cambiar de color cambia foto y tallas.
- [X] T023 [HU2] Prueba primero y después `frontend/src/app/producto/[slug]/page.tsx` con «no encontrada», problema temporal y título propio; enlazar las tarjetas — RF: RF-012, RF-016 — Hecho cuando: se abre la ficha desde un listado y el recorrido de T020 pasa.

## Fase 5: HU-3 Filtrar y ordenar (P2)

**Prueba independiente**: combinar filtros, copiar la dirección y abrirla en otra pestaña.

- [X] T024 [HU3] Recorrido en `frontend/e2e/filters.spec.ts` (filtrar, ordenar, recargar y volver) y verlo fallar — RF: RF-010 — Hecho cuando: la prueba existe y está en rojo.
- [X] T025 [HU3] Prueba primero `TEST/ProductFilterIntegrationTest.java` (cada filtro, varios a la vez, talla y color en la misma variante, agotados, color mostrado, tres órdenes, precio inválido 400, valores desconocidos, textos de ataque, `filters`) — RF: RF-007, RF-008, RF-009, RNF-004 — Hecho cuando: las pruebas existen y fallan.
- [X] T026 [HU3] Implementar filtros y orden con Specification en `JAVA/ProductSpecifications.java` y `CatalogService.java` (D5) — RF: RF-007, RF-008, RF-009 — Hecho cuando: las pruebas de T025 pasan.
- [X] T027 [P] [HU3] Prueba primero y después `frontend/src/lib/catalog-params.ts` (leer y escribir la dirección, pesos a centavos, ignorar lo mal formado, límites de `pagina`, volver a página 1) — RF: RF-010 — Hecho cuando: la dirección y los filtros siempre coinciden.
- [X] T028 [HU3] Prueba primero y después `frontend/src/components/catalog/filters.tsx` (panel lateral en móvil, orden, rango de precios con aviso, «quitar filtros») — RF: RF-007, RF-009, RNF-001, RNF-002 — Hecho cuando: se filtra con ratón, dedo y teclado.
- [X] T029 [HU3] Prueba primero y después integrar filtros en `/hombre` y `/mujer`, con color filtrado en tarjeta y ficha — RF: RF-008, RF-010 — Hecho cuando: filtrar negro abre en negro y el recorrido de T024 pasa.

## Fase 6: HU-4 Buscar por nombre (P2)

**Prueba independiente**: buscar desde distintas páginas, con y sin tildes.

- [X] T030 [HU4] Recorrido en `frontend/e2e/search.spec.ts`, con `<script>` como búsqueda, y verlo fallar — RF: RF-011, RNF-005 — Hecho cuando: la prueba existe y está en rojo.
- [X] T031 [HU4] Prueba primero `TEST/ProductSearchIntegrationTest.java` (tildes, mayúsculas, parte del nombre, `%`, `_`, `\`, texto de ataque y de más de 100 caracteres) y después el parámetro `q` (D6) — RF: RF-011, RNF-004 — Hecho cuando: «pantalon» encuentra «Pantalón».
- [X] T032 [HU4] Prueba primero y después `frontend/src/components/catalog/search-form.tsx` en la cabecera de todas las páginas — RF: RF-011, RNF-001, RNF-005 — Hecho cuando: se puede buscar desde cualquier página.
- [X] T033 [HU4] Prueba primero y después `frontend/src/app/buscar/page.tsx` con filtros, orden, «Ver más» y sin resultados — RF: RF-006, RF-007, RF-009, RF-011 — Hecho cuando: se comporta como un listado y el recorrido de T030 pasa.

## Fase 7: Calidad y cierre

- [X] T034 Seguir quickstart.md completo, con el backend detenido incluido — RF: RF-001 a RF-017 — Hecho cuando: cada paso da el resultado esperado o queda anotado.
- [X] T035 Lighthouse (accesibilidad y modo móvil) en portada, listado y ficha, teclado y capturas a 320 px, escritorio y zoom 200 % — RF: RNF-001, RNF-002, RNF-003 — Hecho cuando: no hay errores A ni AA y cargan en menos de 3 s.
- [X] T036 [Responsable] Revisar en las capturas que todo funciona con la base visual actual (el rediseño es de la spec de diseño) — RF: RNF-002, RNF-006 — Hecho cuando: apruebas el funcionamiento; los cambios de aspecto van a la spec de diseño.
- [X] T037 Actualizar `README.md` (marca, catálogo, pruebas) y `LICENSE` (fotos de terceros) — RF: RF-001, RF-015 — Hecho cuando: el repositorio describe la tienda real y sus fotos.
- [X] T038 Comprobar que no hay secretos ni `dangerouslySetInnerHTML`, y ejecutar todas las pruebas — RF: RNF-004, RNF-005, RNF-007 — Hecho cuando: todo en verde, con los resultados informados.
- [X] T039 Con tu permiso, `push` y pull request — RF: RF-001 — Hecho cuando: `backend`, `frontend` y `e2e` están en verde.
- [X] T040 [Responsable] Añadir `e2e` a las comprobaciones obligatorias de `main` en GitHub — RF: RNF-007 — Hecho cuando: una pull request con `e2e` en rojo no se puede fusionar.
- [X] T041 [Responsable] Revisar y fusionar la pull request — RF: RF-001 — Hecho cuando: la spec 002 está en `main`.

---

## Dependencias y orden

- Fase 1 → Fase 2 → T013 → HU-1. T006 → T007 → T008 → T009. T010 → T011 → T012.
- HU-2 y HU-3 necesitan HU-1; HU-4 necesita HU-3 (reutiliza filtros); HU-5 (T013) solo necesita la
  Fase 2 y va antes de cambiar la portada.
- T003 se comprueba en T039; T040 necesita que `e2e` haya corrido una vez.

## En paralelo

T015 (backend) con T016 (frontend); T025 con T027. Se avanza de una en una, esperando tu «sigue».

## Estrategia de entrega

1. **MVP**: fases 1 a 3 (marca, catálogo de ejemplo y listados).
2. Ficha, filtros y búsqueda.
3. Calidad, documentación y fusión.
