# Modelo de datos: Esqueleto del proyecto (001)

Esta spec **no crea tablas de negocio**: el catálogo, las cuentas y lo demás quedan fuera de su alcance. RF-005 solo exige el historial de migraciones.

## Esquema de la base de datos

| Elemento | Origen | Requisito |
|---|---|---|
| `flyway_schema_history` | La crea Flyway al aplicar la primera migración. | RF-005 |
| `V1__baseline.sql` | Solo añade un comentario al esquema `public`; no crea tablas. | RF-005 |

Bases y rol (los crea `backend/db/setup-local.sql`, RF-012):

| Base | Uso | Dueño |
|---|---|---|
| `tienda` | Desarrollo local | `tienda_app` |
| `tienda_test` | Pruebas (RNF-005) | `tienda_app` |

En la CI se usa un servicio PostgreSQL 18 temporal del propio trabajo.

## Estado del sistema (no se guarda)

Concepto de la spec («Entidades clave»). Se calcula en cada consulta y no se persiste.

| Estado visible | Cuándo | Requisito |
|---|---|---|
| `comprobando` | Mientras se espera la respuesta. | RF-002 |
| `funciona` | El backend responde y la base responde. | RF-002 |
| `problema temporal` | El backend no responde, tarda más de 70 s o la base no responde. | RF-003 |

Transiciones: al cargar la portada o al pulsar «volver a comprobar» → `comprobando` → `funciona` o
`problema temporal`. Mientras está en `comprobando`, el botón se marca como desactivado e ignora las
pulsaciones, para no lanzar consultas duplicadas, pero conserva el foco del teclado.
