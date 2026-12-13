import { Router } from 'express';
import verificarToken from '../middleware/verificarToken.js';
import {
  getCarrito, postProductoCarrito, patchProductoCarrito, deleteProductoCarrito,
} from '../controllers/carrito.controller.js';

const router = Router();

router.get('/carrito', verificarToken, getCarrito);
router.post('/carrito/productos', verificarToken, postProductoCarrito);
router.patch('/carrito/productos/:id', verificarToken, patchProductoCarrito);
router.delete('/carrito/productos/:id', verificarToken, deleteProductoCarrito);

export default router;
