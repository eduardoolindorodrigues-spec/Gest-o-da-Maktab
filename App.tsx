import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, GraduationCap, FileSpreadsheet, Wallet, LogOut, Menu,
  ShieldCheck, X, Users, Search, Plus, Bell, MessageSquare, Cpu, 
  Settings, UserPlus, Send, Image as ImageIcon, Mic, Play, MoreHorizontal, Camera, Video
} from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, doc, getDoc, setDoc, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';
import { auth, db } from './firebase';

import Dashboard from './components/Dashboard';
import CollaborativeSheet from './components/CollaborativeSheet';
import StudentList from './components/StudentList';
import TechArea from './components/TechArea';
import FinanceModule from './components/FinanceModule';
import { AuthScreen } from './components/AuthScreen';
import { UserRole, SheetRow, Student, Transaction, User, Candidate, CalendarTask, ChatMessage, SystemConfig } from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'students' | 'finance' | 'sheet' | 'tech' | 'settings'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const [students, setStudents] = useState<Student[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tasks, setTasks] = useState<CalendarTask[]>([]);
  const [sheetData, setSheetData] = useState<SheetRow[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [config, setConfig] = useState<SystemConfig>({ disabledRoles: [] });

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const docSnap = await getDoc(doc(db, "users", fbUser.uid));
          if (docSnap.exists()) {
            const data = docSnap.data();
            setCurrentUser({ id: fbUser.uid, name: data.name, email: fbUser.email || '', role: data.role as UserRole });
          }
        } catch (e) {
          console.error("Firestore Error: Certifique-se de que o Firestore está ativado no Console Firebase.");
        }
      } else { setCurrentUser(null); }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    
    onSnapshot(collection(db, "students"), snap => setStudents(snap.docs.map(d => ({id: d.id, ...d.data()} as Student))));
    onSnapshot(collection(db, "candidates"), snap => setCandidates(snap.docs.map(d => ({id: d.id, ...d.data()} as Candidate))));
    onSnapshot(collection(db, "transactions"), snap => setTransactions(snap.docs.map(d => ({id: d.id, ...d.data()} as Transaction))));
    onSnapshot(collection(db, "sheet"), snap => setSheetData(snap.docs.map(d => ({id: d.id, ...d.data()} as SheetRow))));
    onSnapshot(collection(db, "tasks"), snap => setTasks(snap.docs.map(d => ({id: d.id, ...d.data()} as CalendarTask))));
    onSnapshot(doc(db, "config", "system"), d => d.exists() && setConfig(d.data() as SystemConfig));

    // Chat Global com Contador de Mensagens Recebidas (Estilo WhatsApp)
    const q = query(collection(db, "chat_global"), orderBy("timestamp", "asc"), limit(100));
    const unsubChat = onSnapshot(q, snap => {
      const msgs = snap.docs.map(d => ({id: d.id, ...d.data()} as ChatMessage));
      setChatMessages(msgs);
      
      if (!isChatOpen) {
        // Conta apenas mensagens novas adicionadas que NÃO foram enviadas pelo usuário atual
        const newReceived = snap.docChanges()
          .filter(c => c.type === 'added')
          .map(c => c.doc.data() as ChatMessage)
          .filter(m => m.senderId !== currentUser.id);
        
        if (newReceived.length > 0) {
          setUnreadCount(prev => prev + newReceived.length);
        }
      }
    });
    
    return () => unsubChat();
  }, [currentUser, isChatOpen]);

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setUnreadCount(0); // Zera o contador ao abrir o chat
    }
  }, [isChatOpen, chatMessages]);

  const toggleRoleAccess = async (role: UserRole) => {
    if (currentUser?.role !== UserRole.PCA && currentUser?.role !== UserRole.DIRECTOR_GERAL) return;
    const newDisabled = config.disabledRoles.includes(role) 
      ? config.disabledRoles.filter(r => r !== role)
      : [...config.disabledRoles, role];
    await setDoc(doc(db, "config", "system"), { disabledRoles: newDisabled });
  };

  const sendChatMessage = async (type: 'text' | 'image' | 'audio' | 'video' = 'text', mediaUrl?: string) => {
    if(!currentUser || (!chatInput.trim() && !mediaUrl)) return;
    try {
      await addDoc(collection(db, "chat_global"), {
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        content: chatInput,
        type,
        mediaUrl: mediaUrl || '',
        timestamp: new Date().toISOString()
      });
      setChatInput('');
    } catch (e) {
      alert("Erro ao enviar. Verifique sua conexão ou permissões do Firestore.");
    }
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      let type: any = 'image';
      if(file.type.startsWith('video/')) type = 'video';
      if(file.type.startsWith('audio/')) type = 'audio';
      sendChatMessage(type, reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  if (authLoading) return <div className="h-screen flex items-center justify-center bg-slate-900 text-white font-black animate-pulse uppercase tracking-widest">União Islâmica...</div>;
  if (!currentUser) return <AuthScreen onLogin={setCurrentUser} />;

  const isHighAdmin = currentUser.role === UserRole.PCA || currentUser.role === UserRole.DIRECTOR_GERAL;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-inter overflow-hidden">
      {/* Sidebar de Navegação */}
      <aside className={`fixed md:sticky top-0 h-screen w-80 bg-white border-r border-slate-100 flex flex-col z-50 transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-8">
           <div className="flex items-center gap-4 mb-12">
              <div className="bg-brand-primary p-3 rounded-2xl rotate-6 shadow-xl"><GraduationCap className="text-white" size={28} /></div>
              <div>
                <h1 className="font-black text-slate-900 text-2xl uppercase tracking-tighter leading-none">Maktab</h1>
                <span className="text-[10px] font-black text-brand-primary tracking-widest uppercase opacity-70">União Islâmica</span>
              </div>
           </div>
           <nav className="space-y-2">
             <NavButton id="dashboard" label="Visão Geral" icon={LayoutDashboard} active={activeTab} onClick={setActiveTab} />
             <NavButton id="students" label="Gestão Académica" icon={UserPlus} active={activeTab} onClick={setActiveTab} />
             <NavButton id="finance" label="Tesouraria" icon={Wallet} active={activeTab} onClick={setActiveTab} />
             <NavButton id="sheet" label="Planilhas" icon={FileSpreadsheet} active={activeTab} onClick={setActiveTab} />
             {isHighAdmin && <NavButton id="settings" label="Controlo PCA" icon={ShieldCheck} active={activeTab} onClick={setActiveTab} />}
             {currentUser.role === UserRole.TECNICO && <NavButton id="tech" label="Núcleo Técnico" icon={Cpu} active={activeTab} onClick={setActiveTab} />}
           </nav>
        </div>
        <div className="mt-auto p-8 border-t border-slate-50 bg-slate-50/30 flex items-center justify-between">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center font-black text-sm text-brand-primary uppercase shadow-inner">{currentUser.name.charAt(0)}</div>
             <div className="w-32 overflow-hidden">
                <p className="text-xs font-black text-slate-900 truncate">{currentUser.name}</p>
                <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">{currentUser.role}</p>
             </div>
           </div>
           <button onClick={() => auth.signOut()} className="p-2.5 bg-white border border-slate-100 rounded-xl text-slate-300 hover:text-rose-500 hover:shadow-md transition-all"><LogOut size={18}/></button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-100 p-6 flex justify-between items-center z-40 shadow-sm">
          <div className="flex items-center gap-4">
             <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="md:hidden p-2.5 bg-slate-50 rounded-xl text-slate-500"><Menu size={22} /></button>
             <h2 className="text-xl font-black text-slate-900 tracking-tighter uppercase border-l-4 border-brand-primary pl-4">{activeTab}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-3 px-4 py-2.5 bg-slate-50 rounded-2xl border border-slate-100">
              <Search size={16} className="text-slate-300" />
              <input type="text" placeholder="Pesquisa rápida..." className="bg-transparent text-xs font-bold outline-none w-48" />
            </div>
            <button className="relative p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 transition-all border border-slate-100">
               <Bell size={20} />
               <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-brand-primary rounded-full ring-2 ring-white"></span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-12 spreadsheet-container bg-slate-50/50">
          <div className="max-w-7xl mx-auto space-y-12 pb-24">
            {activeTab === 'dashboard' && <Dashboard students={students} transactions={transactions} tasks={tasks} userRole={currentUser.role} onAddTask={()=>{}} />}
            {activeTab === 'students' && <StudentList students={students} candidates={candidates} role={currentUser.role} onUpdateStudents={()=>{}} onUpdateCandidates={()=>{}} />}
            {activeTab === 'finance' && <FinanceModule students={students} transactions={transactions} userRole={currentUser.role} userName={currentUser.name} />}
            {activeTab === 'sheet' && <CollaborativeSheet initialData={sheetData} role={currentUser.role} onUpdate={()=>{}} />}
            {activeTab === 'tech' && <TechArea />}
            
            {activeTab === 'settings' && isHighAdmin && (
              <div className="bg-white p-12 rounded-[3rem] shadow-xl border border-slate-100 space-y-10 animate-fade-in relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-8 opacity-5"><ShieldCheck size={200} /></div>
                 <div className="relative z-10">
                    <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Autonomia de Gestão PCA</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-[0.2em] mt-2">Ative ou suspenda o acesso de cargos específicos à plataforma</p>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-10">
                    {Object.values(UserRole).filter(r => r !== UserRole.PCA && r !== UserRole.DIRECTOR_GERAL).map(role => (
                      <div key={role} className={`p-8 rounded-[2.5rem] border transition-all duration-300 flex flex-col justify-between group shadow-sm hover:shadow-xl ${config.disabledRoles.includes(role) ? 'bg-rose-50/50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
                         <div>
                            <div className={`w-14 h-14 rounded-2xl mb-6 flex items-center justify-center transition-all shadow-md ${config.disabledRoles.includes(role) ? 'bg-rose-500 text-white' : 'bg-white text-emerald-500'}`}>
                               <ShieldCheck size={28} />
                            </div>
                            <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight">{role}</h4>
                            <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-widest">
                              Estado: {config.disabledRoles.includes(role) ? 'Acesso Suspenso' : 'Totalmente Ativo'}
                            </p>
                         </div>
                         <button 
                           onClick={() => toggleRoleAccess(role)}
                           className={`mt-10 py-4 px-6 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 ${config.disabledRoles.includes(role) ? 'bg-black text-white' : 'bg-brand-primary text-white'}`}
                         >
                           {config.disabledRoles.includes(role) ? 'RESTAURAR VISIBILIDADE' : 'BLOQUEAR CARGO'}
                         </button>
                      </div>
                    ))}
                 </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Botão de Chat Estilo WhatsApp com Contador de Recebidas */}
      <div className={`fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-6 ${isChatOpen ? 'w-full md:w-[420px] h-[85vh] md:h-[650px]' : 'w-auto'}`}>
         {!isChatOpen ? (
           <div className="flex flex-col items-end gap-3 group">
              <span className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all shadow-2xl -translate-y-2 group-hover:translate-y-0">Suporte União Islâmica</span>
              <button 
                onClick={() => setIsChatOpen(true)}
                className="w-18 h-18 w-[72px] h-[72px] bg-brand-primary text-white rounded-full shadow-[0_20px_40px_-10px_rgba(188,0,84,0.5)] flex items-center justify-center hover:scale-110 active:scale-95 transition-all relative border-4 border-white group-hover:rotate-6"
              >
                  <MessageSquare size={28} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-3 -right-3 w-8 h-8 bg-emerald-500 text-white text-[12px] font-black flex items-center justify-center rounded-full border-4 border-white animate-bounce shadow-xl">
                      {unreadCount}
                    </span>
                  )}
              </button>
           </div>
         ) : (
           <div className="w-full h-full bg-white rounded-[3rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)] border border-slate-100 flex flex-col overflow-hidden animate-fade-in ring-1 ring-slate-200">
              <div className="bg-brand-primary p-7 text-white flex justify-between items-center relative overflow-hidden shadow-lg">
                 <div className="absolute top-0 right-0 p-4 opacity-10"><GraduationCap size={120} /></div>
                 <div className="relative z-10 flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center font-black text-white border border-white/30 text-sm">UI</div>
                    <div>
                       <h3 className="font-black text-sm uppercase tracking-widest leading-none">União Islâmica</h3>
                       <p className="text-[9px] font-bold opacity-90 mt-1.5 uppercase flex items-center gap-2">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span> Sistema de Apoio em Directo
                       </p>
                    </div>
                 </div>
                 <button onClick={() => setIsChatOpen(false)} className="p-3 hover:bg-white/10 rounded-2xl transition-all relative z-10 border border-white/20"><X size={20}/></button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-7 space-y-7 spreadsheet-container bg-slate-50/50">
                 {chatMessages.map((m) => {
                   const isMe = m.senderId === currentUser.id;
                   return (
                     <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center gap-2 mb-1.5 px-3">
                           <span className={`text-[9px] font-black uppercase tracking-wider ${isMe ? 'text-brand-primary' : 'text-slate-400'}`}>{m.senderName} <span className="opacity-50">• {m.senderRole}</span></span>
                        </div>
                        <div className={`max-w-[85%] p-5 rounded-[2rem] shadow-sm transition-all hover:shadow-md ${isMe ? 'bg-brand-primary text-white chat-bubble-me' : 'bg-white text-slate-800 border border-slate-100 chat-bubble-them'}`}>
                           {m.type === 'text' && <p className="text-xs font-medium leading-relaxed whitespace-pre-wrap">{m.content}</p>}
                           {m.type === 'image' && (
                              <div className="rounded-2xl overflow-hidden cursor-zoom-in" onClick={() => window.open(m.mediaUrl, '_blank')}>
                                 <img src={m.mediaUrl} className="w-full h-auto max-h-72 object-cover" alt="Midia" />
                              </div>
                           )}
                           {m.type === 'video' && <video src={m.mediaUrl} controls className="rounded-2xl w-full bg-black/5" />}
                           {m.type === 'audio' && (
                              <div className={`p-3 rounded-2xl flex items-center gap-4 ${isMe ? 'bg-white/10' : 'bg-slate-100'}`}>
                                 <Play size={20} className={isMe ? 'text-white' : 'text-brand-primary'} />
                                 <audio src={m.mediaUrl} controls className="w-full h-8 opacity-60" />
                              </div>
                           )}
                        </div>
                        <span className="text-[8px] font-bold text-slate-300 mt-2 px-3 uppercase tracking-tighter">{new Date(m.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                     </div>
                   );
                 })}
                 <div ref={chatEndRef} />
              </div>

              <div className="p-6 bg-white border-t border-slate-100 shadow-[0_-10px_30px_-10px_rgba(0,0,0,0.05)]">
                 <div className="flex items-center gap-3 bg-slate-100 p-3.5 rounded-3xl border border-slate-200">
                    <div className="flex gap-1.5 pr-3 border-r border-slate-200">
                       <button onClick={() => mediaInputRef.current?.click()} className="p-2.5 text-slate-400 hover:text-brand-primary hover:bg-white rounded-xl transition-all"><ImageIcon size={20}/></button>
                       <button onClick={() => mediaInputRef.current?.click()} className="p-2.5 text-slate-400 hover:text-brand-primary hover:bg-white rounded-xl transition-all"><Camera size={20}/></button>
                    </div>
                    <input 
                      type="text" 
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyPress={e => e.key === 'Enter' && sendChatMessage()}
                      placeholder="Sua mensagem..." 
                      className="flex-1 bg-transparent px-3 text-xs font-bold outline-none placeholder:text-slate-400"
                    />
                    <button onClick={() => sendChatMessage()} className="p-4 bg-brand-primary text-white rounded-2xl shadow-xl hover:bg-black transition-all active:scale-90 flex items-center justify-center"><Send size={20}/></button>
                 </div>
                 <input type="file" ref={mediaInputRef} className="hidden" accept="image/*,video/*,audio/*" onChange={handleMediaUpload} />
              </div>
           </div>
         )}
      </div>
    </div>
  );
};

const NavButton = ({ id, label, icon: Icon, active, onClick }: any) => (
  <button 
    onClick={() => onClick(id)}
    className={`w-full flex items-center gap-4 px-6 py-4.5 rounded-2xl font-black text-[11px] uppercase tracking-[0.15em] transition-all duration-300 ${
      active === id ? 'bg-brand-primary text-white shadow-xl scale-[1.02]' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <Icon size={20} className={active === id ? 'animate-pulse' : ''} />
    <span>{label}</span>
  </button>
);

export default App;