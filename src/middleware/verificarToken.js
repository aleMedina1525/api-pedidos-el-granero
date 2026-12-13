import jwt from 'jsonwebtoken';
import config from '../config.js';
import { ErrorApi } from '../errores.js';

// Pide el header "Authorization: Bearer <token>" y deja el id del cliente en req.clienteId.
const verificarToken = (req, res, next) => {
  const [tipo, token] = (req.headers.authorization || '').split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new ErrorApi(401, 'TOKEN_REQUERIDO', 'Falta el token. Inicia sesión en /api/v1/auth/login'));
  }

  try {
    const datos = jwt.verify(token, config.jwtSecreto);
    req.clienteId = Number(datos.sub);
    next();
  } catch {
    next(new ErrorApi(401, 'TOKEN_INVALIDO', 'El token no es válido o ya venció. Vuelve a iniciar sesión'));
  }
};

export default verificarToken;
