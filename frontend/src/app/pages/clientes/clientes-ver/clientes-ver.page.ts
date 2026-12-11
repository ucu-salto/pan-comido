import { DatePipe, Location } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { ViewWillEnter } from '@ionic/angular';
import {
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
import { arrowBackOutline, createOutline } from 'ionicons/icons';

import { PdfFormComponent } from '../../../component/pdf-form/pdf-form.form';
import type { Pedido } from '../../../models/pedidos-models';
import { PedidosService } from '../../../services/api/pedidos.service';
import type { Cliente } from '../../../services/api/services/api/clientes.service';
import { ClientesService } from '../../../services/api/services/api/clientes.service';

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

  public cliente = signal<Cliente | null>(null);
  public pedidos = signal<Pedido[]>([]);

  public filasPedidosPdf = computed<(string | number)[][]>(() =>
    this.pedidos().map((p) => [
      `#${p.id_pedido}`,
      p.estado,
      `$${p.importe}`,
      p.fecha_creacion ? new Date(p.fecha_creacion).toLocaleDateString('es-UY') : '-',
      p.fecha_entrega ? new Date(p.fecha_entrega).toLocaleDateString('es-UY') : '-',
    ]),
  );

  constructor() {
    addIcons({ arrowBackOutline, createOutline });
  }

  async ionViewWillEnter() {
    const id = this.route.snapshot.paramMap.get('id_cliente');
    if (id) {
      const data = await this.clientesService.getById(id);
      this.cliente.set(data);

      try {
        const todosLosPedidos = await this.pedidosService.getAll();
        this.pedidos.set(
          todosLosPedidos.filter((p) => Number(p.id_cliente) === Number(id)),
        );
      } catch {
        this.pedidos.set([]);
      }
    }
  }

  public volver() {
    this.location.back();
  }
}