import { Component, inject, resource } from '@angular/core';
import { IonContent, IonHeader, IonTitle } from '@ionic/angular';
import { IonToolbar } from '@ionic/angular/ion-toolbar';

import { ClientesService } from '../../../services/api/services/api/clientes.service';

@Component({
selector: 'app-clientes-listar',
templateUrl: './clientes-listar.page.html',
styleUrls: ['./clientes-listar.page.scss'],
imports: [IonContent, IonHeader, IonTitle, IonToolbar],
})
export class ClientesListarPage {
  private clientesService = inject(ClientesService);

  public clientesResource = resource({
    loader: async () => {
      return await this.clientesService.getAll();
    },
  });
}
