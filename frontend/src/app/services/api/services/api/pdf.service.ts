import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfDatoCabecera {
  etiqueta: string;
  valor: string | number;
}

export interface PdfSeccionTabla {
  titulo?: string;
  columnas: string[];
  filas: (string | number)[][];
  mensajeVacio?: string;
}

export interface PdfTablaOpciones {
  titulo: string;
  subtitulo?: string;
  datosCabecera?: PdfDatoCabecera[];
  notas?: string | null;
  tituloTabla?: string;
  columnas: string[];
  filas: (string | number)[][];
  mensajeVacio?: string;
  tablasAdicionales?: PdfSeccionTabla[];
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
    const pageHeight = doc.internal.pageSize.getHeight();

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
      currentY = this.dibujarCabecera(doc, opciones.datosCabecera, currentY, pageWidth);
    }

    if (opciones.notas && opciones.notas.trim()) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      const lineasNotas = doc.splitTextToSize(opciones.notas.trim(), pageWidth - 36) as string[];
      const altoNotas = lineasNotas.length * 4.5 + 8;

      if (currentY + altoNotas > pageHeight - 20) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(14, currentY, pageWidth - 28, altoNotas, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(51, 65, 85);
      doc.text('Notas:', 18, currentY + 5.5);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      lineasNotas.forEach((linea, idx) => {
        doc.text(linea, 18, currentY + 10 + idx * 4.5);
      });

      currentY += altoNotas + 6;
    }

    // Tabla principal
    currentY = this.dibujarSeccionTabla(
      doc,
      {
        titulo: opciones.tituloTabla,
        columnas: opciones.columnas,
        filas: opciones.filas,
        mensajeVacio: opciones.mensajeVacio,
      },
      currentY,
      pageHeight,
    );

    // Tablas adicionales (por ejemplo: pagos asociados)
    if (opciones.tablasAdicionales && opciones.tablasAdicionales.length > 0) {
      for (const seccion of opciones.tablasAdicionales) {
        currentY = this.dibujarSeccionTabla(doc, seccion, currentY, pageHeight);
      }
    }

    // Numeración de páginas al final (evita superposición cuando hay varias tablas en la misma hoja)
    const totalPaginas = doc.getNumberOfPages();
    for (let i = 1; i <= totalPaginas; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(120);
      doc.text(`Página ${i} de ${totalPaginas}`, pageWidth - 32, pageHeight - 10);
    }

    doc.save(`${opciones.nombreArchivo}.pdf`);
  }

  private dibujarCabecera(
    doc: jsPDF,
    datos: PdfDatoCabecera[],
    startY: number,
    pageWidth: number,
  ): number {
    doc.setFontSize(9);

    const medirItem = (dato: PdfDatoCabecera, maxAncho: number) => {
      doc.setFont('helvetica', 'bold');
      const etiquetaTexto = `${dato.etiqueta}: `;
      const anchoEtiqueta = doc.getTextWidth(etiquetaTexto);

      doc.setFont('helvetica', 'normal');
      const anchoDisponible = Math.max(20, maxAncho - anchoEtiqueta);
      const lineas = doc.splitTextToSize(String(dato.valor ?? '-'), anchoDisponible) as string[];

      return { etiquetaTexto, anchoEtiqueta, lineas };
    };

    const filas: {
      izq: ReturnType<typeof medirItem>;
      der?: ReturnType<typeof medirItem>;
      alto: number;
    }[] = [];

    for (let i = 0; i < datos.length; i += 2) {
      const izq = medirItem(datos[i], 88);
      const der = datos[i + 1] ? medirItem(datos[i + 1], pageWidth - 110 - 18) : undefined;
      const maxLineas = Math.max(izq.lineas.length, der?.lineas.length ?? 0);
      filas.push({ izq, der, alto: maxLineas * 4.5 + 1.5 });
    }

    const altoCaja = filas.reduce((acc, f) => acc + f.alto, 0) + 7;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, startY, pageWidth - 28, altoCaja, 2, 2, 'FD');

    let y = startY + 6;
    for (const fila of filas) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(51, 65, 85);
      doc.text(fila.izq.etiquetaTexto, 18, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      fila.izq.lineas.forEach((linea, idx) => {
        doc.text(linea, 18 + fila.izq.anchoEtiqueta, y + idx * 4.5);
      });

      if (fila.der) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(51, 65, 85);
        doc.text(fila.der.etiquetaTexto, 110, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(30, 41, 59);
        fila.der.lineas.forEach((linea, idx) => {
          doc.text(linea, 110 + fila.der!.anchoEtiqueta, y + idx * 4.5);
        });
      }

      y += fila.alto;
    }

    return startY + altoCaja + 6;
  }

  private dibujarSeccionTabla(
    doc: jsPDF,
    seccion: PdfSeccionTabla,
    startY: number,
    pageHeight: number,
  ): number {
    let currentY = startY;

    if (currentY > pageHeight - 35) {
      doc.addPage();
      currentY = 20;
    }

    if (seccion.titulo) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(30, 41, 59);
      doc.text(seccion.titulo, 14, currentY);
      doc.setFont('helvetica', 'normal');
      currentY += 4;
    }

    if (seccion.filas.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(seccion.mensajeVacio ?? 'Sin registros para mostrar.', 14, currentY + 4);
      doc.setFont('helvetica', 'normal');
      return currentY + 12;
    }

    autoTable(doc, {
      startY: currentY,
      head: [seccion.columnas],
      body: seccion.filas,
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
    });

    const finalY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      currentY + 10;
    return finalY + 8;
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