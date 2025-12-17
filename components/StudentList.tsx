
import React, { useState } from 'react';
import { Search, Plus, UserPlus, CheckCircle, FileText, Upload, MapPin, Phone, Trash2, ShieldCheck, X } from 'lucide-react';
import { Student, UserRole, Candidate } from '../types';
import { db } from '../firebase';
import { doc, setDoc, deleteDoc, addDoc, collection } from 'firebase/firestore';

interface StudentListProps {
  students: Student[];
  candidates: Candidate[];
  role: UserRole;
  onUpdateStudents: (students: Student[]) => void;
  onUpdateCandidates: (candidates: Candidate[]) => void;
}

const StudentList: React.FC<StudentListProps> = ({ students, candidates, role }) => {
  const [activeTab, setActiveTab] = useState<'students' | 'candidates'>('students');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCandidateForm, setShowCandidateForm] = useState(false);

  const isSecretary = role === UserRole.SECRETARIA || role === UserRole.PCA;
  const isCoordinator = role === UserRole.COORDENADOR || role === UserRole.PCA;

  const handleApproveCandidate = async (candidate: Candidate) => {
    if (!isCoordinator) return;
    
    // Fix: Adding missing property 'hasPaidEnrollment' required by Student interface
    const newStudent: Student = {
      id: Math.random().toString(36).substr(2, 9),
      name: candidate.name,
      grade: candidate.grade,
      status: 'Ativo',
      tuitionStatus: 'Em dia',
      enrollmentDate: new Date().toISOString(),
      city: candidate.city,
      phone: candidate.phone,
      age: 0,
      gender: 'Outro',
      difficulties: 'Candidato aprovado via sistema.',
      paidTuitionCount: 1,
      hasPaidEnrollment: true
    };

    try {
      await setDoc(doc(db, "students", newStudent.id), newStudent);
      await deleteDoc(doc(db, "candidates", candidate.id));
      alert(`${candidate.name} matriculado com sucesso!`);
    } catch (e) { alert("Erro na aprovação."); }
  };

  const handleCreateCandidate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = Math.random().toString(36).substr(2, 9);
    const traceCode = `MAK-IN-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    const newCandidate: Candidate = {
      id,
      name: formData.get('name') as string,
      grade: formData.get('grade') as string,
      city: formData.get('city') as string,
      phone: formData.get('phone') as string,
      paymentType: 'Inscricao_Mensalidade',
      proofUrl: 'https://via.placeholder.com/600x800?text=Comprovativo+Secretaria',
      uniqueCode: traceCode,
      status: 'Pendente',
      submissionDate: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "candidates", id), newCandidate);
      // Registra a transação financeira automaticamente
      await addDoc(collection(db, "transactions"), {
        description: `Inscrição/Mensalidade: ${newCandidate.name}`,
        amount: 600,
        type: 'Receita',
        date: new Date().toISOString(),
        status: 'Confirmado',
        traceCode,
        recordedBy: 'Secretaria'
      });
      setShowCandidateForm(false);
      alert("Candidato enviado para Coordenação!");
    } catch (e) { alert("Erro ao salvar."); }
  };

  const filteredStudents = students.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredCandidates = candidates.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="flex border-b border-slate-50">
          <button onClick={() => setActiveTab('students')} className={`flex-1 py-5 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'students' ? 'text-brand-primary border-b-4 border-brand-primary bg-slate-50/30' : 'text-slate-400'}`}>Matriculados</button>
          <button onClick={() => setActiveTab('candidates')} className={`flex-1 py-5 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === 'candidates' ? 'text-brand-primary border-b-4 border-brand-primary bg-slate-50/30' : 'text-slate-400'}`}>
            Candidatos (Secretaria)
            {candidates.length > 0 && <span className="ml-2 px-2 py-0.5 bg-brand-primary text-white rounded-full text-[8px]">{candidates.length}</span>}
          </button>
        </div>

        <div className="p-8 flex flex-col lg:flex-row justify-between gap-4">
           <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input type="text" placeholder="Pesquisar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm" />
           </div>
           {isSecretary && activeTab === 'candidates' && (
             <button onClick={() => setShowCandidateForm(true)} className="px-8 py-4 bg-black text-white rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-brand-primary transition-all">
                <UserPlus size={18} /> Novo Candidato
             </button>
           )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-widest">
              <tr>
                <th className="p-6">Nome</th>
                <th className="p-6">Classe/Canal</th>
                <th className="p-6">Status</th>
                <th className="p-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(activeTab === 'students' ? filteredStudents : filteredCandidates).map(item => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center font-black text-xs text-brand-primary uppercase">{item.name.charAt(0)}</div>
                      <span className="text-sm font-bold text-slate-800">{item.name}</span>
                    </div>
                  </td>
                  <td className="p-6 text-xs font-medium text-slate-500">{item.grade}</td>
                  <td className="p-6">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${activeTab === 'students' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                      {activeTab === 'students' ? (item as Student).status : 'Pendente'}
                    </span>
                  </td>
                  <td className="p-6 text-right">
                    {activeTab === 'candidates' && isCoordinator ? (
                      <button onClick={() => handleApproveCandidate(item as Candidate)} className="p-2 bg-emerald-500 text-white rounded-lg hover:bg-black transition-all"><CheckCircle size={16}/></button>
                    ) : (
                      <button className="text-[10px] font-black text-brand-primary uppercase hover:underline">Detalhes</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCandidateForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
           <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-10 relative">
              <button onClick={() => setShowCandidateForm(false)} className="absolute top-6 right-6 text-slate-400"><X/></button>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase mb-6">Cadastro Secretaria</h3>
              <form onSubmit={handleCreateCandidate} className="space-y-4">
                 <input name="name" placeholder="Nome do Candidato" className="w-full p-4 bg-slate-50 rounded-2xl text-sm" required />
                 <input name="grade" placeholder="Classe / Turma" className="w-full p-4 bg-slate-50 rounded-2xl text-sm" required />
                 <input name="phone" placeholder="Contacto Encarregado" className="w-full p-4 bg-slate-50 rounded-2xl text-sm" required />
                 <input name="city" placeholder="Bairro / Cidade" className="w-full p-4 bg-slate-50 rounded-2xl text-sm" required />
                 <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <Upload size={24} className="mx-auto mb-2 text-slate-300" />
                    Carregar Comprovativo (600 MT)
                 </div>
                 <button className="w-full py-5 bg-black text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl">ENVIAR PARA COORDENAÇÃO</button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
