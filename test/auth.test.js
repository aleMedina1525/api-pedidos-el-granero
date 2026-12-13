import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, pool, reiniciarBase, clientesDePrueba } from './ayuda.js';

describe('Autenticación', () => {
  before(reiniciarBase);
  after(() => pool.end());

  it('regresa un token con correo y contraseña correctos', async () => {
    const res = await api.post('/api/v1/auth/login')
      .send({ correo: clientesDePrueba[0].correo, contrasena: 'Granero2026!' });

    assert.equal(res.status, 200);
    assert.equal(res.body.tipo, 'Bearer');
    assert.ok(res.body.token.split('.').length === 3, 'debe ser un JWT');
    assert.equal(res.body.cliente.nombreNegocio, 'Tienda Lupita');
    assert.equal(res.body.cliente.contrasena_hash, undefined);
  });

  it('responde 401 si la contraseña está mal', async () => {
    const res = await api.post('/api/v1/auth/login')
      .send({ correo: clientesDePrueba[0].correo, contrasena: 'otra' });

    assert.equal(res.status, 401);
    assert.equal(res.body.error.codigo, 'CREDENCIALES_INVALIDAS');
  });

  it('responde 400 si faltan datos', async () => {
    const res = await api.post('/api/v1/auth/login').send({ correo: 'lupita@elgranero.test' });
    assert.equal(res.status, 400);
  });

  it('responde 400 si el JSON viene mal escrito', async () => {
    const res = await api.post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"correo": ');
    assert.equal(res.status, 400);
    assert.equal(res.body.error.codigo, 'JSON_INVALIDO');
  });

  it('pide token en las rutas protegidas', async () => {
    const sinToken = await api.get('/api/v1/categorias');
    assert.equal(sinToken.status, 401);
    assert.equal(sinToken.body.error.codigo, 'TOKEN_REQUERIDO');

    const tokenFalso = await api.get('/api/v1/categorias').set('Authorization', 'Bearer abc.def.ghi');
    assert.equal(tokenFalso.status, 401);
    assert.equal(tokenFalso.body.error.codigo, 'TOKEN_INVALIDO');
  });

  it('responde 404 en rutas que no existen', async () => {
    const res = await api.get('/api/v1/no-existe');
    assert.equal(res.status, 404);
    assert.equal(res.body.error.codigo, 'RUTA_NO_ENCONTRADA');
  });
});
