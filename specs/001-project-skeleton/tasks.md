---
description: "Lista de tareas de la spec 001: esqueleto del proyecto"
---

# Tareas: Esqueleto del proyecto

**Entrada**: documentos de diseño de `specs/001-project-skeleton/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/health-api.md](./contracts/health-api.md),
[quickstart.md](./quickstart.md)

**Pruebas**: obligatorias (Principio VI y RNF-005). En cada tarea de lógica, **primero se escribe la
prueba y se ve fallar, y solo después se escribe el código**; lo visual se verifica con capturas y la
revisión de la persona responsable.

## Formato

`- [ ] T0NN [P] [HU-x] [Responsable] Descripción con ruta — RF: … — Hecho cuando: …`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas pendientes).
- **[HU-x]**: historia de usuario de la spec (solo en las fases de historias).
- **[Responsable]**: la hace la persona responsable. Claude se detiene, explica los pasos y nunca
  pide secretos por el chat.
- **«Hecho cuando»** está escrito en lenguaje sencillo: lo que se podrá ver o comprobar al terminar.
- Las tareas están pensadas para durar como máximo 20–30 min; muchas son bastante más cortas.
- **Commits**: al cerrar cada fase, pidiendo permiso para commit y `push`.
- **Despliegue al final**: todo funciona primero en local; las cuentas de hosting se crean en la
  fase 7, después de fusionar.

## Glosario rápido

| Término | Qué es |
|---|---|
| **Backend / servidor** | La parte que no se ve: decide las reglas y habla con la base de datos. |
| **Frontend / tienda web** | La parte que se ve en el navegador. |
| **Base de datos** | Donde se guarda la información (PostgreSQL). |
| **Migración** | Un archivo que cambia la base de datos de forma ordenada y repetible. |
| **CI (integración continua)** | Revisión automática que ejecuta las pruebas en GitHub cada vez que propones un cambio. |
| **Pull request** | Propuesta de cambio en GitHub; se revisa y, si todo va bien, se fusiona a `main`. |
| **`main`** | La rama principal del repositorio; lo que se publica sale de ahí. |
| **Prueba en rojo / en verde** | Una prueba que falla (rojo) o pasa (verde). Primero se ve fallar y luego se escribe el código. |
| **Despliegue** | Publicar la tienda en internet. |

---

## Fase 1: Preparación

**Objetivo**: configuración de ejemplo, bases de datos locales, licencia y README inicial.

- [X] T001 [P] Crear `.env.example` en la raíz con `DB_URL`, `DB_USER`, `DB_PASSWORD`, `TEST_DB_URL` y `BACKEND_URL` (valores ficticios y un comentario en español por variable; `BACKEND_URL` marcada como «solo para el panel de Vercel») — RF: RF-010, RNF-004 — Hecho cuando: existe un archivo de ejemplo con los nombres de la configuración, sin ninguna clave real, y GitHub lo va a incluir.
- [X] T002 [P] Crear `backend/db/setup-local.sql`: rol `tienda_app` con la contraseña recibida por `-v app_password=…` y bases `tienda` y `tienda_test` con dueño `tienda_app`, usando `format(...)` + `\gexec` condicional (research D10) — RF: RF-013 — Hecho cuando: hay un script que crea las bases de datos de tu equipo, sin ninguna contraseña escrita, y se puede ejecutar varias veces sin dar error.
- [X] T003 [P] Crear `LICENSE` («Copyright (c) 2026 josuearizah. Todos los derechos reservados.», en español, sin permisos de uso ni copia) y un `README.md` inicial en español: qué es el proyecto, aviso de demostración sin envíos ni cobros reales, estado «en construcción (spec 001)», el comando exacto de `psql` para ejecutar `backend/db/setup-local.sql` (válido en Windows, macOS y Linux) y el enlace a la licencia — RF: RF-009, RF-011, RF-013 — Hecho cuando: el repositorio incluye su licencia de «todos los derechos reservados» y una portada en español que explica qué es el proyecto, sin prometer cosas que aún no existen.
- [X] T004 [Responsable] Con la guía de Claude, comprobar que `psql` está disponible (si no, instalarlo o localizarlo), ejecutar `backend/db/setup-local.sql` **dos veces seguidas** con su propia contraseña (la clave de `postgres` solo la conoce ella) y rehacer su `.env` copiando `.env.example` — RF: RF-013, RNF-004 — Hecho cuando: tu equipo tiene las bases `tienda` y `tienda_test`, el script funcionó las dos veces sin errores y tu archivo `.env` está actualizado (sin pasarme ningún valor).
- [X] T005 Borrar `scripts/setup-db.ps1` y la regla `/scripts/` (con su comentario) de `.gitignore`, pidiendo permiso antes de borrar — RF: RF-013 — Hecho cuando: el script viejo, que solo funcionaba en Windows, ya no existe y nada lo menciona.

**Cierre de fase**: pedir permiso para commit y `push`.

---

## Fase 2: Base (bloquea todas las historias)

**Objetivo**: backend y frontend creados, conectados a sus bases, con CI y `main` protegido.

### Backend

- [X] T006 Generar `backend/` con Spring Initializr: Gradle (Groovy), Java 21, Spring Boot 4.x estable, paquete `com.tiendaonline`, dependencias Web MVC, Spring Data JPA, Flyway, driver PostgreSQL; añadir `flyway-database-postgresql` en `backend/build.gradle` y anotar en `research.md` (D15) las versiones reales — RF: RF-007 — Hecho cuando: existe la carpeta del servidor y se puede construir sin errores.
- [X] T007 Configuración del backend, prueba primero: (1) escribir `backend/src/test/java/com/tiendaonline/TiendaOnlineApplicationTests.java`, que arranca el contexto contra `TEST_DB_URL`, y verla fallar; (2) crear `backend/src/main/resources/application.yml` (`DB_URL`, `DB_USER`, `DB_PASSWORD` sin valores por defecto; `spring.config.import=optional:file:../.env[.properties]`; `ddl-auto=validate`; `open-in-view=false`) y `backend/src/test/resources/application-test.yml` (la URL sale solo de `TEST_DB_URL`; usuario y contraseña son los mismos `DB_USER` y `DB_PASSWORD`, porque `tienda_app` es dueño de las dos bases) — RF: RF-010, RNF-004, RNF-005 — Hecho cuando: el servidor arranca conectado a la base de pruebas y, si falta la configuración, se detiene con un mensaje que dice cuál falta.
- [X] T008 Primera migración, prueba primero: (1) escribir `backend/src/test/java/com/tiendaonline/MigrationsTest.java`, que comprueba que `flyway_schema_history` contiene la versión `1`, y verla fallar; (2) crear `backend/src/main/resources/db/migration/V1__baseline.sql` con `COMMENT ON SCHEMA public IS 'TiendaOnline';` (research D8, data-model.md) — RF: RF-006 — Hecho cuando: la base de datos queda gestionada por migraciones, y arrancar el servidor dos veces seguidas no repite nada.

### Frontend

- [X] T009 [P] Generar `frontend/` con create-next-app (TypeScript, App Router, `src/`, Tailwind CSS, ESLint, `npm`), añadir el script `typecheck` (`tsc --noEmit`), instalar Vitest + Testing Library (D2) con `frontend/vitest.config.mts`, `frontend/vitest.setup.ts` y el script `test`, y anotar en `research.md` (D15) las versiones reales — RF: RF-007, RNF-005 — Hecho cuando: existe la tienda web, se construye sin errores y se puede ejecutar una prueba de ejemplo.
- [X] T010 Variable `BACKEND_URL`, prueba primero: (1) escribir `frontend/src/lib/env.test.ts` para `getBackendUrl()` (en desarrollo devuelve `http://localhost:8080` si falta la variable; en producción, sin ella, lanza un error que nombra la variable) y verla fallar; (2) implementar `frontend/src/lib/env.ts` y llamarlo desde `frontend/next.config.ts` al construir en producción — RF: RNF-004 (caso límite de variable ausente) — Hecho cuando: en tu equipo la tienda sabe dónde está el servidor sin configurar nada, y publicar sin esa dirección se detiene con un mensaje claro.

### Integración continua y protección de `main`

- [X] T011 Crear `.github/workflows/ci.yml` con los trabajos `backend` (Temurin 21, servicio PostgreSQL 18, y `TEST_DB_URL`, `DB_USER` y `DB_PASSWORD` con los valores ficticios de esa base temporal, `./gradlew build`) y `frontend` (Node.js 24, `npm ci`, lint, typecheck, test, build con `BACKEND_URL` ficticia), en pull requests y en `push` a `main` (D11) — RF: RF-007 — Hecho cuando: existe la revisión automática de GitHub, sin ninguna clave dentro.
- [X] T012 Pedir permiso, hacer commit y `push` de la fase y abrir una pull request en borrador de `001-project-skeleton` hacia `main` — RF: RF-007 — Hecho cuando: en GitHub aparece la propuesta de cambio y las dos revisiones automáticas (servidor y tienda web) salen en verde.
- [X] T013 [Responsable] Crear la regla de protección de `main` en la web de GitHub (Settings → Rules → New branch ruleset): exigir pull request, exigir los checks `backend` y `frontend`, bloquear `push` directo y forzado, sin revisiones obligatorias. Claude da los pasos exactos — RF: RF-008 — Hecho cuando: GitHub muestra la regla activa y ya no se puede subir nada directo a `main`.

**Punto de control**: base lista; las historias pueden empezar.

---

## Fase 3: HU-1 — Ver la tienda con su aviso de demostración (P1)

**Objetivo**: franja fija en todas las páginas.

**Prueba independiente**: abrir la portada en 320 px y en escritorio; la franja se ve sin desplazarse y
no se puede cerrar (quickstart §5).

- [X] T014 [HU-1] Franja de demostración, prueba primero: (1) escribir `frontend/src/components/demo-banner.test.tsx` (texto exacto «Tienda de demostración: no se hacen envíos ni cobros reales.», `<aside>` con `aria-label`, sin botón de cierre) y verla fallar; (2) implementar `frontend/src/components/demo-banner.tsx` (`sticky` arriba, móvil primero, contraste AA) y montarlo como primer elemento del `<body>` en `frontend/src/app/layout.tsx` con `<html lang="es">` y metadatos en español — RF: RF-002, RNF-001, RNF-002 — Hecho cuando: al abrir la tienda en tu equipo ves arriba la franja «Tienda de demostración: no se hacen envíos ni cobros reales.», no se puede cerrar y se ve bien en móvil.
- [X] T015 [HU-1] Página «no encontrada», prueba primero: escribir `frontend/src/app/not-found.test.tsx` y verla fallar; después crear `frontend/src/app/not-found.tsx` en español con un enlace a la portada — RF: RF-002 (caso límite «no encontrada») — Hecho cuando: al visitar una dirección que no existe ves un mensaje en español con un enlace a la portada, y la franja de demostración también aparece.

**Cierre de fase**: pedir permiso para commit y `push`; la CI debe seguir en verde.

---

## Fase 4: HU-2 — Comprobar que el sistema está conectado (P1)

**Objetivo**: indicador con tres estados (data-model.md, «Estado del sistema»), botón «volver a comprobar» y registros de fallos.

**Prueba independiente**: con todo en marcha el indicador dice «Todo funciona»; al detener la base y
pulsar el botón muestra problema temporal (quickstart §2 y §4).

- [ ] T016 [HU-2] Comprobar en la documentación vigente de Vercel que el plan Hobby admite 75 s de duración para un manejador; si no, ajustar los 70/75 s de D5 en `research.md`, `contracts/health-api.md` y el plan, e informar — RF: RF-003, RNF-003 — Hecho cuando: sabemos cuánto tiempo puede esperar la tienda al servidor en el plan gratuito y queda anotado de dónde sale el dato.

### Backend

- [ ] T017 [HU-2] Escribir `backend/src/test/java/com/tiendaonline/health/HealthIntegrationTest.java`: `GET /api/health` contra `tienda_test` responde 200 `UP`; verla fallar porque el endpoint aún no existe — RF: RF-003, RF-006, RNF-005 — Hecho cuando: la prueba existe y falla (rojo) porque el servidor todavía no sabe responder su estado.
- [ ] T018 [HU-2] Estado de la base, prueba primero: (1) escribir `backend/src/test/java/com/tiendaonline/health/HealthServiceTest.java` (con una sonda falsa que responde devuelve «UP»; con una que falla o tarda devuelve «no disponible» y registra en `WARN` la pieza `database` sin URL ni credenciales) y verla fallar; (2) implementar `backend/src/main/java/com/tiendaonline/health/DatabaseProbe.java` (`SELECT 1`, límite de 5 s) y `HealthService.java` — RF: RF-003, RF-004, RF-005, RNF-004 — Hecho cuando: el servidor sabe si la base de datos responde y, si falla, lo deja anotado en sus registros sin mostrar contraseñas.
- [ ] T019 [HU-2] Endpoint de salud, prueba primero: (1) escribir `backend/src/test/java/com/tiendaonline/health/HealthControllerTest.java` según `contracts/health-api.md` (200 `{"status":"UP"}` y 503 `{"code":"DATABASE_UNAVAILABLE","message":…}`) y verla fallar; (2) implementar `backend/src/main/java/com/tiendaonline/health/HealthController.java` y `backend/src/main/java/com/tiendaonline/shared/api/ApiError.java` (código en inglés y mensaje en español) — RF: RF-003, RF-004, RF-006, RNF-005 — Hecho cuando: el servidor responde «todo bien» o «problema temporal» en español, y la prueba de integración de T017 pasa de rojo a verde junto con todas las pruebas del servidor.

### Frontend

- [ ] T020 [P] [HU-2] Consulta al backend, prueba primero: (1) escribir `frontend/src/lib/backend-health.test.ts` (200 `UP` devuelve `UP`; 503, error de red o más de 70 s devuelve no disponible con la causa) y verla fallar; (2) implementar `frontend/src/lib/backend-health.ts` (llamada a `${BACKEND_URL}/api/health` con límite de 70 s) — RF: RF-003, RF-004 — Hecho cuando: la tienda web sabe preguntar al servidor y distingue «responde», «falló» y «tardó demasiado».
- [ ] T021 [HU-2] Manejador de la tienda, prueba primero: (1) escribir `frontend/src/app/api/health/route.test.ts` según `contracts/health-api.md` (200 `UP`, o 503 `SYSTEM_UNAVAILABLE` sin indicar la pieza, y `WARN` con la pieza `backend` y la causa) y verla fallar; (2) implementar `frontend/src/app/api/health/route.ts`, declarando la duración máxima confirmada en T016 — RF: RF-003, RF-004, RF-005, RNF-004 — Hecho cuando: el navegador puede preguntar el estado a la tienda, que responde sin revelar qué pieza falló y deja el fallo anotado.
- [ ] T022 [HU-2] Indicador y portada, prueba primero: (1) escribir `frontend/src/components/system-status.test.tsx` («Comprobando…» al montar, luego «Todo funciona» o el mensaje de problema temporal; `role="status"`; el botón «volver a comprobar» repite la consulta y está desactivado mientras comprueba; sin consultas periódicas) y verla fallar; (2) implementar `frontend/src/components/system-status.tsx` y colocarlo en `frontend/src/app/page.tsx` (contenido simple de marcador, móvil primero) — RF: RF-003, RF-004, RNF-001, RNF-002 — Hecho cuando: la portada muestra «Comprobando…», luego «Todo funciona» o un mensaje de problema temporal, y tiene un botón «volver a comprobar».
- [ ] T023 [HU-2] Comprobar en local quickstart §2 y §4: portada con «Todo funciona»; base detenida → problema temporal y `WARN` del backend; backend detenido → problema temporal y `WARN` del frontend; la portada aparece en menos de 3 s aunque el backend no responda — RF: RF-003, RF-004, RF-005, RNF-003 — Hecho cuando: en tu equipo funciona todo junto y, al apagar la base de datos o el servidor, la portada avisa del problema sin romperse.

**Cierre de fase**: pedir permiso para commit y `push`; la CI debe seguir en verde.

---

## Fase 5: HU-3 — Integrar cambios solo con las pruebas en verde (P2)

**Objetivo**: demostrar que la CI y la protección de `main` bloquean lo que deben.

**Prueba independiente**: quickstart §6.

- [ ] T024 [HU-3] Con permiso, abrir una pull request de prueba desde una rama temporal con una prueba rota a propósito; comprobar que queda en rojo y que GitHub no permite fusionarla; cerrarla sin integrar y borrar la rama — RF: RF-007, RF-008 — Hecho cuando: queda demostrado que GitHub no deja fusionar un cambio con pruebas rotas, y no queda rastro de la prueba.
- [ ] T025 [HU-3] Con permiso, intentar un `push` directo de un commit vacío a `main` — RF: RF-008 — Hecho cuando: GitHub rechaza el intento y `main` queda igual.

---

## Fase 6: HU-4 — Arrancar el proyecto desde el repositorio (P2)

**Objetivo**: documentación completa y verificada desde cero.

**Prueba independiente**: clon limpio siguiendo solo el README (quickstart §2 y §8).

- [ ] T026 [HU-4] Completar `README.md`: requisitos previos, creación de bases con `backend/db/setup-local.sql`, `.env`, arranque, pruebas, publicación (Vercel, Render, Neon, como pasos por hacer en la fase 7) y enlace a la licencia — RF: RF-011, RF-013 — Hecho cuando: el README explica qué es el proyecto, cómo arrancarlo, cómo probarlo y cómo se publica.
- [ ] T027 [HU-4] Reemplazar la sección «Comandos» de `AGENTS.md` con los comandos para arrancar, probar y compilar backend y frontend, quitando «Se añaden aquí cuando la spec 001 los defina» — RF: RF-012 — Hecho cuando: `AGENTS.md` lista los comandos reales y ya no dice que se añadirán después.
- [ ] T028 [HU-4] Clonar el repositorio en una carpeta temporal y arrancarlo siguiendo solo el README — RF: RF-011, CE-005 — Hecho cuando: siguiendo solo el README, un clon nuevo arranca y la portada muestra «Todo funciona» en menos de 30 min; lo que falle se corrige en el README.

**Cierre de fase**: pedir permiso para commit y `push`.

---

## Fase 7: Calidad, fusión y despliegue

**Objetivo**: verificar calidad, fusionar y publicar. Las cuentas de hosting se crean aquí, al final.

- [ ] T029 [P] Crear `backend/Dockerfile` en dos etapas (construcción con Gradle sobre Temurin 21 y ejecución con JRE 21, usuario sin privilegios), `backend/.dockerignore` y `frontend/vercel.json` (despliega solo `main`, sin vistas previas por pull request) — RF: RF-001 — Hecho cuando: están listos los archivos que necesitan Render y Vercel para publicar, sin secretos. No se pueden probar sin Docker en tu equipo; la verificación real es el despliegue (T037).
- [ ] T030 [Responsable] Aprobar el MCP de Playwright, que Claude necesita para las capturas de T031: reiniciar Claude Code en la carpeta del proyecto, ejecutar `/mcp` y aprobar «playwright» — RF: RNF-001, RNF-002 — Hecho cuando: `/mcp` muestra «playwright» conectado.
- [ ] T031 Auditoría de accesibilidad de Lighthouse en la portada y capturas a 320 px, escritorio y zoom 200 % con el MCP de Playwright; probar el recorrido solo con teclado — RF: RNF-001, RNF-002, CE-001, CE-007 — Hecho cuando: la herramienta de accesibilidad no marca errores importantes y hay capturas de la portada en móvil, escritorio y con letra grande.
- [ ] T032 [Responsable] Revisar las capturas de T031 (Principio VI) — RF: RF-002, RNF-002 — Hecho cuando: das el visto bueno al aspecto o pides cambios (que se convierten en tareas nuevas).
- [ ] T033 Escanear el repositorio completo y su historial en busca de secretos (`git log -p` con patrones de claves, contraseñas y tokens) — RF: RNF-004, CE-006 — Hecho cuando: se comprobó que en ningún archivo ni en el historial hay contraseñas, claves o datos personales.
- [ ] T034 Pedir permiso para el último commit y `push`, y marcar la pull request como lista con un resumen en español de lo hecho y lo verificado — RF: RF-007 — Hecho cuando: la propuesta de cambio está lista para tu revisión y las revisiones automáticas están en verde.
- [ ] T035 [Responsable] Revisar y fusionar la pull request en `main` (Claude no fusiona) — RF: RF-008 — Hecho cuando: tú fusionas el cambio y aparece como «fusionado» en GitHub.
- [ ] T036 [Responsable] Crear las cuentas y proyectos: Neon (PostgreSQL 18, `us-east-1`), Render (servicio web Docker, carpeta `backend`, rama `main`, despliegue tras CI, ruta de salud `/api/health`, variables `DB_URL`/`DB_USER`/`DB_PASSWORD` de Neon con `sslmode=require`) y Vercel (carpeta `frontend`, rama `main`, variable `BACKEND_URL` con la URL de Render). Claude guía paso a paso sin ver valores — RF: RF-001 — Hecho cuando: tienes cuenta en los tres servicios y están conectados al repositorio.
- [ ] T037 Verificar la publicación automática: Vercel y Render despliegan `main`; la dirección pública muestra la portada con la franja en menos de 3 s y el indicador pasa de «Comprobando…» a «Todo funciona» (también con el backend dormido); no hubo vista previa por pull request; anotar la URL en el README (con permiso para commit y `push` en una rama corta) — RF: RF-001, RF-002, RF-003, RNF-003, CE-001, CE-002 — Hecho cuando: cualquiera puede abrir la tienda en internet, ve la franja de demostración y el indicador llega a «Todo funciona».
- [ ] T038 Marcar como hechas en este archivo solo las tareas verificadas y resumir en español qué cambió y qué debe revisar la persona responsable (AGENTS.md) — RF: todos — Hecho cuando: tienes un resumen claro de lo que quedó hecho y de lo que, si acaso, sigue pendiente y por qué.

---

## Dependencias y orden

- **Fase 1 → Fase 2 → Fases 3 y 4 → Fase 5 → Fase 6 → Fase 7.**
- La fase 2 bloquea todo: sin proyectos, configuración y CI no se puede probar ninguna historia.
- HU-1 y HU-2 son independientes entre sí y pueden avanzar en paralelo tras la fase 2, salvo que
  T021 usa la duración máxima confirmada en T016.
- HU-3 necesita la protección de `main` (T013) y código con pruebas (fases 3 y 4).
- HU-4 necesita que todo lo anterior exista para documentarlo y verificarlo.
- Fase 7: las cuentas de hosting (T036) se crean **después** de fusionar (T035); el despliegue se
  verifica en T037.
- Dentro de cada historia: prueba en rojo → implementación → verificación.

## Ejecución en paralelo (ejemplos)

- Fase 1: T001, T002 y T003 a la vez.
- Fase 2: T009 (frontend) en paralelo con T006–T008 (backend).
- HU-2: T017–T019 (backend) en paralelo con T020–T022 (frontend).

## Estrategia de entrega

1. **MVP**: fases 1 a 3 (franja de demostración con CI). Ya cumple el aviso que exige la constitución.
2. **Incremento**: fase 4 (indicador conectado: el propósito del esqueleto).
3. **Cierre**: fases 5 a 7 (CI demostrada, documentación, fusión y publicación verificada).

## Cobertura de requisitos

| Requisito | Tareas |
|---|---|
| RF-001 | T029, T036, T037 |
| RF-002 | T014, T015, T032, T037 |
| RF-003 | T016–T023, T037 |
| RF-004 | T018, T019, T020–T023 |
| RF-005 | T018, T021, T023 |
| RF-006 | T008, T017, T019 |
| RF-007 | T006, T009, T011, T012, T024, T034 |
| RF-008 | T013, T024, T025, T035 |
| RF-009 | T003 |
| RF-010 | T001, T007 |
| RF-011 | T003, T026, T028 |
| RF-012 | T027 |
| RF-013 | T002, T003, T004, T005, T026 |
| RNF-001 | T014, T022, T030, T031 |
| RNF-002 | T014, T022, T030, T031, T032 |
| RNF-003 | T016, T023, T037 |
| RNF-004 | T001, T004, T007, T010, T018, T021, T033 |
| RNF-005 | T007, T009, T017, T019 y todas las tareas con «prueba primero» |
