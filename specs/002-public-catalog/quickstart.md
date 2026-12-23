# Guía de validación: Catálogo público (002)

Preparación y comandos: `README.md`. Arrancar backend y frontend; las migraciones cargan el catálogo.

| Paso | Qué hacer | Resultado esperado | Cubre |
|---|---|---|---|
| 1 | Abrir `/` | Marca RG4L Urban, aviso, Hombre, Mujer y 4 productos | RF-001, RF-002, RF-017 |
| 2 | En `/mujer`, «Ver más» (con 18 productos solo hay uno), abrir un producto, volver | Mismos productos y posición | RF-006, RF-010 |
| 3 | Filtrar talla M y color negro, copiar la dirección en otra pestaña | Mismos resultados, fotos negras | RF-007, RF-008 |
| 4 | Ordenar por precio | Orden correcto en ambos sentidos | RF-009 |
| 5 | Buscar `pantalon` y `CARGO` desde `/mujer` | Resultados de toda la tienda | RF-011 |
| 6 | En una ficha, cambiar de color y recargar | Cambia la foto, se conserva, tallas agotadas marcadas | RF-012, RF-013 |
| 7 | Buscar `' OR 1=1 --` y `<script>alert(1)</script>` | Sin resultados; nada se ejecuta | RNF-004, RNF-005 |
| 8 | Poner `precio_min=9&precio_max=1` | Aviso en español | Casos límite |
| 9 | Detener el backend y abrir `/mujer` | Aviso y problema temporal | Casos límite |
| 10 | Abrir `/estado` | Indicador de la spec 001 | RF-003 |

Pruebas: `./gradlew test`; en `frontend/`, `npm run lint`, `npm run typecheck`, `npm test` y
`npm run test:e2e` (nuevo; con el backend en marcha; el frontend se compila y arranca solo en el puerto 3100). Además: Lighthouse de accesibilidad en
portada, listado y ficha (CE-004) y capturas a 320 px, escritorio y zoom 200 %.
