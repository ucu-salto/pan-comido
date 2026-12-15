DROP TRIGGER IF EXISTS trg_recalcular_saldo_pedido_importe ON pedidos;
DROP TRIGGER IF EXISTS trg_recalcular_saldo_pedido_pago ON pagos;
DROP FUNCTION IF EXISTS fn_recalcular_saldo_pedido();

CREATE OR REPLACE FUNCTION fn_recalcular_pagado_pedido()
RETURNS TRIGGER AS $$
DECLARE
    id_pedido_afectado INTEGER;
BEGIN
    IF TG_OP = 'DELETE' THEN
        id_pedido_afectado := OLD.id_pedido;
    ELSE
        id_pedido_afectado := NEW.id_pedido;
    END IF;

    UPDATE pedidos p
    SET pagado = COALESCE(
        (
            SELECT SUM(pg.importe)
            FROM pagos pg
            WHERE pg.id_pedido = p.id_pedido
        ),
        0
    )
    WHERE p.id_pedido = id_pedido_afectado;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_recalcular_pagado_pedido_pago ON pagos;
CREATE TRIGGER trg_recalcular_pagado_pedido_pago
AFTER INSERT OR UPDATE OR DELETE ON pagos
FOR EACH ROW
EXECUTE FUNCTION fn_recalcular_pagado_pedido();
