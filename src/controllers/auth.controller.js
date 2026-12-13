import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config.js';
import { query } from '../db.js';
import { ErrorApi, peticionInvalida } from '../errores.js';

// POST /api/v1/auth/login  { correo, contrasena }
const postLogin = async (req, res) => {
  const { correo, contrasena } = req.body ?? {};

  if (typeof correo !== 'string' || typeof contrasena !== 'string' || !correo || !contrasena) {
    throw peticionInvalida('Escribe tu correo y tu contraseña');
  }

  const { rows } = await query(
    'SELECT id, nombre_negocio, contacto, correo, contrasena_hash FROM clientes WHERE correo = $1',
    [correo.trim().toLowerCase()],
  );
  const cliente = rows[0];

  // Mismo mensaje si no existe el correo o si la contraseña está mal, para no dar pistas.
  if (!cliente || !(await bcrypt.compare(contrasena, cliente.contrasena_hash))) {
    throw new ErrorApi(401, 'CREDENCIALES_INVALIDAS', 'Correo o contraseña incorrectos');
  }

  const token = jwt.sign({ sub: String(cliente.id) }, config.jwtSecreto, { expiresIn: config.jwtExpiracion });

  res.status(200).json({
    token,
    tipo: 'Bearer',
    expiraEn: config.jwtExpiracion,
    cliente: {
      id: cliente.id,
      nombreNegocio: cliente.nombre_negocio,
      contacto: cliente.contacto,
      correo: cliente.correo,
    },
  });
};

export { postLogin };
