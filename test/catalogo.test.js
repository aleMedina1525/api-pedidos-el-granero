import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { api, pool, reiniciarBase, iniciarSesion, conToken } from './ayuda.js';

describe('Catálogo', () => {
  let token;

  before(async () => {
    await reiniciarBase();
    token = await iniciarSesion();
  });
  after(() => pool.end());

  it('lista las 7 categorías con su número de productos', async () => {
    const res = await api.get('/api/v1/categorias').set(conToken(token));

    assert.equal(res.status, 200);
    assert.equal(res.body.length, 7);
    assert.deepEqual(Object.keys(res.body[0]), ['id', 'nombre', 'descripcion', 'totalProductos']);
  });

  it('lista los productos de una categoría con paginación', async () => {
    const res = await api.get('/api/v1/categorias/1/productos?pagina=1&limite=2').set(conToken(token));

    assert.equal(res.status, 200);
    assert.equal(res.body.categoria.nombre, 'Abarrotes secos');
    assert.equal(res.body.productos.length, 2);
    assert.equal(res.body.limite, 2);
    assert.ok(res.body.total >= 5);
  });

  it('responde 404 si la categoría no existe', async () => {
    const res = await api.get('/api/v1/categorias/999/productos').set(conToken(token));
    assert.equal(res.status, 404);
    assert.equal(res.body.error.codigo, 'CATEGORIA_NO_ENCONTRADA');
  });

  it('muestra el detalle de un producto en JSON', async () => {
    const res = await api.get('/api/v1/productos/3').set(conToken(token));

    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /application\/json/);
    assert.equal(res.body.nombre, 'Aceite vegetal 1 L');
    assert.equal(typeof res.body.precio, 'number');
    assert.equal(typeof res.body.unidadesDisponibles, 'number');
  });

  it('responde 404 si el producto no existe y 400 si el id no es número', async () => {
    const noExiste = await api.get('/api/v1/productos/999').set(conToken(token));
    assert.equal(noExiste.status, 404);

    const idRaro = await api.get('/api/v1/productos/abc').set(conToken(token));
    assert.equal(idRaro.status, 400);
    assert.equal(idRaro.body.error.codigo, 'ID_INVALIDO');
  });
});
