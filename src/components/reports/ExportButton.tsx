import { useState } from 'react';
import { Download, FileText, Sheet } from 'lucide-react';

interface ExportButtonProps {
  onExportPDF: () => void;
  onExportExcel: () => void;
}

export default function ExportButton({ onExportPDF, onExportExcel }: ExportButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-4 py-2.5 rounded-lg font-body text-sm font-medium bg-surface-container-lowest border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
      >
        <Download className="w-4 h-4" />
        Xuất báo cáo
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 bg-surface-container-lowest rounded-xl shadow-[0_8px_30px_rgba(27,28,24,0.1)] border border-outline-variant/20 py-2 w-48 z-50">
            <button
              onClick={() => { onExportPDF(); setOpen(false); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left font-body text-sm text-on-surface hover:bg-surface-container-low/50 transition-colors"
            >
              <FileText className="w-4 h-4 text-error" />
              Xuất PDF
            </button>
            <button
              onClick={() => { onExportExcel(); setOpen(false); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left font-body text-sm text-on-surface hover:bg-surface-container-low/50 transition-colors"
            >
              <Sheet className="w-4 h-4 text-primary" />
              Xuất Excel
            </button>
          </div>
        </>
      )}
    </div>
  );
}
