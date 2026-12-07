import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { ClienteFormForm } from '../../../component/cliente-form/cliente-form.form';
import { Cliente } from '../../../services/api/services/api/clientes.service';

@Component({
  selector: 'app-clientes-crear',
  templateUrl: './clientes-crear.page.html',
  styleUrls: ['./clientes-crear.page.scss'],
  imports: [IonContent, ClienteFormForm],
})
export class ClientesCrearPage {
  private router = inject(Router);

  public clienteVacio: Cliente = {
    id_cliente: 0,
    nombre: '',
    username: '',
    email: '',
    telefono: '',
    saldo: 0,
  };

  public handleGuardar(cliente: Cliente) {
    console.log('Crear cliente (todavía no hay API):', cliente);
  }

  public handleCancelar() {
    this.router.navigate(['/admin/clientes']);
  }
}