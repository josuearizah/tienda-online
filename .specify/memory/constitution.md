# Constitución de TiendaOnline

Tienda de ropa online para Colombia, proyecto de portafolio. La primera versión cobra en el entorno
de pruebas de la pasarela; los pagos reales requieren su propia spec y una enmienda de esta
constitución.

## Principios

### I. Dinero en enteros
Todo importe es un entero en centavos de COP, en base de datos, API y frontend. Nunca `float` ni
`double`.

### II. Las reglas viven en el backend
Precios, envío, totales y toda regla de negocio se calculan solo en los services del backend.
Controllers y frontend reciben, validan el formato y muestran. El backend nunca acepta importes del
cliente.

### III. Inventario por variante con reserva
El stock es por variante (talla y color); se reserva al iniciar el pago y se libera si vence o se
rechaza. Nunca queda negativo, ni con compras simultáneas.

### IV. El pago lo confirma solo un evento firmado
Un pedido pasa a "pagado" únicamente con el evento de la pasarela con firma válida, procesado de
forma idempotente. La redirección del navegador nunca lo marca como pagado.

### V. Datos sensibles protegidos
No se reciben ni guardan datos de tarjeta. Los secretos viven en variables de entorno, nunca en el
repositorio ni en los registros. Los datos personales de los clientes se guardan solo si el pedido
los necesita y nunca se escriben en los registros. Las rutas de administración exigen rol en el
backend.

### VI. Spec y pruebas antes del código (TDD)
Cada historia tiene criterios de aceptación en su spec aprobada. Para la lógica y los flujos, sus
pruebas se escriben antes del código y se ven fallar primero; lo puramente visual se verifica con
capturas y la revisión de la persona responsable. Dinero, stock y pagos se prueban también en casos
de fallo y de concurrencia. Todo error corregido lleva una prueba que lo reproduce.

### VII. Móvil primero y accesible
Cada pantalla se diseña primero para móvil y cumple WCAG 2.2 AA.

Excepción aprobada (2026-12-30): la franja en movimiento de la tienda no tiene control de pausa
(criterio 2.2.2). Motivo: la persona responsable quiere que no se detenga nunca.

### VIII. Simplicidad del stack
Stack aprobado: Next.js + TypeScript + Tailwind + shadcn/ui; Java 21 + Spring Boot 4.x (con Spring
Data JPA y Spring Security) + Gradle; PostgreSQL 18 + Flyway; Wompi; JUnit 6 y Playwright. Monolito
modular, sin microservicios. Cualquier otra librería, servicio externo o herramienta solo se añade
con justificación escrita en el plan y aprobación.

### IX. Persistencia con migraciones
Todo cambio de esquema es una migración versionada; las ya aplicadas no se editan. Las pruebas usan
una base de datos separada de la de desarrollo.

## Flujo de trabajo
- Mientras los pagos sean de prueba, la tienda muestra un aviso visible de demostración.
- Una spec y una rama por funcionalidad (`specify → clarify → plan → tasks → analyze → implement`).
  La rama se llama como la carpeta de su spec (`NNN-short-name`). La persona responsable revisa la
  spec antes de implementar.
- La spec aprobada es la fuente de verdad: si cambia el comportamiento, se actualiza antes que el
  código. Un error que no cambia el comportamiento definido se corrige sin spec nueva, con
  aprobación de la persona responsable.
- Se integra a `main` por pull request en GitHub, con el CI en verde y la aprobación de la persona
  responsable.

## Gobierno
Esta constitución prevalece sobre otras prácticas. La persona responsable es quien mantiene el
repositorio. Se enmienda por escrito, con motivo y su aprobación; los planes comprueban su
cumplimiento y justifican cualquier excepción. La versión sube en MAYOR si se elimina o redefine un
principio, en MENOR si se añade uno y en PARCHE si solo se aclara.

**Versión**: 2.0.0 | **Ratificada**: 2026-12-18 | **Última enmienda**: 2026-12-30 (excepción en el
principio VII: franja sin pausa)
