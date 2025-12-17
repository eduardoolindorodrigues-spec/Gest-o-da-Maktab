
import React, { useState, useEffect } from 'react';
import { ArrowRight, Lock, Mail, User, ShieldCheck, KeyRound, Terminal, History } from 'lucide-react';
import { UserRole, User as UserType, SystemConfig } from '../types';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { ACCESS_CODES } from '../constants';

interface AuthScreenProps {
  onLogin: (user: UserType) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.SECRETARIA);
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<SystemConfig>({ disabledRoles: [] });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "config", "system"), (doc) => {
      if (doc.exists()) setConfig(doc.data() as SystemConfig);
    });
    return () => unsub();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        const userRole = userData.role as UserRole;
        if (config.disabledRoles.includes(userRole) && userRole !== UserRole.PCA && userRole !== UserRole.DIRECTOR_GERAL) {
          setError('Acesso suspenso pela União Islâmica.');
          await auth.signOut();
          return;
        }
        // Fix: Use userCredential.user instead of undefined fbUser
        onLogin({ id: userCredential.user.uid, email: userCredential.user.email || '', name: userData.name, role: userRole });
      }
    } catch (err) { 
      setError('Credenciais incorretas ou acesso desativado.'); 
    }
    finally { setLoading(false); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const requiredCode = ACCESS_CODES[role] || ACCESS_CODES.DEFAULT;
    if (accessCode !== requiredCode) {
      setError('Código MAK-ONLINE inválido.');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const userData = { name, email, role, createdAt: new Date().toISOString() };
      await setDoc(doc(db, "users", userCredential.user.uid), userData);
      onLogin({ id: userCredential.user.uid, name, email, role });
    } catch (err) { 
      setError('Erro no registo. Tente novamente.'); 
    }
    finally { setLoading(false); }
  };

  const availableRoles = Object.values(UserRole).filter(r => 
    !config.disabledRoles.includes(r) || r === UserRole.PCA || r === UserRole.DIRECTOR_GERAL
  );

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200">
        <div className="p-10 text-center">
          <div className="inline-flex p-4 bg-brand-primary rounded-3xl shadow-lg mb-6 rotate-3">
             <Terminal className="text-white" size={32} />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Maktab <span className="text-brand-primary">Online</span></h1>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-2">União Islâmica</p>
        </div>

        <div className="px-10 pb-12">
          <div className="flex gap-2 mb-8 p-1.5 bg-slate-100 rounded-2xl">
            <button onClick={() => setIsLogin(true)} className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${isLogin ? 'bg-white shadow-sm text-brand-primary' : 'text-slate-400'}`}>LOGIN</button>
            <button onClick={() => setIsLogin(false)} className={`flex-1 py-3 text-xs font-black rounded-xl transition-all ${!isLogin ? 'bg-white shadow-sm text-brand-primary' : 'text-slate-400'}`}>CRIAR CONTA</button>
          </div>

          <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4">
            {!isLogin && (
              <input type="text" placeholder="Nome" value={name} onChange={e => setName(e.target.value)} className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-sm" required />
            )}
            <input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-sm" required />
            <input type="password" placeholder="Palavra-passe" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-sm" required />
            
            {!isLogin && (
              <div className="space-y-4">
                <select value={role} onChange={e => setRole(e.target.value as UserRole)} className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-sm font-black uppercase">
                  {availableRoles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <input type="password" placeholder="Código Secreto" value={accessCode} onChange={e => setAccessCode(e.target.value)} className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-sm font-mono tracking-widest uppercase" required />
              </div>
            )}

            {error && <div className="p-4 bg-rose-50 text-rose-500 text-[10px] font-black rounded-2xl text-center uppercase">{error}</div>}
            
            <button type="submit" disabled={loading} className="w-full py-5 bg-black text-white rounded-2xl font-black text-xs tracking-[0.2em] hover:bg-brand-primary transition-all shadow-xl disabled:opacity-50">
              {loading ? 'AGUARDE...' : (isLogin ? 'ENTRAR AGORA' : 'FINALIZAR REGISTO')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
