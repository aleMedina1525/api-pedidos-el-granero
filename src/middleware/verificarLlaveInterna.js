import config from '../config.js';
import { ErrorApi } from '../errores.js';

// Las rutas /interno solo las usa el worker de integración, no la app.
const verificarLlaveInterna = (req, res, next) => {
  if (req.headers['x-api-key'] !== config.llaveInterna) {
    return next(new ErrorApi(401, 'LLAVE_INVALIDA', 'Falta la llave interna o no es válida'));
  }
  next();
};

export default verificarLlaveInterna;
