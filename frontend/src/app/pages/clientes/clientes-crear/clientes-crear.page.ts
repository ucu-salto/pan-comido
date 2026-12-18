import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, IonContent } from '@ionic/angular';
import { ClienteFormComponent } from '../../../component/cliente-form/cliente-form.form';
import { NOTIFICATION_TYPES } from '../../../models/notifications';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';
import { ErrorService } from '../../../services/notification/error.service';

@Component({
  selector: 'app-clientes-crear',
  templateUrl: './clientes-crear.page.html',
  styleUrls: ['./clientes-crear.page.scss'],
  imports: [IonContent, ClienteFormComponent],
})
export class ClientesCrearPage {
  private clienteService = inject(ClientesService);
  private errorService = inject(ErrorService);
  private router = inject(Router);
  private alertController = inject(AlertController);
  private location = inject(Location);

  public clienteVacio: Cliente = {
    id_cliente: 0,
    nombre: '',
    username: '',
    email: '',
    telefono: '',
    saldo: 0,
    ultimo_pedido: null,
    ultimo_pago: null,
  };

  public async handleGuardar(nuevoCliente: Cliente & { password?: string }): Promise<void> {
    try {
      await this.clienteService.create({ ...nuevoCliente, password: nuevoCliente.password ?? '' });
      const alert = await this.alertController.create({
        header: 'Cliente creado',
        message: 'El cliente ya puede ingresar con la contraseña que elegiste.',
        buttons: ['Entendido'],
      });
      await alert.present();
      await alert.onDidDismiss();
      // this.router.navigate(['/admin/clientes']);
      this.location.back();
    } catch (error) {
      this.errorService.addErrorFromError(error as Error);
    }
  }

  public handleCancelar(): void {
    this.location.back();
  }
}
