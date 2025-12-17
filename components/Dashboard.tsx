import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Wallet, TrendingUp, Sparkles, ArrowDownLeft, ArrowUpRight, Calendar as CalIcon } from 'lucide-react';
import { Student, Transaction, CalendarTask, UserRole } from '../types';
import { getSchoolInsights } from '../services/geminiService';
import TaskCalendar from './TaskCalendar';

interface DashboardProps {
  students: Student[];
  transactions: Transaction[];
  tasks: CalendarTask[];
  userRole: UserRole;
  onAddTask: (date: string) => void;
}

const BRAND_COLORS = ['#BC0054', '#10b981', '#f59e0b', '#ef4444'];

const Dashboard: React.FC<DashboardProps> = ({ students, transactions, tasks, userRole, onAddTask }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'Ativo').length;
  
  // Totais segregados
  const totalMensalidade = transactions
    .filter(t => t.type === 'Receita' && t.category === 'Mensalidade')
    .reduce((acc, curr) => acc + curr.amount, 0);
  
  const totalMatricula = transactions
    .filter(t => t.type === 'Receita' && t.category === 'Matricula')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalRevenue = totalMensalidade + totalMatricula + transactions
    .filter(t => t.type === 'Receita' && t.category === 'Outros')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'Despesa')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const statusData = [
    { name: 'Em dia', value: students.filter(s => s.tuitionStatus === 'Em dia').length },
    { name: 'Pendente', value: students.filter(s => s.tuitionStatus === 'Pendente').length },
    { name: 'Atrasado', value: students.filter(s => s.tuitionStatus === 'Atrasado').length },
  ];

  const handleGenerateInsight = async () => {
    setLoadingAi(true);
    const result = await getSchoolInsights(students, transactions);
    setInsight(result);
    setLoadingAi(false);
  };

  const KPICard = ({ title, value, sub, icon: Icon, colorClass, bgClass }: any) => (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-lg transition-all group">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{title}</p>
          <h3 className="text-2xl font-black text-slate-900 tracking-tighter">{value}</h3>
          <p className={`text-[10px] font-black uppercase mt-2 ${colorClass}`}>{sub}</p>
        </div>
        <div className={`p-3 rounded-xl transition-transform group-hover:scale-110 ${bgClass} ${colorClass}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Visão Académica e Financeira</h2>
          <p className="text-sm text-slate-400 font-medium italic">Gestão Maktab em Meticais (MT)</p>
        </div>
        <button 
          onClick={handleGenerateInsight}
          disabled={loadingAi}
          className="flex items-center gap-3 px-6 py-3 bg-brand-primary text-white rounded-xl font-black hover:bg-black transition-all shadow-lg shadow-brand-primary/20 text-[10px] tracking-widest uppercase"
        >
          {loadingAi ? 'Analisando...' : 'Pedir Insight IA'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Total Matriculados" value={activeStudents} sub="Alunos Ativos" icon={Users} colorClass="text-brand-primary" bgClass="bg-brand-light" />
        <KPICard title="Total Mensalidades" value={`${totalMensalidade.toLocaleString()} MT`} sub="600 MT / Unidade" icon={Wallet} colorClass="text-emerald-600" bgClass="bg-emerald-50" />
        <KPICard title="Total Matrículas" value={`${totalMatricula.toLocaleString()} MT`} sub="100 MT / Unidade" icon={TrendingUp} colorClass="text-amber-600" bgClass="bg-amber-50" />
        <KPICard title="Saldo Atual" value={`${(totalRevenue - totalExpenses).toLocaleString()} MT`} sub="Caixa Líquido" icon={ArrowDownLeft} colorClass="text-slate-900" bgClass="bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <h3 className="font-black text-[10px] text-slate-400 mb-6 uppercase tracking-[0.2em] flex items-center gap-2">
            <CalIcon size={14} /> Agenda de Tarefas do PCA
          </h3>
          <TaskCalendar tasks={tasks} onAddTask={onAddTask} userRole={userRole} />
        </div>
        
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <h3 className="font-black text-[10px] text-slate-400 mb-8 uppercase tracking-[0.2em]">Saúde de Pagamentos</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value">
                {statusData.map((_, index) => <Cell key={`cell-${index}`} fill={BRAND_COLORS[index % BRAND_COLORS.length]} stroke="none" />)}
              </Pie>
              <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-6 space-y-2">
            {statusData.map((d, i) => (
              <div key={d.name} className="flex justify-between items-center text-xs font-bold">
                <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{backgroundColor: BRAND_COLORS[i]}}></span> {d.name}</span>
                <span className="text-slate-400">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;