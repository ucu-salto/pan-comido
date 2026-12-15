import { Component, inject, input } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { documentTextOutline } from 'ionicons/icons';
import { PdfDatoCabecera, PdfService } from '../../services/api/services/api/pdf.service';

@Component({
  selector: 'app-pdf-form',
  imports: [IonButton, IonIcon],
  template: `
    <ion-button
      size="small"
      color="secondary"
      [disabled]="filas().length === 0"
      (click)="exportar()"
    >
      <ion-icon slot="start" name="document-text-outline"></ion-icon>
      {{ textoBoton() }}
    </ion-button>
  `,
})
export class PdfFormComponent {
  public titulo = input.required<string>();
  public subtitulo = input<string>();
  public datosCabecera = input<PdfDatoCabecera[]>([]);
  public columnas = input.required<string[]>();
  public filas = input.required<(string | number)[][]>();
  public nombreArchivo = input<string>('reporte');
  public textoBoton = input<string>('Exportar PDF');

  private pdfService = inject(PdfService);

  constructor() {
    addIcons({ documentTextOutline });
  }

  public async exportar(): Promise<void> {
    await this.pdfService.generarTablaPdf({
      titulo: this.titulo(),
      subtitulo: this.subtitulo(),
      datosCabecera: this.datosCabecera(),
      columnas: this.columnas(),
      filas: this.filas(),
      nombreArchivo: this.nombreArchivo(),
    });
  }
}