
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
--    Es un trigger BEFORE: pone NEW.id_produccion antes de guardar la fila, asi
--    pedidos.id_produccion se queda NOT NULL y el INSERT no tiene que pasarla.
--    - Se busca una produccion abierta en la fecha de entrega.
--    - Si no hay, se usa la produccion abierta del dia anterior.
--    - Si tampoco hay, se corta el INSERT con un error.
--    La fecha de entrega es la que decide: si el INSERT trae un id_produccion se ignora,
--    salvo que no exista (en ese caso falla igual que una FOREIGN KEY).
--    Tambien corre en el UPDATE cuando cambia la fecha de entrega (mismo criterio).
CREATE OR REPLACE FUNCTION fn_asignar_produccion_a_pedido()
RETURNS TRIGGER AS $$
DECLARE
    v_fecha DATE := NEW.fecha_entrega::date;   -- fecha_entrega es TIMESTAMP, produccion.fecha es DATE
    v_id_produccion INTEGER;
BEGIN
    -- Si se actualiza el pedido y no cambia la fecha,
    -- se mantiene la producción actual
    IF TG_OP = 'UPDATE'
       AND v_fecha = OLD.fecha_entrega::date THEN
        NEW.id_produccion := OLD.id_produccion;
        RETURN NEW;
    END IF;

    -- Buscar la producción abierta del día de entrega
    -- o, si no existe, la del día anterior
    SELECT id_produccion INTO v_id_produccion
    FROM produccion
    WHERE fecha IN (v_fecha, v_fecha - 1)
      AND abierta
    ORDER BY fecha DESC, id_produccion
    LIMIT 1;

    IF v_id_produccion IS NULL THEN
        RAISE EXCEPTION 'No hay una produccion abierta para la fecha % ni para el dia anterior', v_fecha;
    END IF;

    NEW.id_produccion := v_id_produccion;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1b) Cada producto del pedido guarda la produccion de su pedido
--     (pedido_productos.id_produccion es NOT NULL y es parte de la FK a produccion_productos).
--     Asi los INSERT de lineas no tienen que repetirla.
CREATE OR REPLACE FUNCTION fn_asignar_produccion_a_linea()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.id_produccion IS NULL THEN
        SELECT id_produccion INTO NEW.id_produccion
        FROM pedidos
        WHERE id_pedido = NEW.id_pedido;
    END IF;
    RETURN NEW;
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

-- 3) Cuando todos los productos de un pedido estan envasados, el pedido pasa a LISTO.
--    Solo pasa si estaba en ELABORACION (un pedido INGRESADO no salta a LISTO).
CREATE OR REPLACE FUNCTION fn_pedido_a_listo()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pedido_productos
        WHERE id_pedido = NEW.id_pedido
          AND NOT envasado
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
        UPDATE produccion SET fecha_fin = (CURRENT_TIMESTAMP AT TIME ZONE 'America/Montevideo')
        WHERE id_produccion = NEW.id_produccion
          AND fecha_fin IS NULL;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;
-- 5) Actualiza produccion.elaborado: true solo si TODOS los productos de la
--    produccion estan elaborados (BOOL_AND). Se dispara ante INSERT/UPDATE/DELETE
--    de produccion_productos.
CREATE OR REPLACE FUNCTION fn_actualizar_elaborado_produccion()
RETURNS TRIGGER AS $$
DECLARE
    v_id_produccion INTEGER;
BEGIN
    IF TG_OP = 'DELETE' THEN
        v_id_produccion := OLD.id_produccion;
    ELSE
        v_id_produccion := NEW.id_produccion;
    END IF;

    UPDATE produccion
       SET elaborado = COALESCE((
               SELECT BOOL_AND(pp.elaborado)
                 FROM produccion_productos pp
                WHERE pp.id_produccion = v_id_produccion
           ), FALSE)
     WHERE id_produccion = v_id_produccion;

    -- Si UPDATE cambio la produccion, actualizamos tambien la anterior.
    IF TG_OP = 'UPDATE' AND OLD.id_produccion IS DISTINCT FROM NEW.id_produccion THEN
        UPDATE produccion
           SET elaborado = COALESCE((
                   SELECT BOOL_AND(pp.elaborado)
                     FROM produccion_productos pp
                    WHERE pp.id_produccion = OLD.id_produccion
               ), FALSE)
         WHERE id_produccion = OLD.id_produccion;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;
