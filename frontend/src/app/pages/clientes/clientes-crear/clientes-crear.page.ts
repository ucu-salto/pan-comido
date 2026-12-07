import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { ClienteFormComponent } from '../../../component/cliente-form/cliente-form.form';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-clientes-crear',
  templateUrl: './clientes-crear.page.html',
  styleUrls: ['./clientes-crear.page.scss'],
  imports: [IonContent, ClienteFormComponent],
})
export class ClientesCrearPage {
  private clienteService = inject(ClientesService);
  private router = inject(Router);

  public clienteVacio: Cliente = {
    id_cliente: 0,
    nombre: '',
    username: '',
    email: '',
    telefono: '',
    saldo: 0,
  };

  public async handleGuardar(nuevoCliente: Cliente): Promise<void> {
    await this.clienteService.create(nuevoCliente);
    this.router.navigate(['/admin/clientes']);
  }

  public handleCancelar(): void {
    this.router.navigate(['/admin/clientes']);
  }
}