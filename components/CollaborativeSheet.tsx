import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Users } from 'lucide-react';
import { SheetRow, UserRole } from '../types';
import { db } from '../firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';

interface CollaborativeSheetProps {
  initialData: SheetRow[];
  role: UserRole;
  onUpdate: (data: SheetRow[]) => void;
}

const COLS = [
  { key: 'col1', label: 'Projeto / Atividade', width: '30%' },
  { key: 'col2', label: 'Departamento', width: '20%' },
  { key: 'col3', label: 'Status', width: '15%' },
  { key: 'col4', label: 'Prazo', width: '15%' },
  { key: 'col5', label: 'Observação', width: '20%' },
];

const CollaborativeSheet: React.FC<CollaborativeSheetProps> = ({ initialData, role, onUpdate }) => {
  // We use initialData coming from Firestore subscription in App.tsx
  // Since parent manages subscription, 'initialData' is actually 'currentData'
  const data = initialData;
  const [editingCell, setEditingCell] = useState<{rowId: string, colKey: string} | null>(null);
  const [activeUsers, setActiveUsers] = useState<number>(1);
  const [localEditValue, setLocalEditValue] = useState('');

  // Simulate active users changing
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveUsers(Math.floor(Math.random() * 3) + 2); // 2 to 4 users
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleFocus = (rowId: string, colKey: string, value: string | number) => {
    setEditingCell({ rowId, colKey });
    setLocalEditValue(String(value));
  };

  const handleBlur = async (rowId: string) => {
    if (!editingCell) return;
    
    // Optimistic update locally? No, wait for Firestore since we have real-time listeners in parent
    // Just send update to DB
    const rowToUpdate = data.find(r => r.id === rowId);
    if (rowToUpdate) {
      const updatedRow = { ...rowToUpdate, [editingCell.colKey]: localEditValue };
      try {
        await setDoc(doc(db, "sheet", rowId), updatedRow);
      } catch (e) {
        console.error("Error updating sheet", e);
      }
    }
    setEditingCell(null);
  };

  const addRow = async () => {
    const id = Math.random().toString(36).substr(2, 9);
    const newRow: SheetRow = {
      id: id,
      col1: 'Nova Tarefa',
      col2: '-',
      col3: 'Pendente',
      col4: new Date().toLocaleDateString(),
      col5: '-'
    };
    try {
      await setDoc(doc(db, "sheet", id), newRow);
    } catch (e) {
      console.error("Error adding row", e);
    }
  };

  const deleteRow = async (id: string) => {
    if (role !== UserRole.PCA) return;
    try {
      await deleteDoc(doc(db, "sheet", id));
    } catch (e) {
      console.error("Error deleting row", e);
    }
  };

  const canEdit = true;
  const canDelete = role === UserRole.PCA;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-[calc(100vh-12rem)]">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-xl">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            Online
          </div>
          <div className="flex items-center gap-1 text-slate-500 text-sm">
            <Users size={14} />
            <span>{activeUsers} usuários visualizando</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={addRow}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-700 transition-colors"
          >
            <Plus size={16} /> Nova Linha
          </button>
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="flex-1 overflow-auto spreadsheet-container relative">
        <table className="w-full border-collapse min-w-[800px]">
          <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
            <tr>
              {COLS.map(col => (
                <th key={col.key} className="p-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-r border-slate-200 last:border-r-0" style={{ width: col.width }}>
                  {col.label}
                </th>
              ))}
              {canDelete && <th className="w-12 border-b border-slate-200"></th>}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {data.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50 group">
                {COLS.map((col) => {
                  const isEditing = editingCell?.rowId === row.id && editingCell?.colKey === col.key;
                  return (
                    <td 
                      key={`${row.id}-${col.key}`} 
                      className={`p-0 border-r border-slate-100 last:border-r-0 relative transition-colors ${isEditing ? 'ring-2 ring-indigo-500 z-20' : ''}`}
                    >
                      <input
                        type="text"
                        value={isEditing ? localEditValue : row[col.key]}
                        disabled={!canEdit}
                        onChange={(e) => setLocalEditValue(e.target.value)}
                        onFocus={() => handleFocus(row.id, col.key, row[col.key])}
                        onBlur={() => handleBlur(row.id)}
                        className="w-full h-full p-3 bg-transparent focus:outline-none text-sm text-slate-700 disabled:bg-slate-50 disabled:text-slate-400"
                      />
                    </td>
                  );
                })}
                {canDelete && (
                  <td className="text-center p-0">
                    <button 
                      onClick={() => deleteRow(row.id)}
                      className="p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="Excluir linha (Apenas PCA)"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        
        {data.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-slate-400">
            <p>A planilha está vazia. Adicione uma nova linha.</p>
          </div>
        )}
      </div>
      
      <div className="p-2 bg-slate-50 border-t border-slate-200 text-xs text-slate-400 flex justify-between rounded-b-xl">
        <span>Modo de {role === UserRole.PCA ? 'Administração Total' : 'Colaboração'}</span>
        <span>Salvo no Firebase</span>
      </div>
    </div>
  );
};

export default CollaborativeSheet;