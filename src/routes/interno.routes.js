import { Router } from 'express';
import verificarLlaveInterna from '../middleware/verificarLlaveInterna.js';
import { patchEstatusPedido } from '../controllers/interno.controller.js';

const router = Router();

router.patch('/interno/pedidos/:id/estatus', verificarLlaveInterna, patchEstatusPedido);

export default router;
