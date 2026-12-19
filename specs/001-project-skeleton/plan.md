# Plan de implementación: Esqueleto del proyecto

**Rama**: `001-project-skeleton` | **Fecha**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Entrada**: Especificación de `specs/001-project-skeleton/spec.md` (aprobada y aclarada el
2026-12-18).

## Resumen

Monorepo con `backend/` (Spring Boot 4 + Java 21 + Gradle) y `frontend/` (Next.js 16), conectados
entre sí y a PostgreSQL 18 mediante una comprobación de salud. La portada muestra la franja fija de
demostración en todas las páginas y un indicador de estado con tres valores (comprobando, funciona,
problema temporal). La base se gestiona con Flyway desde la primera migración. GitHub Actions ejecuta
las pruebas en cada pull request y protege `main`. Vercel (frontend), Render (backend) y Neon (base)
publican automáticamente cada integración a `main`. Detalle de cada decisión en
[research.md](./research.md).

## Contexto técnico

**Lenguaje/versión**: Java 21; TypeScript 5 sobre Node.js 24 LTS.

**Dependencias principales**: Spring Boot 4.x (web MVC, Spring Data JPA, Flyway con
`flyway-database-postgresql`, driver JDBC de PostgreSQL); Next.js 16 (App Router), React 19 y
Tailwind CSS 4.

**Almacenamiento**: PostgreSQL 18: local (`tienda`, `tienda_test`), servicio de la CI y Neon en
producción.

**Pruebas**: JUnit 6 (Spring Boot 4) contra `tienda_test`; Vitest + Testing Library en el frontend;
Lighthouse y capturas con el MCP de Playwright para lo visual.

**Plataforma de destino**: navegadores móviles y de escritorio; Vercel, Render (Docker) y Neon.

**Tipo de proyecto**: aplicación web (frontend + backend), monolito modular.

**Objetivos de rendimiento**: portada visible en menos de 3 s con conexión móvil (RNF-003).

**Restricciones**: espera máxima de 70 s al backend (arranque en frío de Render); comprobación de la
base en 5 s; sin secretos en el repositorio; WCAG 2.2 AA.

**Escala/alcance**: 1 portada, 1 página «no encontrada», 1 endpoint de salud en cada lado.

## Comprobación de la constitución

*Puerta: se revisó antes de la fase 0 y otra vez tras el diseño de la fase 1. Resultado: **pasa**.*

| Principio | Estado | Cómo se cumple |
|---|---|---|
| I. Dinero en enteros | No aplica | No hay importes en esta spec. |
| II. Reglas en el backend | Cumple | El estado del sistema lo decide el backend (`HealthService`); el frontend solo lo muestra. |
| III. Inventario por variante | No aplica | No hay inventario. |
| IV. Pago por evento firmado | No aplica | No hay pagos. |
| V. Datos sensibles | Cumple | Secretos solo en variables de entorno y paneles; `.env` ignorado por Git; registros sin URL, usuario ni contraseña; sin rutas de administración. |
| VI. Spec y pruebas antes del código | Cumple | Cada tarea de lógica empieza por su prueba en rojo; lo visual, con capturas y revisión de la persona responsable. |
| VII. Móvil primero y accesible | Cumple | Estilos desde 320 px, franja `sticky`, `role="status"`, botón nativo y auditoría de Lighthouse. |
| VIII. Simplicidad del stack | Cumple con justificación | Fuera del stack: Vercel, Render, Neon, Vitest + Testing Library (aprobados), GitHub Actions y sus acciones oficiales, y un `Dockerfile`. Justificados en la tabla de complejidad. |
| IX. Persistencia con migraciones | Cumple | Flyway desde `V1`; pruebas contra `tienda_test` o la base del servicio de la CI. |
| Flujo: aviso de demostración | Cumple | Franja en el layout raíz (RF-002). |
| Flujo: una rama por spec | Cumple | Rama `001-project-skeleton`, creada y subida a GitHub con permiso. |
| Flujo: integración por pull request | Cumple | Regla de protección de `main` (RF-008). |

## Estructura del proyecto

### Documentación (esta funcionalidad)

```text
specs/001-project-skeleton/
├── spec.md
├── plan.md              # Este archivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   └── health-api.md    # Fase 1
├── checklists/
│   └── requirements.md
└── tasks.md             # Fase 2 (/speckit-tasks; no lo crea este comando)
```

### Código fuente (raíz del repositorio)

Cada elemento indica los requisitos que cubre.

```text
.
├── README.md                          # RF-011 (qué es, arranque, pruebas, publicación)
├── LICENSE                            # RF-009 (todos los derechos reservados)
├── .env.example                       # RF-010, RNF-004 (solo nombres y valores ficticios)
├── .gitignore                         # RNF-004 (se quita `scripts/`, RF-013)
├── AGENTS.md                          # RF-012 (sección «Comandos»)
├── .github/workflows/ci.yml           # RF-007, RF-008 (trabajos backend y frontend)
├── backend/
│   ├── build.gradle, settings.gradle, gradlew, gradlew.bat, gradle/wrapper/
│   ├── Dockerfile                     # RF-001 (publicación en Render)
│   ├── db/setup-local.sql             # RF-013 (bases local y de pruebas, cualquier SO)
│   └── src/
│       ├── main/java/com/tiendaonline/
│       │   ├── TiendaOnlineApplication.java
│       │   ├── health/
│       │   │   ├── HealthController.java    # RF-003 (GET /api/health)
│       │   │   ├── HealthService.java       # RF-003, RF-004, RF-005 (decide y registra)
│       │   │   ├── DatabaseProbe.java       # RF-003 (interfaz de la sonda; permite probar sin base)
│       │   │   ├── JdbcDatabaseProbe.java   # RF-003 (SELECT 1, límite 5 s; conexión limitada a 5 s en application.yml)
│       │   │   ├── HealthStatus.java        # RF-003, RF-004 (UP / DATABASE_UNAVAILABLE)
│       │   │   └── HealthResponse.java      # RF-003 (cuerpo {"status":"UP"})
│       │   ├── shared/api/ApiError.java     # RF-004 (código en inglés + mensaje en español)
│       │   └── shared/config/RequiredVariablesCheck.java # Caso límite: sin una variable obligatoria, el arranque se detiene nombrándola (añadido en T007)
│       ├── main/resources/
│       │   ├── application.yml              # RF-010, RNF-004 (variables de entorno)
│       │   └── db/migration/V1__baseline.sql # RF-006
│       └── test/java/com/tiendaonline/
│           ├── health/HealthServiceTest.java         # RF-004, RF-005
│           ├── health/HealthControllerTest.java      # RF-003, RF-004 (contrato)
│           └── health/HealthIntegrationTest.java     # RF-003, RF-006, RNF-005 (tienda_test)
└── frontend/
    ├── package.json                   # scripts dev, build, lint, typecheck, test
    ├── next.config.ts                 # Caso límite: sin BACKEND_URL, la construcción de producción se detiene
    ├── tsconfig.json, eslint.config.mjs, postcss.config.mjs
    ├── vitest.config.mts              # RF-007
    ├── vercel.json                    # RF-001 (solo `main`, sin vistas previas)
    └── src/
        ├── app/
        │   ├── layout.tsx             # RF-002, RNF-001 (franja en todas las páginas, lang="es")
        │   ├── page.tsx               # RF-003 (portada + indicador)
        │   ├── not-found.tsx          # Caso límite (página no encontrada con franja)
        │   ├── globals.css            # RNF-002 (móvil primero)
        │   └── api/health/route.ts    # RF-003, RF-004, RF-005 (consulta al backend, 70 s)
        ├── components/
        │   ├── demo-banner.tsx        # RF-002, RNF-001
        │   └── system-status.tsx      # RF-003, RF-004, RNF-001 (3 estados + botón)
        ├── lib/
        │   ├── backend-health.ts      # RF-003, RF-004 (llamada con tiempo máximo)
        │   └── env.ts                 # Lectura de BACKEND_URL (localhost:8080 solo en desarrollo)
        └── (pruebas junto a cada archivo: *.test.ts / *.test.tsx)  # RF-007, RNF-005
```

**Decisión de estructura**: aplicación web con `backend/` y `frontend/` en el mismo repositorio,
como fija la constitución. En el backend, un paquete por módulo de dominio (`health` ahora;
`catalog`, `orders`… después) y `shared` para lo común.

## Cobertura de requisitos

| Requisito | Dónde se cubre | Cómo se verifica |
|---|---|---|
| RF-001 | `vercel.json`, `Dockerfile`, Render y Neon (D1, D12) | [quickstart §7](./quickstart.md) |
| RF-002 | `layout.tsx`, `demo-banner.tsx` (D14) | Prueba Vitest del aviso; capturas; quickstart §5 |
| RF-003 | `HealthController`/`Service`/`DatabaseProbe`, `route.ts`, `system-status.tsx` (D4–D6) | Pruebas de backend y frontend; quickstart §2 |
| RF-004 | `HealthService`, `route.ts`, `system-status.tsx` (D4, D5) | Pruebas con base y backend caídos; quickstart §4 |
| RF-005 | `HealthService` (backend), `route.ts` (frontend) (D13) | Pruebas que comprueban el registro; quickstart §4 |
| RF-006 | Flyway + `V1__baseline.sql` (D8) | `HealthIntegrationTest`; quickstart §2 |
| RF-007 | `ci.yml`, pruebas de ambos lados (D2, D11) | quickstart §6 |
| RF-008 | Regla de protección de `main` (D11) | quickstart §6 |
| RF-009 | Repositorio público + `LICENSE` | quickstart §8 |
| RF-010 | `.env.example` (D9) | quickstart §8 |
| RF-011 | `README.md` | Arranque desde cero siguiendo solo el README (CE-005) |
| RF-012 | `AGENTS.md`, sección «Comandos» | quickstart §8 |
| RF-013 | `backend/db/setup-local.sql` (D10) | quickstart §1 (dos ejecuciones seguidas) |
| RNF-001 | `demo-banner`, `system-status`, `layout` (D14) | Vitest sobre roles; Lighthouse; teclado |
| RNF-002 | `globals.css`, componentes (D14) | Capturas a 320 px y escritorio, zoom 200 % |
| RNF-003 | Portada estática; solo el indicador espera (D5) | Carga de la dirección pública < 3 s |
| RNF-004 | `.env.example`, `.gitignore`, registros sin datos (D9, D13) | Escaneo de secretos; revisión de registros |
| RNF-005 | Orden de tareas (prueba primero); `TEST_DB_URL` (D9) | Pruebas en rojo antes del código; quickstart §3 |

## Acciones de la persona responsable

Son pasos que Claude no puede ni debe hacer. Quedarán como tareas explícitas en `tasks.md` para que
ninguna quede suelta:

Ya hechas: rama `001-project-skeleton`, primer commit y repositorio público
(https://github.com/josuearizah/tienda-online) con `main` y la rama subidas.

1. Rehacer su `.env` local a partir de `.env.example` (Claude no lee `.env`).
2. Crear las cuentas de Vercel, Render y Neon, conectar el repositorio y poner los secretos en sus
   paneles (nunca en el chat).
3. Aprobar la regla de protección de `main`.
4. Dar permiso para cada commit, `push` y la pull request de la spec, y fusionarla él mismo.
5. Revisar las capturas de la portada (Principio VI).

## Seguimiento de complejidad

No hay violaciones de la constitución. Las piezas fuera del stack aprobado, con su justificación
(Principio VIII):

| Pieza | Por qué hace falta | Alternativa más simple descartada porque |
|---|---|---|
| Vercel, Render, Neon (aprobados) | RF-001 exige publicación pública y automática | Un solo proveedor: base gratis caduca o peor soporte de Next.js |
| Vitest + Testing Library (aprobados) | RF-007 exige pruebas del frontend en la CI | Solo Playwright: pruebas de navegador lentas, descartadas para la CI |
| GitHub Actions y acciones oficiales | RF-007 y RF-008 exigen CI en GitHub | Sin CI no se puede bloquear la integración en rojo |
| `Dockerfile` del backend | Render no tiene runtime Java nativo | Otro hosting con Java nativo no tiene plan gratis permanente |
