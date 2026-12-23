# Plan de implementación: Diseño y experiencia de la tienda

**Rama**: `003-store-design` | **Fecha**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

## Resumen
Se rehace el aspecto de la tienda (cabecera, menú, buscador, pie, portada, listado, ficha y
estados) con el estilo gótico negro y movimiento propio. El backend solo amplía `GET /api/products`.
Decisiones en [research.md](./research.md), contrato en
[contracts/catalog-api.md](./contracts/catalog-api.md) y datos en [data-model.md](./data-model.md).

## Contexto técnico
**Lenguaje**: Java 21; TypeScript 5 sobre Node.js 24.
**Dependencias actuales**: Spring Boot 4.2.1, Next.js 16.5.3 (`cacheComponents`), React 19, Tailwind CSS 4, shadcn/ui (`radix-ui`), `lucide-react`.
**Dependencias nuevas**: ninguna.
**Almacenamiento**: PostgreSQL 18, sin migraciones nuevas; fotos en `frontend/public/`.
**Pruebas**: JUnit 6, Vitest y Playwright; Lighthouse a mano.
**Rendimiento**: contenido principal en menos de 3 s (RNF-004).
**Escala**: unos 24 productos.

## Comprobación de la constitución
Resultado: **pasa** (antes de investigar y tras el diseño).

| Principio | Cómo se cumple |
|---|---|
| I. Dinero en enteros | No cambian los importes |
| II. Reglas en el backend | «Nuevo», «agotado» por color y orden los decide `CatalogService`; el frontend solo elige el contenido editorial |
| III a V. Inventario, pagos, datos sensibles | No aplica |
| VI. Pruebas primero | Cada tarea de lógica empieza en rojo; lo visual, con capturas |
| VII. Móvil y accesible | Desde 320 px, teclado, contraste y Lighthouse |
| VIII. Stack | Sin librerías nuevas |
| IX. Migraciones | No hay cambios de esquema |

## Estructura

```text
backend/src/main/java/com/tiendaonline/catalog/   # CatalogController, CatalogService, ProductSummary
backend/src/test/java/com/tiendaonline/catalog/
frontend/src/app/{layout,page,not-found}.tsx, globals.css
frontend/src/app/api/products/count/route.ts      # nuevo: «Ver N prendas»
frontend/src/components/{site-header,site-footer}.tsx
frontend/src/components/{navigation,home,motion}/ # nuevos
frontend/src/components/catalog/                  # tarjeta, filtros, listado, ficha, siluetas
frontend/src/lib/{catalog-api,copy}.ts, lib/home-content.ts (nuevo)
frontend/public/home/ (nuevo), public/products/ y sus CREDITS.md
frontend/e2e/
DESIGN.md
```

Se reutiliza: `components/ui/sheet.tsx` (menú, buscador y filtros), `catalog/product-photo.tsx`,
`lib/colors.ts` (`swatch`), `lib/catalog-params.ts` (`toSearch`), `lib/money.ts`, `lib/copy.ts`
(textos de marca, RF-019) y el patrón de `app/api/health/route.ts`.

## Cobertura de requisitos

| Requisitos | Dónde |
|---|---|
| RF-001, RF-018 | `globals.css`, componentes, `DESIGN.md` |
| RF-002 a RF-005 | `site-header`, `navigation/`, `site-footer` |
| RF-006 a RF-009 | `page.tsx`, `home/`, `home-content.ts` |
| RF-010, RF-011 | Contrato ampliado y `product-card` |
| RF-012 | `section-listing`, `filters`, `api/products/count` |
| RF-013 | `product-detail`, `product-options` |
| RF-014, RF-019 | `copy.ts` y revisión |
| RF-015, RF-016 | `public/home/`, `public/products/`, `CREDITS.md` |
| RF-017, CE-006 | Pruebas existentes actualizadas |
| RNF-001 a RNF-006 | `motion/`, Lighthouse, capturas y orden de las tareas |

## Orden propuesto
1. Base visual: colores, letras, controles y `DESIGN.md`.
2. Contrato del servidor y tarjeta de producto, con sus pruebas.
3. Cabecera, menú, buscador y pie.
4. Fotos nuevas y portada.
5. Listado y filtros.
6. Ficha.
7. Movimiento.
8. Estados de carga y error, accesibilidad, rendimiento, textos definitivos y documentación.

## Acciones de la persona responsable
1. Aprobar las fotos antes de descargarlas y las 6 prendas de «La calle manda».
2. Aprobar capturas de cada pantalla.
3. Entregar o aprobar los textos definitivos (RF-019).
4. Permitir commits, `push` y pull request, y fusionarla.

## Seguimiento de complejidad
Sin violaciones de la constitución.
