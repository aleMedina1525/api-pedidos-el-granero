import 'dotenv/config';

const enPruebas = process.env.NODE_ENV === 'test';

const config = {
  puerto: Number(process.env.PORT) || 4000,
  databaseUrl: enPruebas
    ? process.env.DATABASE_URL_TEST || 'postgresql://localhost:5432/el_granero_test'
    : process.env.DATABASE_URL || 'postgresql://localhost:5432/el_granero',
  // Render da la URL interna sin SSL; para conectarse desde fuera hay que activarlo.
  dbSsl: process.env.DB_SSL === 'true',
  jwtSecreto: process.env.JWT_SECRET || 'solo-para-desarrollo-cambiar',
  jwtExpiracion: process.env.JWT_EXPIRES_IN || '8h',
  llaveInterna: process.env.INTERNAL_API_KEY || 'llave-interna-desarrollo',
  enPruebas,
};

export default config;
