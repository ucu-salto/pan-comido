## Cómo correrlos

Con Docker y la base levantada y `FRONT_URL` y las variables `PG*` disponibles, desde `api/`:

PowerShell:

```
$env:FASTIFY_AUTOLOAD_TYPESCRIPT=1
node --test test/routes/usuarios-get.test.ts
```

Probá archivo por archivo, y recién después `npm test` desde Git Bash. Estos tests **crean y borran filas** en tu Postgres local (no tocan la estructura) y limpian lo que crean con `t.after`.
