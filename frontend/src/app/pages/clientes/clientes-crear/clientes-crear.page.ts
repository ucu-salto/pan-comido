import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { ClienteFormForm } from '../../../component/cliente-form/cliente-form.form';
import type { Cliente} from '../../../services/api/services/api/clientes.service';
import { ClientesService } from '../../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-clientes-crear',
  templateUrl: './clientes-crear.page.html',
  styleUrls: ['./clientes-crear.page.scss'],
  imports: [IonContent, ClienteFormForm],
})
export class ClientesCrearPage {
  private router = inject(Router);
  private clientesService = inject(ClientesService);

  public clienteVacio: Cliente = {
    id_cliente: 0,
    nombre: '',
    username: '',
    email: '',
    telefono: '',
    saldo: 0,
  };

  public async handleGuardar(cliente: Cliente) {
    await this.clientesService.create(cliente);
    this.router.navigate(['/admin/clientes']);
  }

  public handleCancelar() {
    this.router.navigate(['/admin/clientes']);
  }
}