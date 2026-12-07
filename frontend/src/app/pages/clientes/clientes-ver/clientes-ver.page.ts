import type { OnInit} from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
} from '@ionic/angular';

import type { Cliente} from '../../../services/api/services/api/clientes.service';
import { ClientesService } from '../../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-clientes-ver',
  templateUrl: './clientes-ver.page.html',
  styleUrls: ['./clientes-ver.page.scss'],
  imports: [
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
  ],
})
export class ClientesVerPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private clientesService = inject(ClientesService);

  public cliente = signal<Cliente | null>(null);

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id_cliente');
    if (id) {
      const data = await this.clientesService.getById(id);
      this.cliente.set(data);
    }
  }

  public volver() {
    this.router.navigate(['/admin/clientes']);
  }
}