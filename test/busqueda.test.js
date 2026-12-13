import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, pool, reiniciarBase, iniciarSesion, conToken } from './ayuda.js';

describe('Búsqueda de productos', () => {
  let token;

  before(async () => {
    await reiniciarBase();
    token = await iniciarSesion();
  });
  after(() => pool.end());

  it('encuentra productos por nombre sin importar mayúsculas', async () => {
    const res = await api.get('/api/v1/productos?buscar=ACEITE').set(conToken(token));

    assert.equal(res.status, 200);
    assert.equal(res.body.total, 1);
    assert.equal(res.body.productos[0].nombre, 'Aceite vegetal 1 L');
  });

  it('encuentra productos por marca', async () => {
    const res = await api.get('/api/v1/productos?buscar=limpiax').set(conToken(token));

    assert.equal(res.status, 200);
    assert.ok(res.body.productos.length > 0);
    assert.ok(res.body.productos.every((p) => p.marca === 'Limpiax'));
  });

  it('filtra por categoría', async () => {
    const res = await api.get('/api/v1/productos?categoriaId=2').set(conToken(token));

    assert.equal(res.status, 200);
    assert.ok(res.body.productos.length > 0);
    assert.ok(res.body.productos.every((p) => p.categoria === 'Lácteos'));
  });

  it('regresa una lista vacía si no hay coincidencias', async () => {
    const res = await api.get('/api/v1/productos?buscar=xyz123').set(conToken(token));

    assert.equal(res.status, 200);
    assert.deepEqual(res.body.productos, []);
    assert.equal(res.body.total, 0);
  });

  it('responde 400 si la búsqueda es muy corta', async () => {
    const res = await api.get('/api/v1/productos?buscar=a').set(conToken(token));
    assert.equal(res.status, 400);
  });
});
