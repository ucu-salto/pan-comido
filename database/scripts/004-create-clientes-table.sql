-- Los demás datos están en usuario
CREATE TABLE clientes (
    id_cliente INTEGER PRIMARY KEY REFERENCES usuarios(id_usuario),
    telefono VARCHAR(30) NOT NULL UNIQUE,
    saldo NUMERIC(10,1) NOT NULL DEFAULT 0, -- TODO: Calcular en base a cambios en los saldos de sus pedidos
    ultimo_pedido TIMESTAMP, -- Se actualiza con la fecha de creacion del ultimo pedido no cancelado.
    ultimo_pago TIMESTAMP -- Se actualiza con la fecha del ultimo pago registrado.
    -- Otros datos del cliente?
);
