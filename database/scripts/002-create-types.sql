DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_pedido') THEN
        CREATE TYPE estado_pedido AS ENUM (
            'INGRESADO',
            'ELABORACION',
            'LISTO',
            'ENTREGADO',
            'CANCELADO'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'rol_usuario') THEN        
        CREATE TYPE ROL_USUARIO AS ENUM (
            'ADMIN',
            'PANADERO',
            'RECEPCION',
            'CLIENTE'
        );
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'metodo_pago') THEN        
        CREATE TYPE METODO_PAGO AS ENUM (
            'EFECTIVO',
            'DEBITO',
            'CREDITO'
        );
    END IF;

END
$$;

