-- Agrega pagos de prueba a los pedidos de los cuatro clientes creados por
-- 101-seed-usuarios.sql. Se generan pagos completos primero, un pago parcial
-- y se dejan sin pagos los pedidos restantes.
WITH pedidos_prueba AS (
    SELECT
        p.id_pedido,
        c.id_cliente,
        u.username,
        p.importe,
        ROW_NUMBER() OVER (
            PARTITION BY c.id_cliente
            ORDER BY p.id_pedido
        ) AS orden_cliente
    FROM pedidos p
    JOIN clientes c ON c.id_cliente = p.id_cliente
    JOIN usuarios u ON u.id_usuario = c.id_cliente
    WHERE u.username IN ('cliente1', 'cliente2', 'cliente3', 'cliente4')
      AND p.importe > 0
),
pagos_prueba AS (
    SELECT
        id_pedido,
        id_cliente,
        orden_cliente,
        CASE
            WHEN username = 'cliente1' AND orden_cliente <= 2 THEN importe
            WHEN username = 'cliente2' AND orden_cliente <= 3 THEN importe
            WHEN username = 'cliente3' AND orden_cliente = 1 THEN importe
            WHEN username = 'cliente4' AND orden_cliente <= 4 THEN importe
            WHEN username = 'cliente2' AND orden_cliente = 4 THEN ROUND(importe * 0.5, 2)
        END AS importe_pago,
        CASE
            WHEN username = 'cliente2' AND orden_cliente = 4 THEN 2
            ELSE 1
        END AS orden_tipo
    FROM pedidos_prueba
    WHERE (username = 'cliente1' AND orden_cliente <= 2)
       OR (username = 'cliente2' AND orden_cliente <= 4)
       OR (username = 'cliente3' AND orden_cliente = 1)
       OR (username = 'cliente4' AND orden_cliente <= 4)
)
INSERT INTO pagos (
    id_pedido,
    numero_pago,
    importe,
    fecha,
    metodo_pago,
    id_usuario
)
SELECT
    id_pedido,
    1,
    importe_pago,
    CURRENT_TIMESTAMP,
    CASE
        WHEN id_pedido % 3 = 0 THEN 'CREDITO'::metodo_pago
        WHEN id_pedido % 3 = 1 THEN 'EFECTIVO'::metodo_pago
        ELSE 'DEBITO'::metodo_pago
    END,
    id_cliente
FROM pagos_prueba
WHERE importe_pago IS NOT NULL
ORDER BY orden_tipo, id_cliente, orden_cliente;
