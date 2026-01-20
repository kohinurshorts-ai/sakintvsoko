
import React, { useState, useMemo, useEffect } from 'react';
import { Transaction, TransactionType, Agent, UserRole, User } from '../types';

interface AllTransactionsScreenProps {
  user: User | null;
  initialFilter: TransactionType | 'ALL';
  transactions: Transaction[];
  agents: Agent[];
  onBack: () => void;
  onNewEntry: (forcedType?: TransactionType) => void;
  onSelectAgentLedger: (agentId: string) => void;
  onNavigateToAgents: () => void;
}

const AllTransactionsScreen: React.FC<AllTransactionsScreenProps> = ({ 
  user, initialFilter, transactions, agents, onBack, onNewEntry, onSelectAgentLedger, onNavigateToAgents
}) => {
  const [filterType, setFilterType] = useState<TransactionType | 'ALL'>(initialFilter);
  const isMaster = user?.role === UserRole.MASTER;

  useEffect(() => {
    setFilterType(initialFilter);
  }, [initialFilter]);

  const filteredTransactions = useMemo(() => {
    let list = [...transactions];
    if (filterType !== 'ALL') {
      list = list.filter(t => t.type === filterType);
    }
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [transactions, filterType]);

  const getTypeStyle = (type: TransactionType) => {
    switch (type) {
      case TransactionType.CASH_RECEIVED:
      case TransactionType.B2B_RECEIVE:
        return { color: 'text-[#059669]', icon: '📥', bg: 'bg-emerald-50' };
      case TransactionType.CASH_GIVEN:
      case TransactionType.B2B_SEND:
        return { color: 'text-[#DC2626]', icon: '📤', bg: 'bg-rose-50' };
      case TransactionType.DUE_ADJUSTMENT:
        return { color: 'text-indigo-600', icon: '📝', bg: 'bg-indigo-50' };
      default:
        return { color: 'text-slate-500', icon: '📝', bg: 'bg-slate-50' };
    }
  };

  const isDueFilter = filterType === TransactionType.DUE_ADJUSTMENT;

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB] overflow-hidden animate-in fade-in duration-500 font-sans">
      <header className="px-6 pt-10 pb-6 bg-white border-b border-slate-100 flex items-center justify-between shrink-0 shadow-sm">
        <div className="flex items-center gap-5">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-xl text-slate-400 active:scale-95 border border-slate-200/60">←</button>
          <div>
            <h1 className="text-xl font-black text-[#111827] tracking-tight leading-none uppercase">
              {isMaster ? 'Audit Hub' : (filterType === 'ALL' ? 'Activity' : (isDueFilter ? 'Adjustments' : filterType.replace('_', ' ')))}
            </h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Official Logs</p>
          </div>
        </div>
      </header>

      <div className="px-6 py-4 bg-white shrink-0 border-b border-slate-50">
        <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
          <FilterPill active={filterType === 'ALL'} label="All" onClick={() => setFilterType('ALL')} />
          <FilterPill active={filterType === TransactionType.CASH_GIVEN} label="Given" onClick={() => setFilterType(TransactionType.CASH_GIVEN)} />
          <FilterPill active={filterType === TransactionType.CASH_RECEIVED} label="Received" onClick={() => setFilterType(TransactionType.CASH_RECEIVED)} />
          <FilterPill active={filterType === TransactionType.B2B_SEND} label="Sent" onClick={() => setFilterType(TransactionType.B2B_SEND)} />
          <FilterPill active={filterType === TransactionType.B2B_RECEIVE} label="Recv" onClick={() => setFilterType(TransactionType.B2B_RECEIVE)} />
          <FilterPill active={isDueFilter} label="ADJ" onClick={() => setFilterType(TransactionType.DUE_ADJUSTMENT)} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-3 pb-48 custom-scrollbar">
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map(tx => {
            const style = getTypeStyle(tx.type);
            const agent = agents.find(a => a.id === tx.agentId);
            const isOut = [TransactionType.CASH_GIVEN, TransactionType.B2B_SEND].includes(tx.type);
            const isManualDue = tx.type === TransactionType.DUE_ADJUSTMENT;
            
            return (
              <div key={tx.id} onClick={() => onSelectAgentLedger(tx.agentId)} className="bg-white rounded-[24px] p-5 border border-slate-100 shadow-sm flex justify-between items-center active:scale-[0.99] transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 ${style.bg} rounded-xl flex items-center justify-center text-lg border border-slate-100/30`}>{style.icon}</div>
                  <div>
                    <h3 className="font-black text-[#111827] leading-tight text-[13px]">{agent?.name || 'Authorized Point'}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter opacity-80">
                        {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(tx.timestamp).toLocaleDateString([], { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-[15px] font-black tracking-tighter ${style.color}`}>{isManualDue ? '' : (isOut ? '-' : '+')}৳{tx.amount.toLocaleString()}</p>
                  <p className="text-[7px] font-black text-slate-300 uppercase tracking-[0.2em] mt-0.5">{isManualDue ? 'BALANCE' : (tx.type.split('_')[1] || 'TX')}</p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center opacity-10 text-center px-10">
            <div className="w-16 h-16 bg-slate-50 rounded-[24px] flex items-center justify-center text-3xl mb-4 border border-slate-100"></div>
            <p className="text-[10px] font-black text-[#111827] uppercase tracking-[0.3em]">No Activity Records</p>
          </div>
        )}
      </div>

      {!isMaster && (
        <div className="absolute bottom-[150px] left-0 right-0 px-8 pointer-events-none z-[40]">
          <button 
            onClick={() => {
              const preSelected = filterType === 'ALL' ? undefined : filterType;
              if (isDueFilter) onNavigateToAgents();
              else onNewEntry(preSelected);
            }}
            className="w-full bg-[#E2136E] text-white font-black py-5 rounded-[24px] shadow-xl active:scale-[0.97] transition-all text-[11px] uppercase tracking-[0.3em] pointer-events-auto flex items-center justify-center gap-3 border border-white/5"
          >
            <span>{isDueFilter ? 'Adjust Balance' : 'New Transaction'}</span>
            <span className="text-lg opacity-40">＋</span>
          </button>
        </div>
      )}
    </div>
  );
};

const FilterPill = ({ active, label, onClick }: { active: boolean, label: string, onClick: () => void }) => (
  <button onClick={onClick} className={`px-5 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all shrink-0 border ${active ? 'bg-[#111827] text-white border-[#111827] shadow-sm' : 'bg-white text-slate-400 border-slate-100'}`}>
    {label}
  </button>
);

export default AllTransactionsScreen;
