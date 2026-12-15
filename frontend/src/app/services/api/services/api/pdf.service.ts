import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfDatoCabecera {
  etiqueta: string;
  valor: string | number;
}

export interface PdfTablaOpciones {
  titulo: string;
  subtitulo?: string;
  datosCabecera?: PdfDatoCabecera[];
  columnas: string[];
  filas: (string | number)[][];
  nombreArchivo: string;
  logoUrl?: string;
}

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  private readonly defaultLogoUrl = 'assets/images/logo-pan-comido.png';

  public async generarTablaPdf(opciones: PdfTablaOpciones): Promise<void> {
    const doc = new jsPDF();
    const fechaEmision = new Date().toLocaleString('es-UY');
    const pageWidth = doc.internal.pageSize.getWidth();

    const logoBase64 = await this.cargarImagenBase64(opciones.logoUrl ?? this.defaultLogoUrl);
    if (logoBase64) {
      const logoSize = 22;
      doc.addImage(logoBase64, 'PNG', pageWidth - 14 - logoSize, 10, logoSize, logoSize);
    }

    doc.setFontSize(16);
    doc.setTextColor(20);
    doc.text(opciones.titulo, 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(100);
    const subtitulo = opciones.subtitulo
      ? `${opciones.subtitulo} · Emitido: ${fechaEmision}`
      : `Emitido: ${fechaEmision}`;
    doc.text(subtitulo, 14, 25);

    let currentY = 34;

    if (opciones.datosCabecera && opciones.datosCabecera.length > 0) {
      const filasCabecera = Math.ceil(opciones.datosCabecera.length / 2);
      const altoCaja = filasCabecera * 6 + 6;

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(14, currentY, pageWidth - 28, altoCaja, 2, 2, 'FD');

      doc.setFontSize(9);
      opciones.datosCabecera.forEach((dato, index) => {
        const col = index % 2;
        const fila = Math.floor(index / 2);
        const x = col === 0 ? 18 : 110;
        const y = currentY + 6 + fila * 6;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(51, 65, 85);
        const etiquetaTexto = `${dato.etiqueta}: `;
        doc.text(etiquetaTexto, x, y);

        const anchoEtiqueta = doc.getTextWidth(etiquetaTexto);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(30, 41, 59);
        doc.text(String(dato.valor ?? '-'), x + anchoEtiqueta, y);
      });

      doc.setFont('helvetica', 'normal');
      currentY += altoCaja + 6;
    }

    autoTable(doc, {
      startY: currentY,
      head: [opciones.columnas],
      body: opciones.filas,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [41, 128, 185] },
      didParseCell: (data) => {
        if (data.section !== 'body') return;
        const valor = String(data.cell.raw ?? '').trim().toUpperCase();

        if (valor === 'NO' || valor === 'IMPAGO') {
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fillColor = [254, 226, 226];
          data.cell.styles.fontStyle = 'bold';
        } else if (valor === 'PAGO PARCIAL' || valor === 'PARCIAL') {
          data.cell.styles.textColor = [194, 65, 12];
          data.cell.styles.fillColor = [255, 237, 213];
          data.cell.styles.fontStyle = 'bold';
        } else if (valor === 'PAGADO' || valor === 'PAGO') {
          data.cell.styles.textColor = [21, 128, 61];
          data.cell.styles.fillColor = [220, 252, 231];
          data.cell.styles.fontStyle = 'bold';
        }
      },
      didDrawPage: () => {
        const paginaActual = doc.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(120);
        doc.text(
          `Página ${paginaActual}`,
          pageWidth - 28,
          doc.internal.pageSize.getHeight() - 10,
        );
      },
    });

    doc.save(`${opciones.nombreArchivo}.pdf`);
  }

  private async cargarImagenBase64(url: string): Promise<string | null> {
    try {
      const response = await fetch(url);
      if (!response.ok) return null;
      const blob = await response.blob();
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  }
}