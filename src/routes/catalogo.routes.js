import { Router } from 'express';
import verificarToken from '../middleware/verificarToken.js';
import {
  getCategorias, getProductosDeCategoria, getProductos, getProducto,
} from '../controllers/catalogo.controller.js';

const router = Router();

router.get('/categorias', verificarToken, getCategorias);
router.get('/categorias/:id/productos', verificarToken, getProductosDeCategoria);
router.get('/productos', verificarToken, getProductos);
router.get('/productos/:id', verificarToken, getProducto);

export default router;
