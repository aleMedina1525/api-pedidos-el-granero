import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, pool, reiniciarBase, iniciarSesion, conToken } from './ayuda.js';

describe('Carrito', () => {
  let token;

  before(async () => {
    await reiniciarBase();
    token = await iniciarSesion();
  });
  after(() => pool.end());

  it('agrega un producto y responde 201 con Location', async () => {
    const res = await api.post('/api/v1/carrito/productos').set(conToken(token))
      .send({ productoId: 3, cantidad: 2 });

    assert.equal(res.status, 201);
    assert.equal(res.headers.location, '/api/v1/carrito/productos/3');
    assert.equal(res.body.productos[0].cantidad, 2);
    assert.equal(res.body.total, 779);
  });

  it('suma la cantidad si el producto ya estaba', async () => {
    const res = await api.post('/api/v1/carrito/productos').set(conToken(token))
      .send({ productoId: 3, cantidad: 1 });

    assert.equal(res.status, 201);
    assert.equal(res.body.productos[0].cantidad, 3);
  });

  it('responde 409 si no hay existencias suficientes', async () => {
    const res = await api.post('/api/v1/carrito/productos').set(conToken(token))
      .send({ productoId: 11, cantidad: 10 });

    assert.equal(res.status, 409);
    assert.equal(res.body.error.codigo, 'SIN_EXISTENCIAS');
    assert.equal(res.body.error.detalles.disponibles, 3);
  });

  it('responde 400 si la cantidad no es válida', async () => {
    for (const cantidad of [0, -1, 2.5, '3']) {
      const res = await api.post('/api/v1/carrito/productos').set(conToken(token))
        .send({ productoId: 3, cantidad });
      assert.equal(res.status, 400, `cantidad ${cantidad}`);
    }
  });

  it('cambia la cantidad con PATCH', async () => {
    const res = await api.patch('/api/v1/carrito/productos/3').set(conToken(token)).send({ cantidad: 5 });

    assert.equal(res.status, 200);
    assert.equal(res.body.productos[0].cantidad, 5);
    assert.equal(res.body.totalProductos, 5);
  });

  it('responde 404 al cambiar un producto que no está en el carrito', async () => {
    const res = await api.patch('/api/v1/carrito/productos/6').set(conToken(token)).send({ cantidad: 1 });
    assert.equal(res.status, 404);
    assert.equal(res.body.error.codigo, 'PRODUCTO_NO_EN_CARRITO');
  });

  it('quita un producto con DELETE y responde 204', async () => {
    const borrar = await api.delete('/api/v1/carrito/productos/3').set(conToken(token));
    assert.equal(borrar.status, 204);

    const otraVez = await api.delete('/api/v1/carrito/productos/3').set(conToken(token));
    assert.equal(otraVez.status, 404);

    const carrito = await api.get('/api/v1/carrito').set(conToken(token));
    assert.deepEqual(carrito.body, { productos: [], totalProductos: 0, total: 0 });
  });
});
