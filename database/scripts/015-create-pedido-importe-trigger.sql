-- Recalcula pedidos.importe cuando cambia una fila de pedido_productos.
-- Solo toca el/los pedidos de la fila que se inserto, modifico o borro.
-- El saldo lo actualiza solo el trigger de 012-create-pedido-saldo-trigger.sql
-- (AFTER UPDATE OF importe ON pedidos).
CREATE OR REPLACE FUNCTION fn_recalcular_importe_pedido()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP IN ('UPDATE', 'DELETE') THEN
        UPDATE pedidos p
        SET importe = COALESCE((
            SELECT SUM(pp.importe) FROM pedido_productos pp WHERE pp.id_pedido = p.id_pedido
        ), 0)
        WHERE p.id_pedido = OLD.id_pedido;
    END IF;

    -- En un UPDATE que cambia de pedido hay que recalcular tambien el nuevo.
    IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND NEW.id_pedido IS DISTINCT FROM OLD.id_pedido) THEN
        UPDATE pedidos p
        SET importe = COALESCE((
            SELECT SUM(pp.importe) FROM pedido_productos pp WHERE pp.id_pedido = p.id_pedido
        ), 0)
        WHERE p.id_pedido = NEW.id_pedido;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_recalcular_importe_pedido ON pedido_productos;
CREATE TRIGGER trg_recalcular_importe_pedido
AFTER INSERT OR DELETE OR UPDATE OF id_pedido, cantidad, precio_unitario ON pedido_productos
FOR EACH ROW
EXECUTE FUNCTION fn_recalcular_importe_pedido();
