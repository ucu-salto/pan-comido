CREATE OR REPLACE FUNCTION validar_produccion_abierta()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.numero > 1 AND NEW.fecha_inicio IS NULL AND NEW.fecha <> CURRENT_DATE THEN
        RAISE EXCEPTION 'Una producción abierta posterior a la primera debe corresponder a la fecha actual (%).', CURRENT_DATE;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


DROP TRIGGER IF EXISTS produccion_fecha_abierta_trg ON produccion;
CREATE TRIGGER produccion_fecha_abierta_trg 
BEFORE INSERT OR UPDATE OF fecha, fecha_inicio, numero
ON produccion
FOR EACH ROW
EXECUTE FUNCTION validar_produccion_abierta();


DROP TRIGGER IF EXISTS generar_produccion_productos ON produccion;
CREATE OR REPLACE FUNCTION generar_produccion_productos()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO produccion_productos (id_produccion,id_producto)
    SELECT NEW.id_produccion,P.id_producto
    FROM productos P
    WHERE P.activo = TRUE;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;


CREATE TRIGGER produccion_productos_insert_trg
AFTER INSERT ON produccion
FOR EACH ROW
EXECUTE FUNCTION generar_produccion_productos();