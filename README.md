# RG4L Urban

Tienda de ropa urbana online para Colombia, para hombre y mujer, hecha desde cero como proyecto de
portafolio. El repositorio, los paquetes y las bases de datos se llaman `tienda`/`TiendaOnline`.

> **Tienda de demostración: no se hacen envíos ni cobros reales.**

## Estado

En construcción. Ya están listas:

- **Spec 001, esqueleto del proyecto**: la tienda web, el servidor y la base de datos funcionan
  juntos, y la página `/estado` comprueba si todo responde.
- **Spec 002, catálogo público**: portada, secciones Hombre y Mujer, ficha con color y talla,
  filtros, orden y búsqueda por nombre, con 24 productos de ejemplo.

El diseño actual es una base sencilla; su rediseño tendrá una spec propia. Todavía no hay cuentas,
carrito, pedidos ni pagos, y los productos no se pueden editar desde la tienda.

El proyecto se desarrolla con especificaciones (Spec Kit): cada funcionalidad tiene su spec, plan y
tareas en [`specs/`](specs/).

## Cómo está hecho

| Carpeta | Qué es | Tecnología |
|---|---|---|
| [`frontend/`](frontend/) | Tienda web, lo que se ve en el navegador | Next.js, TypeScript y Tailwind CSS |
| [`backend/`](backend/) | Servidor, donde viven las reglas | Java, Spring Boot y Gradle |
| [`specs/`](specs/) | Especificaciones, planes y tareas | Spec Kit |

Los datos se guardan en PostgreSQL. El navegador solo habla con la tienda web, la tienda web con el
servidor y el servidor con la base de datos.

## Requisitos previos

- **Git**.
- **Java 21** (JDK).
- **Node.js 24.15** o posterior, que incluye `npm`.
- **PostgreSQL 18**, en marcha y con `psql`.

Gradle no hace falta instalarlo: el proyecto trae el suyo. La primera vez se descargan las
dependencias, así que se necesita conexión a internet.

## Arrancar el proyecto

En Windows usa **PowerShell**. Todos los pasos parten de la raíz del repositorio.

### 1. Clonar el repositorio

```bash
git clone https://github.com/josuearizah/tienda-online.git
cd tienda-online
```

### 2. Crear las bases de datos

Este comando crea el usuario `tienda_app` y las bases `tienda` (desarrollo) y `tienda_test`
(pruebas). Pide la contraseña del administrador de PostgreSQL (`postgres`) y se puede repetir sin
problemas:

```bash
psql -U postgres -h localhost -p 5432 -v app_password='CONTRASENA' -f backend/db/setup-local.sql
```

- Cambia `CONTRASENA` por la que tendrá `tienda_app`. Usa solo letras y números.
- Si tu PostgreSQL no usa el puerto `5432`, cámbialo.
- En Windows, si `psql` no se reconoce, escribe en su lugar
  `& "C:\Program Files\PostgreSQL\18\bin\psql.exe"` y deja igual el resto del comando.

### 3. Configurar las variables

```bash
cp .env.example .env
```

Abre `.env` y cambia:

- `DB_PASSWORD`: la contraseña que elegiste en el paso anterior.
- El puerto en `DB_URL` y `TEST_DB_URL`, solo si no es `5432`.

El archivo `.env` es personal y nunca se sube al repositorio.

### 4. Arrancar el servidor

En una terminal:

```bash
cd backend
./gradlew bootRun
```

En Windows, la segunda línea es `.\gradlew.bat bootRun`. Está listo cuando aparece
`Started TiendaOnlineApplication`. La terminal se queda ocupada: déjala abierta.

### 5. Arrancar la tienda web

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Abre <http://localhost:3000>. La portada debe mostrar el aviso de demostración, los accesos a
Hombre y Mujer y 4 productos. El catálogo de ejemplo se carga solo al arrancar el servidor.

Si aparece un problema temporal, comprueba que el servidor y PostgreSQL estén en marcha;
<http://localhost:3000/estado> debe decir **Todo funciona**.

Para detener cada parte, pulsa `Ctrl+C` en su terminal.

## Ejecutar las pruebas

**Servidor.** Necesita PostgreSQL en marcha y usa solo la base `tienda_test`:

```bash
cd backend
./gradlew test
```

En Windows, la segunda línea es `.\gradlew.bat test`.

**Tienda web.** No necesita el servidor ni la base de datos:

```bash
cd frontend
npm run lint
npm run typecheck
npm test
```

**Recorridos en el navegador** (Playwright). Necesitan el servidor en marcha (paso 4). La tienda web
se compila y se arranca sola en el puerto 3100. Se prueban en Chrome, Safari (WebKit) y Firefox,
con tamaños de celular, tableta y PC. La primera vez hay que descargar los navegadores:

```bash
cd frontend
npx playwright install chromium firefox webkit
npm run test:e2e
```

GitHub ejecuta estas mismas comprobaciones en cada pull request, y solo se puede fusionar en `main`
si pasan.

## Construir para producción

El servidor se construye con `./gradlew build`, dentro de `backend/`.

La tienda web necesita la dirección del servidor en la variable `BACKEND_URL`; sin ella, la
construcción se detiene y lo indica. Dentro de `frontend/`:

```bash
# macOS y Linux
BACKEND_URL=http://localhost:8080 npm run build
```

```powershell
# Windows (PowerShell)
$env:BACKEND_URL = "http://localhost:8080"; npm run build
```

## Licencia

Todos los derechos reservados. Puedes descargar el proyecto y ejecutarlo en tu equipo solo para
evaluarlo. Cualquier otro uso, copia, distribución o venta necesita autorización. Ver
[LICENSE](LICENSE).

Las fotos de productos son de terceros, de [Unsplash](https://unsplash.com), y conservan su propia
licencia: ver sus [créditos](frontend/public/products/CREDITS.md). Los productos y precios son
inventados.
