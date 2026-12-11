import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfTablaOpciones {
  titulo: string;
  subtitulo?: string;
  columnas: string[];
  filas: (string | number)[][];
  nombreArchivo: string;
}

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  public generarTablaPdf(opciones: PdfTablaOpciones): void {
    const doc = new jsPDF();
    const fechaEmision = new Date().toLocaleString('es-UY');

    doc.setFontSize(16);
    doc.setTextColor(20);
    doc.text(opciones.titulo, 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(100);
    const subtitulo = opciones.subtitulo
      ? `${opciones.subtitulo} · Emitido: ${fechaEmision}`
      : `Emitido: ${fechaEmision}`;
    doc.text(subtitulo, 14, 25);

    autoTable(doc, {
      startY: 32,
      head: [opciones.columnas],
      body: opciones.filas,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [41, 128, 185] },
      didDrawPage: () => {
        const paginaActual = doc.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(120);
        doc.text(
          `Página ${paginaActual}`,
          doc.internal.pageSize.getWidth() - 28,
          doc.internal.pageSize.getHeight() - 10,
        );
      },
    });

    doc.save(`${opciones.nombreArchivo}.pdf`);
  }
}