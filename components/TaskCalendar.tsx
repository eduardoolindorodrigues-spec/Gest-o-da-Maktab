import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Plus } from 'lucide-react';
import { CalendarTask, UserRole } from '../types';

interface TaskCalendarProps {
  tasks: CalendarTask[];
  onAddTask: (date: string) => void;
  userRole: UserRole;
}

const TaskCalendar: React.FC<TaskCalendarProps> = ({ tasks, onAddTask, userRole }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-24 border border-slate-100 bg-slate-50/30"></div>);
  }

  for (let d = 1; d <= daysInMonth(currentDate.getFullYear(), currentDate.getMonth()); d++) {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayTasks = tasks.filter(t => t.date === dateStr);
    const isPCA = userRole === UserRole.PCA;

    days.push(
      <div key={d} className="h-24 border border-slate-100 p-2 relative group hover:bg-slate-50 transition-colors">
        <span className="text-[10px] font-black text-slate-300">{d}</span>
        <div className="mt-1 space-y-1 overflow-y-auto max-h-[60px] spreadsheet-container">
          {dayTasks.map(t => (
            <div key={t.id} className={`text-[8px] p-1 rounded font-bold uppercase truncate border ${t.priority === 'alta' ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-brand-light border-brand-primary/20 text-brand-primary'}`}>
              {t.title}
            </div>
          ))}
        </div>
        {isPCA && (
          <button 
            onClick={() => onAddTask(dateStr)}
            className="absolute bottom-1 right-1 p-1 bg-black text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Plus size={10} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm mt-10">
      <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
        <div className="flex items-center gap-3">
          <CalIcon className="text-brand-primary" size={20} />
          <h3 className="font-black text-slate-900 uppercase tracking-tighter">{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h3>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="p-2 hover:bg-white rounded-xl"><ChevronLeft size={16}/></button>
          <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="p-2 hover:bg-white rounded-xl"><ChevronRight size={16}/></button>
        </div>
      </div>
      <div className="grid grid-cols-7 text-center border-b border-slate-100">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
          <div key={day} className="py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days}
      </div>
    </div>
  );
};

export default TaskCalendar;