import pg from 'pg';
import config from './config.js';

// PostgreSQL regresa NUMERIC como texto para no perder precisión;
// los precios caben de sobra en un número de JavaScript.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (valor) => Number(valor));
// Las fechas sin hora (DATE) se dejan como texto AAAA-MM-DD para que no cambien por la zona horaria.
pg.types.setTypeParser(pg.types.builtins.DATE, (valor) => valor);

const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: config.dbSsl ? { rejectUnauthorized: false } : false,
  max: 10,
});

const query = (texto, parametros) => pool.query(texto, parametros);

// Ejecuta varias consultas como una sola transacción.
const transaccion = async (trabajo) => {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const resultado = await trabajo(cliente);
    await cliente.query('COMMIT');
    return resultado;
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    cliente.release();
  }
};

export { pool, query, transaccion };
