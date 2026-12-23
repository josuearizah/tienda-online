# Especificación de la funcionalidad: Catálogo público

**Rama**: `002-public-catalog`

**Creada**: 2026-12-21

**Estado**: Borrador

**Entrada**: Descripción de la persona responsable: "002 catálogo público de RG4L Urban, tienda de ropa urbana para hombre y mujer en Colombia: listado y detalle de producto, secciones hombre y mujer, filtros, búsqueda, orden, productos de ejemplo con fotos y diseño de marca."

## Aclaraciones

### Sesión 2026-12-22

- P: ¿Cómo aparece la búsqueda en la cabecera? → R: Un botón «Buscar» que abre el campo debajo de la cabecera.
- P: ¿Qué pasa al buscar sin texto? → R: `/buscar` muestra toda la tienda, con filtros y orden.
- P: ¿Qué mensaje hay sin coincidencias? → R: «No encontramos prendas con ese nombre.», con accesos a Hombre y Mujer.
- P: Si la dirección trae un mínimo mayor que el máximo, ¿qué se ve con el aviso? → R: Los productos con los demás filtros, ignorando el precio.
- P: ¿En qué orden aparecen las opciones de filtro? → R: Categorías en su orden; tallas XS a XL, luego cintura de menor a mayor y «Única»; colores por nombre.
- P: Al filtrar solo por talla, ¿qué color muestra la tarjeta? → R: Uno que tenga la talla filtrada, con stock si lo hay.
- P: ¿Cuándo se aplican los filtros? → R: En celular se marcan en el panel y se aplican con «Ver resultados»; en PC, al marcar. El precio, al salir del campo o con Enter; en el panel del celular, Enter aplica y lo cierra.
- P: Tras cambiar filtros, ¿qué hace «atrás»? → R: Sale del listado; no deshace filtros.
- P: Tras cambiar de color en la ficha, ¿qué hace «atrás»? → R: Vuelve a la página anterior; cambiar de color no crea pasos en el historial.
- P: ¿Qué pasa con la talla elegida al cambiar de color? → R: Se conserva si en el nuevo color hay stock; si no, queda sin talla.
- P: ¿Cómo se avisan varias tallas agotadas? → R: En texto claro: «Agotadas: S y M» o «Color agotado».
- P: ¿El rediseño visual entra en esta spec? → R: No. Va en una spec de diseño posterior; esta entrega el catálogo funcionando con la base visual actual.
- P: Tras pulsar «Ver más», sin abrir ningún producto, ¿qué hace «atrás»? → R: Sale del listado; no deshace el «Ver más».

### Sesión 2026-12-21

- P: ¿Qué nombre ve el visitante? → R: «RG4L Urban». Solo cambia lo visible (interfaz, títulos y README); paquetes, bases de datos y repositorio siguen como TiendaOnline.
- P: ¿Qué muestra la portada? → R: Accesos a Hombre y Mujer y los 4 productos más nuevos; el indicador de estado de la spec 001 pasa a la página `/estado`.
- P: ¿Dónde aparecen los productos unisex? → R: En Hombre y en Mujer.
- P: ¿Cómo se recorre el listado? → R: 12 productos y un botón «Ver más».
- P: ¿Qué pasa con un producto sin stock en ninguna combinación? → R: Sigue visible, marcado como «agotado».
- P: ¿Y si al filtrar por talla o color la combinación está agotada? → R: El producto aparece, marcado como agotado en esa talla o color.
- P: ¿Cómo se filtra por precio? → R: Con un mínimo y un máximo en pesos.
- P: ¿Se pueden marcar varias opciones en un filtro? → R: Sí.
- P: ¿Qué orden tiene el listado al entrar? → R: Novedades primero.
- P: ¿Qué tallas hay? → R: XS a XL en camisetas, tops, buzos y chaquetas; cintura en pantalones y shorts (mujer 6 a 14, hombre 28 a 36); talla única en accesorios.
- P: ¿Qué aparece preseleccionado en la ficha? → R: El primer color con stock; la talla la elige el visitante.
- P: ¿Dónde busca la búsqueda? → R: En toda la tienda, por nombre, sin distinguir tildes ni mayúsculas y aceptando parte del nombre.
- P: ¿Se conservan los filtros al compartir un enlace? → R: Sí, filtros y orden van en la dirección.
- P: ¿Hay ofertas? → R: No en esta spec; se verán más adelante en otra.
- P: ¿Los resultados de búsqueda permiten filtrar y ordenar? → R: Sí, igual que los listados; el filtro de talla muestra las tallas presentes en los resultados.
- P: ¿Qué productos pueden ser unisex? → R: Accesorios, camisetas y tops, y buzos y chaquetas; pantalones y shorts son siempre de hombre o de mujer.
- P: Al filtrar por color, ¿qué foto muestra la tarjeta y con qué color se abre la ficha? → R: El color filtrado, aunque esté agotado.
- P: Al volver atrás desde una ficha tras usar «Ver más», ¿qué se ve? → R: Los mismos productos cargados y la misma posición.
- P: ¿El color elegido en la ficha se conserva al compartir o recargar? → R: Sí, va en la dirección.

## Historias de usuario y pruebas *(obligatorio)*

### HU-1 - Recorrer el catálogo por sección (Prioridad: P1)

Como visitante, quiero entrar a Hombre o Mujer y ver los productos con su foto y precio, para saber qué vende la tienda.

**Por qué esta prioridad**: Es el mínimo que convierte el esqueleto en una tienda.

**Prueba independiente**: Desde la portada, entrar a cada sección y recorrer todos sus productos.

**Escenarios de aceptación**:

1. **Dado** que abro la portada, **cuando** carga, **entonces** veo la marca RG4L Urban, accesos a Hombre y Mujer y los 4 productos más nuevos.
2. **Dado** una sección con más de 12 productos, **cuando** entro, **entonces** veo 12, los más nuevos primero, y un botón «Ver más» que añade los siguientes.
3. **Dado** un producto unisex, **cuando** recorro Hombre y Mujer, **entonces** aparece en ambas.
4. **Dado** un producto sin stock en ninguna combinación, **cuando** aparece en un listado, **entonces** se ve marcado como «agotado».

---

### HU-2 - Ver la ficha de un producto (Prioridad: P1)

Como visitante, quiero ver fotos, precio, colores y tallas de un producto, para decidir si me interesa.

**Por qué esta prioridad**: Sin ficha no se puede evaluar una prenda.

**Prueba independiente**: Abrir un producto, cambiar de color y revisar qué tallas hay disponibles.

**Escenarios de aceptación**:

1. **Dado** que abro un producto sin un color indicado en la dirección, **cuando** carga, **entonces** veo nombre, descripción, precio en pesos, categoría, colores y tallas, con el primer color con stock elegido y ninguna talla elegida.
2. **Dado** un producto con varios colores, **cuando** elijo otro color, **entonces** cambia la foto y la disponibilidad de las tallas.
3. **Dado** una combinación sin stock, **cuando** veo las tallas de ese color, **entonces** esa talla aparece como «agotado».
4. **Dado** un producto que no existe, **cuando** abro su dirección, **entonces** veo la página de «no encontrada».
5. **Dado** que elegí un color en la ficha, **cuando** recargo o comparto la dirección, **entonces** se abre con ese color.

---

### HU-3 - Filtrar y ordenar (Prioridad: P2)

Como visitante, quiero filtrar por categoría, talla, color y precio y ordenar los resultados, para encontrar antes lo que busco.

**Por qué esta prioridad**: Ahorra tiempo, pero el catálogo ya se puede recorrer sin ello.

**Prueba independiente**: En una sección, combinar filtros y órdenes, copiar la dirección y abrirla en otra pestaña.

**Escenarios de aceptación**:

1. **Dado** un listado, **cuando** marco las tallas M y L, **entonces** veo los productos que tienen M o L.
2. **Dado** un listado, **cuando** combino categoría, color y precio, **entonces** veo solo los productos que cumplen los tres.
3. **Dado** un filtro de talla o color cuya combinación está agotada, **cuando** se muestran los resultados, **entonces** el producto aparece marcado como agotado en esa combinación.
4. **Dado** un listado, **cuando** ordeno por precio, **entonces** los productos se ordenan por precio en el sentido elegido.
5. **Dado** filtros y orden aplicados, **cuando** recargo, vuelvo atrás o comparto la dirección, **entonces** se conservan.
6. **Dado** un filtro por color, **cuando** abro un producto desde los resultados, **entonces** la tarjeta y la ficha muestran ese color.
7. **Dado** que usé «Ver más» y abrí un producto, **cuando** vuelvo atrás, **entonces** veo los mismos productos cargados y la misma posición.

---

### HU-4 - Buscar por nombre (Prioridad: P2)

Como visitante, quiero buscar una prenda por su nombre, para llegar directo a ella.

**Por qué esta prioridad**: Atajo útil con un catálogo pequeño.

**Prueba independiente**: Buscar desde distintas páginas con y sin tildes.

**Escenarios de aceptación**:

1. **Dado** un producto llamado «Pantalón cargo», **cuando** busco «pantalon» o «CARGO», **entonces** aparece.
2. **Dado** que estoy en Mujer, **cuando** busco, **entonces** los resultados incluyen toda la tienda.
3. **Dado** unos resultados de búsqueda, **cuando** filtro u ordeno, **entonces** se comportan igual que un listado.
4. **Dado** una búsqueda sin coincidencias, **cuando** se muestra el resultado, **entonces** veo un mensaje en español y accesos a Hombre y Mujer.

---

### HU-5 - Ver el estado del sistema (Prioridad: P3)

Como persona que evalúa el portafolio, quiero seguir pudiendo comprobar el estado del sistema, para ver que las piezas funcionan juntas.

**Por qué esta prioridad**: Conserva lo entregado en la spec 001 sin ocupar la portada.

**Prueba independiente**: Abrir `/estado` con todo en marcha y con la base de datos detenida.

**Escenarios de aceptación**:

1. **Dado** que abro `/estado`, **cuando** carga, **entonces** veo el indicador y el botón «volver a comprobar» con el comportamiento de la spec 001.

---

### Casos límite

- El servidor o la base de datos no responden: la portada, los listados y la ficha muestran el aviso y un mensaje de problema temporal en español, sin detalles técnicos. La tienda registra la causa y la hora del fallo, sin datos sensibles.
- La dirección trae filtros o un color de producto desconocidos o mal formados: se ignoran y la página se muestra sin error.
- El precio mínimo es mayor que el máximo, negativo o no numérico: se avisa en español y no se rompe la página.
- La búsqueda contiene símbolos, código o un texto muy largo: se trata como texto y no altera la página ni los datos.
- Los filtros no dejan ningún producto: mensaje claro y opción de quitarlos.
- Una foto no carga: se muestra un marcador con texto alternativo y la página sigue usable.
- Pantalla de 320 px o texto al 200 %: filtros, productos y aviso siguen usables.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **RF-001**: La tienda DEBE mostrarse al visitante como «RG4L Urban» en la interfaz, los títulos de las páginas y el README.
- **RF-002**: La portada DEBE ofrecer accesos a Hombre y Mujer y mostrar los 4 productos añadidos más recientemente.
- **RF-003**: El indicador de estado de la spec 001, con su comportamiento, DEBE mostrarse en `/estado` y dejar de estar en la portada.
- **RF-004**: DEBE haber un listado de Hombre y otro de Mujer; los productos unisex aparecen en ambos. Solo pueden ser unisex los accesorios, las camisetas y tops, y los buzos y chaquetas.
- **RF-005**: Cada producto de un listado DEBE mostrar foto, nombre, precio en pesos colombianos y, si corresponde, la marca «agotado».
- **RF-006**: Los listados y los resultados de búsqueda DEBEN mostrar 12 productos y añadir los siguientes con un botón «Ver más».
- **RF-007**: Los listados y los resultados de búsqueda DEBEN filtrar por categoría, talla, color y precio (mínimo y máximo), admitiendo varias categorías, tallas y colores. Dentro de un filtro basta cumplir una opción; entre filtros distintos hay que cumplirlos todos.
- **RF-008**: El filtro de talla y color DEBE incluir los productos que tienen esa combinación aunque esté agotada, marcándola como agotada. Con filtro de color, la tarjeta DEBE mostrar la foto del color filtrado y la ficha abrirse en ese color; si hay varios filtrados, el primero del producto con stock o, si ninguno tiene, el primero. Con filtro de talla y sin filtro de color, la tarjeta DEBE mostrar el primer color con stock en una talla filtrada o, si ninguno tiene, el primero que ofrece esa talla.
- **RF-009**: Los listados y los resultados de búsqueda DEBEN ordenar por novedades (orden por defecto), precio ascendente y precio descendente.
- **RF-010**: Los filtros y el orden DEBEN quedar en la dirección de la página. Al volver atrás desde una ficha DEBEN verse los mismos productos cargados y la misma posición.
- **RF-011**: La búsqueda por nombre DEBE estar disponible en todas las páginas, buscar en toda la tienda, aceptar parte del nombre y no distinguir tildes ni mayúsculas.
- **RF-012**: La ficha DEBE mostrar nombre, descripción, precio, categoría, colores, tallas y la foto del color elegido, sin talla preseleccionada. El color preseleccionado es el de la dirección o el del filtro y, si no hay ninguno, el primero con stock. El color elegido DEBE quedar en la dirección.
- **RF-013**: La disponibilidad DEBE mostrarse por combinación de talla y color; sin stock se indica «agotado», también con texto y no solo con color.
- **RF-014**: La tienda DEBE incluir unos 24 productos de ejemplo repartidos entre las categorías camisetas y tops, buzos y chaquetas, pantalones y shorts, y accesorios, con stock por variante e incluyendo casos agotados.
- **RF-015**: Cada color de cada producto DEBE tener su foto, de un banco libre cuya licencia permita este uso; el repositorio DEBE registrar el origen y la licencia de cada foto.
- **RF-016**: Las direcciones públicas de la tienda DEBEN estar en español.
- **RF-017**: El aviso de tienda de demostración de la spec 001 DEBE seguir visible en todas las páginas.

### Requisitos no funcionales

- **RNF-001 (Accesibilidad)**: WCAG 2.2 AA; filtros, selectores de color y talla y búsqueda DEBEN usarse con teclado y lector de pantalla.
- **RNF-002 (Móvil primero)**: Diseño primero para móvil, usable desde 320 px hasta escritorio.
- **RNF-003 (Rendimiento)**: La portada, los listados y la ficha DEBEN mostrarse en menos de 3 segundos con conexión móvil estándar.
- **RNF-004 (Inyección SQL)**: La búsqueda, los filtros, el orden y las direcciones de producto NO DEBEN poder alterar las consultas a los datos.
- **RNF-005 (XSS)**: Ningún texto escrito por el visitante ni contenido del catálogo DEBE ejecutarse como código en la página.
- **RNF-006 (Diseño de marca)**: La base visual de RG4L Urban se define con Impeccable y la persona responsable la aprueba con capturas.
- **RNF-007 (Pruebas)**: Las pruebas de lógica y flujos DEBEN escribirse antes del código y verse fallar primero.

### Entidades clave

- **Producto**: nombre, descripción, precio, categoría, sección (hombre, mujer o unisex) y fecha de alta.
- **Categoría**: grupo de productos; cuatro en esta spec.
- **Color de producto**: color de una prenda, con su foto.
- **Variante**: combinación de talla y color de un producto, con su stock.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **CE-001**: Desde la portada se llega a la ficha de un producto en 3 pasos o menos.
- **CE-002**: El 100 % de las combinaciones de filtros probadas devuelven exactamente los productos que corresponden.
- **CE-003**: El 100 % de las fichas cambian de foto al cambiar de color y marcan bien las tallas agotadas.
- **CE-004**: Una auditoría automática de accesibilidad de portada, listado y ficha no encuentra errores de nivel A ni AA.
- **CE-005**: Ningún texto de ataque probado en la búsqueda, los filtros o las direcciones se ejecuta ni provoca un error del sistema.

## Fuera de alcance

- Cuentas, carrito, pedidos y pagos.
- Crear o editar productos y stock (spec de administración de productos).
- Cabeceras de seguridad (spec de cuentas).
- Rediseño visual, animaciones y bloques nuevos en la portada, los listados y la ficha, y cambiar
  las fotos de productos unisex: spec de diseño, posterior a esta. Esta spec usa la base visual
  actual de `DESIGN.md`.
- Ofertas y descuentos: en una spec posterior, aún sin asignar.
- Cambiar el nombre de paquetes, bases de datos o repositorio.

## Supuestos

- Cada producto tiene un solo precio, igual para todas sus variantes.
- Los colores de filtro son los de los productos de ejemplo.
- Si no se consiguen fotos libres de una misma prenda en varios colores, se consulta antes de reducir colores o cambiar de fuente.
