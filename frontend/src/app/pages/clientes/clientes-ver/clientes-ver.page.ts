import { DatePipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
  ],
})
export class ClientesVerPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private clientesService = inject(ClientesService);
  private pedidosService = inject(PedidosService);

  public cliente = signal<Cliente | null>(null);
  public pedidos = signal<Pedido[]>([]);

  constructor() {
    addIcons({ arrowBackOutline, createOutline });
  }

  async ngOnInit() {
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
    this.router.navigate(['/admin/clientes']);
  }
}