import { query } from '../db.js';
import { noEncontrado, peticionInvalida } from '../errores.js';
import { idDeRuta } from '../validaciones.js';
import { leerPedido } from './pedidos.controller.js';

const ESTATUS_DEL_SISTEMA_INTERNO = ['En surtido', 'En camino', 'Entregado'];

// PATCH /api/v1/interno/pedidos/:id/estatus  { estatus }
// Lo llama el worker de integración cuando bodega o reparto avanzan el pedido.
const patchEstatusPedido = async (req, res) => {
  const pedidoId = idDeRuta(req.params.id);
  const { estatus } = req.body ?? {};

  if (!ESTATUS_DEL_SISTEMA_INTERNO.includes(estatus)) {
    throw peticionInvalida(`El estatus debe ser uno de: ${ESTATUS_DEL_SISTEMA_INTERNO.join(', ')}`);
  }

  const { rowCount } = await query(
    "UPDATE pedidos SET estatus = $2, actualizado_en = NOW() WHERE id = $1 AND estatus <> 'Cancelado'",
    [pedidoId, estatus],
  );
  if (rowCount === 0) {
    throw noEncontrado('PEDIDO_NO_ENCONTRADO', `No existe el pedido ${pedidoId} o está cancelado`);
  }

  res.status(200).json(await leerPedido(pedidoId));
};

export { patchEstatusPedido };
