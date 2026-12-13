import { query } from '../db.js';
import { noEncontrado, peticionInvalida } from '../errores.js';
import { idDeRuta, paginacion } from '../validaciones.js';

const SELECT_PRODUCTO = `
  SELECT p.id, p.nombre, p.marca, p.presentacion, p.precio, p.unidades_disponibles, p.imagen_url,
         c.id AS categoria_id, c.nombre AS categoria
  FROM productos p
  JOIN categorias c ON c.id = p.categoria_id
`;

const aProducto = (fila) => ({
  id: fila.id,
  nombre: fila.nombre,
  marca: fila.marca,
  categoriaId: fila.categoria_id,
  categoria: fila.categoria,
  presentacion: fila.presentacion,
  precio: fila.precio,
  unidadesDisponibles: fila.unidades_disponibles,
  imagen: fila.imagen_url,
});

// GET /api/v1/categorias
const getCategorias = async (req, res) => {
  const { rows } = await query(`
    SELECT c.id, c.nombre, c.descripcion, COUNT(p.id)::int AS total_productos
    FROM categorias c
    LEFT JOIN productos p ON p.categoria_id = c.id AND p.activo
    GROUP BY c.id
    ORDER BY c.id
  `);

  res.status(200).json(rows.map((c) => ({
    id: c.id,
    nombre: c.nombre,
    descripcion: c.descripcion,
    totalProductos: c.total_productos,
  })));
};

// GET /api/v1/categorias/:id/productos?pagina=1&limite=20
const getProductosDeCategoria = async (req, res) => {
  const categoriaId = idDeRuta(req.params.id);
  const { pagina, limite, desplazamiento } = paginacion(req.query);

  const categoria = await query('SELECT id, nombre FROM categorias WHERE id = $1', [categoriaId]);
  if (categoria.rowCount === 0) {
    throw noEncontrado('CATEGORIA_NO_ENCONTRADA', `No existe la categoría ${categoriaId}`);
  }

  const [productos, conteo] = await Promise.all([
    query(`${SELECT_PRODUCTO} WHERE p.categoria_id = $1 AND p.activo ORDER BY p.nombre LIMIT $2 OFFSET $3`,
      [categoriaId, limite, desplazamiento]),
    query('SELECT COUNT(*)::int AS total FROM productos WHERE categoria_id = $1 AND activo', [categoriaId]),
  ]);

  res.status(200).json({
    categoria: categoria.rows[0],
    pagina,
    limite,
    total: conteo.rows[0].total,
    productos: productos.rows.map(aProducto),
  });
};

// GET /api/v1/productos?buscar=arroz&categoriaId=1&pagina=1&limite=20
// Busca por nombre o marca; los dos filtros son opcionales.
const getProductos = async (req, res) => {
  const { pagina, limite, desplazamiento } = paginacion(req.query);
  const condiciones = ['p.activo'];
  const valores = [];

  if (req.query.buscar !== undefined) {
    const texto = String(req.query.buscar).trim();
    if (texto.length < 2 || texto.length > 60) {
      throw peticionInvalida('La búsqueda debe tener entre 2 y 60 caracteres');
    }
    valores.push(`%${texto}%`);
    condiciones.push(`(p.nombre ILIKE $${valores.length} OR p.marca ILIKE $${valores.length})`);
  }

  if (req.query.categoriaId !== undefined) {
    valores.push(idDeRuta(req.query.categoriaId, 'categoriaId'));
    condiciones.push(`p.categoria_id = $${valores.length}`);
  }

  const filtro = `WHERE ${condiciones.join(' AND ')}`;
  const [productos, conteo] = await Promise.all([
    query(`${SELECT_PRODUCTO} ${filtro} ORDER BY p.nombre LIMIT $${valores.length + 1} OFFSET $${valores.length + 2}`,
      [...valores, limite, desplazamiento]),
    query(`SELECT COUNT(*)::int AS total FROM productos p ${filtro}`, valores),
  ]);

  res.status(200).json({
    pagina,
    limite,
    total: conteo.rows[0].total,
    productos: productos.rows.map(aProducto),
  });
};

// GET /api/v1/productos/:id
const getProducto = async (req, res) => {
  const id = idDeRuta(req.params.id);
  const { rows } = await query(`${SELECT_PRODUCTO} WHERE p.id = $1 AND p.activo`, [id]);

  if (rows.length === 0) {
    throw noEncontrado('PRODUCTO_NO_ENCONTRADO', `No existe el producto ${id}`);
  }

  res.status(200).json(aProducto(rows[0]));
};

export { getCategorias, getProductosDeCategoria, getProductos, getProducto, SELECT_PRODUCTO, aProducto };
