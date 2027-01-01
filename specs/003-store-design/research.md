# Investigación: Diseño y experiencia de la tienda

## D1. Datos que necesita la tarjeta
- **Decisión**: `GET /api/products` añade a cada producto `isNew` y `colors` (color, foto y «agotado»).
- **Motivo**: evita una petición por tarjeta y deja las reglas en el backend.
- **Descartado**: pedir la ficha de cada producto; calcular «Nuevo» en el frontend.

## D2. Bloques de la portada
- **Decisión**: cada bloque es una consulta a `GET /api/products`. «La calle manda» usa un parámetro nuevo `slug`, y la lista fija vive en `lib/home-content.ts`, que también guarda la foto de cada categoría.
- **Motivo**: es contenido editorial, no una regla de negocio.
- **Descartado**: una tabla y una migración para 6 elementos.
- **Aprobado el 2026-12-24**: «La calle manda» lleva `top-acanalado-luna`, `pantalon-cargo-parque` y `short-denim-verano` (mujer) y `chaqueta-bomber-metro`, `camiseta-manga-larga-neon` y `bermuda-cancha` (hombre). La portada usa `home/portada-mujer.webp` (la única en celular), `portada-hombre.webp` y `portada-pareja.webp`.

## D3. «También te puede gustar» y «sin resultados»
- **Decisión**: con los parámetros que ya existen (`category`, `section`, `limit`); se pide una de más y se quita la prenda actual. Desde el 2026-12-30 siempre se envía `section`.

## D4. «Ver N prendas» en el panel de filtros
- **Decisión**: un manejador propio `GET /api/products/count` del frontend devuelve el total de lo marcado, antes de aplicar. Si falla, el botón dice «Ver resultados».
- **Motivo**: el navegador no llama al backend directamente.
- **Descartado**: calcularlo en el navegador (duplica las reglas de filtro).

## D5. Menú y buscador
- **Decisión**: en celular, `Sheet` (ya maneja Escape, foco atrapado y devolución del foco). En PC, paneles propios con `aria-expanded`. Ambos se cierran al cambiar de página. Los paneles de PC se cierran además al pulsar fuera o al salir con el teclado, para no tapar lo que tiene el foco; los de pantalla completa repiten el aviso de demostración.

## D6. Movimiento sin librerías
- **Decisión** (cambiada el 2026-12-30): CSS e `IntersectionObserver`, sin consultar `prefers-reduced-motion`: todo se anima siempre.
  - El contenido es visible por defecto; solo se oculta para animarlo si el código llegó a ejecutarse.
  - «La calle manda» en PC: sección fija que se desplaza de lado según el scroll; al enfocar una prenda con el teclado, la página avanza hasta mostrarla.
  - Franja: animación CSS sin pausa.
  - Profundidad, frase y nombre del pie siguen la posición del scroll; los títulos de bloque entran de lado una sola vez, en lugar de subir; el destape de las fotos usa `clip-path`, que no mueve el resto de la página.
  - Frase final: las palabras apagadas usan un gris con al menos 4,5:1 sobre negro.
- **Descartado**: GSAP o Framer Motion (la spec lo excluye).

## D7. Contraste
- El azul de marca no se usa para texto (2,6:1 sobre negro). El acento «manda» del prototipo, en azul, pasa a rojo.

## D8. Fotos
- **Decisión**: Unsplash, como en la spec 002. Portada en `public/home/` a mayor resolución. Las fotos que se sustituyen conservan el nombre del archivo, así el cambio de foto no necesita migración (la de D18 es por la sección). Las categorías reutilizan fotos de producto: camiseta oversize Asfalto blanca, chaqueta bomber Metro negra, pantalón cargo Parque beige y morral Jornada negro.
- Cada descarga se aprueba antes y se anota en `CREDITS.md`.

## D9. Créditos en el pie
- **Decisión**: el pie dice «Fotos: Unsplash», con enlace a su licencia, en la línea final; el detalle por foto sigue en los `CREDITS.md` del repositorio.
- **Descartado**: una página de créditos.

## D10. Estados
- Siluetas como `fallback` de `Suspense`. «Reintentar» vuelve a pedir la página (`router.refresh()`).

## D11. Saltar al contenido y avisos
- **Decisión**: el enlace va primero en `layout.tsx` y apunta a un único contenedor del contenido en ese mismo archivo, no a cada `<main>` (con `cacheComponents` quedan páginas ocultas y se repetiría el identificador). El aviso de prendas es una región `role="status"` que permanece en la página y solo cambia su texto.

## D12. Compartir, títulos y buscadores
- **Decisión**: la API de metadatos de Next. Portada y secciones comparten una foto de portada; la ficha, la foto de su prenda. «No indexar» con `robots` en los metadatos. La dirección pública se lee de una variable nueva, `SITE_URL` (no es secreta; sin ella, `http://localhost:3000`, y la compilación no la exige).
- **Descartado**: bloquear con `robots.txt` (impide al buscador leer la orden de no indexar); generar imágenes compuestas.
- **Límite**: la vista previa real en WhatsApp solo se comprueba con la tienda publicada. Aquí se comprueban las etiquetas. Si WhatsApp no muestra las fotos `webp`, habrá que hacer copias `jpg`.

## D13. Icono y color de la barra
- **Decisión**: `app/icon.png` y `app/apple-icon.png` con las letras del nombre en la letra de la marca, que la responsable aprueba; no es el logo del negocio. Sustituyen a `favicon.ico`. `app/manifest.ts` declara el nombre, el icono y el color para Android. `themeColor` negro en `viewport`.

## D14. Error inesperado
- **Decisión**: `app/error.tsx` y `app/global-error.tsx` (este cubre los fallos del `layout`), con «Reintentar» mediante la función `retry` que entrega esta versión de Next.

## D15. Uso táctil y acabado
- **Decisión**: `viewportFit: 'cover'` con `env(safe-area-inset-*)` en cabecera, barra de filtros, paneles y pie; `overscroll-behavior: contain` en los paneles; estado `active:` en los controles; `tabular-nums` en precios y `text-wrap: balance` en titulares. No se desactiva el zoom.

## D16. Navegadores y dispositivos
- **Decisión**: Playwright con cinco perfiles: Chrome en celular y PC, Safari (WebKit) en celular y tableta, y Firefox en PC. La integración continua instala los tres motores.
- **Límites**: las pruebas usan la versión actual de cada motor, no la anterior; Edge y Samsung Internet se cubren por usar el motor de Chrome; WebKit en Windows no es un iPhone real.
- **Descartado**: un servicio de pago con dispositivos reales.

## D17. Iconos
- **Decisión**: solo `lucide-react`, según `DESIGN.md`, con nombre accesible cuando van sin texto.

## D18. Sin prendas unisex
- **Decisión**: una migración `V4` reparte las 10 prendas unisex entre `MEN` y `WOMEN` (RF-027) y deja la columna `section` limitada a esos dos valores. El backend y el frontend dejan de contemplar unisex.
- **Motivo**: la regla queda en la base de datos y no se puede volver a colar.
- **Fotos**: camiseta oversize, buzo con capota, gorra y riñonera cambian sus 9 fotos por otras con hombres, con el mismo nombre de archivo.
- **Descartado**: una foto por sección (doble de fotos y cambio de esquema) y unisex sin modelos.

## D19. Nombre de la categoría
- **Decisión**: el frontend elige «Camisetas y tops» solo cuando muestra la sección Mujer; en lo demás, «Camisetas». El `slug` y los datos no cambian.

## D20. Año del copyright
- **Decisión**: se calcula en el navegador, para que con `cacheComponents` no quede fijado el año de la compilación.

## Comprobar al implementar
- Con `cacheComponents`, Next.js conserva estado entre páginas: revisar la guía incluida en `node_modules/next/dist/docs/` antes de tocar navegación y siluetas.
