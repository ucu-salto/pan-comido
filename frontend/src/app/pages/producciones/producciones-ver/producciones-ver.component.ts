import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  OnInit,
  resource,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';
import { AuthService } from '../../../services/api/auth.service';
import { Produccion } from '../../../models/produccion.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-ver-producciones',
  templateUrl: './producciones-ver.component.html',
  styleUrl: './producciones-ver.component.scss',
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule],
})
export class VerProducciones implements OnInit {
  private route = inject(ActivatedRoute);
  private produccionesService = inject(ProduccionesService);
  private produccionPedidosService = inject(ProduccionPedidosService);
  private authService = inject(AuthService);

  id = Number(this.route.snapshot.paramMap.get('id_produccion'));
  produccion = signal<Produccion | null>(null);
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


  

  // Agrupa los pedidos por cliente para imprimirlos en bloques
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
    effect(async () => {
      const detalles = this.pedidosProductosResource.value();
      const prod = this.produccion();

      if (
        detalles &&
        detalles.length > 0 &&
        detalles.every((item) => Boolean(item.envasado)) &&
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
    const data = await this.produccionesService.getById(this.id);
    this.produccion.set(data);
  }

  imprimirPlanilla() {
    window.print();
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
      if (!item.envasado) {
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




