import { query } from '../db.js';
import { ErrorApi, noEncontrado, peticionInvalida } from '../errores.js';
import { cantidadValida, esEnteroPositivo, idDeRuta } from '../validaciones.js';

const leerCarrito = async (clienteId) => {
  const { rows } = await query(`
    SELECT cp.producto_id, p.nombre, p.presentacion, p.precio, p.unidades_disponibles, cp.cantidad
    FROM carrito_productos cp
    JOIN productos p ON p.id = cp.producto_id
    WHERE cp.cliente_id = $1
    ORDER BY cp.agregado_en
  `, [clienteId]);

  const productos = rows.map((r) => ({
    productoId: r.producto_id,
    nombre: r.nombre,
    presentacion: r.presentacion,
    precio: r.precio,
    cantidad: r.cantidad,
    subtotal: Math.round(r.precio * r.cantidad * 100) / 100,
    unidadesDisponibles: r.unidades_disponibles,
  }));

  return {
    productos,
    totalProductos: productos.reduce((suma, p) => suma + p.cantidad, 0),
    total: Math.round(productos.reduce((suma, p) => suma + p.subtotal, 0) * 100) / 100,
  };
};

const sinExistencias = (producto, solicitadas) => new ErrorApi(
  409,
  'SIN_EXISTENCIAS',
  `Solo hay ${producto.unidades_disponibles} unidades de "${producto.nombre}"`,
  { productoId: producto.id, solicitadas, disponibles: producto.unidades_disponibles },
);

const buscarProducto = async (productoId) => {
  const { rows } = await query(
    'SELECT id, nombre, unidades_disponibles FROM productos WHERE id = $1 AND activo',
    [productoId],
  );
  if (rows.length === 0) {
    throw noEncontrado('PRODUCTO_NO_ENCONTRADO', `No existe el producto ${productoId}`);
  }
  return rows[0];
};

// GET /api/v1/carrito
const getCarrito = async (req, res) => {
  res.status(200).json(await leerCarrito(req.clienteId));
};

// POST /api/v1/carrito/productos  { productoId, cantidad }
// Si el producto ya estaba en el carrito, se suma la cantidad.
const postProductoCarrito = async (req, res) => {
  const { productoId, cantidad } = req.body ?? {};
  if (!esEnteroPositivo(productoId)) {
    throw peticionInvalida('productoId debe ser un número entero positivo');
  }
  cantidadValida(cantidad);

  const producto = await buscarProducto(productoId);
  const actual = await query(
    'SELECT cantidad FROM carrito_productos WHERE cliente_id = $1 AND producto_id = $2',
    [req.clienteId, productoId],
  );
  const nuevaCantidad = (actual.rows[0]?.cantidad ?? 0) + cantidad;

  if (nuevaCantidad > producto.unidades_disponibles) {
    throw sinExistencias(producto, nuevaCantidad);
  }

  await query(`
    INSERT INTO carrito_productos (cliente_id, producto_id, cantidad) VALUES ($1, $2, $3)
    ON CONFLICT (cliente_id, producto_id) DO UPDATE SET cantidad = EXCLUDED.cantidad
  `, [req.clienteId, productoId, nuevaCantidad]);

  res.status(201)
    .location(`/api/v1/carrito/productos/${productoId}`)
    .json(await leerCarrito(req.clienteId));
};

// PATCH /api/v1/carrito/productos/:id  { cantidad }
const patchProductoCarrito = async (req, res) => {
  const productoId = idDeRuta(req.params.id);
  const { cantidad } = req.body ?? {};
  cantidadValida(cantidad);

  const enCarrito = await query(
    'SELECT 1 FROM carrito_productos WHERE cliente_id = $1 AND producto_id = $2',
    [req.clienteId, productoId],
  );
  if (enCarrito.rowCount === 0) {
    throw noEncontrado('PRODUCTO_NO_EN_CARRITO', `El producto ${productoId} no está en tu carrito`);
  }

  const producto = await buscarProducto(productoId);
  if (cantidad > producto.unidades_disponibles) {
    throw sinExistencias(producto, cantidad);
  }

  await query(
    'UPDATE carrito_productos SET cantidad = $3 WHERE cliente_id = $1 AND producto_id = $2',
    [req.clienteId, productoId, cantidad],
  );

  res.status(200).json(await leerCarrito(req.clienteId));
};

// DELETE /api/v1/carrito/productos/:id
const deleteProductoCarrito = async (req, res) => {
  const productoId = idDeRuta(req.params.id);
  const { rowCount } = await query(
    'DELETE FROM carrito_productos WHERE cliente_id = $1 AND producto_id = $2',
    [req.clienteId, productoId],
  );

  if (rowCount === 0) {
    throw noEncontrado('PRODUCTO_NO_EN_CARRITO', `El producto ${productoId} no está en tu carrito`);
  }

  res.status(204).end();
};

export { getCarrito, postProductoCarrito, patchProductoCarrito, deleteProductoCarrito };
