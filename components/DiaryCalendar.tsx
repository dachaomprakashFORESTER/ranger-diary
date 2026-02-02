
import React, { useRef } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  startOfWeek, 
  endOfWeek, 
  addMonths, 
  subMonths, 
  isToday,
  setMonth,
  setYear,
  getYear,
  getMonth
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { DiaryEntry } from '../types';

interface DiaryCalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  entries: DiaryEntry[];
}

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Generate years from 2000 to 2099
const years = Array.from({ length: 100 }, (_, i) => 2000 + i);

const DiaryCalendar: React.FC<DiaryCalendarProps> = ({ selectedDate, onDateSelect, entries }) => {
  const [viewDate, setViewDate] = React.useState(selectedDate);
  const dateInputRef = useRef<HTMLInputElement>(null);

  const monthStart = startOfMonth(viewDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setViewDate(addMonths(viewDate, 1));
  const prevMonth = () => setViewDate(subMonths(viewDate, 1));

  const hasEntry = (date: Date) => {
    return entries.some(e => e.date === format(date, 'yyyy-MM-dd') && e.routine.trim().length > 0);
  };

  const handleJumpToDate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const date = new Date(e.target.value);
    if (!isNaN(date.getTime())) {
      setViewDate(date);
      onDateSelect(date);
    }
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMonth = parseInt(e.target.value, 10);
    setViewDate(setMonth(viewDate, newMonth));
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newYear = parseInt(e.target.value, 10);
    setViewDate(setYear(viewDate, newYear));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
             <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Calendar Navigation</p>
             <div className="flex items-center gap-2">
                <select 
                  value={getMonth(viewDate)} 
                  onChange={handleMonthChange}
                  className="bg-transparent font-bold text-slate-700 text-lg outline-none cursor-pointer hover:text-emerald-600 transition-colors"
                >
                  {months.map((month, index) => (
                    <option key={month} value={index}>{month}</option>
                  ))}
                </select>
                <select 
                  value={getYear(viewDate)} 
                  onChange={handleYearChange}
                  className="bg-transparent font-bold text-slate-700 text-lg outline-none cursor-pointer hover:text-emerald-600 transition-colors"
                >
                  {years.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
             </div>
          </div>
          <div className="flex items-center gap-1">
            <div className="relative">
              <button 
                onClick={() => dateInputRef.current?.showPicker()}
                className="p-2 hover:bg-emerald-50 text-emerald-600 rounded-lg transition-all border border-transparent hover:border-emerald-100 flex items-center gap-1"
                title="Jump to date"
              >
                <CalendarIcon size={18} />
                <span className="text-xs font-bold hidden sm:inline">Jump</span>
              </button>
              <input
                ref={dateInputRef}
                type="date"
                className="absolute inset-0 opacity-0 w-full pointer-events-none"
                onChange={handleJumpToDate}
                value={format(selectedDate, 'yyyy-MM-dd')}
              />
            </div>
            <div className="w-px h-6 bg-slate-200 mx-1"></div>
            <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-lg transition" title="Previous Month"><ChevronLeft size={20} /></button>
            <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-lg transition" title="Next Month"><ChevronRight size={20} /></button>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-7 text-center border-b bg-slate-50">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="py-2 text-xs font-bold text-slate-500 uppercase tracking-wider">{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 auto-rows-[4rem]">
        {calendarDays.map((day, i) => {
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, monthStart);
          const activeEntry = hasEntry(day);
          
          return (
            <button
              key={i}
              onClick={() => onDateSelect(day)}
              className={`
                relative flex flex-col items-center justify-center p-2 transition-all border-r border-b last:border-r-0
                ${!isCurrentMonth ? 'bg-slate-50 text-slate-400' : 'text-slate-700 hover:bg-emerald-50'}
                ${isSelected ? 'bg-emerald-100 ring-2 ring-inset ring-emerald-500 !text-emerald-900 z-10' : ''}
              `}
            >
              <span className={`text-sm font-semibold ${isToday(day) ? 'bg-emerald-600 text-white w-7 h-7 flex items-center justify-center rounded-full shadow-sm' : ''}`}>
                {format(day, 'd')}
              </span>
              {activeEntry && (
                <div className="absolute bottom-2 w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DiaryCalendar;
