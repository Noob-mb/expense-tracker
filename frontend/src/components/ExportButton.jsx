import React, { useState, useRef, useEffect } from 'react';
import { Download, FileText, Sheet } from 'lucide-react';
import { exportToCSV, exportToPDF } from '../utils/export';
import { useApp } from '../context/AppContext';

const ExportButton = ({ transactions }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const { summary, currentMonth, currentYear } = useApp();

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleCSV = () => {
    exportToCSV(transactions);
    setOpen(false);
  };

  const handlePDF = () => {
    exportToPDF(transactions, summary, currentMonth, currentYear);
    setOpen(false);
  };

  return (
    <div className="export-wrap" ref={ref}>
      <button className="btn btn-ghost" onClick={() => setOpen(o => !o)}>
        <Download size={15} />
        Export
      </button>

      {open && (
        <div className="export-dropdown">
          <button className="export-option" onClick={handleCSV}>
            <div className="export-icon csv"><Sheet size={15} /></div>
            <div>
              <div className="export-label">Export CSV</div>
              <div className="export-sub">Open in Excel or Google Sheets</div>
            </div>
          </button>
          <button className="export-option" onClick={handlePDF}>
            <div className="export-icon pdf"><FileText size={15} /></div>
            <div>
              <div className="export-label">Export PDF</div>
              <div className="export-sub">Print-ready monthly report</div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

export default ExportButton;
