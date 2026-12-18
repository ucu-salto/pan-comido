import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  computed,
  effect,
  inject,
  OnInit,
  resource,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { addIcons } from 'ionicons';
import { documentTextOutline } from 'ionicons/icons';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';
import { AuthService } from '../../../services/api/auth.service';
import { Produccion } from '../../../models/produccion.model';
import type { Pedido } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import type { Producto } from '../../../services/api/productos.service';
import { ProductosService } from '../../../services/api/productos.service';
import type { PdfDatoCabecera } from '../../../services/api/services/api/pdf.service';
import { PdfService } from '../../../services/api/services/api/pdf.service';

@Component({
  selector: 'app-ver-producciones',
  templateUrl: './producciones-ver.component.html',
  styleUrls: ['./producciones-ver.component.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule],
})
export class VerProducciones implements OnInit {
  private route = inject(ActivatedRoute);
  private produccionesService = inject(ProduccionesService);
  private produccionPedidosService = inject(ProduccionPedidosService);
  private pedidosService = inject(PedidosService);
  private productosService = inject(ProductosService);
  private pdfService = inject(PdfService);
  private authService = inject(AuthService);

  id = Number(this.route.snapshot.paramMap.get('id_produccion'));
  produccion = signal<Produccion | null>(null);
  exportandoPdf = signal(false);
  esPanadero = false;

  productosResource = resource({
    params: () => this.id,
    loader: async ({ params: id_produccion }) => {
      return await this.produccionesService.getProductos(id_produccion);
    },
  });

  pedidosProductosResource = resource({
    params: () => this.id,
    loader: async ({ params: id_produccion }) => {
      return await this.produccionPedidosService.getPedidosProductos(id_produccion);
    },
  });

  ingredientesResource = resource({
    params: () => this.id,
    loader: async ({ params: id_produccion }) => {
      return await this.produccionesService.getIngredientes(id_produccion);
    },
  });

  // Agrupa los pedidos por cliente para mostrarlos en la pestaña Pedidos
  pedidosPorCliente = computed(() => {
    const detalles = this.pedidosProductosResource.value() ?? [];
    const agrupados = new Map<
      number,
      {
        id_pedido: number;
        id_cliente: number;
        nombre_cliente: string;
        productos: { nombre_producto: string; cantidad: number }[];
      }
    >();

    for (const item of detalles) {
      if (!agrupados.has(item.id_pedido)) {
        agrupados.set(item.id_pedido, {
          id_pedido: item.id_pedido,
          id_cliente: item.id_cliente,
          nombre_cliente: item.nombre_cliente,
          productos: [],
        });
      }

      agrupados.get(item.id_pedido)!.productos.push({
        nombre_producto: item.nombre_producto,
        cantidad: item.cantidad,
      });
    }

    return Array.from(agrupados.values());
  });

  constructor() {
    addIcons({ documentTextOutline });

    effect(async () => {
      const detalles = this.pedidosProductosResource.value();
      const prod = this.produccion();

      if (
        detalles &&
        detalles.length > 0 &&
        detalles.every((item) => Boolean(item.pronto)) &&
        prod &&
        !prod.fecha_fin
      ) {
        await this.produccionesService.cerrar(this.id);
        const actualizada = await this.produccionesService.getById(this.id);
        this.produccion.set(actualizada);
      }
    });
  }

  async ngOnInit() {
    const rol = this.authService.usuario()?.rol ?? localStorage.getItem('rol');
    this.esPanadero = rol === 'PANADERO';

    this.pedidosProductosResource.reload();
    const data = await this.produccionesService.getById(this.id);
    this.produccion.set(data);
  }

  async ionViewWillEnter() {
    this.pedidosProductosResource.reload();
    this.productosResource.reload();
    this.ingredientesResource.reload();
    const data = await this.produccionesService.getById(this.id);
    this.produccion.set(data);
  }

  async exportarPdfPlanilla(): Promise<void> {
    const p = this.produccion();
    if (!p) return;

    this.exportandoPdf.set(true);

    try {
      const [productos, ingredientes, detallesPedidos, catalogoProductos, todosPedidos] =
        await Promise.all([
          this.productosResource.hasValue()
            ? Promise.resolve(this.productosResource.value() ?? [])
            : this.produccionesService.getProductos(this.id).catch(() => []),
          this.ingredientesResource.hasValue()
            ? Promise.resolve(this.ingredientesResource.value() ?? [])
            : this.produccionesService.getIngredientes(this.id).catch(() => []),
          this.pedidosProductosResource.hasValue()
            ? Promise.resolve(this.pedidosProductosResource.value() ?? [])
            : this.produccionPedidosService.getPedidosProductos(this.id).catch(() => []),
          this.productosService.getAll().catch(() => [] as Producto[]),
          this.pedidosService.getAll().catch(() => [] as Pedido[]),
        ]);

      const productosCatalogo = new Map<number, Producto>();
      for (const prod of catalogoProductos) {
        productosCatalogo.set(Number(prod.id_producto), prod);
      }

      const pedidosPorId = new Map<number, Pedido>();
      for (const pedido of todosPedidos) {
        pedidosPorId.set(Number(pedido.id_pedido), pedido);
      }

      // 1. Tabla de Productos (con peso unitario, peso total y latas estimadas)
      let totalUnidades = 0;
      let totalPesoGramos = 0;
      let tienePesos = false;
      let totalLatas = 0;

      const filasProductos: (string | number)[][] = productos.map((prod) => {
        const idProducto = Number(prod.id_producto);
        const nombre = String(prod.nombre ?? `Producto #${idProducto}`);
        const cantidad = Number(prod.cantidad) || 0;
        const infoProd = productosCatalogo.get(idProducto);

        const pesoUnitario = Number(infoProd?.peso_unitario) || 0;
        const pesoTotal = pesoUnitario > 0 ? cantidad * pesoUnitario : 0;
        const capacidadLata =
          Number(infoProd?.cantidad_por_lata) > 0
            ? Number(infoProd!.cantidad_por_lata)
            : this.obtenerCapacidadBandeja(nombre);
        const latas = cantidad > 0 ? Math.ceil(cantidad / capacidadLata) : 0;

        totalUnidades += cantidad;
        if (pesoTotal > 0) {
          totalPesoGramos += pesoTotal;
          tienePesos = true;
        }
        totalLatas += latas;

        return [
          nombre,
          `${cantidad} un.`,
          pesoUnitario > 0 ? `${pesoUnitario} g` : '-',
          pesoTotal > 0 ? this.formatearCantidad(pesoTotal) : '-',
          `${capacidadLata} un./lata`,
          `${latas}`,
        ];
      });

      if (filasProductos.length > 0) {
        filasProductos.push([
          'TOTAL',
          `${totalUnidades} un.`,
          '-',
          tienePesos ? this.formatearCantidad(totalPesoGramos) : '-',
          '-',
          `${totalLatas}`,
        ]);
      }

      // 2. Tabla de Ingredientes necesarios
      const filasIngredientes: (string | number)[][] = ingredientes.map((ing) => [
        `#${ing.id_ingrediente}`,
        String(ing.nombre ?? `Ingrediente #${ing.id_ingrediente}`),
        this.formatearCantidad(Number(ing.cantidad) || 0),
      ]);

      // 3. Tabla de Pedidos asociados agrupados por pedido/cliente
      const pedidosAgrupados = new Map<
        number,
        {
          id_pedido: number;
          id_cliente: number;
          nombre_cliente: string;
          items: { nombre_producto: string; cantidad: number; pronto: boolean }[];
        }
      >();

      for (const item of detallesPedidos) {
        const idPedido = Number(item.id_pedido);
        if (!pedidosAgrupados.has(idPedido)) {
          pedidosAgrupados.set(idPedido, {
            id_pedido: idPedido,
            id_cliente: Number(item.id_cliente),
            nombre_cliente: String(item.nombre_cliente ?? `Cliente #${item.id_cliente}`),
            items: [],
          });
        }

        pedidosAgrupados.get(idPedido)!.items.push({
          nombre_producto: String(item.nombre_producto),
          cantidad: Number(item.cantidad) || 0,
          pronto: Boolean(item.pronto),
        });
      }

      const filasPedidos: (string | number)[][] = Array.from(pedidosAgrupados.values())
        .sort((a, b) => a.id_pedido - b.id_pedido)
        .map((grupo) => {
          const pedidoInfo = pedidosPorId.get(grupo.id_pedido);
          const listos = grupo.items.filter((it) => it.pronto).length;
          const totalItems = grupo.items.length;

          const estadoTexto = pedidoInfo
            ? `${pedidoInfo.estado}\n(${listos}/${totalItems} listos)`
            : `${listos}/${totalItems} listos`;

          const fechaEntrega = pedidoInfo?.fecha_entrega
            ? new Date(pedidoInfo.fecha_entrega).toLocaleDateString('es-UY')
            : '-';

          const detalleProductos = grupo.items
            .map((it) => `${it.nombre_producto}: ${it.cantidad} un.`)
            .join('\n');

          const notasTexto = pedidoInfo?.notas?.trim() ? pedidoInfo.notas.trim() : '-';

          return [
            `#${grupo.id_pedido}`,
            grupo.nombre_cliente,
            estadoTexto,
            fechaEntrega,
            detalleProductos,
            notasTexto,
          ];
        });

      const fechaProduccion = p.fecha
        ? new Date(p.fecha).toLocaleDateString('es-UY', { timeZone: 'UTC' })
        : '-';
      const estadoProduccion = this.obtenerEstado(p);
      const bandejasPendientes = this.totalBandejas();

      const datosCabecera: PdfDatoCabecera[] = [
        { etiqueta: 'Producción', valor: `#${p.numero}` },
        { etiqueta: 'Estado', valor: estadoProduccion },
        { etiqueta: 'Fecha', valor: fechaProduccion },
        { etiqueta: 'Bandejas totales (est.)', valor: totalLatas },
        {
          etiqueta: 'Fecha inicio',
          valor: p.fecha_inicio ? `${new Date(p.fecha_inicio).toLocaleString('es-UY')} hs` : 'Sin iniciar',
        },
        {
          etiqueta: 'Fecha fin',
          valor: p.fecha_fin ? `${new Date(p.fecha_fin).toLocaleString('es-UY')} hs` : 'Sin definir',
        },
        { etiqueta: 'Variedades / Unidades', valor: `${productos.length} / ${totalUnidades} un.` },
        {
          etiqueta: 'Bandejas pendientes',
          valor: `${bandejasPendientes} ${bandejasPendientes === 1 ? 'bandeja' : 'bandejas'}`,
        },
      ];

      await this.pdfService.generarTablaPdf({
        titulo: `Planilla de Producción #${p.numero}`,
        subtitulo: `Fecha: ${fechaProduccion} · Estado: ${estadoProduccion}`,
        datosCabecera,
        tituloTabla: '1. Productos a Elaborar',
        columnas: ['Producto', 'Cantidad', 'Peso unit.', 'Peso total', 'Capacidad', 'Latas est.'],
        filas: filasProductos,
        mensajeVacio: 'No hay productos asociados a esta producción.',
        tablasAdicionales: [
          {
            titulo: '2. Ingredientes Necesarios',
            columnas: ['ID', 'Ingrediente', 'Cantidad necesaria'],
            filas: filasIngredientes,
            mensajeVacio: 'No hay ingredientes calculados para esta producción.',
          },
          {
            titulo: '3. Pedidos Asociados',
            columnas: ['Pedido', 'Cliente', 'Estado', 'Entrega', 'Productos', 'Notas'],
            filas: filasPedidos,
            mensajeVacio: 'No hay pedidos asociados a esta producción.',
          },
        ],
        nombreArchivo: `planilla-produccion-${p.numero}`,
      });
    } finally {
      this.exportandoPdf.set(false);
    }
  }

  obtenerEstado(prod: Produccion): 'Abierta' | 'Programada' | 'En curso' | 'Cerrada' {
    if (!prod.fecha_inicio) {
      return 'Abierta';
    }

    if (prod.fecha_fin) {
      return 'Cerrada';
    }

    const raw = String(prod.fecha_inicio);
    const fechaUtc = raw.endsWith('Z') || raw.includes('+') ? raw : `${raw}Z`;
    const ahora = new Date();
    const inicio = new Date(fechaUtc);

    if (ahora < inicio) {
      return 'Programada';
    }

    return 'En curso';
  }

  vistaActiva: 'productos' | 'ingredientes' | 'pedidos' = 'productos';

  cambiarVista(event: any) {
    this.vistaActiva = event.detail.value;
  }

  private obtenerCapacidadBandeja(nombreProducto: string): number {
    const nombre = nombreProducto.toLowerCase();

    if (nombre.includes('bauru')) return 6;
    if (nombre.includes('pan de viena')) return 7;
    if (nombre.includes('catalán') || nombre.includes('catalan')) return 28;
    if (nombre.includes('tortuga hamburguesa')) return 42;
    if (nombre.includes('tortuga') || nombre.includes('vienita')) return 30;

    return 6;
  }

  // Calcula dinámicamente las bandejas enteras de los productos PENDIENTES (!envasado)
  totalBandejas = computed(() => {
    const detalles = this.pedidosProductosResource.value();
    if (!detalles) return 0;

    const pendientesPorVariedad = new Map<string, number>();
    for (const item of detalles) {
      if (!item.pronto) {
        const actual = pendientesPorVariedad.get(item.nombre_producto) ?? 0;
        pendientesPorVariedad.set(item.nombre_producto, actual + item.cantidad);
      }
    }

    let total = 0;
    pendientesPorVariedad.forEach((cantidad, nombre) => {
      const capacidad = this.obtenerCapacidadBandeja(nombre);
      total += Math.ceil(cantidad / capacidad);
    });

    return total;
  });

  formatearCantidad(cantidadGramos: number): string {
    if (cantidadGramos >= 1000) {
      const kilos = Number((cantidadGramos / 1000).toFixed(2));
      return `${kilos} kg`;
    }
    return `${cantidadGramos} g`;
  }
}