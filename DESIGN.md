# Diseño de RG4L Urban

**Estado**: guía vigente desde el 2026-12-23 (spec 003). Gótico urbano sobre negro con toques de
grafiti. El comportamiento lo manda `specs/003-store-design/spec.md`.

## Principios
- La prenda manda: fotos grandes y poco texto encima.
- Negro como lienzo; azul y rojo aparecen poco y con intención.
- Se diseña primero para celular; en PC se aprovecha el ancho, no se estira.
- Nada de adorno falso: ningún botón, icono o enlace que no haga algo.
- El movimiento guía la mirada; nunca retrasa la compra ni esconde contenido.

## Colores
| Nombre | Valor | Uso | Contraste medido |
|---|---|---|---|
| Fondo | `#000000` | Todo el sitio | — |
| Superficie | `#0e0e0e` | Paneles, menús y campos | — |
| Texto | `#ffffff` | Texto y bordes de botón | 21:1 sobre negro |
| Texto secundario | `#a8a8a8` | Categoría, ayudas y pie | 8,8:1 sobre negro; 8,1:1 sobre superficie |
| Texto apagado | `#767676` | Palabras sin encender de la frase final | 4,6:1 sobre negro |
| Línea | `#262626` | Separadores decorativos; nunca en controles | 1,4:1 |
| Borde de control | `#8a8a8a` | Campos, tallas y círculos | 6,1:1 sobre negro |
| Rojo en texto | `#ff2b3a` | Acentos grafiti y filtro activo | 5,7:1 sobre negro |
| Rojo de fondo | `#d7141f` | Botón principal, «Agotado» y franja | 5,2:1 con blanco |
| Azul de marca | `#2440c4` / `#3552d8` | Líneas, tintes y fondos; **no para texto** | 2,6:1 sobre negro |
| Noche | `#05081c` | Fondo de «La calle manda» | 19,9:1 con blanco |

Todos van como variables en `frontend/src/app/globals.css`. La tienda es siempre oscura: no sigue el
modo claro u oscuro del sistema.

## Letras (Google Fonts, con `next/font`)
| Uso | Letra | Celular | PC |
|---|---|---|---|
| Nombre «Rg4l Urban» en la cabecera | Pirata One | 34 px | hasta 52 px |
| Titular de portada | Pirata One, acento en Rubik Wet Paint | 56 px | hasta 144 px |
| Título de sección | Rubik Wet Paint | 36 px | 72 px |
| Nombre del producto en la ficha | Pirata One | 32 px | 48 px |
| Texto | Archivo 400 | 16 px | 16 px |
| Nombre en tarjeta | Archivo 400 | 14 px | 15 px |
| Precio | Archivo 800 | 15 px (ficha 24) | 15 px (ficha 28) |
| Menú y etiquetas | Archivo 800, mayúsculas | 13 px | 13 px |
| Botones grandes | Anton, mayúsculas espaciadas | 15 px | 15 px |

- Rubik Wet Paint solo en acentos grandes y nunca por debajo de 28 px.
- Ningún texto por debajo de 12 px.
- El nombre visible sigue siendo «RG4L Urban» en títulos de página y lectores de pantalla. Sin logo.

## Rejilla, espacios y formas
- Espacios en múltiplos de 4: 4, 8, 12, 16, 24, 32, 48, 64, 96 y 112.
- Margen lateral: 16 px en celular y hasta 56 px en PC.
- Contenido hasta 1440 px de ancho; las fotos de portada van de borde a borde.
- Cortes: celular hasta 767 px, tableta de 768 a 1023 y PC desde 1024.
- Productos por fila: 2, 3 y 4.
- Entre secciones: 56 px en celular y 112 px en PC.
- Esquinas rectas; solo los círculos de color son redondos.
- Fotos de producto 4:5; categorías 3:4; portada a sangre.

## Controles
| Tipo | Aspecto | Dónde |
|---|---|---|
| Principal | Fondo rojo, texto blanco, 52 px de alto | Una sola acción por pantalla |
| Secundario | Borde blanco de 2 px; se rellena de blanco al pasar | Accesos y «Ver más» |
| De texto | Subrayado que se dibuja | «Ver todo», pie y menú |
| Icono | Área de 44 × 44 px con nombre accesible | Buscar, menú y cerrar |
| Talla | Cuadro de 48 × 48; elegida: fondo blanco; agotada: tachada y con texto | Ficha y filtros |
| Color | Círculo de 24 px en un área de 44; elegido: anillo rojo | Tarjeta, ficha y filtros |
| Filtro activo | Etiqueta con «×» para quitarlo | Listados |

Todos tienen estados normal, encima, pulsado, foco visible, desactivado y cargando.

## Iconos
- Una sola familia: `lucide-react`, trazo de 2 px; 20 px en botones y 24 px en la cabecera.
- Solo: menú, cerrar, buscar, filtrar, ordenar y flecha.
- En celular, icono solo con nombre accesible; en PC, icono con texto en filtrar y ordenar.
- Sin emojis ni iconos de carrito, corazón o cuenta.

## Fotos
- Tarjeta: foto del color elegido; en PC, al pasar, la del segundo color.
- Nombre y precio debajo, sin borde alrededor de la tarjeta: en celular apilados, en PC en una línea.
  Debajo, los círculos de color.
- Etiquetas arriba a la izquierda: «Nuevo» (fondo blanco) y «Agotado» (fondo rojo).
- El tinte azul solo en las fotos grandes de la portada; los productos, con su color real.
- La portada usa fotos de mayor resolución que las de producto.
- Siempre con el espacio reservado, sin saltos, y un marcador si no carga.

## Movimiento
| Efecto | Duración | Celular | PC |
|---|---|---|---|
| Entrada del titular y las fotos, una vez | 0,9 a 1,8 s | Sí | Sí |
| Cabecera que se encoge al bajar | 0,35 s | Sí | Sí |
| Aparición escalonada de secciones y tarjetas | 0,8 s | Suave (16 px) | Sí (40 px) |
| Portada con profundidad | Según el scroll | Sí | Sí |
| Fotos que se destapan de abajo arriba | 0,8 s | Sí | Sí |
| Títulos de bloque que entran de lado, en lugar de subir | 0,8 s | Sí | Sí |
| Nombre del pie que pasa de gris a blanco | Según el scroll | Sí | Sí |
| Acercamiento y segunda foto al pasar | 0,45 a 0,8 s | No | Sí |
| Franja en movimiento, sin pausa | 28 s por vuelta | Sí | Sí |
| «La calle manda»: avance lateral | Según el scroll | Con el dedo | Sí |
| Frase final que se enciende | Según el scroll | Sí | Sí |
| Menú, buscador y panel de filtros | 0,3 s | Sí | Sí |

Todo se anima en cualquier dispositivo, también con «reducir movimiento» (decidido el 2026-12-30).
Sin librerías de animación.

## Pantallas
| Pantalla | Celular | PC |
|---|---|---|
| Cabecera | Menú, nombre y buscar | Hombre, Mujer y Categorías, nombre y buscar |
| Portada | Principal con 1 foto, franja, «Recién llegado», categorías (2 × 2), «La calle manda», «Pa’l frío» y frase | Igual, con 3 fotos y categorías en fila |
| Listado | Título, categorías y barra «Filtrar» y «Ordenar»; panel desde abajo | Filtros fijos a la izquierda; orden y activos arriba |
| Ficha | Ruta, foto, datos y parecidas | Foto a un lado, datos fijos al otro y parecidas |
| Pie | Todo apilado | Nombre y frase, Tienda y Categorías; nombre de lado a lado; línea con copyright, aviso, créditos y «Volver arriba» |

La tableta (768 a 1023 px) usa la cabecera, el menú, el buscador y el pie apilado del celular.

Arriba de todas, el aviso de tienda de demostración.

## Voz
Cercana, de «tú», con jerga media. Errores, filtros y precios se dicen claro. Las frases de marca van
juntas en `frontend/src/lib/copy.ts`; son provisionales hasta que la persona responsable entregue las
definitivas.

## Accesibilidad
WCAG 2.2 AA (excepción: la franja no se pausa): contraste comprobado en las pantallas reales, foco visible, todo usable con teclado y
ningún estado marcado solo con color.
