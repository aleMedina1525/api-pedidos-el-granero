// Crea las tablas y carga los datos de ejemplo que todavía no existan.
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

const contarProductos = async () => {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS total FROM productos');
  return rows[0].total;
};

const inicializar = async ({ reset = false } = {}) => {
  if (reset) {
    await pool.query('DROP TABLE IF EXISTS pedido_productos, pedidos, carrito_productos, clientes, productos, categorias CASCADE');
  }
  await pool.query(await leer('schema.sql'));

  const antes = await contarProductos();

  // Cada INSERT del seed se salta los registros que ya existen. Así, si alguien agrega
  // productos nuevos al seed, se cargan en el siguiente despliegue sin borrar nada.
  const seed = (await leer('seed.sql')).replace(/;(\s*)$/gm, ' ON CONFLICT DO NOTHING;$1');
  await pool.query(seed);

  const hash = await bcrypt.hash(contrasenaDePrueba, 10);
  for (const c of clientesDePrueba) {
    await pool.query(
      `INSERT INTO clientes (nombre_negocio, contacto, correo, contrasena_hash, telefono, direccion)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (correo) DO NOTHING`,
      [c.negocio, c.contacto, c.correo, hash, c.telefono, c.direccion],
    );
  }
  return (await contarProductos()) - antes;
};

const seCorrioDirecto = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (seCorrioDirecto) {
  const reset = process.argv.includes('--reset');
  inicializar({ reset })
    .then((nuevos) => {
      console.log(`Base de datos lista. Productos nuevos cargados: ${nuevos}.`);
    })
    .catch((error) => {
      console.error('No se pudo inicializar la base de datos:', error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

export { inicializar, clientesDePrueba, contrasenaDePrueba };
