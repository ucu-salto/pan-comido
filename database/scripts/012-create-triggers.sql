-- ============================================================
-- Estados de pedido y triggers de produccion.
-- Va despues de las tablas (003 a 011) porque las modifica y les cuelga
-- los triggers. Las funciones estan en 001-create-trigger-functions.sql.
-- No se tocaron los CREATE TABLE originales: los cambios se hacen con ALTER.
-- ============================================================

-- pedidos.estado (default INGRESADO) y pedido_productos.envasado (default false)
-- ya se crean en 009-create-pedidos-table.sql, por eso no se agregan aca.

-- pedidos.id_produccion sigue siendo NOT NULL: el trigger BEFORE INSERT la completa
-- antes de guardar la fila (ver fn_asignar_produccion_a_pedido).

-- 1) Pedido nuevo: asigna la produccion segun fecha_entrega
--    (la del dia de entrega o, si no hay, la del dia anterior).
DROP TRIGGER IF EXISTS trg_pedidos_asignar_produccion ON pedidos;
CREATE TRIGGER trg_pedidos_asignar_produccion
BEFORE INSERT ON pedidos
FOR EACH ROW
EXECUTE FUNCTION fn_asignar_produccion_a_pedido();

-- 1b) Si se cambia la fecha de entrega del pedido, se vuelve a asignar la produccion.
DROP TRIGGER IF EXISTS trg_pedidos_reasignar_produccion ON pedidos;
CREATE TRIGGER trg_pedidos_reasignar_produccion
BEFORE UPDATE OF fecha_entrega, id_produccion ON pedidos
FOR EACH ROW
EXECUTE FUNCTION fn_asignar_produccion_a_pedido();

-- 1c) Producto del pedido: toma la produccion del pedido.
DROP TRIGGER IF EXISTS trg_pedido_productos_asignar_produccion ON pedido_productos;
CREATE TRIGGER trg_pedido_productos_asignar_produccion
BEFORE INSERT ON pedido_productos
FOR EACH ROW
EXECUTE FUNCTION fn_asignar_produccion_a_linea();

-- 2) Produccion iniciada: sus pedidos pasan a ELABORACION.
CREATE TRIGGER trg_produccion_inicio
AFTER UPDATE OF fecha_inicio ON produccion
FOR EACH ROW
WHEN (OLD.fecha_inicio IS NULL AND NEW.fecha_inicio IS NOT NULL)
EXECUTE FUNCTION fn_pedidos_a_elaboracion();

-- 3) Producto marcado envasado: si ya estan todos, el pedido pasa a LISTO.
CREATE TRIGGER trg_pedido_productos_envasado
AFTER UPDATE OF envasado ON pedido_productos
FOR EACH ROW
WHEN (NEW.envasado AND NOT OLD.envasado)
EXECUTE FUNCTION fn_pedido_a_listo();

-- 4) Pedido en LISTO: si ya estan todos los de la produccion, se cierra.
CREATE TRIGGER trg_pedidos_cerrar_produccion
AFTER UPDATE OF estado ON pedidos
FOR EACH ROW
WHEN (NEW.estado = 'LISTO' AND OLD.estado IS DISTINCT FROM 'LISTO')
EXECUTE FUNCTION fn_cerrar_produccion();

-- 5) produccion.elaborado se recalcula con BOOL_AND ante cambios en sus productos.
DROP TRIGGER IF EXISTS trg_produccion_productos_elaborado ON produccion_productos;
CREATE TRIGGER trg_produccion_productos_elaborado
AFTER INSERT OR UPDATE OR DELETE ON produccion_productos
FOR EACH ROW
EXECUTE FUNCTION fn_actualizar_elaborado_produccion();
