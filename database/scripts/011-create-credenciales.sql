CREATE TABLE IF NOT EXISTS credenciales (
    id_usuario INTEGER PRIMARY KEY REFERENCES usuarios(id_usuario) ON DELETE CASCADE ON UPDATE CASCADE,
    password_hash TEXT NOT NULL, -- Aquí sí es NOT NULL porque si existe la fila, hay clave.
    fecha_actualizacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.refresh_tokens (
    jti UUID PRIMARY KEY, 
    id_usuario INTEGER NOT NULL REFERENCES public.usuarios(id_usuario) ON DELETE CASCADE ON UPDATE CASCADE, 
    -- id_usuario NO es UNIQUE para que pueden haber varios refresh token para cada usuario.
    token_hash TEXT NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


--TODO: Trigger para actualizar fecha de actualización de credenciales