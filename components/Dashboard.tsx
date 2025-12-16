import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, DollarSign, AlertCircle, TrendingUp, Sparkles } from 'lucide-react';
import { Student, Transaction } from '../types';
import { getSchoolInsights } from '../services/geminiService';

interface DashboardProps {
  students: Student[];
  transactions: Transaction[];
}

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#cbd5e1'];

const Dashboard: React.FC<DashboardProps> = ({ students, transactions }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Metrics
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'Ativo').length;
  const pendingTuition = students.filter(s => s.tuitionStatus !== 'Em dia').length;
  
  const totalRevenue = transactions
    .filter(t => t.type === 'Receita' && t.status === 'Confirmado')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'Despesa' && t.status === 'Confirmado')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Chart Data Preparation
  const statusData = [
    { name: 'Em dia', value: students.filter(s => s.tuitionStatus === 'Em dia').length },
    { name: 'Pendente', value: students.filter(s => s.tuitionStatus === 'Pendente').length },
    { name: 'Atrasado', value: students.filter(s => s.tuitionStatus === 'Atrasado').length },
  ];

  const financialData = [
    { name: 'Receitas', amount: totalRevenue },
    { name: 'Despesas', amount: totalExpenses },
  ];

  const handleGenerateInsight = async () => {
    setLoadingAi(true);
    const result = await getSchoolInsights(students, transactions);
    setInsight(result);
    setLoadingAi(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Visão Geral</h2>
        <button 
          onClick={handleGenerateInsight}
          disabled={loadingAi}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-70"
        >
          {loadingAi ? (
            <span className="animate-spin">⌛</span>
          ) : (
            <Sparkles size={18} />
          )}
          {loadingAi ? 'Analisando...' : 'Insights IA'}
        </button>
      </div>

      {insight && (
        <div className="bg-white border-l-4 border-violet-500 p-6 rounded-lg shadow-sm">
          <h3 className="font-semibold text-violet-800 mb-2 flex items-center gap-2">
            <Sparkles size={16} /> Análise Inteligente EduGestão
          </h3>
          <div className="prose prose-sm text-slate-600 max-w-none">
             <div dangerouslySetInnerHTML={{ __html: insight.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Alunos</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{totalStudents}</h3>
              <p className="text-xs text-emerald-600 mt-1">{activeStudents} Ativos</p>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Users size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Receita Mensal</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">R$ {totalRevenue.toLocaleString('pt-BR')}</h3>
              <p className="text-xs text-slate-400 mt-1">Atualizado hoje</p>
            </div>
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <DollarSign size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Pendências</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{pendingTuition}</h3>
              <p className="text-xs text-amber-600 mt-1">Alunos com débitos</p>
            </div>
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <AlertCircle size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Lucro Líquido</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">R$ {(totalRevenue - totalExpenses).toLocaleString('pt-BR')}</h3>
              <p className="text-xs text-slate-400 mt-1">Margem atual</p>
            </div>
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <TrendingUp size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80">
          <h3 className="font-semibold text-slate-700 mb-4">Status Financeiro dos Alunos</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-slate-400 font-medium">
                Status
              </text>
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-80">
          <h3 className="font-semibold text-slate-700 mb-4">Receitas vs Despesas</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={financialData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={80} />
              <Tooltip cursor={{fill: 'transparent'}} />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={40}>
                 {financialData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.name === 'Receitas' ? '#10b981' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;