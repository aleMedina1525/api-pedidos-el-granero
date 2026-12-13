-- Esquema de la API de Pedidos El Granero (PostgreSQL 16).
-- Es idempotente: se puede correr en cada arranque sin borrar datos.

CREATE TABLE IF NOT EXISTS categorias (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(60)  NOT NULL UNIQUE,
  descripcion VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS productos (
  id                   SERIAL PRIMARY KEY,
  categoria_id         INTEGER       NOT NULL REFERENCES categorias (id),
  nombre               VARCHAR(120)  NOT NULL,
  marca                VARCHAR(60)   NOT NULL,
  presentacion         VARCHAR(60)   NOT NULL,
  precio               NUMERIC(10,2) NOT NULL CHECK (precio > 0),
  unidades_disponibles INTEGER       NOT NULL DEFAULT 0 CHECK (unidades_disponibles >= 0),
  imagen_url           VARCHAR(255),
  activo               BOOLEAN       NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos (categoria_id);
-- El nombre no se repite; así la carga de datos de ejemplo puede saltarse los que ya existen.
CREATE UNIQUE INDEX IF NOT EXISTS idx_productos_nombre ON productos (nombre);

CREATE TABLE IF NOT EXISTS clientes (
  id              SERIAL PRIMARY KEY,
  nombre_negocio  VARCHAR(120) NOT NULL,
  contacto        VARCHAR(120) NOT NULL,
  correo          VARCHAR(120) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(100) NOT NULL,
  telefono        VARCHAR(20),
  direccion       VARCHAR(200),
  creado_en       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Cada cliente tiene un solo carrito, así que basta con guardar sus renglones.
CREATE TABLE IF NOT EXISTS carrito_productos (
  cliente_id  INTEGER NOT NULL REFERENCES clientes (id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos (id),
  cantidad    INTEGER NOT NULL CHECK (cantidad > 0),
  agregado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (cliente_id, producto_id)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id               SERIAL PRIMARY KEY,
  cliente_id       INTEGER       NOT NULL REFERENCES clientes (id),
  estatus          VARCHAR(20)   NOT NULL DEFAULT 'Confirmado'
                   CHECK (estatus IN ('Confirmado', 'En surtido', 'En camino', 'Entregado', 'Cancelado')),
  comentarios      VARCHAR(250),
  total            NUMERIC(12,2) NOT NULL DEFAULT 0,
  entrega_estimada DATE          NOT NULL,
  creado_en        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  actualizado_en   TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pedidos_cliente ON pedidos (cliente_id);

-- Se guarda el precio del momento para que el pedido no cambie si después sube el producto.
CREATE TABLE IF NOT EXISTS pedido_productos (
  pedido_id       INTEGER       NOT NULL REFERENCES pedidos (id) ON DELETE CASCADE,
  producto_id     INTEGER       NOT NULL REFERENCES productos (id),
  cantidad        INTEGER       NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10,2) NOT NULL,
  PRIMARY KEY (pedido_id, producto_id)
);
