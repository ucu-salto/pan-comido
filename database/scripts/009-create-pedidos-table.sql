CREATE TABLE pedidos (
    id_pedido INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_cliente INTEGER NOT NULL REFERENCES clientes(id_cliente),
    -- Un trigger BEFORE INSERT la asigna segun fecha_entrega (el INSERT no necesita pasarla):
    -- la produccion abierta de ese dia o, si no hay, la del dia anterior (ver 012-create-triggers.sql).
    id_produccion INTEGER NOT NULL REFERENCES produccion(id_produccion),
    importe NUMERIC(10,1) NOT NULL DEFAULT 0,   -- TODO: Calcular con trigger al agregar/modificar pedido_productos
    pagado NUMERIC(10,1) NOT NULL DEFAULT 0,    -- TODO: Calcular en base a los pagos y al importe del pedido
    saldo NUMERIC(10,1) NOT NULL DEFAULT 0,     
    -- saldo NUMERIC(10,1) NOT NULL GENERATED ALWAYS AS (pagado - saldo) STORED,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, -- Fecha en que se registró.
    fecha_entrega TIMESTAMP NOT NULL,           -- Fecha para la que es el pedido.
    fecha_entregado TIMESTAMP,                   -- Fecha y hora en que pasó a estado Entregado
    estado estado_pedido DEFAULT 'INGRESADO',
    notas TEXT
);

CREATE TABLE pedido_productos (
    id_pedido   INTEGER NOT NULL REFERENCES pedidos(id_pedido),
    id_producto INTEGER NOT NULL,
    id_produccion INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,              -- Cantidad necesaria en unidades
    peso_unitario INTEGER NOT NULL,         -- Tomada del peso_unitario del producto
    precio_unitario NUMERIC(10,2) NOT NULL, -- Tomado del precio actual del producto,
    importe NUMERIC(10,1) NOT NULL GENERATED ALWAYS AS (cantidad * precio_unitario),
    envasado BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT pedido_productos_pk PRIMARY KEY (id_pedido,id_producto),
    CONSTRAINT pedido_productos_produccion_productos_fk 
        FOREIGN KEY (id_produccion, id_producto) 
        REFERENCES produccion_productos (id_produccion, id_producto)
);