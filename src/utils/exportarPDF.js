import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { hoyISO, fechaCorta } from '../domain/fechas';
import { trazarPalabra } from '../constants/wordmark';

const TINTA = [35, 28, 26];
const SUAVE = [107, 91, 85];
const OXIDO = [149, 72, 42];
const ROSA = [240, 184, 192];
const ROSA_CLARO = [251, 230, 232];
const PAPEL = [251, 247, 244];
const LINEA = [235, 223, 217];

function dibujarWordmark(doc, x, y, anchoMm) {
  const { ancho, trazos } = trazarPalabra();
  const k = anchoMm / ancho;
  doc.setDrawColor(...TINTA);
  doc.setLineWidth(7.5 * k);
  for (const t of trazos) {
    const saltos = t.slice(1).map(([px, py], i) => [(px - t[i][0]) * k, (py - t[i][1]) * k]);
    doc.lines(saltos, x + t[0][0] * k, y + t[0][1] * k);
  }
}

/**
 * Formatea un número como moneda argentina.
 */
function fmt(valor) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(valor) || 0);
}

/**
 * Convierte "2024-03" → "Marzo 2024"
 */
function formatearMes(mesAnio) {
  try {
    const [anio, mes] = mesAnio.split('-');
    const fecha = new Date(Number(anio), Number(mes) - 1, 1);
    return fecha.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
  } catch {
    return mesAnio;
  }
}

/**
 * Genera y descarga el PDF de Ganancias de Kamurina.
 * @param {Object} resumen - resultado de resumenMensual()
 */
export function exportarReportePDFNativo(resumen) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const PAGE_W = doc.internal.pageSize.getWidth();
  const MARGIN = 18;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const fechaGeneracion = new Date().toLocaleDateString('es-AR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  // ── TOTALES GENERALES ──────────────────────────────────────────────
  const meses = Object.entries(resumen).sort(([a], [b]) => b.localeCompare(a));
  const sumar = (clave) => meses.reduce((acc, [, d]) => acc + d[clave], 0);

  // ── ENCABEZADO ────────────────────────────────────────────────────
  doc.setFillColor(...ROSA);
  doc.rect(0, 0, PAGE_W, 3, 'F');
  dibujarWordmark(doc, MARGIN + 0.5, 13, 58);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...SUAVE);
  doc.text('Atelier & Gestión de Confecciones', MARGIN, 25);

  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...TINTA);
  doc.text('REPORTE DE GANANCIAS', PAGE_W - MARGIN, 16, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...SUAVE);
  doc.text(`Generado el ${fechaGeneracion}`, PAGE_W - MARGIN, 21, { align: 'right' });

  doc.setDrawColor(...LINEA);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, 28, PAGE_W - MARGIN, 28);

  // ── RESUMEN GENERAL (KPIs) ────────────────────────────────────────
  let cursorY = 36;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...OXIDO);
  doc.text('RESUMEN GENERAL', MARGIN, cursorY);

  cursorY += 5;

  const kpiW = CONTENT_W / 4;
  const kpis = [
    { label: 'Cobrado', value: fmt(sumar('cobrado')) },
    { label: 'Contratado', value: fmt(sumar('contratado')) },
    { label: 'Saldo por cobrar', value: fmt(sumar('saldo')) },
    { label: 'Ganancia', value: fmt(sumar('ganancia')) },
  ];

  kpis.forEach((kpi, i) => {
    const x = MARGIN + kpiW * i;
    doc.setFillColor(...PAPEL);
    doc.setDrawColor(...LINEA);
    doc.setLineWidth(0.2);
    doc.roundedRect(x, cursorY, kpiW - 3, 18, 2, 2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...SUAVE);
    doc.text(kpi.label.toUpperCase(), x + (kpiW - 3) / 2, cursorY + 6, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...TINTA);
    doc.text(kpi.value, x + (kpiW - 3) / 2, cursorY + 14, { align: 'center' });
  });

  cursorY += 26;

  // ── DETALLE POR MES ───────────────────────────────────────────────
  for (const [mesAnio, datos] of meses) {
    const espacioRestante = doc.internal.pageSize.getHeight() - cursorY - 20;
    if (espacioRestante < 40) {
      doc.addPage();
      cursorY = 20;
    }

    // Header del mes
    doc.setFillColor(...ROSA_CLARO);
    doc.rect(MARGIN, cursorY, CONTENT_W, 8, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...TINTA);
    doc.text(formatearMes(mesAnio).toUpperCase(), MARGIN + 4, cursorY + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(
      `Cobrado: ${fmt(datos.cobrado)}  |  Contratado: ${fmt(datos.contratado)}  |  Ganancia: ${fmt(datos.ganancia)}`,
      PAGE_W - MARGIN - 4,
      cursorY + 5.5,
      { align: 'right' }
    );

    cursorY += 8;

    // Tabla de pedidos del mes
    const filas = datos.items.map((i) => [
      i.tipo === 'arreglo' ? 'Arreglo' : i.numero,
      i.cliente || '-',
      i.prenda || '-',
      i.rechazado ? 'Rechazado' : i.sinPagoRegistrado ? 'Sin pago' : (i.pagado ? 'Pagado' : 'Pendiente'),
      i.createdAt ? fechaCorta(hoyISO(new Date(i.createdAt))) : '-',
      fmt(i.precio),
      fmt(i.gastos),
      fmt(i.cobrado),
    ]);

    autoTable(doc, {
      startY: cursorY,
      margin: { left: MARGIN, right: MARGIN },
      head: [['Número', 'Cliente', 'Detalle', 'Estado', 'Alta', 'Precio', 'Gastos', 'Cobrado']],
      body: filas,
      theme: 'plain',
      styles: {
        font: 'helvetica',
        fontSize: 7.5,
        textColor: TINTA,
        cellPadding: { top: 2.5, bottom: 2.5, left: 1.5, right: 1.5 },
        lineColor: LINEA,
        lineWidth: 0.15,
      },
      headStyles: {
        fillColor: PAPEL,
        textColor: OXIDO,
        fontStyle: 'bold',
        fontSize: 7,
      },
      alternateRowStyles: {
        fillColor: [253, 251, 250],
      },
      columnStyles: {
        0: { cellWidth: 28, fontStyle: 'bold' },
        1: { cellWidth: 26 },
        2: { cellWidth: 'auto' },
        3: { cellWidth: 17, halign: 'center' },
        4: { cellWidth: 17, halign: 'center' },
        5: { cellWidth: 18, halign: 'right' },
        6: { cellWidth: 16, halign: 'right' },
        7: { cellWidth: 18, halign: 'right', fontStyle: 'bold' },
      },
      didParseCell(data) {
        if (data.column.index === 0 && typeof data.cell.raw === 'string' && data.cell.raw === 'Arreglo') {
          data.cell.styles.textColor = OXIDO;
        }
        if (data.column.index === 3 && data.cell.raw === 'Pagado') {
          data.cell.styles.textColor = TINTA;
          data.cell.styles.fontStyle = 'bold';
        }
        if (data.column.index === 3 && data.cell.raw === 'Pendiente') {
          data.cell.styles.textColor = SUAVE;
        }
      },
    });

    cursorY = doc.lastAutoTable.finalY + 10;
  }

  // ── PIE DE PAGINA ─────────────────────────────────────────────────
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const h = doc.internal.pageSize.getHeight();

    doc.setDrawColor(...LINEA);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, h - 12, PAGE_W - MARGIN, h - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(...SUAVE);
    doc.text('Kamurina — Reporte de Ganancias (Uso interno)', MARGIN, h - 7);
    doc.text(`Pag. ${i} / ${totalPages}`, PAGE_W - MARGIN, h - 7, { align: 'right' });

    doc.setFillColor(...ROSA);
    doc.rect(0, h - 2, PAGE_W, 2, 'F');
  }

  // ── DESCARGA ──────────────────────────────────────────────────────
  const nombreArchivo = `Kamurina_Ganancias_${hoyISO()}.pdf`;
  doc.save(nombreArchivo);
}
