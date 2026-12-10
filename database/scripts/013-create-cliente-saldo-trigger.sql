CREATE OR REPLACE FUNCTION fn_recalcular_saldo_cliente()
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
        UPDATE clientes c
        SET saldo = COALESCE(
            (
                SELECT SUM(p.saldo)
                FROM pedidos p
                WHERE p.id_cliente = id_cliente_afectado
            ),
            0
        )
        WHERE c.id_cliente = id_cliente_afectado;
    END LOOP;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_recalcular_saldo_cliente_pedido
AFTER INSERT OR DELETE OR UPDATE OF saldo, id_cliente ON pedidos
FOR EACH ROW
EXECUTE FUNCTION fn_recalcular_saldo_cliente();
