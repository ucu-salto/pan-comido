# Estados de Pedido

- INGRESADO: Pedido apenas registrado para la siguiente producción.
- ELABORACION: Una vez iniciada la producción, todos los pedidos pasan a este estado. Solo el admin puede volver hacia atrás.
- LISTO: Cuando todos los productos del pedido están prontos y envasados para entregar al cliente, el pedido pasa automáticamente a este estado. Solo el admin puede volver hacia atrás.
- ENTREGADO: El pedido fue entregado al cliente. Solo el admin puede volver hacia atrás.

```mermaid
stateDiagram-v2
    [*] --> Ingresado: Registro de pedido (Local o WhatsApp)
    Ingresado --> Elaboración: Inicio de producción en planta
    Ingresado --> [*]: Admin elimina el pedido (producción abierta)
    Ingresado --> Cancelado: Admin cancela el pedido

    Elaboración --> Listo: Todos los productos están marcados como listos
    Elaboración --> Cancelado: Admin cancela el pedido

    Listo --> Entregado: Pedido entregado
    Listo --> Elaboración: Admin corrige un producto como no listo
    Listo --> Cancelado: Admin cancela el pedido

    Entregado --> Listo: Admin corrige pedido como no entregado
    Entregado --> [*]
    Cancelado --> [*]

    Cancelado --> Elaboración: Admin descancela pedido.
```

## Eliminar y cancelar pedidos (solo admin)

Solo el administrador puede eliminar (`DELETE /pedidos/:id`) o cancelar (`PATCH /pedidos/:id/estado` con `CANCELADO`) un pedido. Lo que pasa con `DELETE` depende de la producción del pedido:

| Producción | Qué pasa | Respuesta |
| --- | --- | --- |
| Abierta (sin `fecha_inicio`) | Se elimina el pedido y sus productos (`pedido_productos`). | 204 |
| Iniciada (con `fecha_inicio`) | No se elimina: pasa a `CANCELADO` y al cliente **Mostrador**. Se conservan productos y cantidades, que quedan para vender en mostrador. | 200 con el pedido |

- Un pedido con pagos no se elimina ni se cancela por esta vía (409). Un pedido `ENTREGADO` tampoco en una producción iniciada (409).
- `PATCH` a `CANCELADO` solo cambia el estado y deja al cliente: no lo pasa a Mostrador.
- El usuario `mostrador` (rol CLIENTE, sin contraseña) está en `101-seed-usuarios.sql`. Si no existe, la API lo crea al primer uso.
