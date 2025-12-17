import React, { useState, useEffect, useRef } from 'react';
import { Plus, CheckCircle, XCircle, ArrowDownLeft, ArrowUpRight, Clock, FileText, Trash2, ShieldAlert, Wallet, UserPlus, Upload, Eye, X } from 'lucide-react';
import { Transaction, Student, FixedExpense, UserRole } from '../types';
import { db } from '../firebase';
import { collection, onSnapshot, doc, setDoc, addDoc, deleteDoc } from 'firebase/firestore';

interface FinanceModuleProps {
  students: Student[];
  transactions: Transaction[];
  userRole: UserRole;
  userName: string;
}

const FinanceModule: React.FC<FinanceModuleProps> = ({ students, transactions, userRole, userName }) => {
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>([]);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const currentMonth = new Date().toISOString().substring(0, 7);
  // Director Geral tem as mesmas permissões do PCA
  const isPCA = userRole === UserRole.PCA || userRole === UserRole.DIRECTOR_GERAL;

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "fixedExpenses"), (snap) => {
      setFixedExpenses(snap.docs.map(d => ({ id: d.id, ...d.data() } as FixedExpense)));
    });
    return () => unsub();
  }, []);

  const totalMensalidades = transactions
    .filter(t => t.type === 'Receita' && t.category === 'Mensalidade')
    .reduce((acc, curr) => acc + curr.amount, 0);
  
  const totalMatriculas = transactions
    .filter(t => t.type === 'Receita' && t.category === 'Matricula')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRegisterInflow = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isPCA) {
      alert("Apenas PCA ou Director Geral pode registrar entradas financeiras.");
      return;
    }
    const formData = new FormData(e.currentTarget);
    const category = formData.get('category') as 'Mensalidade' | 'Matricula' | 'Outros';
    const studentId = formData.get('studentId') as string;
    const student = students.find(s => s.id === studentId);
    
    let amount = 0;
    if (category === 'Mensalidade') amount = 600;
    else if (category === 'Matricula') amount = 100;
    else amount = Number(formData.get('amount'));

    const traceCode = `MAK-IN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const id = Math.random().toString(36).substr(2, 9);

    const newTransaction: Transaction = {
      id,
      description: `${category}: ${student?.name || 'Vários'}`,
      amount,
      type: 'Receita',
      category,
      date: new Date().toISOString(),
      status: 'Confirmado',
      traceCode,
      recordedBy: userName,
      receiptUrl: selectedImage || undefined
    };

    await setDoc(doc(db, "transactions", id), newTransaction);
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    alert(`Entrada registrada! Código: ${traceCode}`);
    (e.target as HTMLFormElement).reset();
  };

  const handleAddFixedExpense = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isPCA) return;
    const formData = new FormData(e.currentTarget);
    const id = Math.random().toString(36).substr(2, 9);
    
    const newExpense: FixedExpense = {
      id,
      name: formData.get('name') as string,
      value: Number(formData.get('value')),
      isMonthly: formData.get('duration') === 'mensal',
      category: formData.get('category') as any
    };

    await setDoc(doc(db, "fixedExpenses", id), newExpense);
    setShowExpenseForm(false);
  };

  const handlePayExpense = async (expense: FixedExpense, withReceipt: boolean) => {
    if (!isPCA) {
      alert("Permissão negada.");
      return;
    }
    
    if (withReceipt && !selectedImage) {
      alert("Por favor, carregue a imagem do comprovante primeiro.");
      return;
    }

    const traceCode = `MAK-OUT-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const id = Math.random().toString(36).substr(2, 9);

    const newTransaction: Transaction = {
      id,
      description: `Pagamento: ${expense.name}`,
      amount: expense.value,
      type: 'Despesa',
      category: expense.category === 'Salario' ? 'Salario' : 'Outros',
      date: new Date().toISOString(),
      status: 'Confirmado',
      traceCode,
      recordedBy: userName,
      receiptUrl: selectedImage || undefined
    };

    await setDoc(doc(db, "transactions", id), newTransaction);
    
    if (expense.isMonthly) {
      await setDoc(doc(db, "fixedExpenses", expense.id), { ...expense, lastPaidMonth: currentMonth });
    }
    
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    alert(`Pagamento efetuado!`);
  };

  const isPaidThisMonth = (expense: FixedExpense) => {
    if (!expense.isMonthly) return false;
    return expense.lastPaidMonth === currentMonth;
  };

  const getPaymentStatus = (expense: FixedExpense) => {
    if (!isPaidThisMonth(expense)) return 'pending';
    const lastPayment = transactions
      .filter(t => t.type === 'Despesa' && t.description.includes(expense.name))
      .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    
    if (lastPayment?.receiptUrl) return 'checked';
    return 'warning';
  };

  return (
    <div className="space-y-10 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-600 text-white p-8 rounded-[2.5rem] shadow-xl flex justify-between items-center overflow-hidden relative">
           <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">Total Mensalidades (600 MT)</p>
              <h3 className="text-4xl font-black tracking-tighter">{totalMensalidades.toLocaleString()} MT</h3>
           </div>
           <Wallet size={64} className="opacity-10 absolute -right-4 -bottom-4 rotate-12" />
        </div>
        <div className="bg-amber-500 text-white p-8 rounded-[2.5rem] shadow-xl flex justify-between items-center overflow-hidden relative">
           <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-1">Total Matrículas (100 MT)</p>
              <h3 className="text-4xl font-black tracking-tighter">{totalMatriculas.toLocaleString()} MT</h3>
           </div>
           <UserPlus size={64} className="opacity-10 absolute -right-4 -bottom-4 -rotate-12" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-emerald-600">
            <ArrowDownLeft size={24} />
            <h3 className="font-black text-lg uppercase tracking-tight">Registo de Entrada</h3>
          </div>
          
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Carregar Comprovante (Galeria)</label>
             <div className="flex items-center gap-4">
               <button onClick={() => fileInputRef.current?.click()} className="flex-1 py-4 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center hover:bg-white transition-all group">
                 {selectedImage ? (
                   <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs"><CheckCircle size={16}/> Imagem Selecionada</div>
                 ) : (
                   <><Upload size={20} className="text-slate-300 group-hover:text-brand-primary mb-1"/><span className="text-[10px] font-bold text-slate-400">Tocar para Abrir Galeria</span></>
                 )}
               </button>
               {selectedImage && <button onClick={() => setViewingImage(selectedImage)} className="p-4 bg-brand-light text-brand-primary rounded-xl"><Eye size={20}/></button>}
             </div>
             <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>

          <form onSubmit={handleRegisterInflow} className={`space-y-4 ${!isPCA ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="grid grid-cols-2 gap-4">
              <select name="category" required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold appearance-none outline-none">
                <option value="Mensalidade">Mensalidade (600 MT)</option>
                <option value="Matricula">Matrícula (100 MT)</option>
                <option value="Outros">Outros Valores</option>
              </select>
              <select name="studentId" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-xl text-xs appearance-none outline-none">
                <option value="">Pesquisar Aluno...</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name} - {s.grade}</option>)}
              </select>
            </div>
            <button className="w-full py-4 bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-brand-primary transition-all">
              {isPCA ? 'CONFIRMAR ENTRADA' : 'SOMENTE ADMINISTRAÇÃO'}
            </button>
          </form>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3 text-rose-600">
              <ArrowUpRight size={24} />
              <h3 className="font-black text-lg uppercase tracking-tight">Despesas e Professores</h3>
            </div>
            {isPCA && <button onClick={() => setShowExpenseForm(true)} className="p-2 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"><Plus size={16}/></button>}
          </div>
          
          <div className="space-y-3 h-[250px] overflow-y-auto spreadsheet-container pr-2">
            {fixedExpenses.map(expense => {
              const status = getPaymentStatus(expense);
              return (
                <div key={expense.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${status === 'checked' ? 'bg-emerald-100 text-emerald-600' : status === 'warning' ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-400'}`}>
                      {status === 'checked' ? <CheckCircle size={18} /> : status === 'warning' ? <ShieldAlert size={18} /> : <Clock size={18} />}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase">{expense.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold">{expense.value.toLocaleString()} MT • {expense.isMonthly ? 'Mensal' : 'Único'}</p>
                    </div>
                  </div>
                  {status === 'pending' ? (
                    <div className="flex gap-2">
                       {isPCA ? (
                         <><button onClick={() => handlePayExpense(expense, true)} className="px-3 py-2 bg-emerald-500 text-white rounded-xl text-[8px] font-black uppercase hover:bg-black">PAGAR</button>
                           <button onClick={async () => await deleteDoc(doc(db, "fixedExpenses", expense.id))} className="p-2 text-rose-400 hover:text-rose-600"><Trash2 size={14}/></button></>
                       ) : <span className="text-[8px] font-black text-slate-300 uppercase">PENDENTE</span>}
                    </div>
                  ) : <span className={`text-[9px] font-black uppercase ${status === 'checked' ? 'text-emerald-600' : 'text-amber-600'}`}>{status === 'checked' ? 'PAGO ✓' : 'PAGO S/ DOC'}</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Histórico Recente */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-black text-lg uppercase tracking-tight flex items-center gap-3"><FileText className="text-brand-primary" /> Balanço de Transações</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <tr><th className="p-6">Código</th><th className="p-6">Descrição</th><th className="p-6">Valor</th><th className="p-6">Documento</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(t => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-6 font-mono text-[10px] font-bold text-brand-primary">{t.traceCode}</td>
                  <td className="p-6 text-xs font-bold text-slate-700">{t.description}</td>
                  <td className={`p-6 text-xs font-black ${t.type === 'Receita' ? 'text-emerald-600' : 'text-rose-600'}`}>{t.type === 'Receita' ? '+' : '-'} {t.amount} MT</td>
                  <td className="p-6">{t.receiptUrl ? <button onClick={() => setViewingImage(t.receiptUrl || null)} className="text-emerald-600 flex items-center gap-2 font-black text-[9px] uppercase bg-emerald-50 px-3 py-1.5 rounded-lg hover:bg-emerald-100 transition-all"><Eye size={14}/> VISUALIZAR</button> : <span className="text-slate-300 text-[9px] font-black uppercase">SEM DOC</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {viewingImage && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[200] flex items-center justify-center p-6">
           <button onClick={() => setViewingImage(null)} className="absolute top-8 right-8 text-white p-2 hover:bg-white/10 rounded-full transition-all"><X size={32} /></button>
           <div className="max-w-4xl max-h-[80vh] overflow-auto rounded-3xl shadow-2xl border border-white/10"><img src={viewingImage} alt="Comprovante" className="w-full h-auto object-contain" /></div>
        </div>
      )}

      {showExpenseForm && isPCA && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-10 relative shadow-2xl">
            <button onClick={() => setShowExpenseForm(false)} className="absolute top-6 right-6 text-slate-300 hover:text-rose-500 transition-colors"><X size={24}/></button>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter mb-6">Configurar Nova Despesa</h3>
            <form onSubmit={handleAddFixedExpense} className="space-y-4">
              <input name="name" placeholder="Ex: Salário Professor Ahmed" className="w-full p-4 bg-slate-50 rounded-2xl text-xs font-bold outline-none border border-transparent focus:border-brand-primary transition-all" required />
              <input name="value" type="number" placeholder="Valor (MT)" className="w-full p-4 bg-slate-50 rounded-2xl text-xs font-bold outline-none border border-transparent focus:border-brand-primary transition-all" required />
              <div className="grid grid-cols-2 gap-4">
                <select name="category" className="p-4 bg-slate-50 rounded-2xl text-xs font-bold outline-none border border-transparent focus:border-brand-primary appearance-none"><option value="Salario">Salário</option><option value="Operacional">Operacional</option><option value="Outros">Outros</option></select>
                <select name="duration" className="p-4 bg-slate-50 rounded-2xl text-xs font-bold outline-none border border-transparent focus:border-brand-primary appearance-none"><option value="mensal">Mensal</option><option value="unico">Pagamento Único</option></select>
              </div>
              <button className="w-full py-4 bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-brand-primary transition-all active:scale-95">Salvar Configuração</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinanceModule;
