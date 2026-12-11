import { Location } from '@angular/common';
import { Component, computed, inject, input, resource } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { ClienteFormComponent } from '../../../component/cliente-form/cliente-form.form';
import { NOTIFICATION_TYPES } from '../../../models/notifications';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';
import { ErrorService } from '../../../services/notification/error.service';

@Component({
  selector: 'app-clientes-editar',
  templateUrl: './clientes-editar.page.html',
  styleUrls: ['./clientes-editar.page.scss'],
  imports: [IonContent, ClienteFormComponent],
})
export class ClientesEditarPage {
  public id_cliente = input.required<string>();

  private clienteService = inject(ClientesService);
  private errorService = inject(ErrorService);
  private location = inject(Location);

  private clienteVacio: Cliente = {
    id_cliente: 0,
    nombre: '',
    username: '',
    email: '',
    telefono: '',
    saldo: 0,
    ultimo_pedido: null,
    ultimo_pago: null,
  };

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

  public clienteInicial = computed<Cliente>(() => this.clienteResource.value() ?? this.clienteVacio);

  public async handleGuardar(clienteEditado: Cliente): Promise<void> {
    try {
      await this.clienteService.update(this.id_cliente(), clienteEditado);
      this.errorService.addNotification(
        NOTIFICATION_TYPES.INFO,
        'Cliente actualizado correctamente',
      );
      this.location.back();
    } catch (error) {
      this.errorService.addErrorFromError(error as Error);
    }
  }

  public handleCancelar(): void {
    this.location.back();
  }
}