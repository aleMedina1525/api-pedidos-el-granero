// Crea las tablas y, si la base está vacía, carga los datos de ejemplo.
// Uso: node scripts/initDb.js          (no borra nada)
//      node scripts/initDb.js --reset  (borra todo y vuelve a empezar)
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import { pool } from '../src/db.js';

const leer = (archivo) => readFile(new URL(`../db/${archivo}`, import.meta.url), 'utf8');

const clientesDePrueba = [
  { negocio: 'Tienda Lupita', contacto: 'Guadalupe Ramírez', correo: 'lupita@elgranero.test', telefono: '442 123 4567', direccion: 'Av. Zaragoza 120, Querétaro' },
  { negocio: 'Miscelánea Don Beto', contacto: 'Roberto Hernández', correo: 'donbeto@elgranero.test', telefono: '442 765 4321', direccion: 'Calle Hidalgo 45, Corregidora' },
];
const contrasenaDePrueba = 'Granero2026!';

const inicializar = async ({ reset = false } = {}) => {
  if (reset) {
    await pool.query('DROP TABLE IF EXISTS pedido_productos, pedidos, carrito_productos, clientes, productos, categorias CASCADE');
  }
  await pool.query(await leer('schema.sql'));

  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM categorias');
  if (rows[0].total > 0) return false;

  await pool.query(await leer('seed.sql'));
  const hash = await bcrypt.hash(contrasenaDePrueba, 10);
  for (const c of clientesDePrueba) {
    await pool.query(
      `INSERT INTO clientes (nombre_negocio, contacto, correo, contrasena_hash, telefono, direccion)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [c.negocio, c.contacto, c.correo, hash, c.telefono, c.direccion],
    );
  }
  return true;
};

const seCorrioDirecto = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (seCorrioDirecto) {
  const reset = process.argv.includes('--reset');
  inicializar({ reset })
    .then((cargoDatos) => {
      console.log(cargoDatos ? 'Base de datos lista con datos de ejemplo.' : 'Base de datos lista (ya tenía datos).');
    })
    .catch((error) => {
      console.error('No se pudo inicializar la base de datos:', error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

export { inicializar, clientesDePrueba, contrasenaDePrueba };
