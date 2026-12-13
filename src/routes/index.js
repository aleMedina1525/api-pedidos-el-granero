import { Router } from 'express';
import authRoutes from './auth.routes.js';
import catalogoRoutes from './catalogo.routes.js';
import carritoRoutes from './carrito.routes.js';
import pedidosRoutes from './pedidos.routes.js';
import internoRoutes from './interno.routes.js';
import { query } from '../db.js';

const router = Router();

// Para que Render (y nosotros) sepamos si la API y la base están vivas.
router.get('/salud', async (req, res) => {
  await query('SELECT 1');
  res.status(200).json({ estado: 'ok', baseDeDatos: 'ok', hora: new Date().toISOString() });
});

router.use(authRoutes);
router.use(catalogoRoutes);
router.use(carritoRoutes);
router.use(pedidosRoutes);
router.use(internoRoutes);

export default router;
