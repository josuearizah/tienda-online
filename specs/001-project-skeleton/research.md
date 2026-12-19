# Investigación: Esqueleto del proyecto (001)

Cada decisión indica los requisitos que cubre. Las marcadas con **(aprobada)** las eligió la persona
responsable el 2026-12-18; el resto se aprueban junto con este plan.

## D1. Hosting: Vercel + Render + Neon **(aprobada; se usará en la spec de despliegue)** — RF-001, RNF-003

> **Cambio del 2026-12-18:** el despliegue público ya no forma parte de la spec 001. Esta decisión
> y la D12 se conservan tal cual para que la spec de despliegue las reutilice (hay que volver a
> comprobar entonces que los planes gratuitos siguen vigentes). En esta spec nada se publica.

- **Decisión**: frontend en Vercel (plan Hobby gratis), backend en Render (servicio web gratis con
  runtime Docker) y PostgreSQL 18 en Neon (plan Free, 1 GB). Región cercana entre sí: Render en
  Virginia (EE. UU.), Neon en `us-east-1` y funciones de Vercel en `iad1`.
- **Motivo**: los tres tienen plan gratis permanente. Vercel es la plataforma nativa de Next.js.
  Render duerme el servicio tras 15 min sin tráfico y tarda alrededor de 1 min en despertar: la spec
  ya lo cubre con el estado «comprobando…». Neon tiene PostgreSQL 18 estable en el plan Free.
- **Alternativas descartadas**: todo en Render (su PostgreSQL gratis caduca a los 30 días),
  Railway (sin plan gratis permanente).
- **Consecuencia**: Render no tiene runtime Java nativo; el backend se publica con un `Dockerfile`
  (solo un archivo de construcción; no hace falta Docker instalado en local).

## D2. Pruebas del frontend: Vitest + Testing Library **(aprobada)** — RF-007, RNF-005

- **Decisión**: dependencias de desarrollo `vitest`, `@vitejs/plugin-react`, `jsdom`,
  `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event` y
  `@testing-library/jest-dom`. Es la configuración que documenta Next.js para Vitest.
- **Motivo**: pruebas rápidas de componentes (aviso, indicador con sus tres estados y botón) y del
  manejador que consulta al backend, sin abrir un navegador en la CI.
- **Alternativa descartada**: solo Playwright (más lento; se decidió no tener pruebas de navegador
  en la CI).

## D3. JUnit 6 **(aprobada, enmienda 1.0.1 de la constitución)** — RF-007, RNF-005

- **Decisión**: se usa la versión de JUnit que trae Spring Boot 4.x (JUnit 6), sin forzar otra.
- **Motivo**: Spring Boot 4 es la primera línea sobre JUnit 6; forzar JUnit 5 sería frágil.

## D4. Comunicación frontend → backend: manejador del servidor de Next.js — RF-003, RF-004, RF-005

- **Decisión**: el navegador consulta `GET /api/health` en el propio frontend. Ese manejador del
  servidor de Next.js llama al backend (`BACKEND_URL`, variable solo de servidor), aplica un tiempo
  máximo de espera y devuelve un resultado sin detalles técnicos.
- **Motivo**: no hace falta CORS, la dirección del backend no se expone y, si el backend no
  responde, el frontend **registra** el fallo (el backend caído no puede registrarlo él mismo).
- **Alternativas descartadas**: llamada directa del navegador al backend (requiere CORS y nadie
  registra el backend caído); reescrituras de Next.js (no permiten registrar ni controlar el tiempo).

## D5. Tiempos máximos de espera — RF-003, RF-004, RNF-003

- **Decisión**: el manejador del frontend espera al backend como máximo **70 s** (cubre el arranque
  en frío de Render, ~1 min) y declara su duración máxima en **75 s**. El backend comprueba la base
  con un límite de **5 s**. El navegador muestra «comprobando…» durante toda la espera.
- **Motivo**: un tiempo menor haría que la primera visita tras dormir viera «problema temporal» sin
  que haya un fallo real.
- **Verificación (T016, 2026-12-18): confirmado.** Según la documentación vigente de Vercel, en el
  plan Hobby con Fluid compute la duración por defecto y máxima de una función es **300 s**, así que
  los 75 s caben sin ajustes. El límite antiguo de 60 s era anterior a Fluid compute. Fluid compute
  viene activado por defecto en los proyectos nuevos; se confirma en el panel al crear el proyecto
  (T036). Fuentes: https://vercel.com/docs/functions/limitations y
  https://vercel.com/docs/functions/configuring-functions/duration
- **La portada no espera**: es estática y se muestra al instante con el aviso (RNF-003); solo el
  indicador espera.
- **El manejador nunca se prerenderiza** (T021): con `cacheComponents` (activado por
  create-next-app) un `GET` sin datos de petición se generaría como respuesta fija al construir.
  El manejador llama a `connection()` al empezar, así que se ejecuta en cada visita (sale como
  «ƒ Dynamic» en la construcción) y responde con `Cache-Control: no-store`.

## D6. Comprobación de salud en el backend: endpoint propio — RF-003, RF-004, RF-005

- **Decisión**: endpoint propio `GET /api/health` con `HealthController` → `HealthService` →
  `DatabaseProbe` (consulta `SELECT 1` con límite de 5 s). Responde con código estable en inglés y
  mensaje en español (AGENTS.md). Contrato en [contracts/health-api.md](./contracts/health-api.md).
- **Motivo**: cumple la separación controller → service de la constitución (II) sin añadir
  dependencias.
- **Alternativa descartada**: Spring Boot Actuator (dependencia extra que expone más información de
  la necesaria en un sitio público).

## D7. Spring Security y shadcn/ui no se añaden todavía — Principio VIII

- **Decisión**: ninguno de los dos entra en la 001. Están en el stack aprobado, pero aquí no hay rutas
  protegidas ni componentes de interfaz más allá de un botón.
- **Motivo**: simplicidad. Spring Security llega con las cuentas (spec de cuentas y roles);
  shadcn/ui con el catálogo, tras definir el diseño.

## D8. Base de datos y migraciones — RF-006, RNF-005

- **Decisión**: Flyway con el starter de Flyway de Spring Boot 4 y el módulo
  `flyway-database-postgresql`. Primera migración `V1__baseline.sql`, que solo pone un comentario al
  esquema (`COMMENT ON SCHEMA public …`): crea el historial de migraciones sin inventar tablas de
  negocio. Las migraciones se aplican solas al arrancar el backend, en local, en pruebas y en Neon.
  Spring Data JPA se incluye ya (sin entidades), con `ddl-auto=validate` y `open-in-view=false`.
- **Motivo**: deja la base gestionada solo por migraciones desde el primer día (Principio IX).

## D9. Configuración y variables de entorno — RF-010, RNF-004, caso límite de variable ausente

- **Decisión**: un único `.env.example` en la raíz con nombres y valores ficticios:
  `DB_URL`, `DB_USER`, `DB_PASSWORD`, `TEST_DB_URL`, `BACKEND_URL`.
  - El backend importa `../.env` si existe (`spring.config.import=optional:file:../.env[.properties]`);
    en Render las variables se configuran en su panel.
  - Sin valores por defecto para la base: si falta `DB_URL`, el backend no arranca y el error nombra
    la variable, sin mostrar valores.
  - Las pruebas toman la URL solo de `TEST_DB_URL`; si falta, fallan con un mensaje claro y nunca
    usan otra base. Usuario y contraseña son los mismos `DB_USER` y `DB_PASSWORD` (en local,
    `tienda_app` es dueño de las dos bases; en la CI, valores ficticios de su base temporal).
  - El frontend lee `BACKEND_URL` del entorno (en Vercel, de su panel). En desarrollo local no hace
    falta configurarla: usa `http://localhost:8080`. En producción es obligatoria: si falta, la
    construcción (`next build`) se detiene con un error que nombra la variable, sin mostrar valores.
    En `.env.example` figura solo como referencia para el panel de Vercel.
  - La comprobación vive en `next.config.ts` y solo actúa con `next build`: `next typegen`, que
    también carga la configuración en fase de producción, no debe exigirla. La comprobación de
    tipos es `next typegen && tsc --noEmit`, porque los tipos de rutas de Next.js (por ejemplo
    `LayoutProps`) solo existen después de generarse (detectado en la primera ejecución de la CI).
- **Cambio para la persona responsable**: su `.env` local actual usa otros nombres (`DB_PORT`…);
  debe rehacerlo copiando `.env.example` (Claude no lee `.env`). Queda como tarea.

## D10. Creación de la base local y de pruebas — RF-013

- **Decisión**: `backend/db/setup-local.sql`, ejecutado con `psql` (viene con PostgreSQL en
  Windows, macOS y Linux). Recibe la contraseña de `tienda_app` como variable de `psql`
  (`-v app_password=...`) escrita por quien lo ejecuta; no queda guardada. Es repetible: no falla si
  el rol o las bases ya existen. Usa sentencias generadas con `format(...)` y ejecutadas con
  `\gexec` solo si el rol o las bases `tienda` y `tienda_test` no existen (no se usa un bloque `DO`,
  porque `psql` no sustituye sus variables dentro de él).
- **Sustituye** a `scripts/setup-db.ps1` (solo Windows, fuera del repo): se borra y se quita
  `scripts/` del `.gitignore`, pidiendo permiso antes de borrar.
- **Alternativa descartada**: Docker Compose (se decidió no usar Docker en local).

## D11. Integración continua y protección de `main` — RF-007, RF-008

- **Decisión**: GitHub Actions, archivo `.github/workflows/ci.yml`, en cada pull request y en cada
  integración a `main`:
  - Trabajo `backend`: JDK 21 (Temurin), servicio PostgreSQL 18, `./gradlew build` (compila y
    ejecuta las pruebas contra la base de pruebas del propio servicio).
  - Trabajo `frontend`: Node.js 24 LTS, `npm ci`, lint, comprobación de tipos, pruebas y
    `npm run build`.
  - Acciones usadas: `actions/checkout`, `actions/setup-java`, `actions/setup-node`,
    `gradle/actions/setup-gradle` (oficiales de GitHub y de Gradle).
- **Protección de `main`** (regla de GitHub): exigir pull request, exigir que `backend` y `frontend`
  estén en verde y bloquear subidas directas y forzadas. Sin revisiones obligatorias (aclaración 3).

## D12. Despliegue automático — RF-001 *(movido a la spec de despliegue; ver nota en D1)*

- **Dirección pública (aprobada)**: el subdominio gratis de Vercel (por ejemplo,
  `tienda-online.vercel.app`, o el más parecido disponible).
- **Vercel**: integración con Git, carpeta raíz `frontend`, rama de producción `main`. Las vistas
  previas por pull request se desactivan en `frontend/vercel.json` (aclaración 4).
- **Render**: runtime Docker, carpeta raíz `backend`, rama `main`, despliegue automático «cuando la
  CI pasa», ruta de salud `/api/health`. Variables `DB_URL`, `DB_USER` y `DB_PASSWORD` de Neon
  (con `sslmode=require`) puestas por la persona responsable en el panel.
- **Neon**: proyecto PostgreSQL 18; las migraciones las aplica el backend al arrancar.
- Las cuentas y los secretos los crea la persona responsable en cada panel; nunca pasan por el chat.

## D13. Registros — RF-005, RNF-004 (el servidor registra la base; la tienda, el servidor)

- **Decisión**: el registro estándar de Spring Boot (SLF4J/Logback) y `console.warn` en el
  manejador del frontend (visible en los registros de Vercel).
  - Backend: `WARN` con la pieza (`database`), la hora y el tipo de excepción; nunca la URL, el
    usuario ni la contraseña.
  - Frontend: `WARN` con la pieza (`backend`), la causa (sin respuesta, tiempo agotado o estado
    HTTP) y la hora.

## D14. Accesibilidad y móvil primero — RF-002, RNF-001, RNF-002, CE-001, CE-007

- **Decisión**:
  - Texto del aviso **(aprobado)**: «Tienda de demostración: no se hacen envíos ni cobros reales.»
  - El aviso es un `<aside>` con `aria-label`, primero en el `<body>` del layout raíz, `sticky`
    arriba (no `fixed`, para no tapar contenido al ampliar al 200 %) y sin botón de cierre.
  - El indicador usa `role="status"` (se anuncia al cambiar). El botón «volver a comprobar» es un
    `<button>` nativo con foco visible.
  - `<html lang="es">`, contraste AA y estilos pensados primero para 320 px.
- **Verificación**: pruebas de Vitest sobre roles y textos; auditoría de accesibilidad de Lighthouse
  (incluida en Chrome, sin dependencias) y capturas a 320 px y escritorio con el MCP de Playwright,
  revisadas por la persona responsable (Principio VI para lo visual).

## D15. Versiones — Principio VIII

- Java 21, Spring Boot 4.x (última versión estable al crear el proyecto, fijada en `build.gradle`),
  Gradle Wrapper con Groovy, Node.js 24 LTS, Next.js 16 (App Router), React 19, TypeScript 5,
  Tailwind CSS 4 y `npm` (no se añade otro gestor de paquetes).
- Paquete base Java: `com.tiendaonline` **(aprobada)**.
- **Versiones reales del backend** (generado con Spring Initializr el 2026-12-18, T006): Spring Boot
  **4.2.1** (última estable), Gradle Wrapper **9.9.4**, plugin `io.spring.dependency-management`
  1.1.7, JDK local 21.0.12. Starters: `spring-boot-starter-webmvc`, `-data-jpa`, `-flyway` (con
  `flyway-database-postgresql`) y sus equivalentes `-test`; driver `org.postgresql:postgresql`.
- **Versiones reales del frontend** (create-next-app 16.5.3, 2026-12-18, T009): Next.js **16.5.3**,
  React **19.3.1**, Tailwind CSS 4.3.3, ESLint 10, TypeScript 5; pruebas con Vitest 5.1.2, jsdom 31,
  Testing Library (react 16, dom 10, user-event 14, jest-dom 8). `@types/node` pasa de 20 a **24**:
  Vitest 5 lo exige y coincide con el mínimo de Node.
- **Node.js**: la CI y Vercel usan **Node 24** (mínimo **24.15**, que exigen Vitest 5 y jsdom 31,
  según la guía de Vitest incluida en Next.js). El equipo de la persona responsable tiene Node 26.13,
  compatible; `package.json` declara `engines.node >=24.15`. Decidido por Claude con delegación
  de la persona responsable.
- **No se añade `vite-tsconfig-paths`**, que propone la guía de Next.js: el alias `@/` se define en
  `vitest.config.mts` sin dependencia nueva (Principio VIII).
- `create-next-app` generó `frontend/AGENTS.md` (instrucciones de Next.js para asistentes de IA,
  regenerado por `next dev`): se conserva. Su `README.md` genérico en inglés se borró.

## Fuentes consultadas

- Render, plan gratis: https://render.com/docs/free
- Neon, PostgreSQL 18 GA: https://neon.com/docs/changelog/2026-05-01
- Spring Boot 4, pruebas: https://docs.spring.io/spring-boot/4.0/reference/testing/index.html
