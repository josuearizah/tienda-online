---
description: "Lista de tareas de la spec 003: diseño y experiencia de la tienda"
---

# Tareas: Diseño y experiencia de la tienda

**Entrada**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/catalog-api.md](./contracts/catalog-api.md),
[quickstart.md](./quickstart.md)

**Pruebas**: obligatorias (Principio VI, RNF-006). En cada tarea de lógica, primero se escribe la
prueba y se ve fallar; lo visual se verifica con capturas y tu revisión.

## Formato

`- [ ] T0NN [P] [HUx] [Responsable] Descripción con ruta — RF: … — Hecho cuando: …`

- **[P]**: se puede hacer en paralelo. **[HUx]**: historia de la spec.
- **[Responsable]**: la haces tú o necesita tu aprobación; Claude se detiene.
- **Ritmo**: una tarea, resumen y espera de tu «sigue».
- **Commits**: al cerrar cada fase, pidiendo permiso para commit y `push`.
- **Numeración**: seguida y en el orden de ejecución; si las tareas cambian, se renumeran.
- **En cada tarea de pantalla**: uso táctil y acabado (RNF-007, RNF-008) e iconos con nombre accesible.
- Rutas cortas: `JAVA` = `backend/src/main/java/com/tiendaonline/catalog`, `TEST` =
  `backend/src/test/java/com/tiendaonline/catalog`, `FE` = `frontend/src`.

---

## Fase 1: Base visual

- [X] T001 Actualizar `DESIGN.md` como guía vigente (colores, letras, rejilla, controles, iconos, fotos y movimiento), partiendo de `.impeccable/mocks/design-proposal.md` y de research.md D7 — RF: RF-001, RF-018 — Hecho cuando: el documento ya no dice «provisional» y no contradice la spec.
- [X] T002 Variables de color y de letra, botones y foco comunes en `FE/app/globals.css` y `FE/components/ui/button.tsx`, con su prueba actualizada — RF: RF-001, RNF-001 — Hecho cuando: lint, tipos y pruebas pasan y el foco se ve.

## Fase 2: Datos y tarjeta (bloquea las historias)

- [X] T003 Prueba primero en `TEST/ProductListIntegrationTest.java` (`isNew` en los 8 más recientes con y sin filtros; `colors` en orden, con `soldOut` por color y con filtro de talla) y después `JAVA/ProductSummary.java` y `CatalogService.java` según contracts/catalog-api.md y data-model.md — RF: RF-010, RF-011 — Hecho cuando: el servidor entrega los campos nuevos.
- [X] T004 Prueba primero y después el parámetro `slug` (repetible, máximo 24, uno inexistente no trae nada) en `JAVA/CatalogController.java`, `CatalogService.java` y `ProductSpecifications.java` — RF: RF-008 — Hecho cuando: pedir 6 `slug` devuelve esas 6 prendas.
- [X] T005 Prueba primero y después `isNew`, `colors` y `slug` en `FE/lib/catalog-api.ts` — RF: RF-008, RF-010, RF-011 — Hecho cuando: una respuesta sin esos campos se trata como fallo.
- [X] T006 Prueba primero y después `FE/components/catalog/product-card.tsx` y `product-photo.tsx`: círculos de color fuera del enlace, cambio de foto y de «Agotado», marca «Nuevo», segunda foto al pasar en PC, enlace con el color elegido y áreas de 44 px — RF: RF-010, RF-011, RNF-001, RNF-002 — Hecho cuando: se cambia de color con dedo y teclado sin salir de la página.
- [X] T007 [Responsable] Aprobar las capturas de la tarjeta en celular y PC — RF: RNF-006 — Hecho cuando: das el visto bueno.

## Fase 3: HU-1 Moverme por la tienda (P1) 🎯 MVP

**Prueba independiente**: en celular y PC, llegar a Hombre, Mujer, una categoría y la búsqueda, también solo con teclado.

- [X] T008 [HU1] Cinco perfiles en `frontend/playwright.config.ts` (Chrome celular y PC, WebKit celular y tableta, Firefox PC) y sus motores en `.github/workflows/ci.yml`; la descarga de WebKit y Firefox se pide antes — RF: RNF-009 — Hecho cuando: los recorridos actuales pasan en los cinco.
- [X] T009 [HU1] Recorrido en `frontend/e2e/navigation.spec.ts` (menú, «Categorías», buscador, Escape, foco, pie) y verlo fallar — RF: RF-002, RF-003, RF-004, RF-005 — Hecho cuando: la prueba está en rojo.
- [X] T010 [HU1] Prueba primero y después la cabecera fija que se reduce en `FE/components/site-header.tsx`; iconos de buscar y menú (`lucide-react`) — RF: RF-002, RF-014 — Hecho cuando: sigue visible al bajar y no tapa el foco.
- [X] T011 [HU1] Prueba primero y después el menú en `FE/components/navigation/` (celular a pantalla completa; PC panel de categorías con foto) y las 4 categorías con su foto en `FE/lib/home-content.ts`, con accesos `/buscar?categoria=` y cierre al cambiar de página (D5); iconos de menú y cerrar — RF: RF-003, RF-009 — Hecho cuando: se usa con teclado y devuelve el foco.
- [X] T012 [HU1] Prueba primero y después el buscador nuevo en `FE/components/catalog/search-form.tsx` (pantalla completa en celular, panel en PC); icono de buscar — RF: RF-004 — Hecho cuando: `frontend/e2e/search.spec.ts` sigue pasando.
- [X] T013 [HU1] Prueba primero y después `FE/components/site-footer.tsx` en `FE/app/layout.tsx`: tienda, categorías, `/estado`, aviso, «Fotos: Unsplash» con enlace a la licencia (D9), nombre en grande y «Volver arriba»; flecha en «Volver arriba» — RF: RF-005, RF-014, RF-017 — Hecho cuando: está en todas las páginas y el recorrido de T009 pasa.
- [X] T014 [HU1] Prueba primero y después «Saltar al contenido» en `FE/app/layout.tsx`, con un solo contenedor de destino (D11) — RF: RF-020 — Hecho cuando: es lo primero al pulsar Tab y lleva al contenido.
- [X] T015 [HU1] [Responsable] Aprobar las capturas de cabecera, menú, buscador y pie — RF: RNF-006 — Hecho cuando: das el visto bueno.

## Fase 4: HU-2 Portada (P1)

**Prueba independiente**: recorrer la portada de arriba abajo en celular y PC y usar cada acceso.

- [X] T016 [HU2] [Responsable] Aprobar las 6 prendas de «La calle manda» y las fotos nuevas (autor, enlace y tamaño) antes de descargarlas — RF: RF-008, RF-015 — Hecho cuando: das el visto bueno a las dos listas.
- [X] T017 [HU2] Descargar las fotos aprobadas a `frontend/public/home/` y sustituir las unisex en `frontend/public/products/` sin cambiar nombres; anotar origen y licencia en `CREDITS.md` — RF: RF-015 — Hecho cuando: Mujer se ve de mujer y cada foto tiene crédito.
- [X] T018 [HU2] Recorrido en `frontend/e2e/home.spec.ts` (orden de bloques, 8 «Nuevo», 6 y 4 prendas, pausa) y actualizar en `frontend/e2e/browse.spec.ts` la portada de 4 productos; verlo fallar — RF: RF-006, RF-007 — Hecho cuando: está en rojo.
- [X] T019 [HU2] Prueba primero y después las 6 prendas (3 de mujer y 3 de hombre) en `FE/lib/home-content.ts` y los textos de marca en `FE/lib/copy.ts` — RF: RF-008, RF-019 — Hecho cuando: ningún texto de marca queda escrito en un componente.
- [X] T020 [HU2] Prueba primero y después la portada principal con tinte azul y la franja con botón de pausa en `FE/components/home/`, usadas en `FE/app/page.tsx`, con marcador y texto alternativo si una foto no carga; iconos de pausa y reproducir — RF: RF-006, RF-007, RF-016 — Hecho cuando: la franja se pausa y se reanuda.
- [X] T021 [HU2] Prueba primero y después «Recién llegado» (8), categorías con foto, «Pa’l frío» (4) y la frase de marca; un bloque sin prendas no aparece y una foto de categoría que no carga muestra un marcador; flecha en los accesos — RF: RF-006, RF-009 — Hecho cuando: cada acceso lleva a su sitio.
- [X] T022 [HU2] Prueba primero y después «La calle manda»: deslizable en celular; en PC avanza con el scroll y el foco del teclado muestra la prenda (D6) — RF: RF-006, RF-008, RNF-001, RNF-003 — Hecho cuando: las 6 se alcanzan con dedo, ratón y teclado, y T018 pasa.
- [X] T023 [HU2] [Responsable] Aprobar las capturas de la portada — RF: RNF-006 — Hecho cuando: das el visto bueno.

## Fase 5: HU-3 Listado (P2)

**Prueba independiente**: los recorridos de filtros y orden de la spec 002, en celular y PC.

- [X] T024 [HU3] Ampliar `frontend/e2e/filters.spec.ts` (accesos por categoría, «Viendo X de Y», «Ver N prendas», sin resultados con 4 nuevas) y verlo fallar — RF: RF-012 — Hecho cuando: está en rojo.
- [X] T025 [HU3] Prueba primero y después `FE/app/api/products/count/route.ts` (D4 y contrato) — RF: RF-012, RF-017 — Hecho cuando: devuelve el total o `503` con código y mensaje.
- [X] T026 [HU3] Prueba primero y después `FE/components/catalog/filters.tsx`: barra fija «Filtrar» y «Ordenar», panel con «Ver N prendas», columna fija en PC y controles nuevos; iconos de filtrar y ordenar (con texto en PC) — RF: RF-012, RF-017, RNF-001, RNF-002 — Hecho cuando: el número coincide con los resultados.
- [X] T027 [HU3] Prueba primero y después `FE/components/catalog/section-listing.tsx` y `search-results.tsx`: título (nombre de la categoría si hay una y no hay texto), número de prendas, accesos por categoría, «Viendo X de Y» y 4 nuevas de su sección cuando los filtros no dan resultados (una búsqueda por nombre sin coincidencias sigue como en la spec 002) — RF: RF-009, RF-012 — Hecho cuando: T024 pasa.
- [X] T028 [HU3] Prueba primero y después el anuncio de cuántas prendas quedan al filtrar u ordenar, en `FE/components/catalog/section-listing.tsx` y `search-results.tsx` (D11) — RF: RF-021 — Hecho cuando: el texto cambia sin mover el foco.
- [X] T029 [HU3] [Responsable] Aprobar las capturas del listado y los filtros — RF: RNF-006 — Hecho cuando: das el visto bueno.

## Fase 6: HU-4 Ficha (P2)

**Prueba independiente**: abrir fichas de las cuatro categorías en celular y PC.

- [X] T030 [HU4] Ampliar `frontend/e2e/product.spec.ts` (ruta de regreso, orden de datos, parecidas sin la actual y de su sección) y verlo fallar — RF: RF-013 — Hecho cuando: está en rojo.
- [X] T031 [HU4] Prueba primero y después `FE/components/catalog/product-detail.tsx` y `product-options.tsx`: ruta de regreso, orden, datos fijos en PC — RF: RF-013, RF-017 — Hecho cuando: color y talla funcionan como en la spec 002.
- [X] T032 [HU4] Prueba primero y después «También te puede gustar» en `FE/components/catalog/related-products.tsx` (D3: hasta 4; hombre ve hombre y unisex, mujer ve mujer y unisex, unisex toda la categoría), leyendo `section` en `FE/lib/catalog-api.ts` — RF: RF-013 — Hecho cuando: T030 pasa.
- [X] T033 [HU4] [Responsable] Aprobar las capturas de la ficha — RF: RNF-006 — Hecho cuando: das el visto bueno.

## Fase 7: HU-5 Movimiento (P3)

**Prueba independiente**: recorrer las pantallas con y sin «reducir movimiento».

- [X] T034 [HU5] Recorrido en `frontend/e2e/motion.spec.ts` con «reducir movimiento» (todo visible y quieto) y verlo fallar donde aún no se cumpla — RF: RNF-003 — Hecho cuando: la prueba existe.
- [X] T035 [HU5] Prueba primero y después `FE/components/motion/` (aparición escalonada visible si el código no corre) y aplicar entrada del titular y fotos, acercamiento, frase que se enciende y apertura de paneles (D6) — RF: RNF-003, RNF-005 — Hecho cuando: T034 pasa y `package.json` no tiene librerías nuevas.

## Fase 8: Cambios pedidos tras probar la tienda (2026-12-30)

**Prueba independiente**: recorrer Hombre y Mujer sin ver nada de la otra sección, y la portada y el pie con sus animaciones en celular y PC.

- [ ] T036 [HU3] [Responsable] Aprobar las 9 fotos con hombres (autor, enlace y tamaño) antes de descargarlas — RF: RF-015 — Hecho cuando: das el visto bueno a la lista.
- [ ] T037 [HU3] Descargar las fotos aprobadas en `frontend/public/products/` sin cambiar nombres y actualizar `CREDITS.md` — RF: RF-015 — Hecho cuando: en Hombre no sale ninguna modelo mujer, en Mujer ningún modelo hombre (se revisan las dos secciones) y cada foto tiene crédito.
- [ ] T038 [HU3] Pruebas primero en `TEST/DemoCatalogTest.java`, `ProductListIntegrationTest.java` y `MigrationsTest.java`, y después la migración `V4__no_unisex.sql` y el código de `JAVA` sin unisex (D18, data-model.md `products.section`) — RF: RF-027 — Hecho cuando: ninguna prenda es unisex y Hombre tiene 11 y Mujer 13.
- [ ] T039 [HU3] Prueba primero y después quitar unisex en `FE/lib/catalog-api.ts`, `FE/components/catalog/product-detail.tsx` y `related-products.tsx`, y en los recorridos `product.spec.ts` y `browse.spec.ts` — RF: RF-013, RF-027 — Hecho cuando: la ruta de regreso y las parecidas son siempre de una sección.
- [ ] T040 [HU3] Prueba primero y después «Camisetas» o «Camisetas y tops» según la sección (D19) en listados, filtros, ficha, portada, menú y pie — RF: RF-028 — Hecho cuando: «tops» solo aparece en Mujer.
- [ ] T041 [HU2] Prueba primero y después la franja sin pausa en `FE/components/home/marquee.tsx` y `frontend/e2e/home.spec.ts` — RF: RF-007 — Hecho cuando: no hay botón y no se detiene al pasar el ratón.
- [ ] T042 [HU5] Prueba primero (`frontend/e2e/motion.spec.ts` reescrita) y después todas las animaciones activas también con «reducir movimiento»: `FE/components/motion/`, `globals.css`, paneles, portada, tarjetas y «La calle manda» (D6) — RF: RNF-003 — Hecho cuando: con y sin «reducir movimiento» se ve igual.
- [ ] T043 [HU5] Prueba primero y después la portada con profundidad, las fotos que se destapan y los títulos que entran de lado una sola vez, en lugar de subir — RF: RF-029, RNF-005 — Hecho cuando: ocurren en celular y PC, nada queda escondido y no hay librerías nuevas.
- [ ] T044 [HU1] Prueba primero y después el pie nuevo en `FE/components/site-footer.tsx` con el nombre que se ilumina, el copyright con el año actual (D20) y sin «Estado de la tienda»; actualizar `navigation.spec.ts` — RF: RF-005, RF-029 — Hecho cuando: está en todas las páginas y el recorrido pasa.
- [ ] T045 [Responsable] Probar en tu celular y tu PC los cambios y las animaciones, y aprobar el pie y las fotos — RF: RNF-006 — Hecho cuando: lo apruebas.

---

## Fase 9: Estados, calidad y cierre

- [ ] T046 Prueba primero y después siluetas de carga, «Reintentar» (D10), «no encontrada» con buscador y accesos, y `/estado` con el estilo nuevo, en `FE/components/catalog/` y `FE/app/` — RF: RF-001, RF-014 — Hecho cuando: con el backend detenido se ve el mensaje y «Reintentar» funciona al volver.
- [ ] T047 Prueba primero y después título y descripción de cada página, vista previa al compartir, «no indexar» y `SITE_URL` en `FE/app/` (D12), documentada en `README.md` — RF: RF-022, RF-024, RF-026 — Hecho cuando: las etiquetas de portada, sección y ficha son las esperadas, también sin foto.
- [ ] T048 Icono `FE/app/icon.png` y `apple-icon.png` en lugar de `favicon.ico`, `FE/app/manifest.ts` para la pantalla de inicio en Android, y color de la barra en `FE/app/layout.tsx` (D13) — RF: RF-023 — Hecho cuando: la pestaña muestra el icono nuevo y el `manifest` lo declara.
- [ ] T049 [Responsable] Aprobar el icono — RF: RF-023 — Hecho cuando: das el visto bueno.
- [ ] T050 Prueba primero y después `FE/app/error.tsx` y `global-error.tsx` (D14) — RF: RF-025 — Hecho cuando: un error forzado muestra el mensaje en español y «Reintentar».
- [ ] T051 Repaso de uso táctil y acabado en todas las pantallas: muescas, fondo quieto con paneles, respuesta al tocar, precios alineados y titulares (D15); revisar además el rastro de texto visto una vez en celular entre el aviso de demostración y la cabecera al bajar en la ficha — RF: RNF-007, RNF-008 — Hecho cuando: cada punto se comprueba en los perfiles de celular y PC.
- [ ] T052 Seguir quickstart.md completo, incluidos todos los recorridos de la spec 002 — RF: RF-017 — Hecho cuando: cada paso da el resultado esperado o queda anotado.
- [ ] T053 Lighthouse en portada, listado, ficha y menú abierto, contraste, teclado, 320, 768, 1280 y 1920 px, celular en horizontal y texto al 200 % — RF: RNF-001, RNF-002, RNF-004 — Hecho cuando: no hay errores A ni AA salvo la franja sin pausa (RNF-001), no hay desplazamiento lateral y el contenido principal carga en menos de 3 s sin saltos.
- [ ] T054 [Responsable] Probar la tienda en los dispositivos y navegadores reales que tengas y anotar cuáles en quickstart.md — RF: RNF-009 — Hecho cuando: queda la lista con su resultado.
- [ ] T055 [Responsable] Entregar o aprobar los textos definitivos; aplicarlos en `FE/lib/copy.ts` y sus pruebas — RF: RF-019 — Hecho cuando: ningún texto es provisional.
- [ ] T056 Actualizar `README.md` y `PRODUCT.md` si algo cambió, comprobar que no hay secretos y ejecutar todas las pruebas — RF: RNF-006 — Hecho cuando: todo en verde, con los resultados informados.
- [ ] T057 Con tu permiso, `push` y pull request — RF: RF-017 — Hecho cuando: `backend`, `frontend` y `e2e` están en verde.
- [ ] T058 [Responsable] Revisar y fusionar la pull request — RF: RF-001 — Hecho cuando: la spec 003 está en `main`.

---

## Dependencias y orden

- Fase 1 → Fase 2 → HU-1 → HU-2. T008 antes de T009. T003 → T004 → T005 → T006. T016 → T017 → T020.
- T011 crea `home-content.ts` (categorías) y T019 le añade las 6 prendas.
- HU-3 y HU-4 necesitan las fases 2 y 3; HU-5 va después de HU-2, HU-3 y HU-4; la fase 8 va antes de la 9.
- T055 antes de T057.
- Fase 8: T036 → T037 → T038 → T039 → T040; T042 → T043 → T044; T045 al final de la fase.

## En paralelo

Ninguna por ahora: se avanza de una en una, esperando tu «sigue».

## Estrategia de entrega

1. **MVP**: fases 1 a 3 (estilo, tarjeta y navegación).
2. Portada, listado y ficha.
3. Movimiento, cambios tras probar, calidad y fusión.
