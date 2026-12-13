-- ============================================================
-- Estados de pedido y triggers de produccion.
-- Va despues de las tablas (003 a 011) porque las modifica y les cuelga
-- los triggers. Las funciones estan en 001-create-trigger-functions.sql.
-- No se tocaron los CREATE TABLE originales: los cambios se hacen con ALTER.
-- ============================================================

-- pedidos.estado (default INGRESADO) y pedido_productos.pronto (default false)
-- ya se crean en 009-create-pedidos-table.sql, por eso no se agregan aca.

-- La produccion la asigna el trigger DESPUES del INSERT, asi que el
-- INSERT no puede exigirla. El FOREIGN KEY se mantiene. TODO: NO CORRESPONDE ESTO
ALTER TABLE pedidos ALTER COLUMN id_produccion DROP NOT NULL;

-- 1) Pedido nuevo: asigna la produccion segun fecha_entrega.
CREATE TRIGGER trg_pedidos_asignar_produccion
AFTER INSERT ON pedidos
FOR EACH ROW
EXECUTE FUNCTION fn_asignar_produccion_a_pedido();

-- 2) Produccion iniciada: sus pedidos pasan a ELABORACION.
CREATE TRIGGER trg_produccion_inicio
AFTER UPDATE OF fecha_inicio ON produccion
FOR EACH ROW
WHEN (OLD.fecha_inicio IS NULL AND NEW.fecha_inicio IS NOT NULL)
EXECUTE FUNCTION fn_pedidos_a_elaboracion();

-- 3) Producto marcado pronto: si ya estan todos, el pedido pasa a LISTO.
CREATE TRIGGER trg_pedido_productos_pronto
AFTER UPDATE OF pronto ON pedido_productos
FOR EACH ROW
WHEN (NEW.pronto AND NOT OLD.pronto)
EXECUTE FUNCTION fn_pedido_a_listo();

-- 4) Pedido en LISTO: si ya estan todos los de la produccion, se cierra.
CREATE TRIGGER trg_pedidos_cerrar_produccion
AFTER UPDATE OF estado ON pedidos
FOR EACH ROW
WHEN (NEW.estado = 'LISTO' AND OLD.estado IS DISTINCT FROM 'LISTO')
EXECUTE FUNCTION fn_cerrar_produccion();
