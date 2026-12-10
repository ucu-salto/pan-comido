# Estados de Pedido

- INGRESADO: Pedido apenas registrado para la siguiente producción.
- ELABORACION: Una vez iniciada la producción, todos los pedidos pasan a este estado. Solo el admin puede volver hacia atrás.
- LISTO: Cuando todos los productos del pedido están prontos y envasados para entregar al cliente, el pedido pasa automáticamente a este estado. Solo el admin puede volver hacia atrás.
- ENTREGADO: El pedido fue entregado al cliente. Solo el admin puede volver hacia atrás.

```mermaid
stateDiagram-v2
    [*] --> Ingresado: Registro de pedido (Local o WhatsApp)
    Ingresado --> Elaboración: Inicio de producción en planta
    Ingresado --> [*]: Se elimina el pedido completamente
    Ingresado --> Cancelado: Recepcionista o admin cancela el pedido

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
