-- Agrega pagos de prueba a los pedidos creados por 102-seed-pedidos.sql.
-- Los primeros cuatro pedidos quedan con un pago parcial (50% del importe)
-- y los siguientes cuatro con un pago completo.
WITH pedidos_prueba AS (
    SELECT
        p.id_pedido,
        p.id_cliente,
        p.importe,
        ROW_NUMBER() OVER (ORDER BY p.id_pedido) AS posicion
    FROM pedidos p
    WHERE p.importe > 0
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
    CASE
        WHEN posicion <= 4 THEN ROUND(importe * 0.5, 2)
        ELSE importe
    END,
    CURRENT_TIMESTAMP,
    CASE
        WHEN posicion % 3 = 0 THEN 'CREDITO'::metodo_pago
        WHEN posicion % 3 = 1 THEN 'EFECTIVO'::metodo_pago
        ELSE 'DEBITO'::metodo_pago
    END,
    id_cliente
FROM pedidos_prueba
WHERE posicion <= 8;
