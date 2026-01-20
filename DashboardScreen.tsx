
import React, { useMemo } from 'react';
import { User, Transaction, TransactionType, Agent, UserRole } from '../types';

interface DashboardScreenProps {
  user: User | null;
  operatingAsDSO: User | null;
  transactions: Transaction[];
  agents: Agent[];
  onNavigate: (screen: string, filter?: TransactionType | 'ALL') => void;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({ 
  user, operatingAsDSO, transactions, agents, onNavigate
}) => {
  const stats = useMemo(() => {
    return {
      cashGiven: transactions.filter(t => t.type === TransactionType.CASH_GIVEN).reduce((s, t) => s + t.amount, 0),
      cashReceived: transactions.filter(t => t.type === TransactionType.CASH_RECEIVED).reduce((s, t) => s + t.amount, 0),
      b2bSend: transactions.filter(t => t.type === TransactionType.B2B_SEND).reduce((s, t) => s + t.amount, 0),
      b2bReceive: transactions.filter(t => t.type === TransactionType.B2B_RECEIVE).reduce((s, t) => s + t.amount, 0),
      totalDue: agents.reduce((s, a) => s + a.currentDue, 0),
    };
  }, [transactions, agents]);

  const displayUser = operatingAsDSO || user;
  const displayUserName = displayUser?.name || 'Loading...';

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB] overflow-hidden animate-in fade-in duration-500 relative">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-[30%] bg-gradient-to-b from-slate-100/30 to-transparent pointer-events-none opacity-50"></div>
      
      <header className="px-6 pt-12 pb-4 shrink-0 z-10">
        <div className="flex justify-between items-center mb-6">
          <div className="flex flex-col">
             <div className="flex items-center gap-2 mb-1">
                <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.3)]"></span>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">Secure Session</p>
             </div>
             <h1 className="text-2xl font-black text-[#111827] tracking-tighter leading-none mb-2">
                {displayUserName}
             </h1>
             <div className="w-12 h-1 bg-[#E2136E] rounded-full opacity-90"></div>
          </div>
          <button 
            onClick={() => onNavigate('profile')} 
            className="w-11 h-11 bg-white border border-slate-200/60 rounded-xl flex items-center justify-center active:scale-95 transition-all shadow-sm"
          >
            <span className="text-xl opacity-60">⚙️</span>
          </button>
        </div>

        <div 
          className="ruby-gradient rounded-[32px] px-8 py-8 flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all shadow-xl shadow-rose-900/10 relative overflow-hidden"
          onClick={() => onNavigate('due-details')}
        >
          <div className="z-10">
            <p className="text-white/60 text-[9px] font-extrabold uppercase tracking-[0.3em] mb-2">Market Portfolio Due</p>
            <h2 className="text-4xl font-black text-white leading-none tracking-tighter">
              ৳{stats.totalDue.toLocaleString()}
            </h2>
          </div>
          <div className="z-10 bg-white/15 px-4 py-2 rounded-xl border border-white/10 backdrop-blur-md">
             <span className="text-white text-[9px] font-black uppercase tracking-widest">DETAILS</span>
          </div>
          <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
        </div>
      </header>

      {/* Grid Section */}
      <div className="flex-1 px-6 flex flex-col justify-center gap-6 pb-40">
        <div className="grid grid-cols-2 gap-4">
          <CompactTile label="Cash Given" value={stats.cashGiven} color="text-rose-600" icon="📤" bg="bg-rose-50/50" border="border-rose-100/30" onClick={() => onNavigate('all-transactions', TransactionType.CASH_GIVEN)} />
          <CompactTile label="Cash Received" value={stats.cashReceived} color="text-emerald-600" icon="📥" bg="bg-emerald-50/50" border="border-emerald-100/30" onClick={() => onNavigate('all-transactions', TransactionType.CASH_RECEIVED)} />
          <CompactTile label="B2B Sent" value={stats.b2bSend} color="text-blue-600" icon="📱" bg="bg-blue-50/50" border="border-blue-100/30" onClick={() => onNavigate('all-transactions', TransactionType.B2B_SEND)} />
          <CompactTile label="B2B Received" value={stats.b2bReceive} color="text-indigo-600" icon="📲" bg="bg-indigo-50/50" border="border-indigo-100/30" onClick={() => onNavigate('all-transactions', TransactionType.B2B_RECEIVE)} />
        </div>
      </div>
    </div>
  );
};

const CompactTile = ({ label, value, color, icon, bg, border, onClick }: { label: string, value: number, color: string, icon: string, bg: string, border: string, onClick: () => void }) => (
  <div 
    onClick={onClick} 
    className={`bg-white p-6 rounded-[28px] border ${border} active:scale-[0.97] transition-all cursor-pointer shadow-sm flex flex-col items-center text-center`}
  >
    <div className={`w-12 h-12 ${bg} rounded-2xl flex items-center justify-center text-xl mb-4 border border-black/5`}>
      {icon}
    </div>
    <p className="text-slate-400 text-[8px] font-black uppercase tracking-widest mb-2">{label}</p>
    <p className={`${color} text-lg font-black tracking-tighter leading-none`}>৳{value.toLocaleString()}</p>
  </div>
);

export default DashboardScreen;