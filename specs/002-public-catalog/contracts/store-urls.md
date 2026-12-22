# Contrato: direcciones de la tienda

| Dirección | Contenido |
|---|---|
| `/` | Accesos a Hombre y Mujer y 4 productos nuevos |
| `/hombre`, `/mujer` | Listado de la sección |
| `/buscar?q=` | Resultados en toda la tienda |
| `/producto/{slug}?color=` | Ficha |
| `/estado` | Indicador de la spec 001 |

Parámetros de listados y búsqueda: `categoria`, `talla`, `color` (repetibles), `precio_min`,
`precio_max` (pesos), `orden` (`novedades`, `precio-asc`, `precio-desc`) y `pagina`.

- Lo desconocido o mal formado se ignora; un rango de precios inválido muestra un aviso y lista sin filtrar por precio.
- Cambiar un filtro o el orden vuelve a la página 1.
- «Ver más» no crea una entrada nueva en el historial: «atrás» sale del listado.
- Cambiar de color en la ficha tampoco crea una entrada: «atrás» sale de la ficha.
- Cambiar filtros u orden tampoco: «atrás» sale del listado.
- `pagina` va de 1 a 20; fuera de ese rango se ajusta al mínimo o al máximo.
- `GET /api/health` del frontend no cambia.
