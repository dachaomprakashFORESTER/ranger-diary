
import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Save, Calendar as CalendarIcon, History } from 'lucide-react';

interface RoutineEditorProps {
  date: Date;
  initialValue: string;
  onSave: (routine: string) => void;
}

const RoutineEditor: React.FC<RoutineEditorProps> = ({ date, initialValue, onSave }) => {
  const [value, setValue] = useState(initialValue);
  const [isSaved, setIsSaved] = useState(true);

  useEffect(() => {
    setValue(initialValue);
    setIsSaved(true);
  }, [initialValue, date]);

  const handleSave = () => {
    onSave(value);
    setIsSaved(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    setIsSaved(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      <div className="p-4 border-b flex items-center justify-between bg-slate-50 rounded-t-xl">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 p-2 rounded-lg text-emerald-700">
            <CalendarIcon size={20} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Selected Date</p>
            <h3 className="text-lg font-bold text-slate-800">{format(date, 'EEEE, MMMM do, yyyy')}</h3>
          </div>
        </div>
        {!isSaved && (
          <span className="text-xs font-medium text-amber-600 animate-pulse bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
            Unsaved Changes
          </span>
        )}
      </div>
      
      <div className="p-4 flex-1 flex flex-col gap-4">
        <div className="flex-1">
          <label className="block text-sm font-semibold text-slate-600 mb-2 flex items-center gap-2">
            <History size={16} /> Daily Routine / Activity Log
          </label>
          <textarea
            className="w-full h-[300px] p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none resize-none text-slate-700 leading-relaxed font-serif text-lg"
            placeholder="Describe your movements, patrolling, inspections, or events for today..."
            value={value}
            onChange={handleChange}
          />
        </div>

        <button
          onClick={handleSave}
          disabled={isSaved}
          className={`
            w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all
            ${isSaved 
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
              : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200'}
          `}
        >
          <Save size={20} /> Save Entry
        </button>
      </div>
    </div>
  );
};

export default RoutineEditor;
