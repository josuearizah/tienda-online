# AGENTS.md — TiendaOnline

## Proyecto
Tienda de ropa online para Colombia (hombre y mujer), proyecto de portafolio público. Backend en
`backend/`, frontend en `frontend/` y specs en `specs/`. El stack y los principios están en
`.specify/memory/constitution.md`.

## Comandos
La preparación inicial (bases de datos y `.env`) está en `README.md`. En Windows,
`.\gradlew.bat` en lugar de `./gradlew`.

| Acción | En `backend/` | En `frontend/` |
|---|---|---|
| Arrancar | `./gradlew bootRun` (puerto 8080) | `npm install` y `npm run dev` (puerto 3000) |
| Probar | `./gradlew test` | `npm run lint`, `npm run typecheck` y `npm test` |
| Recorridos en navegador | en marcha (`bootRun`) | `npm run test:e2e` (la primera vez, `npx playwright install chromium firefox webkit`) |
| Compilar | `./gradlew build` | `npm run build`, con `BACKEND_URL` definida |

Las pruebas del backend necesitan PostgreSQL en marcha y usan solo `TEST_DB_URL`. Si cambia un
comando, actualiza también `README.md`.

## Estilo
- Inglés: código, identificadores, comentarios, carpetas, archivos, tablas, columnas, rutas de la
  API, campos JSON y ramas (`NNN-short-name`).
- Español: interfaz, URLs públicas de la tienda, datos de contenido (productos, categorías),
  mensajes de error, correos, specs, planes, tareas, constitución, README, commits y respuestas en
  el chat. Las specs, planes, tareas y listas que se generen van enteros en español, encabezados
  incluidos; las plantillas y skills de terceros no se modifican.
- Errores de la API: código estable en inglés más mensaje en español. El frontend decide por el
  código, no por el texto.
- Java en `PascalCase`/`camelCase`; campos JSON en `camelCase`; archivos TypeScript en
  `kebab-case`; base de datos en `snake_case`, tablas en plural, importes en enteros con sufijo
  `_cents`.

## Reglas
- Pregunta antes de suponer, siempre. Si algo no está dicho, pregunta y espera; no elijas por tu
  cuenta ni avises después.
- Lee `.specify/memory/constitution.md` y la spec activa (`.specify/feature.json`) antes de tocar
  código. Si algo las contradice, avisa. Si no hay spec activa, pregunta.
- Sin spec, plan y tareas aprobados no hay código. Excepción: un error que no cambia el
  comportamiento definido; explícalo, añade una prueba que lo reproduzca y espera la aprobación.
- Si cambia el comportamiento, propón primero el cambio en la spec y espera la aprobación.
- Al empezar una spec, crea su rama pidiendo permiso.
- Solo escribe en `specs/` al ejecutar un comando de Spec Kit o si te lo piden.
- No modifiques la constitución ni este archivo sin que te lo pidan.
- Para una dependencia nueva: anótala en el plan y espera la aprobación antes de instalarla.
- Pregunta antes de hacer commits, `push`, pull requests, desplegar o cambiar el alcance.
- No fusiones pull requests: las fusiona la persona responsable.
- Cambios de base de datos solo con migraciones nuevas; no edites las ya aplicadas.
- Nunca leas, imprimas ni subas `.env` ni otros secretos.
- No modifiques `.specify/templates/` ni las skills de terceros de `.claude/skills/`.
- Entrecomilla las rutas con espacios; no esquives bloqueos del sistema sin pedir permiso.

## Al terminar cualquier tarea
- Ejecuta las pruebas de lo que tocaste y di qué se ejecutó y qué resultado dio; si algo falló o
  no se pudo probar, dilo.
- Marca en `tasks.md` solo lo terminado y verificado, y comprueba que no quedan secretos.
- Resume en español qué cambió y qué debe revisar la persona responsable.
