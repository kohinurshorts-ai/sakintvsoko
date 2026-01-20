import { Agent, TransactionType, Transaction, UserRole } from '../types';
import React, { useState, useRef, useEffect } from 'react';

interface TransactionEntryScreenProps {
  userRole: UserRole;
  agents: Agent[];
  preselectedAgentId: string | null;
  preselectedType: TransactionType | null;
  editingTx?: Transaction;
  onSubmit: (tx: { agentId: string, type: TransactionType, amount: number, note: string }) => void;
  onBack: () => void;
}

const TransactionEntryScreen: React.FC<TransactionEntryScreenProps> = ({ 
  userRole, agents, preselectedAgentId, preselectedType, editingTx, onSubmit, onBack 
}) => {
  const isMaster = userRole === UserRole.MASTER;
  
  const [agentId, setAgentId] = useState(editingTx?.agentId || preselectedAgentId || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [type, setType] = useState<TransactionType | null>(editingTx?.type || preselectedType);
  const [rawAmount, setRawAmount] = useState(editingTx ? editingTx.amount.toString() : '');
  const [note, setNote] = useState(editingTx?.note || '');
  const [isMounted, setIsMounted] = useState(false);
  
  const editableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (editableRef.current && agentId) {
      const formattedNum = rawAmount ? BigInt(rawAmount).toLocaleString() : '';
      const fullDisplay = `৳${formattedNum}`;
      
      if (editableRef.current.innerText !== fullDisplay) {
        editableRef.current.innerText = fullDisplay;
        
        const selection = window.getSelection();
        if (selection) {
          const range = document.createRange();
          range.selectNodeContents(editableRef.current);
          range.collapse(false);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    }
  }, [rawAmount, agentId]);

  const handleSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (range.startOffset < 1) {
        const newRange = document.createRange();
        newRange.setStart(editableRef.current!, 1);
        newRange.collapse(true);
        selection.removeAllRanges();
        selection.addRange(newRange);
      }
    }
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    if (isMaster) return;
    const target = e.currentTarget;
    const currentText = target.innerText;
    let digitsOnly = currentText.replace(/[^0-9]/g, '');
    if (digitsOnly.length > 1 && digitsOnly.startsWith('0')) {
      digitsOnly = digitsOnly.replace(/^0+/, '');
    }
    setRawAmount(digitsOnly);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isMaster) return;
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (e.key === 'Backspace' && range.startOffset <= 1 && range.endOffset <= 1) {
        e.preventDefault();
        return;
      }
      if (e.key === 'ArrowLeft' && range.startOffset <= 1) {
        e.preventDefault();
        return;
      }
    }
    const allowed = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'];
    if (!/[0-9]/.test(e.key) && !allowed.includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      handleStandardSubmit();
    }
  };

  const handleStandardSubmit = (e?: React.FormEvent) => {
    if (isMaster) return;
    e?.preventDefault();
    if (!agentId || !type) return alert('Data missing');
    const numericAmount = parseFloat(rawAmount) || 0;
    if (type !== TransactionType.DUE_ADJUSTMENT && numericAmount <= 0) {
      return alert('Enter valid amount');
    }
    onSubmit({ agentId, type, amount: numericAmount, note });
  };

  const handleGoBack = () => {
    if (editingTx) { onBack(); }
    else if (agentId && !preselectedAgentId) { setAgentId(''); }
    else { onBack(); }
  };

  const getHeaderLabel = () => {
    if (editingTx) return 'Update Record';
    if (!type) return 'New Entry';
    return type.replace('_', ' ');
  };

  if (!agentId) {
    return (
      <div className={`flex flex-col h-full bg-[#F9FAFB] transition-all duration-300 ${isMounted ? 'opacity-100' : 'opacity-0'} overflow-hidden font-sans`}>
        <header className="px-6 pt-12 pb-10 bg-[#E2136E] text-white z-20 shadow-xl rounded-b-[40px] relative overflow-hidden text-center">
          <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-10 -mt-10 blur-2xl"></div>
          <button onClick={onBack} className="absolute left-6 top-12 w-11 h-11 flex items-center justify-center bg-white/20 backdrop-blur-md rounded-2xl text-white text-xl active:scale-90 border border-white/30 transition-all z-10">←</button>
          <h1 className="text-2xl font-black tracking-tight uppercase relative z-0 mt-2">Select Agent</h1>
          <div className="relative z-10 mt-8">
            <input 
              type="text" 
              placeholder="Search by number..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
              className="w-full bg-white border-none rounded-[24px] px-12 py-5 outline-none font-bold text-slate-900 transition-all text-xl shadow-2xl placeholder:text-slate-300"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20 text-xl text-slate-400">🔍</span>
          </div>
        </header>

        <div className="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar pb-32">
          {agents.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()) || a.mobile.includes(searchTerm)).map(a => (
            <button 
              key={a.id} 
              onClick={() => setAgentId(a.id)} 
              className="w-full bg-white p-6 rounded-[32px] text-left flex justify-between items-center group active:scale-[0.98] transition-all border border-slate-100 shadow-sm"
            >
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-slate-50 text-[#E2136E] rounded-2xl flex items-center justify-center text-lg font-black border border-slate-100">
                  {a.name.charAt(0)}
                </div>
                <div>
                   <p className="font-black text-[#111827] text-lg leading-tight">{a.name}</p>
                   <p className="text-[12px] text-slate-400 font-bold uppercase mt-1 tracking-[0.1em]">{a.mobile}</p>
                </div>
              </div>
              <span className="text-slate-200 group-hover:text-[#E2136E] transition-colors text-2xl">→</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full bg-[#F9FAFB] transition-all duration-500 ${isMounted ? 'opacity-100' : 'opacity-0'} overflow-hidden font-sans relative`}>
      {/* 1. Header (Pink Background) */}
      <header className="px-6 pt-12 pb-20 bg-[#E2136E] text-white z-30 shadow-2xl relative rounded-b-[60px]">
        <div className="flex items-center justify-between mb-8">
           <button onClick={handleGoBack} className="w-11 h-11 flex items-center justify-center bg-white/20 backdrop-blur-md rounded-xl text-white text-xl active:scale-95 border border-white/30 transition-all">←</button>
           <p className="text-[10px] font-black text-white/60 uppercase tracking-[0.4em]">Official Terminal</p>
           <div className="w-11 h-11"></div> 
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter uppercase leading-none text-center">
          {getHeaderLabel()}
        </h1>
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-bl-full"></div>
      </header>

      <div className="flex-1 flex flex-col p-8 space-y-6 overflow-hidden -mt-10 relative z-40">
        
        {/* 2. Amount Box */}
        <div className="space-y-4">
           <div 
             className="w-full bg-white border border-slate-100 rounded-[48px] h-[140px] shadow-2xl shadow-slate-200/40 flex items-center justify-center px-10 transition-all focus-within:ring-4 focus-within:ring-[#E2136E]/5"
             onClick={() => editableRef.current?.focus()}
           >
             <div 
               ref={editableRef}
               contentEditable={!isMaster}
               inputMode="numeric"
               onInput={handleInput}
               onKeyDown={handleKeyDown}
               onSelect={handleSelection}
               onKeyUp={handleSelection}
               onClick={handleSelection}
               className="text-[64px] font-black text-[#111827] leading-none tracking-tighter text-center h-full outline-none bg-transparent whitespace-nowrap overflow-hidden flex-1 flex items-center justify-center"
               style={{ caretColor: '#E2136E' }}
               spellCheck="false"
             />
           </div>
        </div>

        {/* 3. Note Box (Remarks) - Label Removed as requested */}
        <div className="px-2">
           <div className="w-full bg-white border border-slate-100 rounded-[32px] p-6 focus-within:ring-4 focus-within:ring-[#E2136E]/5 transition-all shadow-sm">
             <input 
               type="text"
               placeholder="Write here..."
               value={note}
               onChange={(e) => setNote(e.target.value)}
               className="w-full bg-transparent outline-none font-bold text-[#111827] text-base text-center placeholder:text-slate-200"
             />
           </div>
        </div>

        {/* 4. Complete Action - Pink Background and Positioned Up */}
        <div className="pt-4 flex flex-col items-center">
           <button 
             onClick={handleStandardSubmit}
             disabled={!rawAmount || parseFloat(rawAmount) <= 0 || !type}
             className="w-full max-w-[320px] bg-[#E2136E] text-white font-black py-7 rounded-[40px] shadow-2xl shadow-rose-200 active:scale-95 transition-all text-[14px] uppercase tracking-[0.4em] disabled:opacity-20 flex items-center justify-center gap-4 border border-white/20"
           >
             <span>Complete</span>
             <span className="text-xl opacity-60">→</span>
           </button>
        </div>

        {/* Space Spacer (No name/number display) */}
        <div className="flex-1"></div>
      </div>

      <footer className="p-8 text-center opacity-10">
         <p className="text-[9px] font-black uppercase tracking-[0.8em] text-[#111827]">Secure Gateway</p>
      </footer>
    </div>
  );
};

export default TransactionEntryScreen;