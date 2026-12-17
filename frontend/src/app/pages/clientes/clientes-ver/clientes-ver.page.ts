import { DatePipe, Location } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonIcon,
  IonRow,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { arrowBackOutline, createOutline, documentTextOutline } from 'ionicons/icons';

import { PdfFormComponent } from '../../../component/pdf-form/pdf-form.form';
import type { Pedido } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import type { Producto } from '../../../services/api/productos.service';
import { ProductosService } from '../../../services/api/productos.service';
import type { Cliente } from '../../../services/api/services/api/clientes.service';
import { ClientesService } from '../../../services/api/services/api/clientes.service';
import type { Pago } from '../../../services/api/services/api/pagos.service';
import { PagosService } from '../../../services/api/services/api/pagos.service';
import type { PdfDatoCabecera } from '../../../services/api/services/api/pdf.service';
import { PdfService } from '../../../services/api/services/api/pdf.service';

interface PedidoConPago extends Pedido {
  pagado: number;
  deudor: number;
  estadoPago: 'IMPAGO' | 'PAGO PARCIAL' | 'PAGADO';
  pagos: Pago[];
}

@Component({
  selector: 'app-clientes-ver',
  templateUrl: './clientes-ver.page.html',
  styleUrls: ['./clientes-ver.page.scss'],
  imports: [
    DatePipe,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonBadge,
    IonIcon,
    RouterLink,
    PdfFormComponent,
  ],
})
export class ClientesVerPage implements ViewWillEnter {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private clientesService = inject(ClientesService);
  private pedidosService = inject(PedidosService);
  private pagosService = inject(PagosService);
  private productosService = inject(ProductosService);
  private pdfService = inject(PdfService);

  private productosPorId = new Map<number, Producto>();
  private productosCargados = false;

  public cliente = signal<Cliente | null>(null);
  public pedidos = signal<PedidoConPago[]>([]);
  public exportandoPedidoId = signal<number | null>(null);

  public datosClientePdf = computed<PdfDatoCabecera[]>(() => {
    const c = this.cliente();
    if (!c) return [];
    return [
      { etiqueta: 'ID Cliente', valor: `#${c.id_cliente}` },
      { etiqueta: 'Nombre', valor: c.nombre },
      { etiqueta: 'Usuario', valor: `@${c.username}` },
      { etiqueta: 'Email', valor: c.email },
      { etiqueta: 'Teléfono', valor: c.telefono },
      { etiqueta: 'Saldo actual', valor: `$${c.saldo}` },
      {
        etiqueta: 'Último pedido',
        valor: c.ultimo_pedido ? new Date(c.ultimo_pedido).toLocaleString('es-UY') : 'Sin pedidos',
      },
      {
        etiqueta: 'Último pago',
        valor: c.ultimo_pago ? new Date(c.ultimo_pago).toLocaleString('es-UY') : 'Sin pagos',
      },
    ];
  });

  public filasPedidosPdf = computed<(string | number)[][]>(() => {
    const prioridadEstado: Record<'PAGADO' | 'PAGO PARCIAL' | 'IMPAGO', number> = {
      PAGADO: 1,
      'PAGO PARCIAL': 2,
      IMPAGO: 3,
    };

    const pedidosOrdenados = [...this.pedidos()].sort((a, b) => {
      const diffEstado = prioridadEstado[a.estadoPago] - prioridadEstado[b.estadoPago];
      if (diffEstado !== 0) return diffEstado;
      return Number(a.id_pedido) - Number(b.id_pedido);
    });

    return pedidosOrdenados.map((pedido) => {
      const pagosTexto =
        pedido.pagos.length > 0
          ? pedido.pagos
              .map((pago) => {
                const fechaPago = pago.fecha
                  ? new Date(pago.fecha).toLocaleDateString('es-UY')
                  : '-';
                return `$${pago.importe} - ${pago.metodo_pago} - ${fechaPago}`;
              })
              .join('\n')
          : 'Sin pagos';

      return [
        `#${pedido.id_pedido}`,
        pedido.estado,
        `$${pedido.importe}`,
        `$${pedido.pagado}`,
        `$${pedido.deudor}`,
        pedido.estadoPago,
        pedido.fecha_creacion ? new Date(pedido.fecha_creacion).toLocaleDateString('es-UY') : '-',
        pedido.fecha_entrega ? new Date(pedido.fecha_entrega).toLocaleDateString('es-UY') : '-',
        pagosTexto,
      ];
    });
  });

  constructor() {
    addIcons({ arrowBackOutline, createOutline, documentTextOutline });
  }

  async ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id_cliente');
    if (id) {
      const data = await this.clientesService.getById(id);
      this.cliente.set(data);

      try {
        const todosLosPedidos = await this.pedidosService.getAll();
        const pedidosCliente = todosLosPedidos.filter(
          (p) => Number(p.id_cliente) === Number(id),
        );

        const pedidosConDetalle = await Promise.all(
          pedidosCliente.map(async (p): Promise<PedidoConPago> => {
            let pagos: Pago[] = [];
            try {
              pagos = await this.pagosService.getByPedido(String(p.id_pedido));
            } catch {
              pagos = [];
            }

            const totalPagado = pagos.reduce((acc, pago) => acc + Number(pago.importe), 0);
            const importeTotal = Number(p.importe) || 0;
            const deudor = Math.max(0, importeTotal - totalPagado);
            const estadoPago: 'IMPAGO' | 'PAGO PARCIAL' | 'PAGADO' =
              deudor === 0 ? 'PAGADO' : totalPagado > 0 ? 'PAGO PARCIAL' : 'IMPAGO';

            return {
              ...p,
              pagado: totalPagado,
              deudor,
              estadoPago,
              pagos,
            };
          }),
        );

        this.pedidos.set(pedidosConDetalle);
      } catch {
        this.pedidos.set([]);
      }
    }
  }

  private async asegurarProductos(ids: number[]): Promise<void> {
    if (!this.productosCargados) {
      try {
        const lista = await this.productosService.getAll();
        for (const prod of lista) {
          this.productosPorId.set(Number(prod.id_producto), prod);
        }
        this.productosCargados = true;
      } catch {
        // Si falla getAll, intenta buscar cada producto por ID
      }
    }

    const faltantes = [...new Set(ids.map((id) => Number(id)))].filter(
      (id) => !this.productosPorId.has(id),
    );

    if (faltantes.length > 0) {
      await Promise.all(
        faltantes.map(async (id) => {
          try {
            const prod = await this.productosService.getById(id);
            if (prod) {
              this.productosPorId.set(Number(prod.id_producto), prod);
            }
          } catch {
            // Si tampoco se puede obtener, se mostrará Producto #ID
          }
        }),
      );
    }
  }

  public async exportarPdfPedido(pedido: PedidoConPago): Promise<void> {
    this.exportandoPedidoId.set(pedido.id_pedido);

    try {
      const c = this.cliente();

      let pedidoCompleto: Pedido = pedido;
      if (!pedido.productos || pedido.productos.length === 0) {
        try {
          const obtenido = await this.pedidosService.getById(pedido.id_pedido);
          if (obtenido) {
            pedidoCompleto = obtenido;
          }
        } catch {
          // Mantiene los datos disponibles si falla getById
        }
      }

      const productosPedido = pedidoCompleto.productos ?? [];
      await this.asegurarProductos(productosPedido.map((item) => item.id_producto));

      const importeTotal = Number(pedidoCompleto.importe) || 0;
      const totalPagado = pedido.pagos.reduce((acc, pago) => acc + Number(pago.importe), 0);
      const deudor = Math.max(0, importeTotal - totalPagado);
      const estadoPago: 'IMPAGO' | 'PAGO PARCIAL' | 'PAGADO' =
        deudor === 0 ? 'PAGADO' : totalPagado > 0 ? 'PAGO PARCIAL' : 'IMPAGO';

      const datosCabecera: PdfDatoCabecera[] = [
        { etiqueta: 'Pedido', valor: `#${pedidoCompleto.id_pedido}` },
        { etiqueta: 'Estado pedido', valor: pedidoCompleto.estado },
        {
          etiqueta: 'Cliente',
          valor: c ? `${c.nombre} (@${c.username})` : `Cliente #${pedidoCompleto.id_cliente}`,
        },
        { etiqueta: 'Teléfono', valor: c?.telefono ?? '-' },
        { etiqueta: 'Email', valor: c?.email ?? '-' },
        { etiqueta: 'Producción', valor: `#${pedidoCompleto.id_produccion}` },
        {
          etiqueta: 'Fecha del pedido',
          valor: pedidoCompleto.fecha_creacion
            ? new Date(pedidoCompleto.fecha_creacion).toLocaleString('es-UY')
            : '-',
        },
        {
          etiqueta: 'Fecha de entrega',
          valor: pedidoCompleto.fecha_entrega
            ? new Date(pedidoCompleto.fecha_entrega).toLocaleString('es-UY')
            : '-',
        },
        {
          etiqueta: 'Entregado el',
          valor: pedidoCompleto.fecha_entregado
            ? new Date(pedidoCompleto.fecha_entregado).toLocaleString('es-UY')
            : 'Pendiente',
        },
        { etiqueta: 'Estado pago', valor: estadoPago },
        { etiqueta: 'Importe total', valor: `$${importeTotal}` },
        { etiqueta: 'Pagado', valor: `$${totalPagado}` },
        { etiqueta: 'Saldo pendiente', valor: `$${deudor}` },
        { etiqueta: 'Pagos registrados', valor: pedido.pagos.length },
      ];

      const filasProductos = productosPedido.map((item) => {
        const prod = this.productosPorId.get(Number(item.id_producto));
        const nombreProducto = prod
          ? `#${item.id_producto} - ${prod.nombre}`
          : `Producto #${item.id_producto}`;

        return [
          nombreProducto,
          item.cantidad,
          item.peso_unitario,
          `$${item.precio_unitario}`,
          `$${item.importe}`,
        ];
      });

      const filasPagos = pedido.pagos.map((pago) => [
        `#${pago.numero_pago}`,
        pago.fecha ? new Date(pago.fecha).toLocaleDateString('es-UY') : '-',
        `$${pago.importe}`,
        pago.metodo_pago,
        `#${pago.id_usuario}`,
      ]);

      await this.pdfService.generarTablaPdf({
        titulo: `Detalle de Pedido #${pedidoCompleto.id_pedido}`,
        subtitulo: c ? `Cliente: ${c.nombre}` : undefined,
        datosCabecera,
        notas: pedidoCompleto.notas,
        tituloTabla: 'Productos del pedido',
        columnas: ['Producto', 'Cantidad', 'Peso unit.', 'Precio unit.', 'Importe'],
        filas: filasProductos,
        mensajeVacio: 'Este pedido no tiene productos cargados.',
        tablasAdicionales: [
          {
            titulo: 'Pagos asociados',
            columnas: ['N° Pago', 'Fecha', 'Importe', 'Método', 'Registrado por'],
            filas: filasPagos,
            mensajeVacio: 'No hay pagos registrados para este pedido.',
          },
        ],
        nombreArchivo: `pedido-${pedidoCompleto.id_pedido}`,
      });
    } finally {
      this.exportandoPedidoId.set(null);
    }
  }

  public getEstiloEstadoPago(
    estadoPago: 'IMPAGO' | 'PAGO PARCIAL' | 'PAGADO',
  ): Record<string, string> {
    if (estadoPago === 'IMPAGO') {
      return { '--background': '#dc2626', '--color': '#ffffff' };
    }
    if (estadoPago === 'PAGO PARCIAL') {
      return { '--background': '#f97316', '--color': '#ffffff' };
    }
    return { '--background': '#16a34a', '--color': '#ffffff' };
  }

  public volver() {
    this.location.back();
  }
}