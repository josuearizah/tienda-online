# Diseño de RG4L Urban

**Estado**: base **provisional**, aprobada el 2026-12-21. Se revisa con las pantallas reales en
celular y PC (T036 de la spec 002). Referencia visual: la «mezcla 1», gótico urbano con toques de
grafiti.

## Idea
Ropa de calle sobre negro: la marca en gótica, el grafiti usado poco para que destaque y las prendas
con sus colores reales.

## Colores
| Uso | Valor |
|---|---|
| Fondo | `#000000` |
| Texto y bordes principales | `#ffffff` |
| Azul de marca (línea de cabecera y tinte de la portada) | `#2440c4` / `#3552d8` |
| Rojo de acento en texto | `#ff2b3a` |
| Rojo de fondo con texto blanco (botón principal, «agotado») | `#d7141f` |
| Borde de tarjeta | `#333333` |

Todos van como variables en `frontend/src/app/globals.css`. La tienda es siempre oscura: no sigue el
modo claro u oscuro del sistema.

## Letras (Google Fonts, con `next/font`)
| Letra | Uso |
|---|---|
| Pirata One | Nombre «Rg4l Urban», titular de portada, nombre del producto en la ficha, «Filtrar» |
| Rubik Wet Paint | Solo acentos grandes: «parce» y los títulos de sección. Nunca en texto pequeño |
| Anton | Botones grandes, en mayúsculas y con letras separadas |
| Archivo | Todo lo demás: texto, precios, filtros y etiquetas |

El nombre visible sigue siendo «RG4L Urban» en títulos de página y lectores de pantalla. Sin logo.

## Formas
- Esquinas rectas en botones, tallas, campos y fotos. Los colores se eligen en círculos.
- Botones con borde blanco de 2 px; el principal de los filtros, relleno en rojo.
- Fotos rectas en 4:5, con borde fino. Nombre y precio centrados debajo.
- Seleccionado: fondo blanco con texto negro; color elegido, con anillo rojo.
- Sin stock: etiqueta roja «AGOTADO»; talla agotada, tachada y explicada con texto.

## Pantallas
| Pantalla | Celular | PC |
|---|---|---|
| Cabecera | Aviso de demostración, nombre centrado, Hombre y Mujer debajo, y buscar | Hombre y Mujer a la izquierda del nombre |
| Portada | Una foto teñida de azul, titular, dos botones y los productos nuevos | Tres fotos teñidas en fila y 4 productos por fila |
| Listado | 2 por fila; «Filtrar», orden y filtros activos arriba | Filtros fijos a la izquierda y 4 por fila |
| Ficha | Foto, nombre, precio, color y talla | Foto a un lado y datos al otro |
| Filtros | Panel que sube desde abajo | Columna fija |

El tinte azul solo se usa en las fotos grandes de la portada, nunca en listados ni fichas.

## Voz
Cercana, de «tú», con jerga media: «Lo más nuevo, parce», «Uy, la XL voló: está agotada». Errores,
filtros y precios se dicen claro. Las frases de marca van juntas en `frontend/src/lib/copy.ts`.

## Accesibilidad
WCAG 2.2 AA: contraste comprobado en las pantallas reales, foco visible, todo usable con teclado y
ningún estado marcado solo con color.
