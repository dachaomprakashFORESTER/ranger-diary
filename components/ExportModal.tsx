
import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { X, FileDown, Calendar, FileText } from 'lucide-react';
import { ExportFormat } from '../types';

interface ExportModalProps {
  onClose: () => void;
  onExport: (start: Date, end: Date, format: ExportFormat) => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ onClose, onExport }) => {
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));
  const [formatType, setFormatType] = useState<ExportFormat>('weekly');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onExport(new Date(startDate), new Date(endDate), formatType);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <FileDown size={24} />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Export Tour Diary</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-lg transition">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">From Date</label>
              <input
                type="date"
                required
                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">To Date</label>
              <input
                type="date"
                required
                className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-3">Report Format</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormatType('weekly')}
                className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition-all ${
                  formatType === 'weekly' 
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700' 
                    : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                }`}
              >
                <Calendar size={24} />
                <span className="font-bold text-sm">Weekly</span>
                <span className="text-[10px] text-center">7-day blocks starting Sunday</span>
              </button>
              <button
                type="button"
                onClick={() => setFormatType('fortnightly')}
                className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition-all ${
                  formatType === 'fortnightly' 
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700' 
                    : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'
                }`}
              >
                <FileText size={24} />
                <span className="font-bold text-sm">Fortnightly</span>
                <span className="text-[10px] text-center">1st-15th & 16th-End</span>
              </button>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg text-amber-700 text-xs flex gap-3">
            <div className="shrink-0 font-bold">Note:</div>
            <div>The report will automatically chunk dates according to the selected proforma and generate a single Word document.</div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
          >
            <FileDown size={20} /> Generate & Download DOCX
          </button>
        </form>
      </div>
    </div>
  );
};

export default ExportModal;
