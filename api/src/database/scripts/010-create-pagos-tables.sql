-- REVISAR relación de pagos con pedidos
CREATE TABLE pagos (
    id_pedido INTEGER NOT NULL REFERENCES pedidos(id_pedido),
    numero_pago INTEGER NOT NULL CHECK (numero_pago > 0), -- 1, 2 , etc hasta completar el importe del pedido
    importe NUMERIC(12,2) NOT NULL CHECK (importe > 0),
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    metodo_pago METODO_PAGO NOT NULL,
    id_usuario INTEGER NOT NULL REFERENCES usuarios(id_usuario), -- Usuario que registra el pago
    PRIMARY KEY (id_pedido, numero_pago)
    -- //TODO: Faltaría verificar que el importe sea menos al importe del pedido con un trigger.
);
