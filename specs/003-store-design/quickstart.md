# Guía de validación: Diseño y experiencia de la tienda

Preparación y comandos: `README.md` y `AGENTS.md`.

## Pruebas automáticas
- `backend/`: `.\gradlew.bat test`
- `frontend/`: `npm run lint`, `npm run typecheck`, `npm test` y, con el backend en marcha, `npm run test:e2e`

## Recorridos (celular 320 px y PC 1280 px)

| Qué probar | Resultado esperado |
|---|---|
| Portada de arriba abajo | Bloques en el orden de HU-2; 8 «Nuevo»; franja que se pausa |
| Menú, «Categorías» y buscador, solo con teclado | Se abren, se cierran con Escape y el foco vuelve |
| Acceso a una categoría | Toda la tienda filtrada, con su nombre de título |
| Filtrar en celular | «Ver N prendas» coincide con los resultados |
| Filtros sin resultados en Mujer | Mensaje, «Quitar filtros» y 4 nuevas de Mujer o unisex |
| Cambiar color en una tarjeta | Cambia la foto y la marca «agotado» si corresponde |
| Ficha de una prenda de hombre | Las parecidas no incluyen prendas solo de mujer |
| «Reducir movimiento» activado | Todo quieto y visible |
| Backend detenido | Mensaje en español y «Reintentar» funciona al volver |

## Calidad
- Lighthouse en móvil: accesibilidad de portada, listado, ficha y menú abierto (modo instantánea) sin errores; contenido principal en menos de 3 s.
- A 320, 768 y 1280 px y con texto al 200 %: sin desplazamiento lateral.
- Capturas de cada pantalla para tu aprobación.
