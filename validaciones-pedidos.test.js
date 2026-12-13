import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, pool, reiniciarBase, iniciarSesion, conToken } from './ayuda.js';

describe('Validaciones de pedidos', () => {
  let token;
  let pedidoId;

  before(async () => {
    await reiniciarBase();
    token = await iniciarSesion();
    await api.post('/api/v1/carrito/productos').set(conToken(token)).send({ productoId: 1, cantidad: 1 });
    const pedido = await api.post('/api/v1/pedidos').set(conToken(token)).send({});
    pedidoId = pedido.body.id;
  });
  after(() => pool.end());

  it('responde 404 si el pedido no existe', async () => {
    const res = await api.get('/api/v1/pedidos/9999').set(conToken(token));
    assert.equal(res.status, 404);
    assert.equal(res.body.error.codigo, 'PEDIDO_NO_ENCONTRADO');
  });

  it('responde 400 si el PUT trae un producto repetido', async () => {
    const res = await api.put(`/api/v1/pedidos/${pedidoId}`).set(conToken(token))
      .send({ productos: [{ productoId: 1, cantidad: 1 }, { productoId: 1, cantidad: 2 }] });
    assert.equal(res.status, 400);
  });

  it('responde 400 si el PUT no trae productos', async () => {
    const res = await api.put(`/api/v1/pedidos/${pedidoId}`).set(conToken(token)).send({ productos: [] });
    assert.equal(res.status, 400);
  });

  it('responde 400 si los comentarios son muy largos', async () => {
    await api.post('/api/v1/carrito/productos').set(conToken(token)).send({ productoId: 2, cantidad: 1 });
    const res = await api.post('/api/v1/pedidos').set(conToken(token)).send({ comentarios: 'x'.repeat(251) });
    assert.equal(res.status, 400);
  });

  it('no deja cancelar dos veces el mismo pedido', async () => {
    const primera = await api.delete(`/api/v1/pedidos/${pedidoId}`).set(conToken(token));
    assert.equal(primera.status, 204);

    const segunda = await api.delete(`/api/v1/pedidos/${pedidoId}`).set(conToken(token));
    assert.equal(segunda.status, 409);
    assert.equal(segunda.body.error.codigo, 'PEDIDO_NO_MODIFICABLE');
  });
});
