# Modelo de datos: Esqueleto del proyecto (001)

Esta spec **no crea tablas de negocio** (RF-006 y fuera de alcance de la spec).

## Esquema de la base de datos

| Elemento | Origen | Requisito |
|---|---|---|
| `flyway_schema_history` | La crea Flyway al aplicar la primera migración. | RF-006 |
| `V1__baseline.sql` | Solo añade un comentario al esquema `public`; no crea tablas. | RF-006 |

Bases y rol (los crea `backend/db/setup-local.sql`, RF-013):

| Base | Uso | Dueño |
|---|---|---|
| `tienda` | Desarrollo local | `tienda_app` |
| `tienda_test` | Pruebas (RNF-005) | `tienda_app` |

En producción la base es el proyecto de Neon; en la CI, el servicio PostgreSQL 18 del trabajo.

## Estado del sistema (no se guarda)

Concepto de la spec («Entidades clave»). Se calcula en cada consulta y no se persiste.

| Estado visible | Cuándo | Requisito |
|---|---|---|
| `comprobando` | Mientras se espera la respuesta. | RF-003 |
| `funciona` | El backend responde y la base responde. | RF-003 |
| `problema temporal` | El backend no responde, tarda más de 70 s o la base no responde. | RF-004 |

Transiciones: al cargar la portada o al pulsar «volver a comprobar» → `comprobando` → `funciona` o
`problema temporal`. Mientras está en `comprobando`, el botón se desactiva para no lanzar consultas
duplicadas.
