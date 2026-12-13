import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import {
  api, pool, reiniciarBase, iniciarSesion, conToken, existencias, clientesDePrueba, config,
} from './ayuda.js';

describe('Pedidos', () => {
  let lupita;
  let donBeto;
  let pedidoId;

  before(async () => {
    await reiniciarBase();
    lupita = await iniciarSesion(clientesDePrueba[0].correo);
    donBeto = await iniciarSesion(clientesDePrueba[1].correo);
  });
  after(() => pool.end());

  it('responde 400 si el carrito está vacío', async () => {
    const res = await api.post('/api/v1/pedidos').set(conToken(lupita)).send({});
    assert.equal(res.status, 400);
    assert.equal(res.body.error.codigo, 'CARRITO_VACIO');
  });

  it('convierte el carrito en pedido, descuenta existencias y vacía el carrito', async () => {
    const antes = await existencias(3);
    await api.post('/api/v1/carrito/productos').set(conToken(lupita)).send({ productoId: 3, cantidad: 4 });
    await api.post('/api/v1/carrito/productos').set(conToken(lupita)).send({ productoId: 6, cantidad: 2 });

    const res = await api.post('/api/v1/pedidos').set(conToken(lupita))
      .send({ comentarios: 'Entregar antes de las 10 am' });

    assert.equal(res.status, 201);
    assert.match(res.headers.location, /^\/api\/v1\/pedidos\/\d+$/);
    assert.equal(res.body.estatus, 'Confirmado');
    assert.equal(res.body.totalProductos, 6);
    assert.equal(res.body.total, 4 * 389.5 + 2 * 312);
    assert.equal(await existencias(3), antes - 4);

    const carrito = await api.get('/api/v1/carrito').set(conToken(lupita));
    assert.equal(carrito.body.productos.length, 0);
    pedidoId = res.body.id;
  });

  it('lista los pedidos del cliente y muestra el detalle', async () => {
    const lista = await api.get('/api/v1/pedidos').set(conToken(lupita));
    assert.equal(lista.status, 200);
    assert.equal(lista.body.length, 1);

    const detalle = await api.get(`/api/v1/pedidos/${pedidoId}`).set(conToken(lupita));
    assert.equal(detalle.status, 200);
    assert.equal(detalle.body.productos.length, 2);
  });

  it('no deja ver el pedido de otro cliente (403)', async () => {
    const res = await api.get(`/api/v1/pedidos/${pedidoId}`).set(conToken(donBeto));
    assert.equal(res.status, 403);
    assert.equal(res.body.error.codigo, 'PEDIDO_AJENO');
  });

  it('reemplaza los productos del pedido con PUT y ajusta existencias', async () => {
    const antes = await existencias(3);
    const res = await api.put(`/api/v1/pedidos/${pedidoId}`).set(conToken(lupita))
      .send({ productos: [{ productoId: 3, cantidad: 1 }, { productoId: 9, cantidad: 3 }], comentarios: 'Cambio de cantidades' });

    assert.equal(res.status, 200);
    assert.equal(res.body.productos.length, 2);
    assert.equal(res.body.total, 389.5 + 3 * 96);
    assert.equal(res.body.comentarios, 'Cambio de cantidades');
    assert.equal(await existencias(3), antes + 3);
  });

  it('responde 409 al modificar un pedido que ya está en surtido', async () => {
    const interno = await api.patch(`/api/v1/interno/pedidos/${pedidoId}/estatus`)
      .set('x-api-key', config.llaveInterna).send({ estatus: 'En surtido' });
    assert.equal(interno.status, 200);
    assert.equal(interno.body.estatus, 'En surtido');

    const res = await api.put(`/api/v1/pedidos/${pedidoId}`).set(conToken(lupita))
      .send({ productos: [{ productoId: 3, cantidad: 1 }] });
    assert.equal(res.status, 409);
    assert.equal(res.body.error.codigo, 'PEDIDO_NO_MODIFICABLE');
  });

  it('cancela un pedido confirmado con DELETE y regresa las existencias', async () => {
    await api.post('/api/v1/carrito/productos').set(conToken(donBeto)).send({ productoId: 11, cantidad: 3 });
    const pedido = await api.post('/api/v1/pedidos').set(conToken(donBeto)).send({});
    assert.equal(await existencias(11), 0);

    const res = await api.delete(`/api/v1/pedidos/${pedido.body.id}`).set(conToken(donBeto));
    assert.equal(res.status, 204);
    assert.equal(await existencias(11), 3);

    const detalle = await api.get(`/api/v1/pedidos/${pedido.body.id}`).set(conToken(donBeto));
    assert.equal(detalle.body.estatus, 'Cancelado');
  });

  it('la ruta interna pide la llave', async () => {
    const res = await api.patch(`/api/v1/interno/pedidos/${pedidoId}/estatus`).send({ estatus: 'Entregado' });
    assert.equal(res.status, 401);
  });
});
