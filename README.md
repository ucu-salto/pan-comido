# pan-comido

Retos UCU - Pan Comido.

Roles:

- Cliente
- Recepción
- Jefe
- Administrador
- Panadero
- Envasado

## Generación automática de producciones

Genera las producciones de los próximos días:

```bash
cd api
npm run gen-prods
```

- Crea producciones desde hoy hasta hoy + DIAS_PRODUCCIONES - 1 (hoy incluido).
- No se generan producciones para los domingos.
- La cantidad de días se configura en el .env de la raíz con DIAS_PRODUCCIONES (por defecto 7).
- Las fechas que ya tienen al menos una producción se omiten, así que se puede ejecutar varias veces sin duplicar.
- Si se eliminan las producciones de un día dentro del rango, la próxima ejecución vuelve a crear la producción de ese día.
