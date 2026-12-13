-- Datos de ejemplo del catálogo. Las marcas son ficticias.
-- Los clientes de prueba se crean desde scripts/initDb.js porque su contraseña se cifra con bcrypt.

INSERT INTO categorias (nombre, descripcion) VALUES
  ('Abarrotes secos',       'Granos, aceites, harinas, pastas y enlatados'),
  ('Lácteos',               'Leche, crema, queso y yogur'),
  ('Perecederos',           'Huevo, embutidos y pan empacado'),
  ('Refrescos y bebidas',   'Refrescos, agua embotellada y jugos'),
  ('Artículos de limpieza', 'Detergentes, cloro, jabones y limpiadores'),
  ('Higiene personal',      'Papel higiénico, shampoo y pasta dental'),
  ('Botanas y dulces',      'Papas, galletas, dulces y chocolates');

INSERT INTO productos (categoria_id, nombre, marca, presentacion, precio, unidades_disponibles, imagen_url) VALUES
  ((SELECT id FROM categorias WHERE nombre = 'Abarrotes secos'), 'Arroz súper extra 1 kg',  'Campo Verde', 'Bulto con 20 bolsas', 498.00, 60,  'https://placehold.co/400x400?text=Arroz'),
  ((SELECT id FROM categorias WHERE nombre = 'Abarrotes secos'), 'Frijol negro 1 kg',       'Campo Verde', 'Bulto con 20 bolsas', 612.00, 45,  'https://placehold.co/400x400?text=Frijol'),
  ((SELECT id FROM categorias WHERE nombre = 'Abarrotes secos'), 'Aceite vegetal 1 L',      'El Granero',  'Caja con 12 piezas',  389.50, 84,  'https://placehold.co/400x400?text=Aceite'),
  ((SELECT id FROM categorias WHERE nombre = 'Abarrotes secos'), 'Azúcar estándar 2 kg',    'Dulce Valle', 'Bulto con 10 bolsas', 455.00, 30,  'https://placehold.co/400x400?text=Azucar'),
  ((SELECT id FROM categorias WHERE nombre = 'Abarrotes secos'), 'Pasta para sopa 200 g',   'La Molienda', 'Caja con 20 piezas',  148.00, 120, 'https://placehold.co/400x400?text=Pasta'),
  ((SELECT id FROM categorias WHERE nombre = 'Lácteos'),         'Leche entera 1 L',        'La Vaquita',  'Caja con 12 piezas',  312.00, 90,  'https://placehold.co/400x400?text=Leche'),
  ((SELECT id FROM categorias WHERE nombre = 'Lácteos'),         'Crema ácida 450 ml',      'La Vaquita',  'Caja con 12 piezas',  420.00, 25,  'https://placehold.co/400x400?text=Crema'),
  ((SELECT id FROM categorias WHERE nombre = 'Refrescos y bebidas'), 'Refresco de cola 600 ml', 'Burbuja', 'Paquete con 12 piezas', 198.00, 150, 'https://placehold.co/400x400?text=Refresco'),
  ((SELECT id FROM categorias WHERE nombre = 'Refrescos y bebidas'), 'Agua purificada 1.5 L',   'Manantial', 'Paquete con 8 piezas',  96.00,  200, 'https://placehold.co/400x400?text=Agua'),
  ((SELECT id FROM categorias WHERE nombre = 'Artículos de limpieza'), 'Detergente en polvo 1 kg', 'Limpiax', 'Bolsa con 10 piezas', 365.00, 40, 'https://placehold.co/400x400?text=Detergente'),
  ((SELECT id FROM categorias WHERE nombre = 'Artículos de limpieza'), 'Cloro 950 ml',             'Limpiax', 'Caja con 15 piezas',  210.00, 3,  'https://placehold.co/400x400?text=Cloro');
