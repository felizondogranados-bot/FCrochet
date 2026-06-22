-- Flowers Crochet - Database Seed SQL
-- Ejecuta este script en el Editor SQL de tu panel de Supabase

-- Limpiar datos existentes de forma segura (cascada para producto_imagenes)
TRUNCATE TABLE public.producto_imagenes RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.productos RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.categorias RESTART IDENTITY CASCADE;

-- 1. Insertar Categorías
INSERT INTO public.categorias (nombre, descripcion, activa) VALUES
('Flores', 'Ramos eternos y macetas decorativas que nunca se marchitan.', true),
('Amigurumis', 'Tiernos personajes tejidos a crochet con hilos hipoalergénicos.', true),
('Llaveros', 'Detalles pequeños y originales ideales para bolsos y llaves.', true),
('Accesorios', 'Prendas de vestir, bolsos y coleteros tejidos con estilo boho.', true);

-- 2. Insertar Productos
-- Flores
INSERT INTO public.productos (slug, nombre, descripcion, precio, stock, imagen_principal, destacado, nuevo, personalizable, activo, categoria_id) VALUES
('ramo-de-rosas-eternas', 'Ramo de Rosas Eternas', 'Un hermoso ramo de 6 rosas tejidas a mano a crochet en tonos rosa pastel. Envuelto en papel premium, ideal para aniversarios, cumpleaños o decoración de interiores.', 15000, 8, 'flores/ramo-rosas.png', true, false, true, true, 1),
('tulipanes-en-maceta', 'Tulipanes en Maceta', 'Precioso tulipán tejido a crochet en una pequeña maceta de barro. Un detalle duradero y perfecto para alegrar escritorios, veladores o estanterías.', 6500, 12, 'flores/tulipan-naranja.png', true, true, true, true, 1),
('orquidea-silvestre-en-maceta', 'Orquídea Silvestre en Maceta', 'Elegante orquídea de crochet tejida a mano en maceta artesanal. Una planta que no necesita agua, siempre viva y lista para decorar ambientes distinguidos.', 9500, 3, 'flores/orquidea-silvestre.png', false, false, true, true, 1);

-- Amigurumis
INSERT INTO public.productos (slug, nombre, descripcion, precio, stock, imagen_principal, destacado, nuevo, personalizable, activo, categoria_id) VALUES
('oso-amigurumi-14cm', 'Oso Amigurumi 14cm', 'Tierno osito tejido a crochet con hilo de algodón hipoalergénico. Relleno suave con ojos de seguridad. Es el compañero ideal para bebés y niños.', 14000, 5, 'amigurumis/oso-amigurumi.png', true, false, true, true, 2),
('conejito-de-apego-10cm', 'Conejito de Apego 10cm', 'Mini conejito suave de apego para recién nacidos. Hilos 100% algodón hipoalergénicos en tonos pastel. Detalles completamente bordados para mayor seguridad.', 8000, 6, 'amigurumis/conejito-apego.png', false, true, true, true, 2),
('dinosaurio-amigurumi-20cm', 'Dinosaurio Amigurumi 20cm', 'Gran dinosaurio amigurumi de 20cm de altura en color verde oliva y detalles terracota. Muy resistente al juego, tejido con materiales hipoalergénicos.', 20000, 0, 'amigurumis/dinosaurio-verde.png', false, false, true, true, 2);

-- Llaveros
INSERT INTO public.productos (slug, nombre, descripcion, precio, stock, imagen_principal, destacado, nuevo, personalizable, activo, categoria_id) VALUES
('llavero-de-girasol', 'Llavero de Girasol', 'Lindo girasol tejido a crochet como llavero. Llena tus llaves o mochila de alegría y color. Hecho con hilos resistentes y aro metálico premium.', 4500, 20, 'llaveros/llavero-girasol.png', true, false, false, true, 3),
('llavero-de-aguacate', 'Llavero de Aguacate', 'Divertido llavero en forma de medio aguacate con corazoncito en el centro. Detalle tejido a mano súper tierno y original para regalar.', 4000, 15, 'llaveros/llavero-aguacate.png', false, true, true, true, 3),
('llavero-corazon-de-amor', 'Llavero Corazón de Amor', 'Romántico llavero en forma de corazón acolchado, tejido a crochet. El detalle perfecto y económico para recordarle a alguien tu cariño.', 3500, 30, 'llaveros/llavero-corazon.png', false, false, true, true, 3);

-- Accesorios
INSERT INTO public.productos (slug, nombre, descripcion, precio, stock, imagen_principal, destacado, nuevo, personalizable, activo, categoria_id) VALUES
('diadema-de-flores', 'Diadema de Flores', 'Diadema elástica decorada con flores tejidas a crochet en tonos pastel. Añade un toque femenino y delicado a tus peinados cotidianos.', 5500, 9, 'accesorios/diadema-flores.png', true, false, true, true, 4),
('coletero-scrunchie-tejido', 'Coletero Scrunchie Tejido', 'Scrunchie para el cabello tejida con hilo suave de algodón en colores armoniosos. Protege tu cabello y le da un toque artesanal único.', 3000, 25, 'accesorios/scrunchie-tejido.png', false, true, false, true, 4),
('bolso-boho-de-algodon', 'Bolso Boho de Algodón', 'Bolso de hombro estilo bohemio tejido a crochet con hermosos patrones florales. Forrado internamente con tela suave y cierre de cremallera.', 18000, 4, 'accesorios/bolso-boho.png', true, false, true, true, 4);

-- 3. Insertar Imágenes Adicionales de Productos (para galerías y zoom)
-- Ramo de Rosas Eternas
INSERT INTO public.producto_imagenes (producto_id, imagen, orden) VALUES
(1, 'flores/ramo-rosas-detalle.png', 1),
(1, 'flores/ramo-rosas-empaque.png', 2);

-- Tulipanes en Maceta
INSERT INTO public.producto_imagenes (producto_id, imagen, orden) VALUES
(2, 'flores/tulipan-naranja-vista-2.png', 1);

-- Oso Amigurumi 14cm
INSERT INTO public.producto_imagenes (producto_id, imagen, orden) VALUES
(4, 'amigurumis/oso-amigurumi-espalda.png', 1);

-- Bolso Boho de Algodón
INSERT INTO public.producto_imagenes (producto_id, imagen, orden) VALUES
(12, 'accesorios/bolso-boho-interior.png', 1),
(12, 'accesorios/bolso-boho-modelo.png', 2);
