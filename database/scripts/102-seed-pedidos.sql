-- WITH NUEVAS_PRODUCCIONES AS (
--     INSERT INTO produccion (fecha)
--     SELECT CURRENT_DATE + n
--     FROM generate_series(0, 4) AS n
--     RETURNING id_produccion, fecha
-- ),
-- MIS_CLIENTES AS (
--     SELECT C.id_cliente
--     FROM clientes C
--     JOIN usuarios U ON U.id_usuario = C.id_cliente
--     WHERE U.username IN ('cliente1', 'cliente2', 'cliente3', 'cliente4')
-- ),
-- PEDIDO_PRODUCCION AS (
--     SELECT
--         C.id_cliente,
--         P.id_produccion,
--         P.fecha,
--         P.fecha - CURRENT_DATE AS dia
--     FROM MIS_CLIENTES C
--     CROSS JOIN NUEVAS_PRODUCCIONES P
-- ),
-- NUEVOS_PEDIDOS AS (
--     INSERT INTO pedidos (
--         id_cliente,
--         id_produccion,
--         fecha_entrega
--     )
--     SELECT id_cliente, id_produccion, fecha + TIME '08:00'
--     FROM PEDIDO_PRODUCCION
--     RETURNING id_pedido, id_cliente, id_produccion
-- )
-- INSERT INTO pedido_productos (
--     id_pedido,
--     id_produccion,
--     id_producto,
--     cantidad,
--     peso_unitario,
--     precio_unitario
-- )
-- SELECT
--     NP.id_pedido,
--     NP.id_produccion,
--     PP.id_producto,
--     (1 + ((PP.id_producto + NP.id_cliente + C.dia) % 5))::INTEGER,
--     P.peso_unitario,
--     P.precio_unitario
-- FROM NUEVOS_PEDIDOS NP
-- JOIN PEDIDO_PRODUCCION C ON C.id_cliente = NP.id_cliente AND C.id_produccion = NP.id_produccion
-- JOIN produccion_productos PP ON PP.id_produccion = NP.id_produccion
-- JOIN productos P ON P.id_producto = PP.id_producto
-- WHERE (PP.id_producto + NP.id_cliente + C.dia) % 3 <> 0
-- ;

INSERT INTO produccion (fecha)
SELECT (CURRENT_DATE + n)::date
FROM generate_series(0, 6) AS n
WHERE EXTRACT(DOW FROM CURRENT_DATE + n) <> 0
LIMIT 5
;

WITH MIS_CLIENTES AS (
    SELECT C.id_cliente
    FROM clientes C
    JOIN usuarios U ON U.id_usuario = C.id_cliente
),
PEDIDO_PRODUCCION AS (
    SELECT C.id_cliente,P.id_produccion,P.fecha, P.fecha - CURRENT_DATE AS dia
    FROM MIS_CLIENTES C
    CROSS JOIN produccion P
    WHERE P.fecha BETWEEN CURRENT_DATE AND CURRENT_DATE + 6
),
NUEVOS_PEDIDOS AS (
    INSERT INTO pedidos (id_cliente, id_produccion, fecha_entrega)
    SELECT id_cliente, id_produccion, fecha + TIME '08:00'
    FROM PEDIDO_PRODUCCION
    RETURNING id_pedido, id_cliente, id_produccion
)
INSERT INTO pedido_productos (
    id_pedido,
    id_produccion,
    id_producto,
    cantidad,
    peso_unitario,
    precio_unitario
)
SELECT
    NP.id_pedido,
    NP.id_produccion,
    PP.id_producto,
    (1 + ((PP.id_producto + NP.id_cliente + C.dia) % 5))::INTEGER,
    P.peso_unitario,
    P.precio_unitario
FROM NUEVOS_PEDIDOS NP
JOIN PEDIDO_PRODUCCION C ON C.id_cliente = NP.id_cliente AND C.id_produccion = NP.id_produccion
JOIN produccion_productos PP ON PP.id_produccion = NP.id_produccion
JOIN productos P ON P.id_producto = PP.id_producto
WHERE (PP.id_producto + NP.id_cliente + C.dia) % 3 <> 0;