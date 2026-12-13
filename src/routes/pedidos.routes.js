import { Router } from 'express';
import verificarToken from '../middleware/verificarToken.js';
import {
  postPedido, getPedidos, getPedido, putPedido, deletePedido,
} from '../controllers/pedidos.controller.js';

const router = Router();

router.post('/pedidos', verificarToken, postPedido);
router.get('/pedidos', verificarToken, getPedidos);
router.get('/pedidos/:id', verificarToken, getPedido);
router.put('/pedidos/:id', verificarToken, putPedido);
router.delete('/pedidos/:id', verificarToken, deletePedido);

export default router;
