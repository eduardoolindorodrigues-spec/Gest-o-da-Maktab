import React, { useState } from 'react';
import { Search, Plus, Filter, X, User as UserIcon, Calendar, MapPin, Phone, CreditCard, AlertTriangle, FileText, Upload, CheckCircle, FileCheck, ClipboardList } from 'lucide-react';
import { Student, UserRole, Candidate } from '../types';
import { db } from '../firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';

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
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showCandidateForm, setShowCandidateForm] = useState(false);
  
  // Filtros
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.grade.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCandidates = candidates.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) && c.status === 'Pendente'
  );

  // Permissões
  const isSecretary = role === UserRole.SECRETARIA || role === UserRole.PCA;
  const isCoordinator = role === UserRole.COORDENADOR || role === UserRole.PCA;

  // Helpers de Estilo
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ativo': return 'bg-emerald-100 text-emerald-700';
      case 'Inativo': return 'bg-slate-100 text-slate-600';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTuitionColor = (status: string) => {
    switch (status) {
      case 'Em dia': return 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20';
      case 'Pendente': return 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20';
      case 'Atrasado': return 'bg-red-50 text-red-700 ring-1 ring-red-600/20';
      default: return 'bg-gray-50 text-gray-700';
    }
  };

  // Actions
  const handleCreateCandidate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    // Simulação de geração de código e "upload"
    const uniqueCode = `REQ-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    const id = Math.random().toString(36).substr(2, 9);
    
    const newCandidate: Candidate = {
      id: id,
      name: formData.get('name') as string,
      grade: formData.get('grade') as string,
      city: formData.get('city') as string,
      phone: formData.get('phone') as string,
      paymentType: formData.get('paymentType') as 'Inscricao' | 'Inscricao_Mensalidade',
      proofUrl: 'https://via.placeholder.com/400x250?text=Novo+Comprovante', // Mock
      uniqueCode: uniqueCode,
      status: 'Pendente',
      submissionDate: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "candidates", id), newCandidate);
      setShowCandidateForm(false);
      alert(`Solicitação criada com sucesso! Código Único gerado: ${uniqueCode}`);
    } catch (error) {
      console.error("Erro ao salvar candidato", error);
      alert("Erro ao criar solicitação.");
    }
  };

  const handleApproveCandidate = async (candidate: Candidate) => {
    if (!isCoordinator) return;

    const newStudentId = Math.random().toString(36).substr(2, 9);
    // Criar o estudante baseado no candidato
    const newStudent: Student = {
      id: newStudentId,
      name: candidate.name,
      grade: candidate.grade,
      status: 'Ativo',
      tuitionStatus: candidate.paymentType === 'Inscricao_Mensalidade' ? 'Em dia' : 'Pendente',
      enrollmentDate: new Date().toISOString(),
      city: candidate.city,
      phone: candidate.phone,
      age: 0, // Idade não informada no cadastro rápido
      gender: 'Outro',
      difficulties: '',
      paidTuitionCount: candidate.paymentType === 'Inscricao_Mensalidade' ? 1 : 0,
      documentUrl: candidate.proofUrl
    };

    try {
      // 1. Criar estudante
      await setDoc(doc(db, "students", newStudentId), newStudent);
      
      // 2. Remover candidato (ou atualizar status)
      await deleteDoc(doc(db, "candidates", candidate.id));
      
      alert(`Estudante ${candidate.name} matriculado com sucesso!`);
    } catch (error) {
      console.error("Erro na matrícula", error);
      alert("Erro ao processar matrícula.");
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => setActiveTab('students')}
            className={`px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'students' 
                ? 'border-indigo-600 text-indigo-700 bg-white' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Alunos Matriculados
          </button>
          <button
            onClick={() => setActiveTab('candidates')}
            className={`px-6 py-4 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'candidates' 
                ? 'border-indigo-600 text-indigo-700 bg-white' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Solicitações de Matrícula
            {filteredCandidates.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-bold">
                {filteredCandidates.length}
              </span>
            )}
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between gap-4 bg-white">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder={activeTab === 'students' ? "Buscar aluno..." : "Buscar candidato..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-sm">
              <Filter size={16} /> Filtros
            </button>
            {activeTab === 'candidates' && isSecretary && (
              <button 
                onClick={() => setShowCandidateForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
              >
                <Plus size={16} /> Nova Solicitação
              </button>
            )}
          </div>
        </div>

        {/* Content - Students Table */}
        {activeTab === 'students' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold">Nome</th>
                  <th className="p-4 font-semibold">Turma</th>
                  <th className="p-4 font-semibold">Status Acadêmico</th>
                  <th className="p-4 font-semibold">Situação Financeira</th>
                  <th className="p-4 font-semibold">Matrícula</th>
                  <th className="p-4 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <button 
                        onClick={() => setSelectedStudent(student)}
                        className="text-left group"
                      >
                        <div className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">{student.name}</div>
                        <div className="text-xs text-slate-400">ID: #{student.id}</div>
                      </button>
                    </td>
                    <td className="p-4 text-slate-600 text-sm">{student.grade}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getTuitionColor(student.tuitionStatus)}`}>
                        {student.tuitionStatus}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 text-sm">
                      {new Date(student.enrollmentDate).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => setSelectedStudent(student)}
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                      >
                        Editar/Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Content - Candidates Table */}
        {activeTab === 'candidates' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold">Candidato</th>
                  <th className="p-4 font-semibold">Detalhes Contato</th>
                  <th className="p-4 font-semibold">Tipo Pagamento</th>
                  <th className="p-4 font-semibold">Código Único</th>
                  <th className="p-4 font-semibold">Comprovante</th>
                  <th className="p-4 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="font-medium text-slate-900">{candidate.name}</div>
                      <div className="text-xs text-slate-400">Turma: {candidate.grade}</div>
                    </td>
                    <td className="p-4 text-sm text-slate-600">
                      <div>{candidate.city}</div>
                      <div className="text-xs text-slate-400">{candidate.phone}</div>
                    </td>
                    <td className="p-4">
                       <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${candidate.paymentType === 'Inscricao_Mensalidade' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                        {candidate.paymentType === 'Inscricao_Mensalidade' ? 'Inscr. + Mensalidade' : 'Apenas Inscrição'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <code className="bg-slate-100 px-2 py-1 rounded text-xs font-mono border border-slate-200">{candidate.uniqueCode}</code>
                      </div>
                    </td>
                    <td className="p-4">
                      <a href={candidate.proofUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-indigo-600 hover:underline text-sm">
                        <FileCheck size={16} /> Ver Anexo
                      </a>
                    </td>
                    <td className="p-4 text-right">
                      {isCoordinator ? (
                        <button 
                          onClick={() => handleApproveCandidate(candidate)}
                          className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 shadow-sm transition-colors flex items-center gap-1 ml-auto"
                        >
                          <CheckCircle size={14} /> Matricular
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Aguardando Coordenação</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredCandidates.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      Nenhuma solicitação pendente encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500 text-center">
          {activeTab === 'students' 
            ? `Mostrando ${filteredStudents.length} de ${students.length} alunos`
            : `Mostrando ${filteredCandidates.length} de ${candidates.length} solicitações`
          }
        </div>
      </div>

      {/* Modal Nova Solicitação (Secretaria) */}
      {showCandidateForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <ClipboardList size={20} className="text-indigo-600" />
                Nova Solicitação de Matrícula
              </h3>
              <button onClick={() => setShowCandidateForm(false)} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleCreateCandidate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Estudante</label>
                <input required name="name" type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="Nome completo" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Turma/Série</label>
                  <input required name="grade" type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="Ex: 1º Ano EM" />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
                  <input required name="phone" type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="(00) 00000-0000" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Cidade</label>
                <input required name="city" type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="Cidade - UF" />
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <label className="block text-sm font-medium text-slate-700 mb-2">Dados do Pagamento</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg bg-white cursor-pointer hover:border-indigo-300">
                    <input type="radio" name="paymentType" value="Inscricao" defaultChecked className="text-indigo-600 focus:ring-indigo-500" />
                    <span className="text-sm">Apenas Inscrição</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg bg-white cursor-pointer hover:border-indigo-300">
                    <input type="radio" name="paymentType" value="Inscricao_Mensalidade" className="text-indigo-600 focus:ring-indigo-500" />
                    <span className="text-sm">Inscrição + 1ª Mensalidade</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Anexar Comprovante</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer transition-colors">
                  <Upload size={24} className="mb-2" />
                  <span className="text-xs">Clique para selecionar o arquivo</span>
                  <input type="file" required className="hidden" id="file-upload" />
                  <label htmlFor="file-upload" className="absolute inset-0 cursor-pointer"></label>
                </div>
                <p className="text-xs text-slate-400 mt-1">* O código único será gerado após anexar e salvar.</p>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowCandidateForm(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 text-sm">
                  Cancelar
                </button>
                <button type="submit" className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 shadow-md text-sm">
                  Gerar Solicitação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Details Modal (Existing Code) */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-bold text-slate-800">Detalhes do Aluno</h2>
                <p className="text-sm text-slate-500">Visualizando informações completas</p>
              </div>
              <button 
                onClick={() => setSelectedStudent(null)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={24} className="text-slate-500" />
              </button>
            </div>

            <div className="p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* Left Column: Profile & Main Info */}
                <div className="md:col-span-1 space-y-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-slate-100 shadow-lg mb-4 bg-slate-100">
                      {selectedStudent.photoUrl ? (
                        <img src={selectedStudent.photoUrl} alt={selectedStudent.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <UserIcon size={64} />
                        </div>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">{selectedStudent.name}</h3>
                    <div className="mt-2 flex gap-2">
                       <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedStudent.status)}`}>
                        {selectedStudent.status}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {selectedStudent.grade}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-100">
                    <div className="flex items-center gap-3 text-slate-600">
                      <UserIcon size={18} className="text-indigo-500" />
                      <span className="text-sm">
                        <span className="block text-xs text-slate-400">Idade / Gênero</span>
                        {selectedStudent.age} anos • {selectedStudent.gender}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600">
                      <MapPin size={18} className="text-indigo-500" />
                      <span className="text-sm">
                        <span className="block text-xs text-slate-400">Cidade</span>
                        {selectedStudent.city}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600">
                      <Phone size={18} className="text-indigo-500" />
                      <span className="text-sm">
                         <span className="block text-xs text-slate-400">Telefone</span>
                        {selectedStudent.phone}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600">
                      <Calendar size={18} className="text-indigo-500" />
                      <span className="text-sm">
                        <span className="block text-xs text-slate-400">Data de Cadastro</span>
                        {new Date(selectedStudent.enrollmentDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Detailed Specs */}
                <div className="md:col-span-2 space-y-6">
                  
                  {/* Financial Status */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <CreditCard size={18} className="text-emerald-500" /> 
                      Histórico Financeiro
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500">Situação Atual</p>
                        <p className={`font-semibold mt-1 ${
                          selectedStudent.tuitionStatus === 'Em dia' ? 'text-blue-600' : 
                          selectedStudent.tuitionStatus === 'Pendente' ? 'text-amber-600' : 'text-red-600'
                        }`}>
                          {selectedStudent.tuitionStatus}
                        </p>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-lg">
                        <p className="text-xs text-slate-500">Mensalidades Pagas</p>
                        <p className="font-semibold text-slate-800 mt-1">{selectedStudent.paidTuitionCount} parcelas</p>
                      </div>
                    </div>
                  </div>

                  {/* Difficulties */}
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-5">
                    <h4 className="font-semibold text-amber-800 mb-2 flex items-center gap-2">
                      <AlertTriangle size={18} /> 
                      Dificuldades e Observações
                    </h4>
                    <p className="text-sm text-amber-900 leading-relaxed">
                      {selectedStudent.difficulties || "Nenhuma observação registrada."}
                    </p>
                  </div>

                  {/* Document Photo */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                      <FileText size={18} className="text-indigo-500" /> 
                      Documento de Identificação
                    </h4>
                    <div className="w-full h-48 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden relative group">
                       {selectedStudent.documentUrl ? (
                         <img 
                           src={selectedStudent.documentUrl} 
                           alt="Documento do Aluno" 
                           className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                         />
                       ) : (
                         <div className="text-center text-slate-400">
                           <FileText size={32} className="mx-auto mb-2 opacity-50" />
                           <p className="text-sm">Documento não anexado</p>
                         </div>
                       )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 sticky bottom-0 rounded-b-2xl">
              <button 
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
              >
                Fechar
              </button>
              <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm transition-colors">
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StudentList;