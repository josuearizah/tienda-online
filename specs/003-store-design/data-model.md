# Modelo de datos: Diseño y experiencia de la tienda

No hay tablas ni columnas nuevas. La migración `V4` cambia datos de `products.section` y su restricción (D18): solo `MEN` y `WOMEN`. El resto se calcula con el esquema de la spec 002.

| Dato | De dónde sale |
|---|---|
| Producto «nuevo» | Está entre los 8 con `created_at` más reciente de toda la tienda (desempate por `id`) |
| Colores de la tarjeta | `product_colors` en su `position`, con nombre y foto |
| Color «agotado» | Ninguna variante de ese color tiene stock; con filtro de talla, ninguna de las tallas filtradas |
| Prendas de «La calle manda» | Lista fija de 6 `slug` en el frontend |
| Foto de categoría | Lista fija en el frontend |

Reglas:
- Si un `slug` de la lista fija no existe, se muestran los demás.
- `soldOut` del producto conserva su significado de la spec 002.
