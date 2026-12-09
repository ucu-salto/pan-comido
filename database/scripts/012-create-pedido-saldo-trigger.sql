CREATE OR REPLACE FUNCTION fn_recalcular_saldo_pedido()
RETURNS TRIGGER AS $$
DECLARE
    pedidos_afectados INTEGER[];
    id_pedido_afectado INTEGER;
BEGIN
    IF TG_TABLE_NAME = 'pagos' THEN
        IF TG_OP = 'INSERT' THEN
            pedidos_afectados := ARRAY[NEW.id_pedido];
        ELSIF TG_OP = 'DELETE' THEN
            pedidos_afectados := ARRAY[OLD.id_pedido];
        ELSE
            pedidos_afectados := ARRAY[OLD.id_pedido, NEW.id_pedido];
        END IF;
    ELSE
        pedidos_afectados := ARRAY[NEW.id_pedido];
    END IF;

    FOR id_pedido_afectado IN
        SELECT DISTINCT afectados.id_pedido
        FROM unnest(pedidos_afectados) AS afectados(id_pedido)
        ORDER BY afectados.id_pedido
    LOOP
        UPDATE pedidos p
        SET saldo = p.importe - COALESCE(
            (
                SELECT SUM(pg.importe)
                FROM pagos pg
                WHERE pg.id_pedido = p.id_pedido
            ),
            0
        )
        WHERE p.id_pedido = id_pedido_afectado;
    END LOOP;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_recalcular_saldo_pedido_pago ON pagos;
CREATE TRIGGER trg_recalcular_saldo_pedido_pago
AFTER INSERT OR UPDATE OR DELETE ON pagos
FOR EACH ROW
EXECUTE FUNCTION fn_recalcular_saldo_pedido();

DROP TRIGGER IF EXISTS trg_recalcular_saldo_pedido_importe ON pedidos;
CREATE TRIGGER trg_recalcular_saldo_pedido_importe
AFTER UPDATE OF importe ON pedidos
FOR EACH ROW
EXECUTE FUNCTION fn_recalcular_saldo_pedido();
