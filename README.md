# API de Pedidos El Granero

Servicio web REST para que los clientes de **Abarrotes El Granero del Centro** (empresa ficticia del
Proyecto integrador de *Tecnologías de Construcción de Servicios Web*, UVM) consulten el catálogo,
armen su carrito y hagan pedidos desde una app Android.

- **Producción:** https://api-pedidos-el-granero.onrender.com
- **Documentación interactiva (Swagger):** https://api-pedidos-el-granero.onrender.com/api/docs

## Tecnologías

| Pieza | Herramienta |
|---|---|
| Servidor | Node.js 20+ y Express 5 (módulos ES) |
| Base de datos | PostgreSQL 16 (librería `pg`) |
| Seguridad | JWT (`jsonwebtoken`), contraseñas con `bcryptjs`, `helmet`, `cors`, límite de peticiones |
| Documentación | OpenAPI 3 + Swagger UI |
| Pruebas | `node:test` + `supertest`, y GitHub Actions en cada push |
| Deploy | Render (servicio web + PostgreSQL) |

## Estructura

```
index.js                 arranca el servidor
src/app.js               configura Express (middlewares, rutas, Swagger)
src/routes/              qué URL llama a qué controlador
src/controllers/         la lógica de cada recurso
src/middleware/          token JWT, llave interna y manejo de errores
src/docs/openapi.json    contrato de la API
db/schema.sql            tablas
db/seed.sql              catálogo de ejemplo
scripts/initDb.js        crea las tablas y carga los datos de ejemplo
test/                    pruebas automáticas
```

## Cómo correrlo en tu computadora

Necesitas Node.js 20 o más nuevo y PostgreSQL.

```bash
npm install
cp .env.example .env          # y ajusta DATABASE_URL si hace falta
createdb el_granero
createdb el_granero_test
npm run db:init               # crea tablas y datos de ejemplo
npm run dev                   # http://localhost:4000/api/docs
```

`npm run db:reset` borra todo y vuelve a cargar los datos de ejemplo.

### Usuarios de prueba

| Negocio | Correo | Contraseña |
|---|---|---|
| Tienda Lupita | `lupita@elgranero.test` | `Granero2026!` |
| Miscelánea Don Beto | `donbeto@elgranero.test` | `Granero2026!` |

## Endpoints

Todas las rutas empiezan con `/api/v1` y, salvo el login y `/salud`, piden el header
`Authorization: Bearer <token>`.

| Método | Ruta | Para qué |
|---|---|---|
| POST | `/auth/login` | Inicia sesión y regresa el token |
| GET | `/categorias` | Lista las categorías |
| GET | `/categorias/{id}/productos` | Productos de una categoría (`?pagina=&limite=`) |
| GET | `/productos` | Buscar productos por nombre o marca (`?buscar=&categoriaId=&pagina=&limite=`) |
| GET | `/productos/{id}` | Detalle de un producto |
| GET | `/carrito` | Ver el carrito |
| POST | `/carrito/productos` | Agregar un producto |
| PATCH | `/carrito/productos/{id}` | Cambiar la cantidad |
| DELETE | `/carrito/productos/{id}` | Quitar un producto |
| POST | `/pedidos` | Confirmar el carrito como pedido |
| GET | `/pedidos` | Mis pedidos |
| GET | `/pedidos/{id}` | Detalle de un pedido |
| PUT | `/pedidos/{id}` | Reemplazar los productos de un pedido |
| DELETE | `/pedidos/{id}` | Cancelar un pedido |
| PATCH | `/interno/pedidos/{id}/estatus` | Avanzar el estatus (solo worker, header `x-api-key`) |
| GET | `/salud` | Revisar que la API y la base respondan |

Los errores siempre tienen la misma forma:

```json
{ "error": { "codigo": "SIN_EXISTENCIAS", "mensaje": "Solo hay 3 unidades de \"Cloro 950 ml\"", "detalles": { "disponibles": 3 } } }
```

## Pruebas

```bash
npm test
```

Usan la base `el_granero_test` (o la de `DATABASE_URL_TEST`), que se borra y se vuelve a llenar en cada corrida.
GitHub Actions corre las mismas pruebas en cada push y en cada pull request.

## Deploy en Render

El archivo `render.yaml` crea la API y la base PostgreSQL. En Render: **New → Blueprint**, elegir este
repositorio y confirmar. Al arrancar, `npm run db:init` crea las tablas y carga los datos de ejemplo
solo la primera vez.

## Equipo

- Alejandro Medina Martínez
- Yossmara Noelia Flores Reynoso
