# Especificación de la funcionalidad: Esqueleto del proyecto

**Rama**: `001-project-skeleton`

**Creada**: 2026-12-18

**Estado**: Aprobada

**Entrada**: Descripción de la persona responsable: "001 esqueleto del proyecto: frontend y backend conectados entre sí y a la base de datos, pruebas, integración continua en un repositorio público de GitHub y primer despliegue público. Incluye aviso visible de tienda de demostración. No incluye catálogo, cuentas, carrito ni pagos." **Cambio del 2026-12-18**: el despliegue público se movió a una spec posterior; esta spec funciona y se comprueba solo en local (ver «Aclaraciones» y «Fuera de alcance»).

## Aclaraciones

### Sesión 2026-12-18

- P: ¿Cuándo se actualiza el indicador de estado? → R: Al cargar la portada y cuando la persona pulsa un botón «volver a comprobar»; no hay consultas automáticas periódicas.
- P: ¿Qué muestra el indicador mientras espera la respuesta (por ejemplo, si el servidor está despertando)? → R: Un estado «comprobando…» y luego el resultado; tres estados visibles: comprobando, funciona y problema temporal.
- P: ¿Cómo se exige la aprobación de las pull requests si se trabaja en solitario? → R: GitHub bloquea la integración solo por la CI en rojo y prohíbe subir directamente a `main`; la aprobación es la persona responsable revisando y fusionando ella misma.
- P: ¿Cómo se publica la tienda tras integrar un cambio? → R: *(Movida a la spec de despliegue.)* Se había decidido publicar automáticamente en cada integración a `main`, sin vistas previas por pull request; esa decisión la reutilizará la spec de despliegue.
- P: ¿Qué texto lleva la franja de demostración? → R: «Tienda de demostración: no se hacen envíos ni cobros reales.»
- P: ¿Qué dirección pública usa la tienda? → R: *(Movida a la spec de despliegue.)* Se había decidido el subdominio gratis de Vercel; un dominio propio requeriría su propia spec.
- P: ¿Se publica la tienda en internet dentro de la spec 001? → R: No. La spec 001 se hace y se comprueba solo en local; el despliegue público se hará al final del proyecto, en una spec propia (decidido el 2026-12-18).
- P: ¿Qué licencia lleva el repositorio público, si la tienda podría venderse a negocios? → R: Todos los derechos reservados (sustituye a MIT, decidida antes); el código es visible, pero no usable ni vendible por terceros.
- P: ¿Quién registra el fallo si el servidor no responde? → R: La tienda; el servidor registra los fallos de la base de datos.

## Historias de usuario y pruebas *(obligatorio)*

### HU-1 - Ver la tienda con su aviso de demostración (Prioridad: P1)

Como visitante, quiero abrir la tienda y ver siempre que es una demostración, para no confundirla con una tienda real.

**Por qué esta prioridad**: Es lo primero que ve cualquier visitante y lo exige la constitución mientras los pagos sean de prueba.

**Prueba independiente**: Abrir la tienda en local, en tamaño de móvil y de escritorio, y comprobar que la portada carga con la franja de aviso visible y sin poder cerrarse.

**Escenarios de aceptación**:

1. **Dado** que la tienda está en marcha, **cuando** abro la portada en tamaño de móvil, **entonces** veo la portada y la franja de demostración sin desplazarme.
2. **Dado** que estoy en cualquier página de la tienda, **cuando** me desplazo o cambio de página, **entonces** la franja sigue visible.
3. **Dado** que la franja está visible, **cuando** intento cerrarla, **entonces** no hay forma de hacerlo.

---

### HU-2 - Comprobar que el sistema está conectado (Prioridad: P1)

Como visitante, quiero ver en la portada el estado del sistema, para comprobar que la tienda, el servidor y la base de datos funcionan juntos.

**Por qué esta prioridad**: Es el propósito del esqueleto: demostrar que las tres piezas funcionan juntas antes de construir nada encima.

**Prueba independiente**: Con todo en marcha, ver el estado como correcto; detener la base de datos y ver que cambia a problema temporal.

**Escenarios de aceptación**:

1. **Dado** que todo funciona, **cuando** abro la portada, **entonces** el indicador dice en español que el sistema funciona.
2. **Dado** que el servidor o la base de datos no responden, **cuando** abro la portada, **entonces** la portada carga con el aviso y el indicador muestra un mensaje de problema temporal, sin detalles técnicos.
3. **Dado** que ocurrió un fallo, **cuando** la persona responsable revisa los registros, **entonces** ve qué pieza falló, sin datos sensibles.

---

### HU-3 - Integrar cambios solo con las pruebas en verde (Prioridad: P2)

Como persona responsable, quiero que cada pull request ejecute las pruebas automáticamente, para no integrar en `main` un cambio que rompa algo.

**Por qué esta prioridad**: Protege todo lo que se construya después y cumple el flujo de trabajo de la constitución.

**Prueba independiente**: Abrir una pull request correcta (se puede integrar) y otra con una prueba rota (no se puede integrar).

**Escenarios de aceptación**:

1. **Dado** una pull request correcta, **cuando** se ejecuta la integración continua, **entonces** las pruebas pasan, todo compila y se puede integrar.
2. **Dado** una pull request que rompe una prueba o la compilación, **cuando** se ejecuta la integración continua, **entonces** queda en rojo y no se puede integrar en `main`.

---

### HU-4 - Arrancar el proyecto desde el repositorio (Prioridad: P2)

Como persona que evalúa el portafolio, quiero leer el README y arrancar el proyecto en mi equipo, para entenderlo y probarlo sin ayuda.

**Por qué esta prioridad**: El repositorio público es parte del portafolio; sin documentación no se puede reproducir ni evaluar.

**Prueba independiente**: En una máquina limpia, con solo el README y el archivo de ejemplo de variables de entorno, arrancar el proyecto y ver la portada con el estado correcto.

**Escenarios de aceptación**:

1. **Dado** que clono el repositorio, **cuando** sigo el README, **entonces** arranco el proyecto y veo la portada funcionando.
2. **Dado** que el repositorio es público, **cuando** reviso su contenido e historial, **entonces** no encuentro secretos, solo el archivo de ejemplo.
3. **Dado** que abro el repositorio, **cuando** busco la licencia, **entonces** encuentro una licencia que indica que todos los derechos están reservados: el código se puede ver, pero no usar ni vender sin permiso.

---

### Casos límite

- La base de datos se detiene con la portada abierta: al pulsar «volver a comprobar», el indicador pasa a problema temporal sin recargar toda la página.
- El servidor tarda en responder (por ejemplo, porque está arrancando): la portada no se bloquea y el indicador muestra «comprobando…»; si se supera el tiempo máximo, muestra el mensaje de problema temporal.
- Falta una variable de entorno al arrancar: el sistema se detiene indicando cuál falta, sin mostrar valores secretos.
- Las migraciones se aplican sobre una base ya migrada: no se repite ni se rompe nada.
- Las pruebas se ejecutan sin la base de pruebas disponible: fallan con un mensaje claro y nunca usan otra base.
- Se visita una dirección que no existe: se muestra una página de «no encontrada» en español, también con el aviso.
- Pantalla de 320 px o texto ampliado al 200 %: el aviso no tapa el contenido ni impide usarlo.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **RF-001**: *(Movido a la spec de despliegue.)* La tienda DEBERÁ estar disponible en una dirección pública de internet y publicarse automáticamente con cada integración a `main`. No se exige en esta spec; el número se conserva para no renumerar los demás requisitos.
- **RF-002**: Todas las páginas DEBEN mostrar una franja fija, que no se puede cerrar, con el texto «Tienda de demostración: no se hacen envíos ni cobros reales.»
- **RF-003**: La portada DEBE mostrar un indicador del estado del sistema, obtenido al consultar el servidor y, a través de él, la base de datos. La consulta se hace al cargar la portada y cada vez que la persona pulsa un botón accesible «volver a comprobar»; no hay consultas automáticas periódicas. Mientras espera la respuesta, el indicador DEBE mostrar «comprobando…».
- **RF-004**: Si el servidor o la base de datos no responden, la portada DEBE cargar igual con el aviso y mostrar un mensaje de problema temporal en español, sin indicar qué pieza falló.
- **RF-005**: El sistema DEBE registrar qué pieza falló y cuándo: el servidor registra los fallos de la base de datos y la tienda registra cuando el servidor no responde.
- **RF-006**: El esquema de la base de datos DEBE gestionarse con migraciones versionadas; las ya aplicadas NO DEBEN editarse.
- **RF-007**: Toda pull request DEBE ejecutar automáticamente las pruebas del servidor y de la tienda, y comprobar que ambos compilan.
- **RF-008**: Una pull request con la integración continua en rojo NO DEBE poder integrarse en `main`, y NO DEBE poder subirse código directamente a `main`. No se exige una revisión aprobada en GitHub: la aprobación es la persona responsable revisando y fusionando la pull request.
- **RF-009**: El repositorio DEBE ser público en GitHub y declarar una licencia de «todos los derechos reservados»: el código es visible como parte del portafolio, pero nadie tiene permiso para usarlo, copiarlo ni venderlo sin autorización de la persona responsable.
- **RF-010**: El repositorio DEBE incluir un archivo de ejemplo de variables de entorno, solo con nombres y valores ficticios.
- **RF-011**: El README DEBE explicar en español qué es el proyecto, cómo arrancarlo y cómo ejecutar las pruebas.
- **RF-012**: Al terminar esta spec, la sección «Comandos» de `AGENTS.md` DEBE listar los comandos para arrancar, probar y compilar el proyecto, y NO DEBE quedar la frase «Se añaden aquí cuando la spec 001 los defina».
- **RF-013**: El repositorio DEBE incluir una forma documentada y repetible de crear la base de datos local y la de pruebas que funcione en cualquier sistema operativo, sin contraseñas escritas en el repositorio. Sustituye al script local actual, que solo funciona en Windows y está fuera del repositorio.

### Requisitos no funcionales

- **RNF-001 (Accesibilidad)**: Las páginas DEBEN cumplir WCAG 2.2 AA; el aviso DEBE anunciarse a los lectores de pantalla y todo DEBE poder usarse con teclado.
- **RNF-002 (Móvil primero)**: Las páginas DEBEN diseñarse primero para móvil y funcionar desde 320 px de ancho hasta escritorio.
- **RNF-003 (Rendimiento)**: La portada DEBE mostrarse en menos de 3 segundos con conexión móvil estándar, aunque el servidor no responda.
- **RNF-004 (Seguridad)**: El repositorio y los registros NO DEBEN contener contraseñas, claves ni datos personales; los secretos DEBEN ir en variables de entorno.
- **RNF-005 (Pruebas)**: Las pruebas DEBEN escribirse antes del código y verse fallar primero; las que usan base de datos DEBEN ejecutarse contra una base de pruebas separada.

### Entidades clave

Esta funcionalidad no introduce entidades de negocio.

- **Estado del sistema**: resultado de comprobar que el servidor y la base de datos responden. Tiene tres valores visibles: comprobando, funciona o problema temporal.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **CE-001**: El 100 % de las páginas muestran la franja de demostración sin desplazarse, desde 320 px de ancho hasta escritorio.
- **CE-002**: Una persona nueva entiende que es una tienda de demostración en menos de 5 segundos.
- **CE-003**: El indicador acierta en el 100 % de las pruebas: «funciona» con todo en marcha y problema temporal con el servidor o la base detenidos.
- **CE-004**: El 100 % de las pull requests ejecutan las pruebas, y ninguna en rojo se integra en `main`.
- **CE-005**: Siguiendo solo el README, una persona arranca el proyecto y ve la portada funcionando en menos de 30 minutos.
- **CE-006**: Una revisión del repositorio y su historial no encuentra ningún secreto.
- **CE-007**: Una auditoría automática de accesibilidad de la portada no encuentra errores de nivel A ni AA.

## Fuera de alcance

- Catálogo, cuentas, carrito, pedidos y pagos.
- Pagos reales: requieren su propia spec y una enmienda de la constitución.
- **Despliegue público** (cuentas de hosting, publicación automática, dirección pública y dominio): se hará al final del proyecto, en una spec propia. Esta spec se hace y se comprueba solo en local.
- La configuración de herramientas de IA para desarrollo (servidores MCP): no forma parte de la tienda, no se sube al repositorio ni se documenta en esta spec.

## Supuestos

- La persona responsable mantiene el repositorio y aprueba las pull requests.
- La portada es un marcador simple que se sustituirá cuando llegue el catálogo.
- La tienda se ejecuta solo en el equipo de la persona responsable; la publicación llegará con la spec de despliegue.
- Los tiempos máximos de espera están decididos en el plan; el hosting previsto (Vercel, Render y Neon) también, pero no se usa en esta spec.
