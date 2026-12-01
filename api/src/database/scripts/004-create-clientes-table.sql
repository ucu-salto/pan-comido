-- Los demás datos están en usuario
CREATE TABLE clientes (
    id_cliente INTEGER PRIMARY KEY REFERENCES usuarios(id_usuario),
    telefono VARCHAR(30) NOT NULL UNIQUE,
    saldo NUMERIC(10,1) NOT NULL DEFAULT 0, -- TODO: Calcular en base a cambios en los saldos de sus pedidos
    ultimo_pedido TIMESTAMP, -- TODO: Actualizar con cada nuevo pedido ingresado/cancelado. Toma la fecha del último no cancelado.
    ultimo_pago TIMESTAMP -- TODO: Guardar la fecha del último pago INSERTado
    -- Otros datos del cliente?
);
