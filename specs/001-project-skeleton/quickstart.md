# Guía de validación: Esqueleto del proyecto (001)

Escenarios ejecutables que demuestran que la funcionalidad cumple la spec. Los comandos exactos
quedarán también en el README (RF-011) y en `AGENTS.md` (RF-012).

## Requisitos previos

- JDK 21, Node.js 24 LTS, Git y PostgreSQL 18 con `psql` en el `PATH`.
- Las bases creadas con `backend/db/setup-local.sql` (paso 1).
- Un `.env` en la raíz copiado de `.env.example`, con los valores propios.

## 1. Base local y de pruebas (RF-013)

```bash
psql -U postgres -h localhost -p <puerto> -v app_password='<contraseña-elegida>' -f backend/db/setup-local.sql
```

**Esperado**: existen el rol `tienda_app` y las bases `tienda` y `tienda_test`. Ejecutarlo otra vez
no da error.

## 2. Arranque local (HU-4, RF-011, CE-005)

Desde la raíz del repositorio, en dos terminales:

```bash
# Terminal 1
cd backend && ./gradlew bootRun          # en Windows: gradlew.bat bootRun
# Terminal 2
cd frontend && npm install && npm run dev
```

**Esperado**: en http://localhost:3000 se ve la portada con la franja de demostración, el
indicador pasa de «Comprobando…» a «Todo funciona», y `flyway_schema_history` de `tienda` contiene
`V1` (RF-006).

## 3. Pruebas (RF-007, RNF-005)

```bash
cd backend && ./gradlew test
cd frontend && npm run lint && npm run typecheck && npm test && npm run build
```

**Esperado**: todo en verde. Las pruebas del backend usan solo `tienda_test`. Sin `TEST_DB_URL`,
fallan con un mensaje que nombra la variable.

## 4. Fallos (HU-2, RF-004, RF-005, CE-003)

| Acción | Esperado en la portada | Esperado en los registros |
|---|---|---|
| Detener PostgreSQL y pulsar «volver a comprobar» | Mensaje de problema temporal, sin recargar | Backend: `WARN` con pieza `database` |
| Detener el backend y pulsar «volver a comprobar» | Mismo mensaje de problema temporal | Frontend: `WARN` con pieza `backend` |
| Arrancar el backend sin `DB_URL` | — | El backend no arranca y nombra la variable |
| Construir el frontend en modo producción sin `BACKEND_URL` | — | La construcción se detiene y nombra la variable |
| Abrir `/no-existe` | Página «no encontrada» en español con la franja | — |

## 5. Accesibilidad y móvil (RF-002, RNF-001, RNF-002, CE-001, CE-007)

- Capturas a 320 px y a escritorio (MCP de Playwright), y con zoom al 200 %: la franja se ve sin
  desplazarse y no tapa el contenido.
- Recorrido solo con teclado: el botón recibe foco visible y se activa con Intro y Espacio.
- Auditoría de accesibilidad de Lighthouse en la portada: sin errores A ni AA.
- La persona responsable revisa las capturas.

## 6. Integración continua (HU-3, RF-007, RF-008, CE-004)

- Pull request con un cambio correcto: `backend` y `frontend` en verde; se puede fusionar.
- Pull request con una prueba rota a propósito: en rojo; GitHub no permite fusionar. Se cierra sin
  integrar.
- Intento de `push` directo a `main`: GitHub lo rechaza.

## 7. Publicación (HU-1, RF-001, RNF-003, CE-001, CE-002)

- Tras fusionar a `main`, Vercel y Render publican solos; la pull request no genera vista previa.
- La dirección pública muestra la portada en menos de 3 s con la franja; con el backend dormido el
  indicador muestra «Comprobando…» y luego «Todo funciona».

## 8. Repositorio (HU-4, RF-009, RF-010, RF-012, CE-006)

- El repositorio es público, tiene `LICENSE` (todos los derechos reservados), `README.md` en español y `.env.example`.
- Un escaneo del repositorio y su historial no encuentra secretos.
- La sección «Comandos» de `AGENTS.md` lista los comandos de esta guía y ya no dice «Se añaden aquí
  cuando la spec 001 los defina».
