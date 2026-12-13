import { query, transaccion } from '../db.js';
import { ErrorApi, noEncontrado, peticionInvalida } from '../errores.js';
import { cantidadValida, comentariosValidos, esEnteroPositivo, idDeRuta } from '../validaciones.js';

const ESTATUS_MODIFICABLE = 'Confirmado';

const leerPedido = async (pedidoId, db = { query }) => {
  const pedido = await db.query(`
    SELECT id, cliente_id, estatus, comentarios, total, entrega_estimada, creado_en, actualizado_en
    FROM pedidos WHERE id = $1
  `, [pedidoId]);
  if (pedido.rowCount === 0) return null;

  const productos = await db.query(`
    SELECT pp.producto_id, p.nombre, p.presentacion, pp.cantidad, pp.precio_unitario
    FROM pedido_productos pp
    JOIN productos p ON p.id = pp.producto_id
    WHERE pp.pedido_id = $1
    ORDER BY p.nombre
  `, [pedidoId]);

  const p = pedido.rows[0];
  return {
    id: p.id,
    clienteId: p.cliente_id,
    estatus: p.estatus,
    comentarios: p.comentarios,
    productos: productos.rows.map((r) => ({
      productoId: r.producto_id,
      nombre: r.nombre,
      presentacion: r.presentacion,
      cantidad: r.cantidad,
      precioUnitario: r.precio_unitario,
      subtotal: Math.round(r.precio_unitario * r.cantidad * 100) / 100,
    })),
    totalProductos: productos.rows.reduce((suma, r) => suma + r.cantidad, 0),
    total: p.total,
    entregaEstimada: p.entrega_estimada,
    creadoEn: p.creado_en,
    actualizadoEn: p.actualizado_en,
  };
};

// Revisa que el pedido exista y sea del cliente que lo pide.
const verificarDueno = (duenoId, pedidoId, clienteId) => {
  if (duenoId === undefined) {
    throw noEncontrado('PEDIDO_NO_ENCONTRADO', `No existe el pedido ${pedidoId}`);
  }
  if (duenoId !== clienteId) {
    throw new ErrorApi(403, 'PEDIDO_AJENO', 'Este pedido pertenece a otro cliente');
  }
};

const noModificable = (estatus) => new ErrorApi(
  409,
  'PEDIDO_NO_MODIFICABLE',
  `El pedido ya está "${estatus}" y no se puede cambiar`,
  { estatus },
);

// Bloquea los productos (FOR UPDATE) para que dos pedidos al mismo tiempo no vendan la misma existencia.
const apartarExistencias = async (db, renglones) => {
  const ids = renglones.map((r) => r.productoId);
  const { rows } = await db.query(
    'SELECT id, nombre, precio, unidades_disponibles FROM productos WHERE id = ANY($1) AND activo FOR UPDATE',
    [ids],
  );
  const porId = new Map(rows.map((r) => [r.id, r]));

  const inexistente = ids.find((id) => !porId.has(id));
  if (inexistente) {
    throw noEncontrado('PRODUCTO_NO_ENCONTRADO', `No existe el producto ${inexistente}`);
  }

  const faltantes = renglones
    .filter((r) => r.cantidad > porId.get(r.productoId).unidades_disponibles)
    .map((r) => ({
      productoId: r.productoId,
      nombre: porId.get(r.productoId).nombre,
      solicitadas: r.cantidad,
      disponibles: porId.get(r.productoId).unidades_disponibles,
    }));
  if (faltantes.length > 0) {
    throw new ErrorApi(409, 'SIN_EXISTENCIAS', 'No hay existencias suficientes para algunos productos', faltantes);
  }

  let total = 0;
  for (const r of renglones) {
    const precio = porId.get(r.productoId).precio;
    total += precio * r.cantidad;
    await db.query('UPDATE productos SET unidades_disponibles = unidades_disponibles - $2 WHERE id = $1',
      [r.productoId, r.cantidad]);
  }
  return { porId, total: Math.round(total * 100) / 100 };
};

const devolverExistencias = (db, pedidoId) => db.query(`
  UPDATE productos p SET unidades_disponibles = p.unidades_disponibles + pp.cantidad
  FROM pedido_productos pp
  WHERE pp.pedido_id = $1 AND pp.producto_id = p.id
`, [pedidoId]);

const guardarRenglones = async (db, pedidoId, renglones, porId) => {
  for (const r of renglones) {
    await db.query(
      'INSERT INTO pedido_productos (pedido_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)',
      [pedidoId, r.productoId, r.cantidad, porId.get(r.productoId).precio],
    );
  }
};

// POST /api/v1/pedidos  { comentarios? }  -> convierte el carrito en un pedido
const postPedido = async (req, res) => {
  const comentarios = comentariosValidos(req.body?.comentarios);

  const pedidoId = await transaccion(async (db) => {
    const carrito = await db.query(
      'SELECT producto_id, cantidad FROM carrito_productos WHERE cliente_id = $1',
      [req.clienteId],
    );
    if (carrito.rowCount === 0) {
      throw new ErrorApi(400, 'CARRITO_VACIO', 'Tu carrito está vacío. Agrega productos antes de confirmar');
    }

    const renglones = carrito.rows.map((r) => ({ productoId: r.producto_id, cantidad: r.cantidad }));
    const { porId, total } = await apartarExistencias(db, renglones);

    // Entrega al día siguiente; los domingos no hay reparto.
    const { rows } = await db.query(`
      INSERT INTO pedidos (cliente_id, comentarios, total, entrega_estimada)
      VALUES ($1, $2, $3,
        CASE WHEN EXTRACT(DOW FROM CURRENT_DATE + 1) = 0 THEN CURRENT_DATE + 2 ELSE CURRENT_DATE + 1 END)
      RETURNING id
    `, [req.clienteId, comentarios, total]);

    await guardarRenglones(db, rows[0].id, renglones, porId);
    await db.query('DELETE FROM carrito_productos WHERE cliente_id = $1', [req.clienteId]);
    return rows[0].id;
  });

  res.status(201).location(`/api/v1/pedidos/${pedidoId}`).json(await leerPedido(pedidoId));
};

// GET /api/v1/pedidos
const getPedidos = async (req, res) => {
  const { rows } = await query(`
    SELECT p.id, p.estatus, p.total, p.entrega_estimada, p.creado_en,
           COALESCE(SUM(pp.cantidad), 0)::int AS total_productos
    FROM pedidos p
    LEFT JOIN pedido_productos pp ON pp.pedido_id = p.id
    WHERE p.cliente_id = $1
    GROUP BY p.id
    ORDER BY p.creado_en DESC, p.id DESC
  `, [req.clienteId]);

  res.status(200).json(rows.map((p) => ({
    id: p.id,
    estatus: p.estatus,
    totalProductos: p.total_productos,
    total: p.total,
    entregaEstimada: p.entrega_estimada,
    creadoEn: p.creado_en,
  })));
};

// GET /api/v1/pedidos/:id
const getPedido = async (req, res) => {
  const pedidoId = idDeRuta(req.params.id);
  const pedido = await leerPedido(pedidoId);
  verificarDueno(pedido?.clienteId, pedidoId, req.clienteId);
  res.status(200).json(pedido);
};

const renglonesValidos = (productos) => {
  if (!Array.isArray(productos) || productos.length === 0) {
    throw peticionInvalida('Manda la lista completa de productos del pedido en "productos"');
  }
  const vistos = new Set();
  return productos.map((r, i) => {
    if (!esEnteroPositivo(r?.productoId)) {
      throw peticionInvalida(`productos[${i}].productoId debe ser un número entero positivo`);
    }
    if (vistos.has(r.productoId)) {
      throw peticionInvalida(`El producto ${r.productoId} viene repetido`);
    }
    vistos.add(r.productoId);
    return { productoId: r.productoId, cantidad: cantidadValida(r.cantidad) };
  });
};

// PUT /api/v1/pedidos/:id  { productos: [{ productoId, cantidad }], comentarios? }
// PUT reemplaza el pedido completo: la lista que llega sustituye a la anterior.
const putPedido = async (req, res) => {
  const pedidoId = idDeRuta(req.params.id);
  const renglones = renglonesValidos(req.body?.productos);
  const comentarios = comentariosValidos(req.body?.comentarios);

  await transaccion(async (db) => {
    const { rows } = await db.query('SELECT id, cliente_id, estatus FROM pedidos WHERE id = $1 FOR UPDATE', [pedidoId]);
    verificarDueno(rows[0]?.cliente_id, pedidoId, req.clienteId);
    if (rows[0].estatus !== ESTATUS_MODIFICABLE) throw noModificable(rows[0].estatus);

    await devolverExistencias(db, pedidoId);
    await db.query('DELETE FROM pedido_productos WHERE pedido_id = $1', [pedidoId]);
    const { porId, total } = await apartarExistencias(db, renglones);
    await guardarRenglones(db, pedidoId, renglones, porId);
    await db.query(
      'UPDATE pedidos SET total = $2, comentarios = $3, actualizado_en = NOW() WHERE id = $1',
      [pedidoId, total, comentarios],
    );
  });

  res.status(200).json(await leerPedido(pedidoId));
};

// DELETE /api/v1/pedidos/:id
// No se borra el registro: se marca como "Cancelado" para conservar el historial y se regresan las existencias.
const deletePedido = async (req, res) => {
  const pedidoId = idDeRuta(req.params.id);

  await transaccion(async (db) => {
    const { rows } = await db.query('SELECT id, cliente_id, estatus FROM pedidos WHERE id = $1 FOR UPDATE', [pedidoId]);
    verificarDueno(rows[0]?.cliente_id, pedidoId, req.clienteId);
    if (rows[0].estatus !== ESTATUS_MODIFICABLE) throw noModificable(rows[0].estatus);

    await devolverExistencias(db, pedidoId);
    await db.query("UPDATE pedidos SET estatus = 'Cancelado', actualizado_en = NOW() WHERE id = $1", [pedidoId]);
  });

  res.status(204).end();
};

export { postPedido, getPedidos, getPedido, putPedido, deletePedido, leerPedido };
