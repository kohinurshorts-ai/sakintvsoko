
import React, { useState, useMemo } from 'react';
import { Agent, TransactionType, User, UserRole } from '../types';

interface AgentListScreenProps {
  user: User | null;
  agents: Agent[];
  allDsos: User[];
  onSelectAgent: (id: string) => void;
  onNewTx: (id: string, type: TransactionType) => void;
  onAddAgent: (agent: Omit<Agent, 'id' | 'createdAt' | 'status'>) => void;
  onBack: () => void;
  onBulkDelete: (agentIds: string[]) => void;
  onBulkImport: () => void;
}

const AgentListScreen: React.FC<AgentListScreenProps> = ({ 
  user, agents, allDsos, onSelectAgent, onNewTx, onAddAgent, onBack, onBulkDelete, onBulkImport 
}) => {
  const [search, setSearch] = useState('');
  const [modalAgentId, setModalAgentId] = useState<string | null>(null);
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAgentIds, setSelectedAgentIds] = useState<Set<string>>(new Set());

  const [newName, setNewName] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newArea, setNewArea] = useState('');
  const [assignedDsoMobile, setAssignedDsoMobile] = useState('');

  const isAdmin = user?.role === UserRole.ADMIN;
  const isMaster = user?.role === UserRole.MASTER;

  const filtered = useMemo(() => agents.filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase()) || 
    a.mobile.includes(search) ||
    a.area.toLowerCase().includes(search.toLowerCase())
  ), [agents, search]);

  const allVisibleSelected = useMemo(() => 
    filtered.length > 0 && filtered.every(a => selectedAgentIds.has(a.id)),
  [filtered, selectedAgentIds]);

  const handleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedAgentIds(prev => {
        const next = new Set(prev);
        filtered.forEach(a => next.delete(a.id));
        return next;
      });
    } else {
      setSelectedAgentIds(prev => {
        const next = new Set(prev);
        filtered.forEach(a => next.add(a.id));
        return next;
      });
    }
  };

  const handleAgentClick = (agentId: string) => {
    if (isBulkMode) {
      toggleSelectAgent(agentId);
      return;
    }
    setModalAgentId(agentId);
  };

  const toggleSelectAgent = (id: string) => {
    setSelectedAgentIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkDeleteAction = () => {
    if (isMaster || selectedAgentIds.size === 0) return;
    const confirmText = `Are you sure you want to delete ${selectedAgentIds.size} agents permanently?`;
    if (window.confirm(confirmText)) {
      onBulkDelete(Array.from(selectedAgentIds));
      setIsBulkMode(false);
      setSelectedAgentIds(new Set());
    }
  };

  const handleAddSubmit = () => {
    if (isMaster) return;
    if (!newName || !newMobile || !newArea || !assignedDsoMobile) {
      alert("Please provide all required information");
      return;
    }
    onAddAgent({
      name: newName,
      mobile: newMobile,
      area: newArea,
      assignedDsoMobile,
      currentDue: 0
    });
    setShowAddModal(false);
    setNewName(''); setNewMobile(''); setNewArea(''); setAssignedDsoMobile('');
  };

  const activeModalAgent = agents.find(a => a.id === modalAgentId);

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC] relative overflow-hidden pb-10 animate-in slide-in-from-right duration-500">
      <header className="p-6 bg-white border-b border-slate-100 shrink-0 shadow-sm z-20">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-4">
            <button onClick={isBulkMode ? () => { setIsBulkMode(false); setSelectedAgentIds(new Set()); } : onBack} className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-xl text-slate-500 active:scale-90 transition-all border border-slate-100">
              {isBulkMode ? '✕' : '←'}
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">
                {isBulkMode ? `${selectedAgentIds.size} Selected` : (isMaster ? 'Audit Registry' : 'Agent Registry')}
              </h1>
              {isBulkMode && (
                <button onClick={handleSelectAll} className="text-[9px] font-black text-[#E2136E] uppercase tracking-widest mt-1 text-left active:opacity-50">
                  {allVisibleSelected ? 'Deselect All' : 'Select All Visible'}
                </button>
              )}
            </div>
          </div>
          
          {isAdmin && !isMaster && (
            <div className="flex items-center gap-2">
              {!isBulkMode && (
                <>
                  <button onClick={() => setShowAddModal(true)} className="w-10 h-10 flex items-center justify-center ruby-gradient text-white rounded-xl shadow-lg active:scale-90 transition-all border border-white/20">
                    <span className="text-xl">➕</span>
                  </button>
                  <button onClick={() => setIsBulkMode(true)} className="w-10 h-10 flex items-center justify-center bg-slate-900 text-white rounded-xl shadow-lg active:scale-90 transition-all">
                    <span className="text-lg">⚙️</span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <input type="text" placeholder="Search point or number..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-12 py-5 outline-none focus:ring-4 focus:ring-rose-500/5 transition-all font-extrabold text-slate-700 text-xl shadow-sm"/>
          <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-20 text-xl">🔍</span>
        </div>

        {isBulkMode && !isMaster && (
          <div className="mt-4 flex gap-2 animate-in slide-in-from-top-2">
            <button onClick={onBulkImport} className="flex-1 bg-emerald-50 text-emerald-600 font-black text-[10px] uppercase tracking-widest py-3 rounded-xl border border-emerald-100">CSV Import</button>
            <button disabled={selectedAgentIds.size === 0} onClick={handleBulkDeleteAction} className="flex-1 bg-rose-600 text-white font-black text-[10px] uppercase tracking-widest py-3 rounded-xl shadow-lg disabled:opacity-30">Delete Selected</button>
          </div>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar pb-32">
        {filtered.length > 0 ? (
          filtered.map(agent => (
            <div key={agent.id} onClick={() => handleAgentClick(agent.id)} className={`bg-white rounded-[28px] p-5 border shadow-sm flex justify-between items-center active:scale-[0.99] transition-all cursor-pointer ${selectedAgentIds.has(agent.id) ? 'border-[#E2136E] bg-rose-50/20' : 'border-slate-100'}`}>
              <div className="flex items-center gap-4 flex-1">
                {isBulkMode && (
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selectedAgentIds.has(agent.id) ? 'bg-[#E2136E] border-[#E2136E]' : 'border-slate-200'}`}>
                    {selectedAgentIds.has(agent.id) && <span className="text-white text-[10px]">✓</span>}
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-extrabold text-slate-800 leading-tight text-[15px]">{agent.name}</h3>
                    <span className="text-[7px] bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full uppercase font-black tracking-widest">{agent.area}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-black tracking-widest uppercase">{agent.mobile}</p>
                  <div className="flex items-center gap-1 mt-2">
                     <span className={`text-base font-black ${agent.currentDue > 0 ? 'text-[#E2136E]' : 'text-emerald-500'}`}>
                        ৳{Math.abs(agent.currentDue).toLocaleString()}
                     </span>
                  </div>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-300 transition-colors border border-slate-100">
                 <span className="text-lg">⚡</span>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center px-8 opacity-40">
            <span className="text-6xl mb-6">🏜️</span>
            <p className="text-xs font-black text-slate-800 uppercase tracking-widest">Registry Empty</p>
          </div>
        )}
      </div>

      {modalAgentId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[1000] flex items-end justify-center" onClick={() => setModalAgentId(null)}>
          <div className="w-full max-w-md bg-white rounded-t-[48px] p-8 pb-12 animate-in slide-in-from-bottom-full duration-300 shadow-2xl border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
            <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-6"></div>
            <div className="text-center mb-8">
               <h2 className="text-2xl font-black text-slate-900 leading-none mb-2">{activeModalAgent?.name}</h2>
               <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.4em]">{activeModalAgent?.mobile}</p>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {!isMaster && (
                <>
                  <QuickOption label="Cash Given" icon="📤" color="bg-rose-50 text-rose-600" onClick={() => onNewTx(modalAgentId, TransactionType.CASH_GIVEN)} />
                  <QuickOption label="Cash Received" icon="📥" color="bg-emerald-50 text-emerald-600" onClick={() => onNewTx(modalAgentId, TransactionType.CASH_RECEIVED)} />
                  <QuickOption label="B2B Send" icon="📱" color="bg-blue-50 text-blue-600" onClick={() => onNewTx(modalAgentId, TransactionType.B2B_SEND)} />
                  <QuickOption label="B2B Receive" icon="📲" color="bg-indigo-50 text-indigo-600" onClick={() => onNewTx(modalAgentId, TransactionType.B2B_RECEIVE)} />
                  <QuickOption label="DUE" icon="📝" color="bg-slate-900 text-white" onClick={() => onNewTx(modalAgentId, TransactionType.DUE_ADJUSTMENT)} />
                </>
              )}
              {isMaster && (
                <QuickOption label="Audit Profile" icon="🔎" color="bg-slate-50 text-slate-600" onClick={() => onSelectAgent(modalAgentId)} />
              )}
              <button onClick={() => setModalAgentId(null)} className="w-full flex items-center justify-center p-5 rounded-3xl bg-slate-50 text-slate-400 font-black uppercase text-[10px] tracking-[0.3em] mt-2 active:scale-95 transition-all">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && !isMaster && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-[1100] flex items-end justify-center px-4" onClick={() => setShowAddModal(false)}>
          <div className="w-full max-w-md bg-white rounded-t-[48px] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom-full duration-300" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-1.5 bg-slate-100 rounded-full mx-auto mb-8"></div>
            <h2 className="text-2xl font-black text-slate-900 text-center mb-8 tracking-tight">Onboard New Point</h2>
            <div className="space-y-4 mb-8">
              <InputGroup label="Shop Name" placeholder="e.g. Salim Telecom" value={newName} onChange={setNewName} />
              <InputGroup label="Mobile Number" placeholder="01XXXXXXXXX" value={newMobile} onChange={setNewMobile} />
              <InputGroup label="Territory" placeholder="e.g. Motijheel" value={newArea} onChange={setNewArea} />
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-3">Assign Officer</label>
                <select value={assignedDsoMobile} onChange={(e) => setAssignedDsoMobile(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-[24px] px-6 py-4 outline-none font-black text-slate-800 transition-all text-sm appearance-none shadow-sm">
                  <option value="">Select Official</option>
                  {allDsos.map(dso => (
                    <option key={dso.id} value={dso.mobile}>{dso.name} ({dso.mobile})</option>
                  ))}
                </select>
              </div>
            </div>
            <button onClick={handleAddSubmit} className="w-full ruby-gradient text-white font-black py-5 rounded-[24px] shadow-2xl transition-all text-xs uppercase tracking-[0.2em] mb-4">Add Agent</button>
            <button onClick={() => setShowAddModal(false)} className="w-full py-2 text-slate-300 font-bold text-[10px] uppercase tracking-widest text-center">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

const InputGroup = ({ label, placeholder, value, onChange }: any) => (
  <div className="space-y-2">
    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-3">{label}</label>
    <input type="text" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-slate-50 border border-slate-100 rounded-[24px] px-6 py-5 outline-none font-bold text-slate-800 transition-all text-base shadow-sm"/>
  </div>
);

const QuickOption = ({ label, icon, onClick, color }: { label: string, icon: string, onClick: () => void, color: string }) => (
  <button onClick={onClick} className={`w-full flex items-center justify-between p-5 rounded-[28px] font-black transition-all active:scale-[0.98] ${color} shadow-sm border border-black/5`}>
    <div className="flex items-center gap-5">
      <span className="text-xl">{icon}</span>
      <span className="text-[11px] uppercase tracking-widest">{label}</span>
    </div>
    <span className="opacity-30">→</span>
  </button>
);

export default AgentListScreen;
