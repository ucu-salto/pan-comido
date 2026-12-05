import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { PagoFormForm } from '../../../component/pago-form/pago-form.form';
import { PagoInput } from '../../../services/api/services/api/pagos.service';

@Component({
  selector: 'app-pagos-crear',
  templateUrl: './pagos-crear.page.html',
  styleUrls: ['./pagos-crear.page.scss'],
  imports: [IonContent, PagoFormForm],
})
export class PagosCrearPage {
  public id_pedido = input.required<string>();

  private router = inject(Router);

  public pagoVacio: PagoInput = {
    importe: 0,
    metodo_pago: 'EFECTIVO',
    id_usuario: 1,
  };

  public handleGuardar(pago: PagoInput) {
    console.log('Registrar pago (todavía sin conectar):', this.id_pedido(), pago);
  }

  public handleCancelar() {
    this.router.navigate(['/admin/pagos', this.id_pedido()]);
  }
}