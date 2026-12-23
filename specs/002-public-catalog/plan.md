# Plan de implementación: Catálogo público

**Rama**: `002-public-catalog` | **Fecha**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

## Resumen
El backend gana un módulo `catalog` (tablas, datos de ejemplo y dos consultas de solo lectura). El
frontend gana portada de tienda, listados, búsqueda, ficha y `/estado`, con la marca RG4L Urban
diseñada con Impeccable. Decisiones en [research.md](./research.md).
Esta spec entrega la base visual; el rediseño y las animaciones van en una spec de diseño posterior.

## Contexto técnico
**Lenguaje**: Java 21; TypeScript 5 sobre Node.js 24.
**Dependencias actuales**: Spring Boot 4.2.1, Next.js 16.5.3, React 19, Tailwind CSS 4.
**Almacenamiento**: PostgreSQL 18 con Flyway; fotos en `frontend/public/products/`.
**Pruebas**: JUnit 6, Vitest y Playwright.
**Proyecto**: aplicación web, monolito modular.
**Rendimiento**: páginas visibles en menos de 3 s (RNF-003).
**Escala**: unos 24 productos.

## Dependencias nuevas (se instalan solo con tu aprobación del plan)

| Paquete (frontend) | Para qué |
|---|---|
| `shadcn` (herramienta, con `npx`), `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `tw-animate-css` | shadcn/ui |
| `@playwright/test` (desarrollo) y el navegador Chromium | Pruebas de recorridos |

El backend no añade librerías; usa la extensión `unaccent` de PostgreSQL. Si Impeccable propone una
tipografía o librería más, se pide aprobación aparte.

## Comprobación de la constitución
Resultado: **pasa** (antes de investigar y tras el diseño).

| Principio | Cómo se cumple |
|---|---|
| I. Dinero en enteros | `price_cents` y `priceCents` en base, API y frontend |
| II. Reglas en el backend | Filtros, orden, «agotado» y color mostrado se deciden en `CatalogService` (D4 para el filtro de precio) |
| III. Inventario por variante | `variants.stock` 0 o más; la reserva llega con los pagos |
| IV. Pago firmado | No aplica |
| V. Datos sensibles | No hay datos personales |
| VI. Pruebas primero | Cada tarea de lógica empieza en rojo; lo visual, con capturas |
| VII. Móvil y accesible | Desde 320 px; Lighthouse y teclado |
| VIII. Stack | shadcn/ui y Playwright ya figuran; sus paquetes van arriba |
| IX. Migraciones | `V2` y `V3`; pruebas en `tienda_test` |

## Estructura

```text
specs/002-public-catalog/demo-catalog.md            # lista de productos de ejemplo para aprobar
backend/src/main/java/com/tiendaonline/catalog/     # Controller → Service → repositorios, entidades y DTO
backend/src/main/resources/db/migration/            # V2__catalog_schema.sql, V3__demo_catalog.sql
backend/src/test/java/com/tiendaonline/catalog/
frontend/src/app/{page.tsx,hombre,mujer,buscar,producto/[slug],estado}/
frontend/src/components/{ui,catalog}/
frontend/src/lib/{catalog-api,catalog-params,money}.ts
frontend/public/products/                           # fotos y CREDITS.md
frontend/e2e/                                       # Playwright
```

Se reutiliza: `frontend/src/lib/env.ts` (`getBackendUrl`), el patrón de `backend-health.ts` (tiempo
máximo sin lanzar errores), `system-status.tsx` (pasa a `/estado`), `demo-banner.tsx` y
`shared/api/ApiError.java`.

También cambian: `layout.tsx` (marca, cabecera y búsqueda), `not-found.tsx`, `globals.css`,
`vitest.config.mts` (excluir `e2e/`), `package.json`, `ci.yml`, `README.md`, `LICENSE` (fotos de
terceros) y la sección «Comandos» de `AGENTS.md` (`npm run test:e2e`).

## Cobertura de requisitos

| Requisitos | Dónde |
|---|---|
| RF-001, RF-016, RF-017, RNF-006 | `layout.tsx`, rutas, diseño (D11), `README.md` |
| RF-002, RF-003 | `page.tsx`, `estado/` |
| RF-004, RF-005, RF-007 a RF-009, RF-011 | `catalog/` (D5, D6) y componentes de listado |
| RF-006, RF-010 | `catalog-params.ts`, listados (D10) |
| RF-012, RF-013 | `producto/[slug]` |
| RF-014, RF-015 | `V3`, `public/products/` (D1, D7) |
| RNF-001 a RNF-003 | Componentes, Lighthouse, capturas |
| RNF-004, RNF-005 | D5, D8 y pruebas con textos de ataque |
| RNF-007 | Orden de las tareas |

## Orden propuesto
1. Base: tablas y consultas con sus pruebas.
2. Fotos y datos de ejemplo (es el mayor riesgo: se hace pronto).
3. Dirección de diseño con Impeccable y tu aprobación.
4. Pantallas por historia: listado, ficha, filtros, búsqueda, estado.
5. Playwright en la CI, accesibilidad y documentación.

## Acciones de la persona responsable
1. Aprobar la dirección de diseño y las capturas.
2. Revisar las fotos y decidir si faltan colores de alguna prenda.
3. Añadir `e2e` a las comprobaciones obligatorias de `main` en GitHub.
4. Dar permiso para commits, `push` y pull request, y fusionarla.

## Seguimiento de complejidad
Sin violaciones de la constitución.
