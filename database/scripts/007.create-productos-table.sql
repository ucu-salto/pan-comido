CREATE TABLE productos (
    id_producto INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    peso_masa_pronta NUMERIC(8,1) NOT NULL,  -- Por kilo de harina
    peso_unitario INTEGER NOT NULL,          -- En gramos
    precio_unitario NUMERIC(10,1) NOT NULL,
    cantidad_por_lata INTEGER NOT NULL,
    fecha_desactivado TIMESTAMP,
    cantidad_salida NUMERIC(6,1) NOT NULL GENERATED ALWAYS AS (peso_masa_pronta / peso_unitario),-- Unidades por kilo de harina
    activo BOOLEAN NOT NULL GENERATED ALWAYS AS (fecha_desactivado IS NULL)
);
COMMENT ON TABLE productos IS 'Detalles del producto. Los datos de cantidades siempre son por kilo de harina.';
COMMENT ON COLUMN productos.peso_masa_pronta IS 'Peso masa pronto en gramos por kilo de harina.';
COMMENT ON COLUMN productos.peso_unitario IS 'Peso de una única unidad del producto en gramos.';
COMMENT ON COLUMN productos.cantidad_salida IS 'Cantidad de unidades del producto que salen por kilo de harina.';

-- No puede haber dos productos con el mismo nombre (sin importar mayúsculas ni espacios al principio o al final).
-- Los productos desactivados también ocupan el nombre.
CREATE UNIQUE INDEX productos_nombre_unico ON productos (lower(trim(nombre)));

CREATE TABLE producto_ingredientes (
    id_producto INTEGER NOT NULL REFERENCES productos(id_producto),
    id_ingrediente INTEGER NOT NULL REFERENCES ingredientes(id_ingrediente),
    cantidad INTEGER NOT NULL  -- Cantidad en gramos
);

COMMENT ON COLUMN producto_ingredientes.cantidad IS 'Cantidad en gramos.';

CREATE TABLE produccion_productos (
    id_produccion INTEGER NOT NULL REFERENCES produccion(id_produccion) ON DELETE CASCADE,
    id_producto INTEGER NOT NULL REFERENCES productos(id_producto) ON DELETE CASCADE,
    fecha_elaborado TIMESTAMP,
    elaborado BOOLEAN NOT NULL GENERATED ALWAYS AS (fecha_elaborado IS NOT NULL),
    CONSTRAINT produccion_productos_pk PRIMARY KEY (id_produccion,id_producto)
);