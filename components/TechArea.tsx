
import React, { useState } from 'react';
import { Terminal, Send, ShieldAlert, Cpu, Code2, Sparkles, Power, RefreshCcw } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const TechArea: React.FC = () => {
  const [command, setCommand] = useState('');
  const [logs, setLogs] = useState<{msg: string, type: 'info' | 'ai' | 'error'}[]>([
    { msg: 'Kernel Maktab 3.1 carregado com sucesso.', type: 'info' },
    { msg: 'Pronto para receber instruções de prompt.', type: 'info' }
  ]);
  const [isSystemOff, setIsSystemOff] = useState(false);

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command) return;
    
    setLogs(prev => [...prev, { msg: `> ${command}`, type: 'info' }]);
    
    // Simulação de comandos diretos
    if (command.toLowerCase() === 'desligar') {
       setIsSystemOff(true);
       setLogs(prev => [...prev, { msg: 'SISTEMA SUSPENSO PELO TÉCNICO.', type: 'error' }]);
       setCommand('');
       return;
    }

    if (command.toLowerCase() === 'ligar') {
      setIsSystemOff(false);
      setLogs(prev => [...prev, { msg: 'SISTEMA REATIVADO.', type: 'info' }]);
      setCommand('');
      return;
   }

    // Processamento via Gemini AI para modificações ou dúvidas
    try {
      // Correctly initializing GoogleGenAI directly with process.env.API_KEY right before generation
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Como técnico deste app React/Firebase, o usuário pediu: "${command}". 
                   Responda tecnicamente o que deve ser feito no código ou simule uma confirmação de alteração lógica. 
                   Seja conciso.`,
        config: { systemInstruction: "Você é o assistente técnico sênior da Maktab Online." }
      });
      
      setLogs(prev => [...prev, { msg: response.text || 'Processado.', type: 'ai' }]);
    } catch (err) {
      setLogs(prev => [...prev, { msg: 'Erro ao processar via IA.', type: 'error' }]);
    }
    
    setCommand('');
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter flex items-center gap-3">
            <Cpu className="text-brand-primary" /> Engenharia e Manutenção
          </h2>
          <p className="text-sm text-slate-500 font-medium italic">Terminal de Alto Nível - Código 2025 Ativo</p>
        </div>
        <div className="flex gap-3">
           <button onClick={() => setLogs([])} className="p-3 bg-slate-100 rounded-xl hover:bg-slate-200 transition-all text-slate-600"><RefreshCcw size={18}/></button>
           <button onClick={() => setIsSystemOff(!isSystemOff)} className={`p-3 rounded-xl transition-all ${isSystemOff ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
             <Power size={18}/>
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-950 rounded-[2rem] p-8 shadow-2xl border border-slate-800 font-mono text-xs overflow-hidden h-[500px] flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-3 spreadsheet-container pb-4">
            {logs.map((l, i) => (
              <div key={i} className={`${l.type === 'ai' ? 'text-emerald-400' : l.type === 'error' ? 'text-rose-400' : 'text-slate-400'}`}>
                {l.msg}
              </div>
            ))}
          </div>
          <form onSubmit={handleCommand} className="mt-4 flex gap-2">
            <span className="text-brand-primary">root@maktab:~#</span>
            <input 
              type="text" 
              value={command}
              onChange={e => setCommand(e.target.value)}
              className="flex-1 bg-transparent outline-none text-white"
              placeholder="Digite comando ou prompt para IA..."
              autoFocus
            />
            <button type="submit"><Send size={14} className="text-slate-600 hover:text-white" /></button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
             <h4 className="font-black text-[10px] text-slate-400 uppercase tracking-[0.2em] mb-4">Ações de Emergência</h4>
             <div className="space-y-3">
                <button className="w-full p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl flex items-center justify-between text-xs font-bold text-slate-700 transition-all">
                   <span>Limpar Cache Global</span>
                   <ShieldAlert size={14} className="text-amber-500" />
                </button>
                <button className="w-full p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl flex items-center justify-between text-xs font-bold text-slate-700 transition-all">
                   <span>Reset de Permissões</span>
                   <Code2 size={14} className="text-brand-primary" />
                </button>
             </div>
          </div>
          
          <div className="bg-brand-primary p-6 rounded-3xl shadow-xl text-white">
             <div className="flex items-center gap-3 mb-3">
                <Sparkles size={20} />
                <h4 className="font-black text-xs uppercase tracking-widest">IA Integrada</h4>
             </div>
             <p className="text-[10px] leading-relaxed opacity-80">
                Você pode reconstruir componentes ou alterar regras de negócio usando prompts. 
                O técnico tem acesso ao Kernel via Gemini.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechArea;
