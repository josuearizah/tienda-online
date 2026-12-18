# Contrato: comprobación de salud

Errores con código estable en inglés y mensaje en español; el frontend decide por el código
(AGENTS.md). Campos JSON en `camelCase`.

## Backend — `GET /api/health` (RF-003, RF-004, RF-005)

Público, sin autenticación, sin parámetros. Comprueba la base con `SELECT 1` (límite de 5 s).

**200 OK** — backend y base responden:

```json
{ "status": "UP" }
```

**503 Service Unavailable** — la base no responde o supera el límite:

```json
{ "code": "DATABASE_UNAVAILABLE", "message": "Hay un problema temporal. Inténtalo de nuevo en unos minutos." }
```

Además registra en `WARN` la pieza (`database`), la hora y el tipo de excepción, sin URL, usuario
ni contraseña (RF-005, RNF-004).

## Frontend — `GET /api/health` (manejador del servidor de Next.js) (RF-003, RF-004, RF-005)

Lo consulta el navegador. Llama al backend con un límite de 70 s y nunca expone qué pieza falló.

**200 OK**:

```json
{ "status": "UP" }
```

**503 Service Unavailable** — el backend no responde, tarda más de 70 s, responde con error o falta
`BACKEND_URL` en producción:

```json
{ "code": "SYSTEM_UNAVAILABLE", "message": "Hay un problema temporal. Inténtalo de nuevo en unos minutos." }
```

Si falla, registra en `WARN` la pieza (`backend`) y la causa (sin respuesta, tiempo agotado, estado
HTTP o variable ausente), sin datos sensibles.

## Correspondencia con la interfaz

| Respuesta del frontend | Indicador |
|---|---|
| (esperando) | «Comprobando…» |
| 200 `UP` | «Todo funciona» |
| 503 o error de red | Mensaje de problema temporal |
