# TiendaOnline

Tienda de ropa online para Colombia, para hombre y mujer, hecha desde cero como proyecto de
portafolio.

> **Tienda de demostración: no se hacen envíos ni cobros reales.**

## Estado

En construcción: **spec 001, esqueleto del proyecto**. Todavía no hay catálogo, cuentas, carrito
ni pagos. Las instrucciones para arrancar y probar el proyecto se añadirán aquí cuando existan.

El proyecto se desarrolla con especificaciones (Spec Kit): cada funcionalidad tiene su spec, plan y
tareas en [`specs/`](specs/).

## Preparar la base de datos local

Hace falta PostgreSQL 18 con `psql`. Este comando crea el usuario `tienda_app` y las bases `tienda`
(desarrollo) y `tienda_test` (pruebas). Se ejecuta con el usuario administrador de PostgreSQL y se
puede repetir sin problemas:

```bash
psql -U postgres -h localhost -p <puerto> -v app_password='<contraseña-que-elijas>' -f backend/db/setup-local.sql
```

- Cambia `<puerto>` por el de tu PostgreSQL (normalmente `5432`) y `<contraseña-que-elijas>` por la
  contraseña que tendrá `tienda_app`.
- En Windows, si `psql` no se reconoce, usa la ruta completa, por ejemplo
  `"C:\Program Files\PostgreSQL\18\bin\psql.exe"`.
- Después copia [`.env.example`](.env.example) como `.env` y pon ahí el puerto y la misma
  contraseña. El archivo `.env` nunca se sube al repositorio.

## Licencia

Todos los derechos reservados. El código es visible como parte de un portafolio, pero no se permite
usarlo, copiarlo ni venderlo sin autorización. Ver [LICENSE](LICENSE).
