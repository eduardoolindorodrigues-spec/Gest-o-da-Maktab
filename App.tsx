import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  GraduationCap, 
  FileSpreadsheet, 
  Wallet, 
  LogOut, 
  Menu,
  ShieldCheck,
  Building2,
  Settings
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, doc, getDoc, addDoc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

import Dashboard from './components/Dashboard';
import CollaborativeSheet from './components/CollaborativeSheet';
import StudentList from './components/StudentList';
import { AuthScreen } from './components/AuthScreen';
import { UserRole, SheetRow, Student, Transaction, User, Candidate } from './types';
import { ROLE_DESCRIPTIONS } from './constants';

const App: React.FC = () => {
  // Application State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'students' | 'finance' | 'sheet'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Firestore Data State
  const [sheetData, setSheetData] = useState<SheetRow[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch custom role from Firestore
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setCurrentUser({
              id: firebaseUser.uid,
              name: userData.name || 'Usuário',
              email: firebaseUser.email || '',
              role: userData.role as UserRole
            });
          } else {
             // Fallback
             setCurrentUser({
              id: firebaseUser.uid,
              name: firebaseUser.displayName || 'Usuário',
              email: firebaseUser.email || '',
              role: UserRole.SECRETARIA
             });
          }
        } catch (e) {
          console.error("Erro ao buscar perfil", e);
        }
      } else {
        setCurrentUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Data Listeners (Only when logged in)
  useEffect(() => {
    if (!currentUser) return;

    // Listen to Students
    const unsubStudents = onSnapshot(collection(db, "students"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudents(data);
    });

    // Listen to Candidates
    const unsubCandidates = onSnapshot(collection(db, "candidates"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Candidate));
      setCandidates(data);
    });

    // Listen to Transactions
    const unsubTransactions = onSnapshot(collection(db, "transactions"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setTransactions(data);
    });

    // Listen to Sheet Data
    const unsubSheet = onSnapshot(collection(db, "sheet"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SheetRow));
      setSheetData(data);
    });

    return () => {
      unsubStudents();
      unsubCandidates();
      unsubTransactions();
      unsubSheet();
    };
  }, [currentUser]);

  // Handlers for Firestore Updates
  // NOTE: StudentList and CollaborativeSheet in this version will just pass data back up
  // or trigger these functions. To keep the existing component structure working with props
  // we adapt the "onUpdate" logic to write to Firestore.

  const handleUpdateStudents = async (newStudentList: Student[]) => {
    // This is a naive implementation because the child component sends the WHOLE list.
    // Ideally, we should receive just the changed item. 
    // However, to bridge the existing code:
    
    // Check for additions (items in list that are not in state)
    // In a real app with Firestore, we usually pass specific CRUD functions down.
    // For this refactor, we will assume the child component is calling this when a NEW student is added via approval
    // or when edited.
    
    // Finding the difference is complex with full list replacement. 
    // Better strategy: The child component (StudentList) will stay mostly as UI, 
    // but we will intercept the "onUpdate" actions.
    // SEE StudentList change below to verify it handles individual logic if possible.
    // Actually, let's inject a wrapper function in the props.
  };

  // Improved handlers to pass down
  const updateStudentInFirestore = async (student: Student) => {
    const { id, ...data } = student;
    await setDoc(doc(db, "students", id), data);
  };
  
  const addStudentToFirestore = async (student: Student) => {
    // ID is usually generated by firestore or pre-generated
    await setDoc(doc(db, "students", student.id), student);
  };

  const addCandidateToFirestore = async (candidate: Candidate) => {
    await setDoc(doc(db, "candidates", candidate.id), candidate);
  };

  const removeCandidateFromFirestore = async (id: string) => {
    await deleteDoc(doc(db, "candidates", id));
  };

  const updateSheetRow = async (row: SheetRow) => {
    await setDoc(doc(db, "sheet", row.id), row);
  };

  const deleteSheetRow = async (id: string) => {
    await deleteDoc(doc(db, "sheet", id));
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">Carregando...</div>;
  }

  // If not logged in, show Auth Screen
  if (!currentUser) {
    return <AuthScreen onLogin={setCurrentUser} />;
  }

  const handleLogout = () => {
    auth.signOut();
    setActiveTab('dashboard');
  };

  // Permission Logic
  const canAccessFinance = [UserRole.PCA, UserRole.FINANCEIRO].includes(currentUser.role);

  const NavItem = ({ id, label, icon, active, visible = true }: { id: string, label: string, icon: React.ReactNode, active: boolean, visible?: boolean }) => {
    if (!visible) return null;
    return (
      <button
        onClick={() => {
          setActiveTab(id as any);
          setIsMobileMenuOpen(false);
        }}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
          active 
            ? 'bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-md' 
            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        {icon}
        <span className="font-medium">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <GraduationCap className="text-white" size={20} />
          </div>
          <span className="font-bold text-slate-800 text-lg">EduGestão</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-600">
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed md:sticky top-0 h-screen w-72 bg-white border-r border-slate-200 flex flex-col z-40 transition-transform duration-300
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-gradient-to-br from-indigo-600 to-violet-600 p-2 rounded-xl shadow-lg">
              <GraduationCap className="text-white" size={24} />
            </div>
            <div>
              <h1 className="font-bold text-slate-800 text-xl tracking-tight">EduGestão</h1>
              <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full">PRO</span>
            </div>
          </div>

          <nav className="space-y-2">
            <NavItem 
              id="dashboard" 
              label="Visão Geral" 
              icon={<LayoutDashboard size={20} />} 
              active={activeTab === 'dashboard'} 
            />
            <NavItem 
              id="students" 
              label="Alunos" 
              icon={<UsersIcon size={20} />} 
              active={activeTab === 'students'} 
            />
            <NavItem 
              id="finance" 
              label="Financeiro" 
              icon={<Wallet size={20} />} 
              active={activeTab === 'finance'}
              visible={canAccessFinance} 
            />
            <NavItem 
              id="sheet" 
              label="Planilha Colaborativa" 
              icon={<FileSpreadsheet size={20} />} 
              active={activeTab === 'sheet'} 
            />
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
          <div className="flex items-center gap-3 text-slate-600">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{currentUser.name}</p>
              <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
            </div>
            <button 
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer" 
              title="Sair"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen scroll-smooth">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {activeTab === 'dashboard' && 'Painel de Controle'}
              {activeTab === 'students' && 'Gestão de Alunos'}
              {activeTab === 'finance' && 'Gestão Financeira'}
              {activeTab === 'sheet' && 'Colaboração em Tempo Real'}
            </h1>
            <p className="text-slate-500 mt-1 flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-500" />
              Logado como: <span className="font-semibold text-slate-700">{currentUser.role}</span>
              <span className="text-slate-300">|</span>
              <span className="text-xs">{ROLE_DESCRIPTIONS[currentUser.role]}</span>
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-800">Escola Modelo</p>
              <p className="text-xs text-slate-500">Ano Letivo 2024</p>
            </div>
            <div className="bg-slate-100 p-2 rounded-lg">
              <Building2 className="text-slate-600" size={24} />
            </div>
          </div>
        </header>

        <div className="animate-fade-in-up">
          {activeTab === 'dashboard' && (
            <Dashboard students={students} transactions={transactions} />
          )}

          {activeTab === 'students' && (
            <StudentList 
              students={students}
              candidates={candidates} 
              role={currentUser.role} 
              // Adapting the props to use Firestore handlers directly within the component
              // or passing wrappers. The StudentList component logic below will be updated to interpret 
              // these updates differently or we pass a wrapper that mimics the state setter but writes to DB.
              onUpdateStudents={(newStudents) => {
                  // Find the new student added or updated
                  // For simplicity, we assume the last added is the new one in this specific UI flow
                  // or we iterate. 
                  // Ideally we refactor StudentList to take onAddStudent, onUpdateStudent.
                  // For now, we will perform a full sync check or rely on the fact that StudentList
                  // has been modified to handle Firestore directly (see next file change).
                  // PASSING NULL here because we handle it inside StudentList for this refactor.
              }}
              onUpdateCandidates={(newCandidates) => {
                 // handled inside StudentList
              }}
              // Passing extra props for DB access (cleaner way is modifying StudentList to import db)
            />
          )}

          {activeTab === 'finance' && canAccessFinance && (
            <div className="bg-white p-12 text-center rounded-xl shadow-sm border border-slate-200">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet size={32} />
              </div>
              <h3 className="text-lg font-semibold text-slate-800">Módulo Financeiro</h3>
              <p className="text-slate-500 max-w-md mx-auto mt-2">
                O módulo financeiro detalhado inclui emissão de boletos, DRE e fluxo de caixa. 
                Integrado com a IA para previsão de inadimplência.
              </p>
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                {transactions.map(t => (
                  <div key={t.id} className="p-4 border border-slate-100 rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-medium text-slate-800">{t.description}</p>
                      <p className="text-xs text-slate-400">{t.date}</p>
                    </div>
                    <span className={`font-bold ${t.type === 'Receita' ? 'text-emerald-600' : 'text-red-600'}`}>
                      {t.type === 'Receita' ? '+' : '-'} R$ {t.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'finance' && !canAccessFinance && (
             <div className="bg-red-50 p-12 text-center rounded-xl border border-red-200">
               <h3 className="text-red-600 font-bold">Acesso Negado</h3>
               <p className="text-red-500">Você não tem permissão para visualizar este módulo.</p>
             </div>
          )}

          {activeTab === 'sheet' && (
            <CollaborativeSheet 
              initialData={sheetData} 
              role={currentUser.role}
              onUpdate={(newData) => {
                  // This callback receives the full array.
                  // Since we updated CollaborativeSheet to handle Firestore directly (see next change),
                  // we can leave this empty or remove the prop usage.
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
};

// Helper icon component since Lucide's User is imported as UserRole enum type
const UsersIcon = ({ size }: { size: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

export default App;