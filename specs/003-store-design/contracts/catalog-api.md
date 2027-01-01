# Contrato: cambios en la API del catálogo

Amplía `specs/002-public-catalog/contracts/catalog-api.md`; lo que no aparece aquí no cambia.

## Secciones

Desde el 2026-12-30 `section` solo vale `men` o `women`, en los parámetros y en las respuestas: ya no
hay productos unisex (RF-027).

## `GET /api/products`

Parámetro nuevo:

| Parámetro | Valores | Por defecto |
|---|---|---|
| `slug` | repetible; se usan como máximo 24 | sin filtro |

Si se envía, solo salen esos productos; uno que no existe no aporta nada (no se ignora el filtro).

Campos nuevos en cada elemento de `items`:

```json
{ "slug": "pantalon-cargo", "name": "Pantalón cargo", "priceCents": 12990000,
  "imagePath": "/products/pantalon-cargo-negro.webp", "colorSlug": "negro", "soldOut": false,
  "isNew": true,
  "colors": [{ "slug": "negro", "name": "Negro",
               "imagePath": "/products/pantalon-cargo-negro.webp", "soldOut": false }] }
```

- `isNew`: RF-011.
- `colors`: todos los colores del producto, en su orden.

## Frontend: `GET /api/products/count`

Recibe los mismos parámetros de filtro que la dirección de un listado, más `section` y `q`.
Responde `{ "total": 9 }`. Si el catálogo no responde, `503` con
`{ "code": "CATALOG_UNAVAILABLE", "message": "Hay un problema temporal." }`.

## Direcciones de la tienda

No cambian. Un acceso por categoría es `/buscar?categoria={slug}`; con una sola categoría y sin
texto, el título es el nombre de la categoría.
