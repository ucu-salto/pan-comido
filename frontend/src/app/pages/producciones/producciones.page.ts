import { Component, resource, inject, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProduccionesService } from '../../services/api/producciones.service';
import { IonContent } from '@ionic/angular';


@Component({
  selector: 'app-producciones',
  templateUrl: './producciones.page.html',
  imports: [IonContent]
})
export class ProduccionesPage {
  private produccionesService = inject(ProduccionesService);
  public produccionesResource = resource({loader: async () => {const producciones = await this.produccionesService.getAll(); console.log({producciones});
  return producciones;
},});
}

  

