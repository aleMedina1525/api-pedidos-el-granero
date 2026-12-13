import { ErrorApi } from '../errores.js';

const rutaNoEncontrada = (req, res, next) => {
  next(new ErrorApi(404, 'RUTA_NO_ENCONTRADA', `No existe la ruta ${req.method} ${req.originalUrl}`));
};

// Todas las respuestas de error tienen la misma forma: { error: { codigo, mensaje, detalles? } }
// eslint-disable-next-line no-unused-vars
const manejoErrores = (error, req, res, next) => {
  if (error instanceof ErrorApi) {
    return res.status(error.estado).json({
      error: { codigo: error.codigo, mensaje: error.message, ...(error.detalles && { detalles: error.detalles }) },
    });
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { codigo: 'JSON_INVALIDO', mensaje: 'El cuerpo de la petición no es un JSON válido' } });
  }

  console.error(error);
  res.status(500).json({ error: { codigo: 'ERROR_INTERNO', mensaje: 'Ocurrió un error inesperado en el servidor' } });
};

export { rutaNoEncontrada, manejoErrores };
