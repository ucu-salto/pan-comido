CREATE OR REPLACE FUNCTION fn_recalcular_ultimo_pedido_cliente(
    p_id_cliente INTEGER
)
RETURNS VOID AS $$
BEGIN
    UPDATE clientes c
    SET ultimo_pedido = (
        SELECT MAX(p.fecha_creacion)
        FROM pedidos p
        WHERE p.id_cliente = p_id_cliente
          AND p.estado <> 'CANCELADO'
    )
    WHERE c.id_cliente = p_id_cliente;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION fn_actualizar_ultimo_pedido_cliente()
RETURNS TRIGGER AS $$
DECLARE
    clientes_afectados INTEGER[];
    id_cliente_afectado INTEGER;
BEGIN
    IF TG_OP = 'INSERT' THEN
        clientes_afectados := ARRAY[NEW.id_cliente];
    ELSIF TG_OP = 'DELETE' THEN
        clientes_afectados := ARRAY[OLD.id_cliente];
    ELSE
        clientes_afectados := ARRAY[OLD.id_cliente, NEW.id_cliente];
    END IF;

    FOR id_cliente_afectado IN
        SELECT DISTINCT afectados.id_cliente
        FROM unnest(clientes_afectados) AS afectados(id_cliente)
        ORDER BY afectados.id_cliente
    LOOP
        PERFORM fn_recalcular_ultimo_pedido_cliente(id_cliente_afectado);
    END LOOP;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_actualizar_ultimo_pedido_cliente ON pedidos;
CREATE TRIGGER trg_actualizar_ultimo_pedido_cliente
AFTER INSERT OR DELETE ON pedidos
FOR EACH ROW
EXECUTE FUNCTION fn_actualizar_ultimo_pedido_cliente();

DROP TRIGGER IF EXISTS trg_recalcular_ultimo_pedido_cliente ON pedidos;
CREATE TRIGGER trg_recalcular_ultimo_pedido_cliente
AFTER UPDATE OF id_cliente, fecha_creacion, estado ON pedidos
FOR EACH ROW
EXECUTE FUNCTION fn_actualizar_ultimo_pedido_cliente();

CREATE OR REPLACE FUNCTION fn_recalcular_ultimo_pago_cliente(
    p_id_cliente INTEGER
)
RETURNS VOID AS $$
BEGIN
    UPDATE clientes c
    SET ultimo_pago = (
        SELECT MAX(pg.fecha)
        FROM pagos pg
        JOIN pedidos p ON p.id_pedido = pg.id_pedido
        WHERE p.id_cliente = p_id_cliente
    )
    WHERE c.id_cliente = p_id_cliente;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION fn_actualizar_ultimo_pago_cliente()
RETURNS TRIGGER AS $$
DECLARE
    pedidos_afectados INTEGER[];
    id_cliente_afectado INTEGER;
BEGIN
    IF TG_OP = 'INSERT' THEN
        pedidos_afectados := ARRAY[NEW.id_pedido];
    ELSIF TG_OP = 'DELETE' THEN
        pedidos_afectados := ARRAY[OLD.id_pedido];
    ELSE
        pedidos_afectados := ARRAY[OLD.id_pedido, NEW.id_pedido];
    END IF;

    FOR id_cliente_afectado IN
        SELECT DISTINCT p.id_cliente
        FROM pedidos p
        JOIN unnest(pedidos_afectados) AS afectados(id_pedido)
          ON afectados.id_pedido = p.id_pedido
        ORDER BY p.id_cliente
    LOOP
        PERFORM fn_recalcular_ultimo_pago_cliente(id_cliente_afectado);
    END LOOP;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_actualizar_ultimo_pago_cliente ON pagos;
CREATE TRIGGER trg_actualizar_ultimo_pago_cliente
AFTER INSERT OR DELETE ON pagos
FOR EACH ROW
EXECUTE FUNCTION fn_actualizar_ultimo_pago_cliente();

DROP TRIGGER IF EXISTS trg_recalcular_ultimo_pago_cliente ON pagos;
CREATE TRIGGER trg_recalcular_ultimo_pago_cliente
AFTER UPDATE OF id_pedido, fecha ON pagos
FOR EACH ROW
EXECUTE FUNCTION fn_actualizar_ultimo_pago_cliente();

UPDATE clientes c
SET ultimo_pedido = (
    SELECT MAX(p.fecha_creacion)
    FROM pedidos p
    WHERE p.id_cliente = c.id_cliente
      AND p.estado <> 'CANCELADO'
);

UPDATE clientes c
SET ultimo_pago = (
    SELECT MAX(pg.fecha)
    FROM pagos pg
    JOIN pedidos p ON p.id_pedido = pg.id_pedido
    WHERE p.id_cliente = c.id_cliente
);
