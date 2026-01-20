
import React, { useState } from 'react';
import { Agent, User, UserRole } from '../types';

interface DueDetailsScreenProps {
  user: User | null;
  agents: Agent[];
  onEdit: (id: string) => void;
  onReset: (id: string) => void;
  onBack: () => void;
}

const DueDetailsScreen: React.FC<DueDetailsScreenProps> = ({ user, agents, onEdit, onReset, onBack }) => {
  const [search, setSearch] = useState('');
  const isMaster = user?.role === UserRole.MASTER;
  
  const agentsWithDue = agents.filter(a => a.currentDue !== 0);
  const filtered = agentsWithDue.filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase()) || 
    a.area.toLowerCase().includes(search.toLowerCase()) ||
    a.mobile.includes(search)
  );

  const totalDueSum = agentsWithDue.reduce((sum, a) => sum + a.currentDue, 0);

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC] overflow-hidden animate-in slide-in-from-right duration-500">
      <header className="px-6 pt-10 pb-6 bg-white border-b border-slate-100 flex items-center justify-between shrink-0 z-30 shadow-sm">
        <div className="flex items-center gap-5">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-xl text-slate-400 active:scale-90 transition-all border border-slate-100">←</button>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Outstanding Dues</h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Allocation Map</p>
          </div>
        </div>
      </header>

      <div className="px-6 py-6 bg-white shrink-0 border-b border-slate-50">
        <div className="ruby-gradient rounded-[28px] p-8 shadow-2xl shadow-rose-100 flex justify-between items-center mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-bl-[60px]"></div>
          <div>
            <p className="text-rose-100/60 text-[9px] font-black uppercase tracking-[0.4em] mb-2">Aggregate Outstanding</p>
            <p className="text-3xl font-black text-white tracking-tighter">৳{totalDueSum.toLocaleString()}</p>
          </div>
          <div className="text-right">
             <div className="w-12 h-12 bg-white/10 rounded-2xl flex flex-col items-center justify-center border border-white/20">
               <span className="text-white text-lg font-black">{agentsWithDue.length}</span>
               <span className="text-rose-100/40 text-[6px] font-black uppercase">Points</span>
             </div>
          </div>
        </div>

        <div className="relative">
          <input type="text" placeholder="Search outstanding points..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-12 py-5 outline-none text-xl font-extrabold focus:ring-4 focus:ring-rose-50 transition-all shadow-sm"/>
          <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20 text-xl">🔍</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 pb-20 custom-scrollbar">
        {filtered.length > 0 ? (
          filtered.map(agent => (
            <div key={agent.id} className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-sm flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-extrabold text-slate-800 text-lg leading-tight">{agent.name}</h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">{agent.area}</span>
                    <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">{agent.mobile}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-xl font-black tracking-tighter ${agent.currentDue > 0 ? 'text-[#E2136E]' : 'text-emerald-500'}`}>৳{Math.abs(agent.currentDue).toLocaleString()}</p>
                  <span className={`text-[7px] font-black uppercase tracking-[0.2em] ${agent.currentDue > 0 ? 'text-rose-300' : 'text-emerald-300'}`}>{agent.currentDue > 0 ? 'DEBITED' : 'CREDITED'}</span>
                </div>
              </div>

              <div className={`grid ${isMaster ? 'grid-cols-1' : 'grid-cols-2'} gap-3`}>
                <button onClick={() => onEdit(agent.id)} className={`py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest active:scale-95 transition-all shadow-lg shadow-slate-200 ${isMaster ? 'ruby-gradient text-white' : 'bg-slate-900 text-white'}`}>
                  {isMaster ? 'Open Audit Ledger' : 'Manage Ledger'}
                </button>
                {!isMaster && (
                  <button onClick={() => onReset(agent.id)} className="bg-rose-50 text-rose-500 py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest border border-rose-100 active:scale-95 transition-all">Clear Balance</button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center opacity-20 py-20 text-center">
             <div className="text-5xl mb-6">✨</div>
             <p className="text-[11px] font-black uppercase tracking-[0.5em]">No Dues Detected</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DueDetailsScreen;
