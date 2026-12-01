INSERT INTO public.ingredientes (nombre) VALUES 
('harina'),      -- 1
('grasa'),       -- 2
('azucar'),      -- 3
('sal'),         -- 4
('mejorador'),   -- 5
('sesamo')       -- 6
;


INSERT INTO public.productos
(nombre, descripcion, peso_masa_pronta, peso_unitario, precio_unitario,cantidad_por_lata) VALUES
('tortuga','tortuga',1750,105,5,30),                                            -- 1
('tortuga c/sesamo','tortuga con sésamo',1750,105,6,30),                        -- 2
('tortuga hamburguesa','tortuga hamburguesa',1750,70,5,42),                     -- 3
('tortuga hamburguesa c/sésamo','tortuga hamburguesa con sésamo',1750,70,6,42), -- 4
('tortuga bolleada','tortuga bolleada',1750,70,6,30),                           -- 5
('catalán','catalán',1750,145,10,28),                                           -- 6
('catalán c/sésamo','catalán con sésamo',1750,145,11,28),                       -- 7
('catalán largo','catalán largo',1750,270,20,18),                               -- 8
('vienita','vienita',1750,90,8,30),                                             -- 9
('bauru x2','bauru x2',1750,460,35,6),                                         -- 10
('pan de viena','pan de viena',1750,300,25,7)                                 -- 11
;

-- Ingredientes producto 1 
INSERT INTO public.producto_ingredientes (id_producto, id_ingrediente, cantidad) VALUES
(1, 1, 1000),
(1, 2, 80),
(1, 3, 80),
(1, 4, 20),
(1, 5, 10),
-- Ingredientes producto 2
(2, 1, 1000),
(2, 2, 80),
(2, 3, 80),
(2, 4, 20),
(2, 5, 10),
(2, 6, 25),
-- Ingredientes producto 3
(3, 1, 1000),
(3, 2, 80),
(3, 3, 80),
(3, 4, 20),
(3, 5, 10),
-- Ingredientes producto 4
(4, 1, 1000),
(4, 2, 80),
(4, 3, 80),
(4, 4, 20),
(4, 5, 10),
(4, 6, 25),
-- Ingredientes producto 5
(5, 1, 1000),
(5, 2, 80),
(5, 3, 80),
(5, 4, 20),
(5, 5, 10),
-- Ingredientes producto 6
(6, 1, 1000),
(6, 2, 80),
(6, 3, 80),
(6, 4, 20),
(6, 5, 10),
-- Ingredientes producto 7
(7, 1, 1000),
(7, 2, 80),
(7, 3, 80),
(7, 4, 20),
(7, 5, 10),
(7, 6, 25),
-- Ingredientes producto 8
(8, 1, 1000),
(8, 2, 80),
(8, 3, 80),
(8, 4, 20),
(8, 5, 10),
-- Ingredientes producto 9
(9, 1, 1000),
(9, 2, 80),
(9, 3, 80),
(9, 4, 20),
(9, 5, 10),
-- Ingredientes producto 10
(10, 1, 1000),
(10, 2, 80),
(10, 3, 80),
(10, 4, 20),
(10, 5, 10),
-- Ingredientes producto 11
(11, 1, 1000),
(11, 2, 80),
(11, 3, 80),
(11, 4, 20),
(11, 5, 10)
;

