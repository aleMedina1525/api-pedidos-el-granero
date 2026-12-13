import { readFileSync } from 'node:fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import config from './config.js';
import rutas from './routes/index.js';
import { rutaNoEncontrada, manejoErrores } from './middleware/manejoErrores.js';

const openapi = JSON.parse(readFileSync(new URL('./docs/openapi.json', import.meta.url), 'utf8'));

const app = express();

app.set('trust proxy', 1); // Render pone un proxy delante; así el límite de peticiones ve la IP real.
app.use(helmet({ contentSecurityPolicy: false })); // Swagger UI necesita sus scripts en línea.
app.use(cors());
app.use(express.json({ limit: '100kb' }));

if (!config.enPruebas) {
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
  app.use('/api/v1/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false }));
}

app.get('/', (req, res) => {
  res.json({
    nombre: 'API de Pedidos El Granero',
    version: '1.0.0',
    documentacion: '/api/docs',
    salud: '/api/v1/salud',
  });
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API de Pedidos El Granero' }));
app.use('/api/v1', rutas);

app.use(rutaNoEncontrada);
app.use(manejoErrores);

export default app;
