import { Component, computed, inject, input, resource } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { ClienteFormForm } from '../../../component/cliente-form/cliente-form.form';
import { Cliente, ClientesService } from '../../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-clientes-editar',
  templateUrl: './clientes-editar.page.html',
  styleUrls: ['./clientes-editar.page.scss'],
  imports: [IonContent, ClienteFormForm],
})
export class ClientesEditarPage {
  public id_cliente = input.required<string>();

  private clienteService = inject(ClientesService);
  private router = inject(Router);

  private clienteVacio: Cliente = {
    id_cliente: 0,
    nombre: '',
    username: '',
    email: '',
    telefono: '',
    saldo: 0,
  };

  private clienteResource = resource({
    params: () => {
      const id = this.id_cliente();
      if (!id) return undefined;
      return { id };
    },
    loader: async ({ params }) => {
      // DATOS DE PRUEBA: luego borrar y escribir `return this.clienteService.getById(params.id);`
      return {
        id_cliente: Number(params.id),
        nombre: 'Ana Pérez',
        username: 'anap',
        email: 'ana@example.com',
        telefono: '099111222',
        saldo: 1500,
      } as Cliente;
    },
  });

  public clienteInicial = computed<Cliente>(() => this.clienteResource.value() ?? this.clienteVacio);

  public handleGuardar(clienteEditado: Cliente) {
    const datos = { ...clienteEditado, id_cliente: Number(this.id_cliente()) };
    console.log('Editar cliente (todavía no hay API):', datos);
  }

  public handleCancelar() {
    this.router.navigate(['/admin/clientes']);
  }
}