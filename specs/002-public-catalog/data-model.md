# Modelo de datos: Catálogo público (002)

Migraciones: `V2__catalog_schema.sql` (tablas y extensión `unaccent`) y `V3__demo_catalog.sql`.

| Tabla | Campos | Reglas |
|---|---|---|
| `categories` | `id`, `slug`, `name`, `size_type`, `allows_unisex`, `position` | `slug` único; `size_type`: `LETTER`, `BOTTOM`, `ONE_SIZE` |
| `products` | `id`, `slug`, `name`, `description`, `price_cents`, `category_id`, `section`, `created_at` | `slug` único; `price_cents` entero mayor que 0; `section`: `MEN`, `WOMEN`, `UNISEX` |
| `colors` | `id`, `slug`, `name` | `slug` único |
| `product_colors` | `id`, `product_id`, `color_id`, `image_path`, `position` | una vez cada color por producto; foto obligatoria |
| `variants` | `id`, `product_color_id`, `size`, `size_position`, `stock` | una vez cada talla por color; `stock` 0 o más |

## Categorías y tallas

| Categoría (`slug`) | Tallas | Unisex |
|---|---|---|
| `camisetas-y-tops` | XS, S, M, L, XL | Sí |
| `buzos-y-chaquetas` | XS, S, M, L, XL | Sí |
| `pantalones-y-shorts` | Mujer 6, 8, 10, 12, 14; hombre 28, 30, 32, 34, 36 | No |
| `accesorios` | Única | Sí |

## Reglas derivadas
- **Agotado**: sin filtro de talla ni color, todas las variantes del producto con `stock` 0; con
  filtro, todas las variantes que lo cumplen con `stock` 0.
- Talla y color filtrados juntos deben coincidir en la misma variante.
- La API solo dice si hay disponibilidad, nunca cuántas unidades.
- **Sección**: Hombre muestra `MEN` y `UNISEX`; Mujer, `WOMEN` y `UNISEX`.
- Las reglas de tallas y unisex las comprueba una prueba sobre los datos de ejemplo. La spec de administración de productos
  tendrá que validarlas al crear y editar productos.
