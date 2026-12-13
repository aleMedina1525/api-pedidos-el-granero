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

-- Más productos para que todas las categorías tengan algo que mostrar.
INSERT INTO productos (categoria_id, nombre, marca, presentacion, precio, unidades_disponibles, imagen_url) VALUES
  ((SELECT id FROM categorias WHERE nombre = 'Lácteos'),          'Queso panela 400 g',           'La Vaquita',  'Caja con 10 piezas',    560.00, 18,  'https://placehold.co/400x400?text=Queso'),
  ((SELECT id FROM categorias WHERE nombre = 'Lácteos'),          'Yogur bebible de fresa 1 L',   'La Vaquita',  'Caja con 8 piezas',     296.00, 35,  'https://placehold.co/400x400?text=Yogur'),
  ((SELECT id FROM categorias WHERE nombre = 'Perecederos'),      'Huevo blanco',                 'Granja Sol',  'Caja con 360 piezas',  1150.00, 12,  'https://placehold.co/400x400?text=Huevo'),
  ((SELECT id FROM categorias WHERE nombre = 'Perecederos'),      'Jamón de pavo 1 kg',           'Del Rancho',  'Caja con 6 piezas',     780.00, 20,  'https://placehold.co/400x400?text=Jamon'),
  ((SELECT id FROM categorias WHERE nombre = 'Perecederos'),      'Pan de caja grande',           'Horno Real',  'Charola con 10 piezas', 420.00, 30,  'https://placehold.co/400x400?text=Pan'),
  ((SELECT id FROM categorias WHERE nombre = 'Refrescos y bebidas'), 'Jugo de naranja 1 L',       'Huerta Fresca', 'Caja con 12 piezas',  348.00, 50,  'https://placehold.co/400x400?text=Jugo'),
  ((SELECT id FROM categorias WHERE nombre = 'Higiene personal'), 'Papel higiénico 4 rollos',     'Suavecito',   'Bulto con 12 paquetes', 540.00, 40,  'https://placehold.co/400x400?text=Papel'),
  ((SELECT id FROM categorias WHERE nombre = 'Higiene personal'), 'Shampoo 750 ml',               'Brillo',      'Caja con 12 piezas',    690.00, 22,  'https://placehold.co/400x400?text=Shampoo'),
  ((SELECT id FROM categorias WHERE nombre = 'Higiene personal'), 'Pasta dental 100 ml',          'Sonrisa',     'Caja con 24 piezas',    432.00, 28,  'https://placehold.co/400x400?text=Pasta+dental'),
  ((SELECT id FROM categorias WHERE nombre = 'Botanas y dulces'), 'Papas fritas sal 45 g',        'Crujis',      'Caja con 30 bolsas',    330.00, 60,  'https://placehold.co/400x400?text=Papas'),
  ((SELECT id FROM categorias WHERE nombre = 'Botanas y dulces'), 'Galletas marías 170 g',        'La Molienda', 'Caja con 24 paquetes',  384.00, 45,  'https://placehold.co/400x400?text=Galletas'),
  ((SELECT id FROM categorias WHERE nombre = 'Botanas y dulces'), 'Chocolate en barra 40 g',      'Cacaotito',   'Exhibidor con 20 piezas', 260.00, 33, 'https://placehold.co/400x400?text=Chocolate');
