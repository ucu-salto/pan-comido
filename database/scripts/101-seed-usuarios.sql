-- Clientes
WITH nuevos_usuarios AS (
    INSERT INTO usuarios (username, nombre, email, rol)
    VALUES
        ('cliente1', 'Cliente 1', 'cliente1@example.com', 'CLIENTE'),
        ('cliente2', 'Cliente 2', 'cliente2@example.com', 'CLIENTE'),
        ('cliente3', 'Cliente 3', 'cliente3@example.com', 'CLIENTE'),
        ('cliente4', 'Cliente 4', 'cliente4@example.com', 'CLIENTE')
    RETURNING id_usuario
)
INSERT INTO clientes (id_cliente, telefono)
SELECT id_usuario, '09900000' || id_usuario
FROM nuevos_usuarios
;

-- Otros usuarios
INSERT INTO usuarios (username, nombre, email, rol) VALUES
('admin', 'Administrador', 'admin@example.com', 'ADMIN'),
('panadero', 'Panadero', 'panadero@example.com', 'PANADERO'),
('recepcion', 'Recepción', 'recepcion@example.com', 'RECEPCION')
;

-- Credenciales para todos los usuarios
INSERT INTO credenciales (id_usuario, password_hash)
SELECT id_usuario, crypt('5678', gen_salt('bf'))
FROM usuarios
;

-- Mostrador: cliente que recibe los pedidos cancelados despues de iniciada la produccion
-- (se conservan sus productos para vender en mostrador).
-- Va despues de las credenciales a proposito: no es una persona, no tiene contraseña ni inicia sesion.
WITH mostrador AS (
    INSERT INTO usuarios (username, nombre, email, rol)
    VALUES ('mostrador', 'Mostrador', 'mostrador@example.com', 'CLIENTE')
    RETURNING id_usuario
)
INSERT INTO clientes (id_cliente, telefono)
SELECT id_usuario, '000000000'
FROM mostrador
;

UPDATE public.clientes SET telefono = '092474090'
WHERE id_cliente=1
;