// import { HttpErrorResponse } from '@angular/common/http';
// import { Component, computed, inject, input, resource, signal } from '@angular/core';
// import { Router } from '@angular/router';
// import { IonCard, IonCardContent, IonContent, IonTitle } from '@ionic/angular';
// import type { Pedido, PedidoInput } from '../../../models/pedidos-models';
// import { PedidoFormForm } from '../../../component/pedido-form/pedido-form.form';
// import { PedidosService } from '../../../services/api/pedidos.service';

// @Component({
//   selector: 'app-pedidos-editar',
//   templateUrl: './pedidos-editar.page.html',
//   styleUrls: ['./pedidos-editar.page.scss'],
//   imports: [IonCard, IonCardContent, IonContent, PedidoFormForm, IonTitle],
// })
// export class PedidosEditarPage {
//   public id_pedido = input.required<number>();

//   private pedidosService = inject(PedidosService);
//   private router = inject(Router);

//   public errorGuardado = signal<string | null>(null);

//   public pedidoResource = resource({
//     params: () => {
//       const id_pedido = this.id_pedido();
//       if (!id_pedido) {
//         return undefined;
//       }
//       return { id_pedido };
//     },
//     loader: async (opciones) => {
//       const id_pedido = opciones.params.id_pedido;
//       const pedido = await this.pedidosService.getById(id_pedido);
//       return pedido;
//     },
//   });

//   public pedidoInicial = computed<PedidoInput | null>(() => {
//     const pedido = this.pedidoResource.value();
//     if (!pedido) {
//       return null;
//     }

//     return this.convertirPedido(pedido);
//   });

//   public async actualizarPedido(pedido: PedidoInput): Promise<void> {
//     this.errorGuardado.set(null);

//     try {
//       const actualizado = await this.pedidosService.update(this.id_pedido(), pedido);
//       if (!actualizado) {
//         this.errorGuardado.set('No se pudo actualizar el pedido.');
//         return;
//       }

//       await this.router.navigate(['/admin/pedidos']);
//     } catch (error) {
//       if (!(error instanceof HttpErrorResponse)) {
//         throw error;
//       }

//       const mensaje = error.error?.message;
//       this.errorGuardado.set(typeof mensaje === 'string' ? mensaje : 'No se pudo actualizar el pedido.');
//     }
//   }

//   private convertirPedido(pedido: Pedido): PedidoInput {
//     const fechaEntrega = new Date(pedido.fecha_entrega);
//     const fechaLocal = Number.isNaN(fechaEntrega.getTime())
//       ? ''
//       : new Date(fechaEntrega.getTime() - fechaEntrega.getTimezoneOffset() * 60_000)
//           .toISOString()
//           .slice(0, 16);

//     return {
//       id_cliente: pedido.id_cliente,
//       id_produccion: pedido.id_produccion,
//       fecha_entrega: fechaLocal,
//       productos: pedido.productos.map((producto) => ({
//         id_producto: producto.id_producto,
//         cantidad: producto.cantidad,
//       })),
//     };
//   }
// }
