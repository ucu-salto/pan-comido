
CREATE OR REPLACE FUNCTION fn_actualizar_fecha_actualizacion()
RETURNS TRIGGER AS $$
BEGIN
    NEW.fecha_actualizacion = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- Funciones de los triggers de pedidos y produccion.
-- Aca solo van las FUNCIONES: este script corre antes de que existan
-- las tablas, asi que los CREATE TRIGGER estan en 012-create-triggers.sql
-- ============================================================

-- 1) Al crear un pedido se le asigna la produccion segun su fecha de entrega.
--    La produccion tiene que estar abierta; si hay varias se usa la de menor id.
--    Si no hay ninguna se corta el INSERT con un error.
CREATE OR REPLACE FUNCTION fn_asignar_produccion_a_pedido()
RETURNS TRIGGER AS $$
DECLARE
    v_id_produccion INTEGER;
BEGIN
    SELECT id_produccion INTO v_id_produccion
    FROM produccion
    WHERE fecha = NEW.fecha_entrega::date   -- fecha_entrega es TIMESTAMP, produccion.fecha es DATE
      AND abierta
    ORDER BY id_produccion
    LIMIT 1;

    IF v_id_produccion IS NULL THEN
        RAISE EXCEPTION 'No hay una produccion abierta para la fecha %', NEW.fecha_entrega::date;
    END IF;

    UPDATE pedidos SET id_produccion = v_id_produccion WHERE id_pedido = NEW.id_pedido;
    RETURN NULL;   -- en un trigger AFTER el valor que se retorna se ignora
END;
$$ LANGUAGE plpgsql;

-- 2) Cuando la produccion inicia (fecha_inicio pasa de NULL a una fecha)
--    sus pedidos pasan de INGRESADO a ELABORACION.
CREATE OR REPLACE FUNCTION fn_pedidos_a_elaboracion()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE pedidos SET estado = 'ELABORACION'
    WHERE id_produccion = NEW.id_produccion
      AND estado = 'INGRESADO';
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 3) Cuando todos los productos de un pedido estan prontos, el pedido pasa a LISTO.
--    Solo pasa si estaba en ELABORACION (un pedido INGRESADO no salta a LISTO).
CREATE OR REPLACE FUNCTION fn_pedido_a_listo()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pedido_productos
        WHERE id_pedido = NEW.id_pedido
          AND NOT pronto
    ) THEN
        UPDATE pedidos SET estado = 'LISTO'
        WHERE id_pedido = NEW.id_pedido
          AND estado = 'ELABORACION';
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- 4) Cuando todos los pedidos de una produccion estan LISTO se cierra la produccion
--    (se le pone fecha_fin).
--    OJO: un pedido CANCELADO o ENTREGADO cuenta como "no LISTO" y traba el cierre.
--    Si hay que ignorarlos: estado NOT IN ('LISTO', 'ENTREGADO', 'CANCELADO').
CREATE OR REPLACE FUNCTION fn_cerrar_produccion()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pedidos
        WHERE id_produccion = NEW.id_produccion
          AND estado <> 'LISTO'
    ) THEN
        UPDATE produccion SET fecha_fin = CURRENT_TIMESTAMP
        WHERE id_produccion = NEW.id_produccion
          AND fecha_fin IS NULL;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;