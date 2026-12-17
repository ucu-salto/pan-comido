import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { IonContent, IonCard, IonCardContent, IonBadge, IonIcon, IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { warningOutline } from 'ionicons/icons';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';

interface ProductoMonitor {
  id_producto: number;
  nombre: string;
  cantidad: number;
  elaborado: boolean;
  idsProduccion: number[];
}

@Component({
  selector: 'app-monitor-totales',
  templateUrl: './monitor-totales.page.html',
  styleUrls: ['./monitor-totales.page.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, IonCard, IonCardContent, IonBadge, IonIcon, IonButton],
})
export class MonitorTotalesPage implements OnInit, OnDestroy {
  private produccionesService = inject(ProduccionesService);
  private produccionPedidosService = inject(ProduccionPedidosService);
  private loc = inject(Location);

  totalGlobal = computed(() => {
    return this.totalesProductos().reduce((acc, prod) => acc + prod.cantidad, 0);
  });

  totalesProductos = signal<ProductoMonitor[]>([]);
  hayProduccionIniciada = signal<boolean>(false);
  sinConexion = signal<boolean>(false);
  ultimaActualizacion = signal<Date>(new Date());

  private intervaloId: any;
  private wakeLock: any = null;

  constructor() {
    addIcons({ warningOutline });
  }

  async ngOnInit() {
    await this.cargarTotalesDelDia();
    await this.activarPantallaSiempreEncendida();

    this.intervaloId = setInterval(() => {
      this.cargarTotalesDelDia();
    }, 2000);
  }

  ngOnDestroy() {
    if (this.intervaloId) {
      clearInterval(this.intervaloId);
    }
    if (this.wakeLock) {
      this.wakeLock.release();
    }
  }

  async cargarTotalesDelDia() {
    try {
      const prodHoy = await this.produccionesService.getAll('hoy');
      const abortadas: number[] = JSON.parse(localStorage.getItem('producciones_abortadas') || '[]');

      // Excluir producciones ya cerradas
      const noCerradas = prodHoy.filter((p) => !p.fecha_fin);
      const iniciadas = noCerradas.filter((p) => Boolean(p.fecha_inicio));

      const algunaIniciada = iniciadas.length > 0;
      this.hayProduccionIniciada.set(algunaIniciada);

      // Si hay producciones iniciadas, mostramos solo esas; si no hay ninguna iniciada, mostramos las abiertas en espera
      const produccionesAMostrar = algunaIniciada ? iniciadas : noCerradas;

      const mapaTotales = new Map<string, ProductoMonitor>();
      for (const prod of produccionesAMostrar) {
        const estaIniciada = Boolean(prod.fecha_inicio);
        const fueAbortada = abortadas.includes(prod.id_produccion);
        const items = await this.produccionPedidosService.getPedidosProductos(prod.id_produccion);

        for (const item of items) {
          const existente = mapaTotales.get(item.nombre_producto);
          const itemElaborado = estaIniciada && !fueAbortada && Boolean((item as any).elaborado);

          if (!existente) {
            mapaTotales.set(item.nombre_producto, {
              id_producto: item.id_producto,
              nombre: item.nombre_producto,
              cantidad: Number(item.cantidad),
              elaborado: itemElaborado,
              idsProduccion: estaIniciada ? [prod.id_produccion] : [],
            });
          } else {
            existente.cantidad += Number(item.cantidad);
            existente.elaborado = existente.elaborado && itemElaborado;
            if (estaIniciada && !existente.idsProduccion.includes(prod.id_produccion)) {
              existente.idsProduccion.push(prod.id_produccion);
            }
          }
        }
      }

      const lista = Array.from(mapaTotales.values());
      this.totalesProductos.set(lista);
      this.sinConexion.set(false);
      this.ultimaActualizacion.set(new Date());
    } catch (error) {
      this.sinConexion.set(true);
    }
  }

  async marcarElaborado(prod: ProductoMonitor) {
    if (!this.hayProduccionIniciada() || prod.idsProduccion.length === 0) return;

    try {
      const abortadas: number[] = JSON.parse(localStorage.getItem('producciones_abortadas') || '[]');
      const nuevasAbortadas = abortadas.filter((id) => !prod.idsProduccion.includes(id));
      localStorage.setItem('producciones_abortadas', JSON.stringify(nuevasAbortadas));

      for (const id_produccion of prod.idsProduccion) {
        await this.produccionPedidosService.marcarProductoElaborado(id_produccion, prod.id_producto);
      }

      this.produccionesService.marcarProductoElaborado(prod.nombre);
      this.totalesProductos.update((lista) =>
        lista.map((p) => (p.nombre === prod.nombre ? { ...p, elaborado: true } : p)),
      );
    } catch (err) {
      console.error('Error al marcar producto elaborado:', err);
    }
  }

  async activarPantallaSiempreEncendida() {
    try {
      if ('wakeLock' in navigator) {
        this.wakeLock = await (navigator as any).wakeLock.request('screen');
      }
    } catch (err) {
      console.warn('WakeLock no disponible:', err);
    }
  }

  volver() {
    this.loc.back();
  }
}
