import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';
import { PagoFormComponent } from '../../../component/pago-form/pago-form.form';
import { PagoInput, PagosService } from '../../../services/api/services/api/pagos.service';

@Component({
  selector: 'app-pagos-crear',
  templateUrl: './pagos-crear.page.html',
  styleUrls: ['./pagos-crear.page.scss'],
  imports: [IonContent, PagoFormComponent],
})
export class PagosCrearPage {
  public id_pedido = input.required<string>();

  private router = inject(Router);
  private pagosService = inject(PagosService);

  public pagoVacio: PagoInput = {
    importe: 0,
    metodo_pago: 'EFECTIVO',
    id_usuario: 1,
  };

  public async handleGuardar(pago: PagoInput): Promise<void> {
    await this.pagosService.create(this.id_pedido(), pago);
    this.router.navigate(['/admin/pagos', this.id_pedido()]);
  }

  public handleCancelar(): void {
    this.router.navigate(['/admin/pagos', this.id_pedido()]);
  }
}