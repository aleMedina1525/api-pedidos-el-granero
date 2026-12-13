// Prepara cada archivo de pruebas: base de datos limpia y tokens de los dos clientes de prueba.
process.env.NODE_ENV = 'test';

const { default: request } = await import('supertest');
const { default: app } = await import('../src/app.js');
const { pool } = await import('../src/db.js');
const { inicializar, clientesDePrueba, contrasenaDePrueba } = await import('../scripts/initDb.js');
const { default: config } = await import('../src/config.js');

const api = request(app);

const reiniciarBase = () => inicializar({ reset: true });

const iniciarSesion = async (correo = clientesDePrueba[0].correo) => {
  const res = await api.post('/api/v1/auth/login').send({ correo, contrasena: contrasenaDePrueba });
  return res.body.token;
};

const conToken = (token) => ({ Authorization: `Bearer ${token}` });

const existencias = async (productoId) => {
  const { rows } = await pool.query('SELECT unidades_disponibles FROM productos WHERE id = $1', [productoId]);
  return rows[0].unidades_disponibles;
};

export { api, pool, reiniciarBase, iniciarSesion, conToken, existencias, clientesDePrueba, config };
