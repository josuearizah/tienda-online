# Guía de validación: Diseño y experiencia de la tienda

Preparación y comandos: `README.md` y `AGENTS.md`.

## Pruebas automáticas
- `backend/`: `.\gradlew.bat test`
- `frontend/`: `npm run lint`, `npm run typecheck`, `npm test` y, con el backend en marcha, `npm run test:e2e`

## Recorridos (celular 320 px y PC 1280 px)

| Qué probar | Resultado esperado |
|---|---|
| Portada de arriba abajo | Bloques en el orden de HU-2; 8 «Nuevo»; franja que no se detiene |
| Menú, «Categorías» y buscador, solo con teclado | Se abren, se cierran con Escape y el foco vuelve |
| Acceso a una categoría | Toda la tienda filtrada, con su nombre de título |
| Filtrar en celular | «Ver N prendas» coincide con los resultados |
| Filtros sin resultados en Mujer | Mensaje, «Quitar filtros» y 4 nuevas de Mujer |
| Cambiar color en una tarjeta | Cambia la foto y la marca «agotado» si corresponde |
| Ficha de una prenda de hombre | Las parecidas son solo de Hombre |
| Recorrer Hombre y Mujer | Ninguna prenda ni foto de la otra sección; «Camisetas» en Hombre |
| Final de una página | Pie del diseño C, con el año actual y el nombre que se ilumina |
| «Reducir movimiento» activado | Se anima igual que sin activarlo y todo se puede ver |
| Backend detenido | Mensaje en español y «Reintentar» funciona al volver |

## Ampliación (RF-020 a RF-026, RNF-007 a RNF-009)

| Qué probar | Resultado esperado |
|---|---|
| Primer Tab en cualquier página | Aparece «Saltar al contenido» y lleva al contenido |
| Filtrar con lector de pantalla | Se anuncia cuántas prendas quedan |
| Código de portada, sección y ficha | Título, descripción, imagen de vista previa y «no indexar» |
| Pestaña y «añadir a inicio» en iPhone y Android | Icono propio; barra negra donde se admita |
| Error forzado en una prueba | Pantalla en español con «Reintentar» |
| Celular con muesca y un panel abierto | Nada tapado y el fondo quieto |
| `npm run test:e2e` | Pasan los cinco perfiles |
| Dispositivos reales que tengas | Anotar cuáles y el resultado |

## Calidad
- Lighthouse en móvil: accesibilidad de portada, listado, ficha y menú abierto (modo instantánea) sin errores, salvo la franja sin pausa (RNF-001); contenido principal en menos de 3 s.
- A 320, 768, 1280 y 1920 px, en celular en horizontal y con texto al 200 %: sin desplazamiento lateral.
- Capturas de cada pantalla para tu aprobación.
