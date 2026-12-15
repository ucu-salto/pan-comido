import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { IonContent, IonCard, IonCardContent, IonBadge, IonIcon, IonButton } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { warningOutline } from 'ionicons/icons';
import { ProduccionesService } from '../../../services/api/producciones.service';
import { ProduccionPedidosService } from '../../../services/api/produccion-pedido.service';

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

  totalesProductos = signal<{ nombre: string; cantidad: number; horneado: boolean }[]>([]);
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
      const todas = await this.produccionesService.getAll();

      const ahora = new Date();
      const hoyStr = new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000)
        .toISOString()
        .split('T')[0];

      const prodHoy = todas.filter((p) => {
        if (!p.fecha) return false;
        return new Date(p.fecha).toISOString().split('T')[0] === hoyStr;
      });

      const mapaTotales = new Map<string, number>();
      for (const prod of prodHoy) {
        const items = await this.produccionPedidosService.getPedidosProductos(prod.id_produccion);
        for (const item of items) {
          const actual = mapaTotales.get(item.nombre_producto) ?? 0;
          mapaTotales.set(item.nombre_producto, actual + Number(item.cantidad));
        }
      }

      const horneados = this.produccionesService.getProductosHorneadosHoy();
      const lista = Array.from(mapaTotales.entries()).map(([nombre, cantidad]) => ({
        nombre,
        cantidad,
        horneado: horneados.has(nombre),
      }));

      this.totalesProductos.set(lista);
      this.sinConexion.set(false);
      this.ultimaActualizacion.set(new Date());
    } catch (error) {
      this.sinConexion.set(true);
    }
  }

  marcarHorneado(prod: { nombre: string; cantidad: number; horneado: boolean }) {
    this.produccionesService.marcarProductoHorneado(prod.nombre);
    this.totalesProductos.update((lista) =>
      lista.map((p) => (p.nombre === prod.nombre ? { ...p, horneado: true } : p))
    );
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

