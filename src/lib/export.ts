import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

// ============================================================
// PDF Export
// ============================================================
export function exportToPDF(
  data: Record<string, unknown>[],
  columns: { header: string; key: string }[],
  title: string,
  filename?: string
) {
  const doc = new jsPDF({ orientation: 'landscape' });

  // Title
  doc.setFontSize(18);
  doc.setTextColor(44, 52, 46); // --color-on-surface
  doc.text(title, 14, 20);

  // Subtitle with date
  doc.setFontSize(10);
  doc.setTextColor(89, 97, 90); // --color-on-surface-variant
  doc.text(`Xuất ngày: ${new Date().toLocaleDateString('vi-VN')}`, 14, 28);

  // Table
  const headers = columns.map((c) => c.header);
  const rows = data.map((row) => columns.map((c) => String(row[c.key] ?? '')));

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 34,
    styles: {
      fontSize: 9,
      cellPadding: 4,
      textColor: [44, 52, 46],
      lineColor: [171, 180, 172],
    },
    headStyles: {
      fillColor: [56, 105, 72], // --color-primary
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [240, 245, 238], // --color-surface-container-low
    },
  });

  doc.save(filename || `${title.replace(/\s+/g, '_')}.pdf`);
}

// ============================================================
// Excel Export
// ============================================================
export function exportToExcel(
  data: Record<string, unknown>[],
  columns: { header: string; key: string }[],
  filename?: string,
  sheetName?: string
) {
  // Build worksheet data with headers
  const wsData = [
    columns.map((c) => c.header),
    ...data.map((row) => columns.map((c) => row[c.key] ?? '')),
  ];

  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Column widths
  ws['!cols'] = columns.map(() => ({ wch: 20 }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName || 'Data');
  XLSX.writeFile(wb, filename || 'export.xlsx');
}
