# Investigación: Diseño y experiencia de la tienda

## D1. Datos que necesita la tarjeta
- **Decisión**: `GET /api/products` añade a cada producto `isNew` y `colors` (color, foto y «agotado»).
- **Motivo**: evita una petición por tarjeta y deja las reglas en el backend.
- **Descartado**: pedir la ficha de cada producto; calcular «Nuevo» en el frontend.

## D2. Bloques de la portada
- **Decisión**: cada bloque es una consulta a `GET /api/products`. «La calle manda» usa un parámetro nuevo `slug`, y la lista fija vive en `lib/home-content.ts`, que también guarda la foto de cada categoría.
- **Motivo**: es contenido editorial, no una regla de negocio.
- **Descartado**: una tabla y una migración para 6 elementos.

## D3. «También te puede gustar» y «sin resultados»
- **Decisión**: con los parámetros que ya existen (`category`, `section`, `limit`); se pide una de más y se quita la prenda actual. Para una prenda unisex no se envía `section`.

## D4. «Ver N prendas» en el panel de filtros
- **Decisión**: un manejador propio `GET /api/products/count` del frontend devuelve el total de lo marcado, antes de aplicar. Si falla, el botón dice «Ver resultados».
- **Motivo**: el navegador no llama al backend directamente.
- **Descartado**: calcularlo en el navegador (duplica las reglas de filtro).

## D5. Menú y buscador
- **Decisión**: en celular, `Sheet` (ya maneja Escape, foco atrapado y devolución del foco). En PC, paneles propios con `aria-expanded`. Ambos se cierran al cambiar de página.

## D6. Movimiento sin librerías
- **Decisión**: CSS dentro de `prefers-reduced-motion: no-preference` e `IntersectionObserver`.
  - El contenido es visible por defecto; solo se oculta para animarlo si el código llegó a ejecutarse.
  - «La calle manda» en PC: sección fija que se desplaza de lado según el scroll; al enfocar una prenda con el teclado, la página avanza hasta mostrarla.
  - Franja: animación CSS con botón de pausa.
  - Frase final: las palabras apagadas usan un gris con al menos 4,5:1 sobre negro.
- **Descartado**: GSAP o Framer Motion (la spec lo excluye).

## D7. Contraste
- El azul de marca no se usa para texto (2,6:1 sobre negro). El acento «manda» del prototipo, en azul, pasa a rojo.

## D8. Fotos
- **Decisión**: Unsplash, como en la spec 002. Portada en `public/home/` a mayor resolución. Las unisex que cambian conservan el nombre del archivo, así no hace falta migración. Las categorías reutilizan fotos de producto.
- Cada descarga se aprueba antes y se anota en `CREDITS.md`.

## D9. Créditos en el pie
- **Decisión**: el pie dice «Fotos: Unsplash», con enlace a su licencia; el detalle por foto sigue en los `CREDITS.md` del repositorio.
- **Descartado**: una página de créditos.

## D10. Estados
- Siluetas como `fallback` de `Suspense`. «Reintentar» vuelve a pedir la página (`router.refresh()`).

## Comprobar al implementar
- Con `cacheComponents`, Next.js conserva estado entre páginas: revisar la guía incluida en `node_modules/next/dist/docs/` antes de tocar navegación y siluetas.
