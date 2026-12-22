# Contrato: API del catálogo (backend)

Solo la llama el servidor del frontend. Errores con `code` en inglés y `message` en español
(`ApiError`).

## `GET /api/products` (RF-002, RF-004 a RF-011)

| Parámetro | Valores | Por defecto |
|---|---|---|
| `section` | `men`, `women` | toda la tienda |
| `q` | texto; se usan los primeros 100 caracteres | sin búsqueda |
| `category`, `size`, `color` | repetibles | sin filtro |
| `minPriceCents`, `maxPriceCents` | enteros de 0 o más | sin límite |
| `sort` | `newest`, `price_asc`, `price_desc` | `newest` |
| `limit` | 1 a 240 | 12 |

Un `limit` menor que 1 o mayor que 240 se ajusta al mínimo o al máximo.
Si no es un número entero, se usa 12.

Valores desconocidos en `section`, `category`, `size`, `color` o `sort` se ignoran.

```json
{
  "total": 24,
  "items": [{ "slug": "pantalon-cargo", "name": "Pantalón cargo", "priceCents": 12990000,
              "imagePath": "/products/pantalon-cargo-negro.webp", "colorSlug": "negro",
              "soldOut": false }],
  "filters": { "categories": [{ "slug": "accesorios", "name": "Accesorios" }],
               "sizes": ["M", "L"], "colors": [{ "slug": "negro", "name": "Negro" }] }
}
```

- `filters`: opciones presentes en la sección o búsqueda, sin aplicar los demás filtros.
- `colorSlug` e `imagePath`: el color filtrado (RF-008); solo con filtro de talla, el primero con stock
  en esa talla o, si ninguno, el primero que la ofrece; sin filtros, el primero con stock.
- `soldOut`: con filtro de talla o color, se refiere a esas combinaciones.
- `filters`: categorías en su orden; tallas XS a XL, luego cintura y «Única»; colores por nombre.
- Un precio vacío equivale a no enviarlo.
- Precio no numérico, negativo o mínimo mayor que máximo: **400** `INVALID_PRICE_RANGE`,
  «Revisa el rango de precios.»

## `GET /api/products/{slug}` (RF-012, RF-013)

```json
{ "slug": "pantalon-cargo", "name": "Pantalón cargo", "description": "…",
  "priceCents": 12990000, "category": { "slug": "pantalones-y-shorts", "name": "Pantalones y shorts" },
  "section": "men",
  "colors": [{ "slug": "negro", "name": "Negro", "imagePath": "/products/…",
               "sizes": [{ "size": "30", "available": true }] }] }
```

No existe: **404** `PRODUCT_NOT_FOUND`, «No encontramos ese producto.»
