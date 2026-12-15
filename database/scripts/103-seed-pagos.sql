-- Agrega pagos de prueba a los pedidos creados por 102-seed-pedidos.sql.
-- Los pedidos 1 y 2 quedan pagos por completo, el pedido 3 queda con un pago
-- parcial (50% del importe) y los pedidos 4 y 5 quedan impagos.
WITH pedidos_prueba AS (
    SELECT
        p.id_pedido,
        p.id_cliente,
        CASE
            WHEN p.id_pedido <= 2 THEN p.importe
            WHEN p.id_pedido = 3 THEN ROUND(p.importe * 0.5, 2)
        END AS importe_pago
    FROM pedidos p
    WHERE p.id_pedido <= 5
      AND p.importe > 0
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
FROM pedidos_prueba
WHERE importe_pago IS NOT NULL
ORDER BY id_pedido;
