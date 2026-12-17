CREATE TABLE produccion (
    id_produccion INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fecha DATE NOT NULL,
    numero SMALLINT NOT NULL DEFAULT 1,
    inicio SMALLINT NOT NULL DEFAULT 1, -- 1, 2, 3, para la primera, segunda, tercera producción si las hubiera.
    fecha_inicio TIMESTAMP,
    fecha_fin TIMESTAMP, 
    elaborado BOOLEAN NOT NULL DEFAULT FALSE,                               -- marcado manualmente
    abierta BOOLEAN NOT NULL GENERATED ALWAYS AS (fecha_inicio IS NULL),    -- abierta a recibir pedidos
    CONSTRAINT produccion_numero_uk UNIQUE (fecha,numero)   -- Si se repite la fecha debe variar el número
    
);
-- Índice para chequear que no se generen dos produccion abierta en la misma fecha. o con fecha distinta a la actual.
CREATE UNIQUE INDEX produccion_abierta_uk ON produccion (fecha) WHERE fecha_inicio IS NULL;



