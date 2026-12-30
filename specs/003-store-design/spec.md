# Especificación de la funcionalidad: Diseño y experiencia de la tienda

**Rama**: `003-store-design`

**Creada**: 2026-12-23

**Estado**: Aprobada (2026-12-23); ampliación RF-020 a RF-026 y RNF-007 a RNF-009 aprobada el mismo día

**Entrada**: Descripción de la persona responsable: "Spec 003: diseño y experiencia de la tienda." Elegido el 2026-12-23: estilo gótico negro mejorado, movimiento intermedio sin librerías nuevas y el alcance recomendado.

**Referencias visuales** (solo en el equipo de la persona responsable, fuera de Git): `.impeccable/mocks/home-v2/index.html` y `.impeccable/mocks/design-proposal.md`. Si difieren de esta especificación, manda la especificación.

## Aclaraciones

### Sesión 2026-12-23

- P: ¿A dónde lleva el acceso a una categoría? → R: A toda la tienda filtrada por esa categoría, con su nombre como título.
- P: ¿Se muestra la marca «Nuevo»? → R: Sí, en los 8 productos añadidos más recientemente.
- P: ¿Cómo se eligen las prendas de «La calle manda»? → R: Lista fija de 6, mitad de mujer y mitad de hombre, propuesta por Claude y aprobada por la persona responsable.
- P: ¿Se quedan los textos del prototipo? → R: No gustan y se van a cambiar; sirven provisionalmente para ver algo básico.
- P: ¿«También te puede gustar» mezcla secciones? → R: No: una prenda de hombre muestra hombre y unisex; una de mujer, mujer y unisex; una unisex, cualquiera de la categoría.
- P: ¿De dónde salen las 4 prendas nuevas cuando no hay resultados? → R: De la sección en la que está el visitante; en la búsqueda o una categoría, de toda la tienda.
- P: ¿Qué cabecera, menú y buscador usa la tableta (768 a 1023 px)? → R: Los del celular. La responsable dejó la decisión a Claude.
- P: ¿Cómo se cierran los paneles de PC? → R: Con Escape, al elegir un enlace o enviar la búsqueda, al cambiar de página, al pulsar fuera y al salir de ellos con el teclado.
- P: El menú y el buscador a pantalla completa tapan el aviso de demostración, ¿se repite dentro? → R: Sí, en los dos.
- P: ¿La tienda debe aparecer en los buscadores? → R: No: los productos son inventados. Se abre y se comparte por su enlace.
- P: ¿Qué más necesita una buena tienda? → R: La responsable pide que no quede nada fuera; tras revisar la interfaz, la accesibilidad y los buscadores se añaden RF-020 a RF-026 y RNF-007 a RNF-009.

## Historias de usuario y pruebas *(obligatorio)*

### HU-1 - Moverme por la tienda desde cualquier página (Prioridad: P1)

Como visitante, quiero una cabecera, un menú, un buscador y un pie claros en todas las páginas, para llegar a cualquier sección sin perderme.

**Por qué esta prioridad**: Todas las pantallas dependen de estas partes comunes.

**Prueba independiente**: En celular y en PC, ir a Hombre, Mujer, una categoría y la búsqueda desde varias páginas, también solo con teclado.

**Escenarios de aceptación**:

1. **Dado** que estoy en cualquier página, **cuando** bajo, **entonces** la cabecera sigue visible y se reduce de tamaño.
2. **Dado** un celular, **cuando** abro el menú, **entonces** veo a pantalla completa Hombre, Mujer y las categorías, y puedo cerrarlo.
3. **Dado** un PC, **cuando** abro «Categorías», **entonces** veo un panel con las categorías y su foto.
4. **Dado** un menú o el buscador abierto, **cuando** pulso Escape o cierro, **entonces** se cierra y el foco vuelve al botón que lo abrió.
5. **Dado** el final de una página, **cuando** miro el pie, **entonces** veo accesos a la tienda y las categorías, el estado, el aviso de demostración, los créditos de las fotos y «Volver arriba».
6. **Dado** que uso el teclado, **cuando** pulso Tab al entrar, **entonces** aparece «Saltar al contenido» y me lleva a él.

---

### HU-2 - Una portada que muestre la marca y las prendas (Prioridad: P1)

Como visitante, quiero una portada que me muestre lo nuevo y las categorías, para saber qué vende la tienda y entrar por donde me interesa.

**Por qué esta prioridad**: Es la primera impresión de la tienda.

**Prueba independiente**: Recorrer la portada de arriba abajo en celular y en PC y usar cada acceso.

**Escenarios de aceptación**:

1. **Dado** que abro la portada, **cuando** carga, **entonces** veo, en este orden: portada principal con titular y accesos a Hombre y Mujer, franja en movimiento, «Recién llegado» con 8 productos, las 4 categorías con foto, «La calle manda» con 6 prendas, «Pa’l frío» con 4 buzos y chaquetas y la frase de marca.
2. **Dado** un celular, **cuando** recorro «La calle manda», **entonces** la deslizo con el dedo.
3. **Dado** un PC, **cuando** bajo por «La calle manda», **entonces** las prendas avanzan de lado y todas se pueden ver.
4. **Dado** la franja en movimiento, **cuando** pulso pausar, **entonces** se detiene, y puedo reanudarla.

---

### HU-3 - Explorar el listado con el diseño nuevo (Prioridad: P2)

Como visitante, quiero un listado cómodo, con filtros a la mano, para encontrar prenda, talla y color rápido.

**Por qué esta prioridad**: El listado ya funciona; aquí mejora su uso.

**Prueba independiente**: Repetir los recorridos de filtros y orden de la spec 002 en celular y PC.

**Escenarios de aceptación**:

1. **Dado** un listado o una búsqueda, **cuando** carga, **entonces** veo el título, el número de prendas y accesos rápidos por categoría.
2. **Dado** un celular, **cuando** bajo por el listado, **entonces** «Filtrar» y «Ordenar» siguen a la mano y los filtros suben desde abajo con «Ver N prendas».
3. **Dado** un PC, **cuando** recorro el listado, **entonces** los filtros quedan fijos a la izquierda y el orden y los filtros activos arriba.
4. **Dado** más de 12 resultados, **cuando** miro el final, **entonces** veo cuántas prendas llevo de cuántas y el botón «Ver más».
5. **Dado** unos filtros sin resultados, **cuando** se muestran, **entonces** veo un mensaje, «Quitar filtros» y 4 prendas nuevas.
6. **Dado** un PC con puntero, **cuando** paso sobre una tarjeta, **entonces** veo la foto de su segundo color, si lo tiene.
7. **Dado** una tarjeta con varios colores, **cuando** elijo otro, **entonces** cambia la foto sin salir del listado.
8. **Dado** un lector de pantalla, **cuando** filtro u ordeno, **entonces** oigo cuántas prendas quedan y el foco no se mueve.

---

### HU-4 - Una ficha que ayude a decidir (Prioridad: P2)

Como visitante, quiero ver la prenda en grande, sus datos en orden y otras parecidas, para decidir y seguir mirando.

**Por qué esta prioridad**: Mejora una pantalla que ya funciona.

**Prueba independiente**: Abrir fichas de las cuatro categorías en celular y PC.

**Escenarios de aceptación**:

1. **Dado** una ficha, **cuando** carga, **entonces** veo la ruta de regreso (sección y categoría), la foto y, en orden, nombre, precio, color, talla, disponibilidad y descripción.
2. **Dado** un PC, **cuando** bajo, **entonces** los datos quedan visibles junto a la foto.
3. **Dado** una ficha, **cuando** llego al final, **entonces** veo «También te puede gustar» con hasta 4 prendas de la misma categoría, sin incluir la actual.

---

### HU-5 - Movimiento que no estorba (Prioridad: P3)

Como visitante, quiero que la tienda se sienta viva sin que el movimiento me frene, para disfrutarla sin perder contenido.

**Por qué esta prioridad**: Da carácter, pero la tienda sirve sin él.

**Prueba independiente**: Recorrer las pantallas con y sin «reducir movimiento» activado.

**Escenarios de aceptación**:

1. **Dado** movimiento normal, **cuando** recorro la tienda, **entonces** hay entrada del titular y las fotos, aparición escalonada al bajar, acercamiento al pasar, frase que se enciende y apertura suave de paneles.
2. **Dado** «reducir movimiento» activado, **cuando** recorro la tienda, **entonces** todo está quieto y visible, y «La calle manda» se desliza a mano.

---

### Casos límite

- Cargando un listado o una ficha: siluetas con la forma del contenido, sin saltos al llegar.
- Página no encontrada: titular grande, buscador y accesos a las secciones.
- Problema temporal: mensaje claro en español y botón «Reintentar».
- Error inesperado: mensaje en español con «Reintentar» y acceso a la portada, sin detalles técnicos.
- Enlace compartido de una prenda sin foto o que no carga: se ve con el título y la descripción.
- Una foto no carga: marcador con texto alternativo y sin descuadrar.
- Búsqueda por nombre sin coincidencias: mensaje y accesos a Hombre y Mujer, como en la spec 002.
- Menos prendas de las que pide un bloque: se muestran las que haya; sin ninguna, el bloque no aparece.
- Si el movimiento no llega a ejecutarse, todo el contenido se ve igual.
- Pantalla de 320 px o texto al 200 %: cabecera, menú, filtros y bloques siguen usables y sin desplazamiento lateral de la página.

### Escenarios comunes a toda la tienda

1. **Dado** el enlace de la portada, una sección o una ficha, **cuando** se leen sus etiquetas, **entonces** hay título, descripción, imagen y la orden de no indexar (RF-022, RF-026).
2. **Dado** cualquier página, **cuando** miro la pestaña, **entonces** veo su título y el icono de la tienda (RF-023, RF-024).
3. **Dado** un error inesperado, **cuando** ocurre, **entonces** veo un mensaje en español, «Reintentar» y acceso a la portada (RF-025).

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **RF-001**: Portada, listados, búsqueda, ficha, filtros, `/estado`, «no encontrada» y error DEBEN usar el estilo gótico negro: fondo negro, letra gótica en la marca y los titulares, grafiti solo en acentos grandes, rojo y azul con poca presencia y esquinas rectas salvo los círculos de color.
- **RF-002**: La cabecera DEBE quedar fija, reducirse al bajar y dar acceso a Hombre, Mujer, categorías y búsqueda.
- **RF-003**: El menú DEBE abrirse a pantalla completa en celular y como panel de categorías con foto en PC. A pantalla completa muestra el aviso de demostración; el panel de PC se cierra también al pulsar fuera o al salir de él con el teclado.
- **RF-004**: El buscador DEBE abrirse a pantalla completa en celular y como panel bajo la cabecera en PC, con el comportamiento de búsqueda de la spec 002. A pantalla completa muestra el aviso de demostración; el panel de PC se cierra también al pulsar fuera o al salir de él con el teclado.
- **RF-005**: El pie DEBE incluir la tienda, las categorías, el estado, el aviso de demostración, los créditos de las fotos, el nombre en grande y «Volver arriba».
- **RF-006**: La portada DEBE mostrar los bloques y el orden del escenario 1 de HU-2. Reemplaza el RF-002 de la spec 002 (4 productos). «Recién llegado» tiene «Ver todo», que abre toda la tienda por novedades; «Pa’l frío», los 4 buzos y chaquetas más nuevos, tiene «Ver todo» a esa categoría; cada categoría abre su categoría; «La calle manda» no tiene enlace propio.
- **RF-007**: La franja en movimiento DEBE tener un botón para pausarla y reanudarla. También se detiene mientras el ratón está encima.
- **RF-008**: «La calle manda» DEBE mostrar una lista fija de 6 prendas, 3 de mujer y 3 de hombre, aprobada por la persona responsable.
- **RF-009**: Los accesos por categoría de la portada, el menú y el pie DEBEN llevar a toda la tienda filtrada por esa categoría, con su nombre como título. Los accesos por categoría dentro de un listado filtran ese mismo listado.
- **RF-010**: La tarjeta DEBE mostrar foto, nombre, precio, «agotado» si corresponde y los colores disponibles; elegir un color cambia la foto y en PC al pasar se ve el segundo color.
- **RF-011**: Los 8 productos añadidos más recientemente a toda la tienda DEBEN llevar la marca «Nuevo» en sus tarjetas; son los mismos de «Recién llegado».
- **RF-012**: El listado y la búsqueda DEBEN tener título, número de prendas, accesos por categoría, filtros según HU-3, «Viendo X de Y» y, sin resultados, «Quitar filtros» y 4 prendas nuevas. Una búsqueda por nombre sin coincidencias conserva el mensaje y los accesos a Hombre y Mujer de la spec 002. Los accesos por categoría son «Todo» y las cuatro categorías, con el elegido marcado en blanco y deslizables en celular; las 4 prendas nuevas van bajo el título «Lo más nuevo». Al pulsar uno de esos accesos se mantienen el color, el precio, el orden y el texto buscado, y se quitan las tallas marcadas. En celular, la fila se desplaza sola para dejar a la vista el acceso elegido, sin mover la página; si el visitante ya la había deslizado mientras cargaba, se queda donde la dejó.
- **RF-013**: La ficha DEBE tener la ruta de regreso, el orden de datos de HU-4 y «También te puede gustar». La ruta de regreso enlaza la sección y la categoría a sus listados; en una prenda unisex muestra solo la categoría, que lleva a esa categoría de toda la tienda. La disponibilidad se indica solo al agotarse (tallas tachadas y aviso, como en la spec 002). «También te puede gustar» muestra primero las más nuevas y, sin otras prendas de la categoría y la sección, no aparece.
- **RF-014**: NO DEBE haber botones, iconos ni enlaces sin función (sin carrito, favoritos ni cuenta) ni afirmaciones inventadas.
- **RF-015**: La portada principal DEBE tener fotos de mayor resolución que las de producto y la sección Mujer DEBE verse de mujer: se cambian las fotos necesarias de productos unisex. Todas de banco libre, con origen y licencia registrados (spec 002, RF-015).
- **RF-016**: El tinte azul DEBE usarse solo en las fotos grandes de la portada; los productos se ven con su color real.
- **RF-017**: Los filtros, el orden, «Ver más», la posición al volver, las direcciones en español y el aviso de demostración DEBEN seguir funcionando como en la spec 002.
- **RF-018**: `DESIGN.md` DEBE quedar como la guía vigente de colores, letras, rejilla, controles, fotos y movimiento.
- **RF-019**: Los textos de marca (titular, títulos de bloques, franja y frase final) son provisionales: DEBEN estar reunidos en un solo lugar, y antes de cerrar esta spec la persona responsable DEBE entregar o aprobar los definitivos.
- **RF-020**: Cada página DEBE ofrecer, como primer elemento al usar el teclado, «Saltar al contenido»: oculto hasta recibir el foco, arriba a la izquierda, rojo con letra blanca. «Volver arriba» DEBE llevar también el foco al inicio del contenido.
- **RF-021**: Al filtrar u ordenar, los lectores de pantalla DEBEN anunciar cuántas prendas quedan, sin mover el foco. El aviso no se ve en pantalla: al filtrar dice «N prendas»; al ordenar, «N prendas, ordenadas por precio: menor a mayor» (o «precio: mayor a menor», o «novedades»); al entrar a la página no anuncia nada.
- **RF-022**: Al compartir el enlace de la portada, una sección o una ficha, la vista previa DEBE mostrar título, descripción e imagen; en la ficha, la foto de la prenda.
- **RF-023**: La tienda DEBE tener icono propio en la pestaña y en la pantalla de inicio del celular, y la barra del navegador DEBE verse negra donde el navegador lo permita.
- **RF-024**: Cada página DEBE tener su propio título y descripción en español.
- **RF-025**: Ante un error inesperado DEBE verse una pantalla en español con el estilo de la tienda, «Reintentar» y acceso a la portada.
- **RF-026**: La tienda DEBE pedir a los buscadores que no la incluyan en sus resultados, sin impedir abrirla ni compartirla por su enlace.

### Requisitos no funcionales

- **RNF-001 (Accesibilidad)**: WCAG 2.2 AA, con contraste medido en las pantallas reales, foco visible, todo usable con teclado y ningún estado marcado solo con color.
- **RNF-002 (Móvil primero)**: Desde 320 px; áreas de toque de al menos 44 × 44 px en los controles de icono y color.
- **RNF-003 (Movimiento)**: Con «reducir movimiento» no hay animaciones; ningún movimiento retrasa la compra ni esconde contenido.
- **RNF-004 (Rendimiento)**: La portada, los listados y la ficha DEBEN mostrar su contenido principal en menos de 3 segundos con conexión móvil estándar, y no saltar al cargar.
- **RNF-005 (Sin librerías de animación)**: El movimiento se hace sin añadir librerías nuevas.
- **RNF-006 (Aprobación visual y pruebas)**: La persona responsable aprueba cada pantalla con capturas de celular y PC; la lógica y los flujos se prueban antes del código.
- **RNF-007 (Uso táctil)**: En el celular, la muesca y las barras del sistema no tapan contenido ni botones, el fondo no se mueve con un panel o el menú abiertos y todo control responde visiblemente al tocarlo.
- **RNF-008 (Acabado)**: Los precios se ven alineados y los titulares no dejan una palabra sola en la última línea, donde el navegador lo permita.
- **RNF-009 (Navegadores y dispositivos)**: La tienda DEBE verse y funcionar en las dos últimas versiones de Chrome, Safari, Firefox, Edge y Samsung Internet, en celular, tableta y PC, en vertical y horizontal, desde 320 px de ancho hasta pantallas grandes, con dedo, ratón o teclado. Lo que un navegador no admita (acabados o color de su barra) no puede impedir ver ni usar nada. La versión actual se prueba de forma automática; la anterior y Samsung Internet, solo en los dispositivos reales que la responsable tenga.

### Entidades clave

- **Producto**: el de la spec 002; para las tarjetas se necesitan además todos sus colores con su foto.
- **Categoría**: las cuatro de la spec 002, ahora con una foto representativa.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **CE-001**: Desde cualquier página se llega a Hombre, Mujer, una categoría o la búsqueda en 2 pasos o menos.
- **CE-002**: Una auditoría automática de accesibilidad de portada, listado, ficha y menú no encuentra errores de nivel A ni AA.
- **CE-003**: A 320, 768, 1280 y 1920 px, y en un celular en horizontal, no hay desplazamiento lateral ni texto cortado en ninguna pantalla.
- **CE-004**: Con «reducir movimiento» el 100 % del contenido es visible y nada se mueve solo.
- **CE-005**: Portada, listado y ficha muestran su contenido principal en menos de 3 segundos con conexión móvil estándar.
- **CE-006**: Los recorridos de la spec 002 siguen pasando.
- **CE-007**: La ficha entrega las etiquetas de vista previa con el nombre, la descripción y la foto de la prenda. Verlo en WhatsApp y redes exige la tienda publicada y será requisito de la spec de publicación.
- **CE-008**: El 100 % de los recorridos pasan en la versión actual de los motores de Chrome, Safari y Firefox con tamaños de celular, tableta y PC, y la responsable la confirma en los dispositivos reales que tenga, anotando cuáles.

## Fuera de alcance

- Cuentas, carrito, favoritos, pedidos y pagos.
- Ofertas, descuentos, reseñas y boletín.
- Guía de tallas (descartada: tendría medidas inventadas).
- Bloque Hombre y Mujer a pantalla partida (descartado: repite accesos).
- Cabeceras de seguridad (spec de cuentas y roles).
- Video, carrusel automático y ventanas emergentes.
- Aparecer en buscadores: mapa del sitio y datos estructurados de producto.
- Publicar la tienda. La spec de publicación DEBE incluir como requisito comprobar la vista previa real al compartir (RF-022).
- Páginas de envíos, cambios o contacto, y analítica: exigirían inventar datos o recoger información de visitantes.

## Supuestos

- El diseño parte de la mezcla 1 de `DESIGN.md` y del prototipo `home-v2`.
- Las 4 categorías y los productos de ejemplo de la spec 002 no cambian, salvo sus fotos.
- La voz es la de `PRODUCT.md`: cercana, de «tú», con jerga media.
