import { Component, OnInit, computed, inject, input, resource } from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonInput,
  IonItem,
} from '@ionic/angular';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-clientes-editar',
  templateUrl: './clientes-editar.page.html',
  styleUrls: ['./clientes-editar.page.scss'],
  imports: [IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonInput, IonButton],
})
export class ClientesEditarPage implements OnInit {
  public id_cliente = input.required<string>();

  private clienteService = inject(ClientesService);

  private clienteResource = resource({
    params: () => {
      const id = this.id_cliente();
      if (!id) return undefined;
      return { id };
    },
    loader: async ({ params }) => {
      return this.clienteService.getById(params.id);
    },
  });

  public cliente = computed<Cliente | null>(() => {
    const c = this.clienteResource.value();
    if (!c) return null;
    return c;
  });

  constructor() {}

  ngOnInit() {}
}