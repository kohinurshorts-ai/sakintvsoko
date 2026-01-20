import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { User, UserRole, Agent, Transaction, TransactionType, HistorySnapshot, ChatMessage } from './types.ts';
import { MOCK_USERS, MOCK_AGENTS } from './constants.tsx';
import LoginScreen from './screens/LoginScreen.tsx';
import DashboardScreen from './screens/DashboardScreen.tsx';
import MasterDashboardScreen from './screens/MasterDashboardScreen.tsx';
import MasterDsoListScreen from './screens/MasterDsoListScreen.tsx';
import AgentListScreen from './screens/AgentListScreen.tsx';
import TransactionEntryScreen from './screens/TransactionEntryScreen.tsx';
import LedgerScreen from './screens/LedgerScreen.tsx';
import HistoryScreen from './screens/HistoryScreen.tsx';
import ProfileScreen from './screens/ProfileScreen.tsx';
import CommunityChatScreen from './screens/CommunityChatScreen.tsx';
import BulkImportScreen from './screens/BulkImportScreen.tsx';
import MasterDSOPicker from './components/MasterDSOPicker.tsx';
import AllTransactionsScreen from './screens/AllTransactionsScreen.tsx';
import BulkDsoImportScreen from './screens/BulkDsoImportScreen.tsx';
import CleanupToolScreen from './screens/CleanupToolScreen.tsx';
import DsoPasswordManagerScreen from './screens/DsoPasswordManagerScreen.tsx';
import AdminPasswordResetScreen from './screens/AdminPasswordResetScreen.tsx';
import DsoListScreen from './screens/DsoListScreen.tsx';
import DueDetailsScreen from './screens/DueDetailsScreen.tsx';

const SESSION_KEY = 'nagad_elite_session_prod_v5';
const GLOBAL_AGENTS_KEY = 'nagad_global_agents_prod_v5';
const GLOBAL_TRANSACTIONS_KEY = 'nagad_global_transactions_prod_v5';
const GLOBAL_USERS_KEY = 'nagad_global_users_prod_v5';
const GLOBAL_HISTORY_KEY = 'nagad_global_history_prod_v5';
const GLOBAL_CHAT_KEY = 'nagad_global_chat_prod_v5';

interface NavigationState {
  screen: string;
  txInitialFilter?: TransactionType | 'ALL';
  selectedAgentId?: string | null;
  selectedTxType?: TransactionType | null;
  editingTxId?: string | null;
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(GLOBAL_USERS_KEY);
    return saved ? JSON.parse(saved) : MOCK_USERS;
  });

  const [agents, setAgents] = useState<Agent[]>(() => {
    const saved = localStorage.getItem(GLOBAL_AGENTS_KEY);
    return saved !== null ? JSON.parse(saved) : MOCK_AGENTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(GLOBAL_TRANSACTIONS_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [historySnapshots, setHistorySnapshots] = useState<HistorySnapshot[]>(() => {
    const saved = localStorage.getItem(GLOBAL_HISTORY_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(GLOBAL_CHAT_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [operatingAsDSO, setOperatingAsDSO] = useState<User | null>(null);
  
  const [currentScreen, setCurrentScreen] = useState<string>('dashboard');
  const [txInitialFilter, setTxInitialFilter] = useState<TransactionType | 'ALL'>('ALL');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [selectedTxType, setSelectedTxType] = useState<TransactionType | null>(null);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);

  const [showResetModal, setShowResetModal] = useState(false);
  const [masterSelectedDsoMobile, setMasterSelectedDsoMobile] = useState<string | null>(null);

  useEffect(() => { if (users.length > 0) localStorage.setItem(GLOBAL_USERS_KEY, JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem(GLOBAL_AGENTS_KEY, JSON.stringify(agents)); }, [agents]);
  useEffect(() => { localStorage.setItem(GLOBAL_TRANSACTIONS_KEY, JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem(GLOBAL_HISTORY_KEY, JSON.stringify(historySnapshots)); }, [historySnapshots]);
  useEffect(() => { localStorage.setItem(GLOBAL_CHAT_KEY, JSON.stringify(chatMessages)); }, [chatMessages]);
  useEffect(() => {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }, [user]);

  const parseHash = useCallback(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash || hash === '/') return { screen: 'dashboard' };
    
    const parts = hash.split('?');
    const screen = parts[0];
    const params = new URLSearchParams(parts[1] || '');
    
    return {
      screen,
      txInitialFilter: (params.get('filter') as any) || 'ALL',
      selectedAgentId: params.get('agentId'),
      selectedTxType: (params.get('txType') as any) || null,
      editingTxId: params.get('editId')
    };
  }, []);

  const syncStateFromHash = useCallback(() => {
    const state = parseHash();
    setCurrentScreen(state.screen);
    setTxInitialFilter(state.txInitialFilter || 'ALL');
    setSelectedAgentId(state.selectedAgentId || null);
    setSelectedTxType(state.selectedTxType || null);
    setEditingTxId(state.editingTxId || null);
  }, [parseHash]);

  useEffect(() => {
    window.addEventListener('hashchange', syncStateFromHash);
    syncStateFromHash();
    return () => window.removeEventListener('hashchange', syncStateFromHash);
  }, [syncStateFromHash]);

  const handleNavigate = useCallback((screen: string, filter: TransactionType | 'ALL' = 'ALL') => {
    if (user?.role === UserRole.MASTER) {
      if (screen === 'entry') return; 
      if (screen === 'agents' && !masterSelectedDsoMobile) {
        window.location.hash = 'master-dso-list';
        return;
      }
    }
    const filterParam = filter !== 'ALL' ? `?filter=${filter}` : '';
    window.location.hash = `${screen}${filterParam}`;
  }, [user, masterSelectedDsoMobile]);

  const handleNavigateWithParams = useCallback((screen: string, params: Record<string, string | null>) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v) searchParams.set(k, v);
    });
    const queryString = searchParams.toString();
    window.location.hash = `${screen}${queryString ? '?' + queryString : ''}`;
  }, []);

  const handleNavigateBack = useCallback(() => {
    window.history.back();
  }, []);

  const activeDSO = useMemo(() => {
    const currentUser = (user?.role === UserRole.MASTER || user?.role === UserRole.ADMIN) ? operatingAsDSO : user;
    if (!currentUser) return null;
    return users.find(u => u.mobile === currentUser.mobile) || currentUser;
  }, [user, operatingAsDSO, users]);

  const allActiveDSOs = useMemo(() => {
    return users.filter(u => u.role === UserRole.DSO && u.status === 'active');
  }, [users]);

  const filteredAgents = useMemo(() => {
    if (user?.role === UserRole.MASTER) {
      if (masterSelectedDsoMobile) {
        return agents.filter(a => a.assignedDsoMobile === masterSelectedDsoMobile);
      }
      return agents;
    }
    if (!activeDSO) return [];
    return agents.filter(a => a.assignedDsoMobile === activeDSO.mobile);
  }, [agents, activeDSO, user, masterSelectedDsoMobile]);

  const dsoTransactions = useMemo(() => {
    if (user?.role === UserRole.MASTER) return transactions;
    if (!activeDSO) return [];
    return transactions.filter(t => t.dsoId === activeDSO.id);
  }, [transactions, activeDSO, user]);

  useEffect(() => {
    if (user && !operatingAsDSO) {
      if (user.role === UserRole.DSO) {
        setOperatingAsDSO(user);
      } else {
        const firstDso = users.find(u => u.role === UserRole.DSO && u.status === 'active');
        if (firstDso) setOperatingAsDSO(firstDso);
      }
    }
  }, [user, users, operatingAsDSO]);

  const handleLogin = (mobile: string, pass: string) => {
    const foundUser = users.find(u => u.mobile === mobile.trim());
    if (!foundUser || foundUser.password !== pass.trim()) {
      alert('Invalid credentials!');
      return;
    }
    setUser(foundUser);
    setMasterSelectedDsoMobile(null);
    if (foundUser.role === UserRole.DSO) {
      setOperatingAsDSO(foundUser);
    } else {
      const firstDso = users.find(u => u.role === UserRole.DSO && u.status === 'active');
      setOperatingAsDSO(firstDso || null);
    }
    window.location.hash = 'dashboard';
  };

  const handleLogout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setOperatingAsDSO(null);
    setMasterSelectedDsoMobile(null);
    window.location.hash = 'login';
  };

  const getBalanceImpact = (type: TransactionType, amount: number): number => {
    if (type === TransactionType.DUE_ADJUSTMENT) return amount;
    return 0;
  };

  const handleEditTransaction = (txId: string) => {
    if (user?.role === UserRole.MASTER) return;
    const tx = transactions.find(t => t.id === txId);
    if (tx) {
      handleNavigateWithParams('entry', {
        agentId: tx.agentId,
        txType: tx.type,
        editId: txId
      });
    }
  };

  const handleTransactionSubmit = (txData: { agentId: string, type: TransactionType, amount: number, note: string }) => {
    if (user?.role === UserRole.MASTER) return;
    if (editingTxId) {
      const oldTx = transactions.find(t => t.id === editingTxId);
      if (oldTx) {
        const oldImpact = getBalanceImpact(oldTx.type, oldTx.amount);
        setAgents(prev => prev.map(a => a.id === oldTx.agentId ? { ...a, currentDue: a.currentDue - oldImpact } : a));
      }
      const newImpact = getBalanceImpact(txData.type, txData.amount);
      setAgents(prev => prev.map(a => a.id === txData.agentId ? { ...a, currentDue: a.currentDue + newImpact } : a));
      setTransactions(prev => prev.map(t => t.id === editingTxId ? { ...t, ...txData } : t));
      setEditingTxId(null);
    } else {
      const newTx = { 
        ...txData, 
        id: Math.random().toString(36).substr(2, 9), 
        timestamp: new Date().toISOString(), 
        dsoId: activeDSO?.id || 'sys' 
      };
      const impact = getBalanceImpact(txData.type, txData.amount);
      setAgents(p => p.map(a => a.id === txData.agentId ? { ...a, currentDue: a.currentDue + impact } : a));
      setTransactions(p => [newTx, ...p]);
    }
    handleNavigate('all-transactions', txData.type);
  };

  const handleDeleteTransaction = (txId: string) => {
    if (user?.role === UserRole.MASTER) return;
    const tx = transactions.find(t => t.id === txId);
    if (!tx) return;
    const impact = getBalanceImpact(tx.type, tx.amount);
    setAgents(prev => prev.map(a => a.id === tx.agentId ? { ...a, currentDue: a.currentDue - impact } : a));
    setTransactions(prev => prev.filter(t => t.id !== txId));
  };

  if (!user) return <LoginScreen onLogin={handleLogin} />;

  return (
    <div className="h-full w-full max-w-md mx-auto relative bg-[#F8FAFC] flex flex-col shadow-2xl overflow-hidden border-x border-slate-200">
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {user?.role === UserRole.ADMIN && (
          <MasterDSOPicker 
            role={user.role}
            currentDSO={activeDSO} 
            onSelect={(dso) => { 
              setOperatingAsDSO(dso); 
              handleNavigate('dashboard');
            }} 
            dsos={allActiveDSOs} 
          />
        )}

        <main className={`flex-1 relative overflow-hidden flex flex-col ${['entry', 'bulk-import', 'bulk-dso-import', 'ledger', 'due-details'].includes(currentScreen) ? 'pb-0' : ''}`}>
          {currentScreen === 'dashboard' && (
             user.role === UserRole.MASTER 
             ? <MasterDashboardScreen user={user} transactions={transactions} agents={agents} dsos={allActiveDSOs} onNavigate={handleNavigate} />
             : <DashboardScreen user={user} operatingAsDSO={activeDSO} transactions={dsoTransactions} agents={filteredAgents} onNavigate={handleNavigate} />
          )}
          {currentScreen === 'master-dso-list' && <MasterDsoListScreen dsos={allActiveDSOs} transactions={transactions} onSelectDso={(mobile) => { setMasterSelectedDsoMobile(mobile); handleNavigate('agents'); }} onBack={handleNavigateBack} />}
          {currentScreen === 'all-transactions' && <AllTransactionsScreen user={user} initialFilter={txInitialFilter} transactions={dsoTransactions} agents={agents} onBack={handleNavigateBack} onNewEntry={(forcedType) => { if(user.role === UserRole.MASTER) return; handleNavigateWithParams('entry', { txType: forcedType || null }); }} onSelectAgentLedger={(id) => { handleNavigateWithParams('ledger', { agentId: id }); }} onNavigateToAgents={() => handleNavigate('agents')} />}
          {currentScreen === 'agents' && <AgentListScreen user={user} agents={filteredAgents} allDsos={allActiveDSOs} onSelectAgent={(id) => { handleNavigateWithParams('ledger', { agentId: id }); }} onNewTx={(id, type) => { if(user.role === UserRole.MASTER) return; handleNavigateWithParams('entry', { agentId: id, txType: type }); }} onAddAgent={(a) => { if(user.role === UserRole.MASTER) return; setAgents(p => [...p, { ...a, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString(), status: 'active' }]); }} onBack={handleNavigateBack} onBulkDelete={(ids) => { if(user.role === UserRole.MASTER) return; setAgents(p => p.filter(a => !ids.includes(a.id))); }} onBulkImport={() => { if(user.role === UserRole.MASTER) return; handleNavigate('bulk-import'); }} />}
          {currentScreen === 'entry' && <TransactionEntryScreen userRole={user.role} key={`${selectedAgentId}-${selectedTxType}-${editingTxId}`} agents={agents} preselectedAgentId={selectedAgentId} preselectedType={selectedTxType} editingTx={editingTxId ? transactions.find(t => t.id === editingTxId) : undefined} onSubmit={handleTransactionSubmit} onBack={handleNavigateBack} />}
          {currentScreen === 'ledger' && selectedAgentId && <LedgerScreen user={user} agent={agents.find(a => a.id === selectedAgentId)!} transactions={transactions.filter(t => t.agentId === selectedAgentId)} onDelete={handleDeleteTransaction} onEdit={handleEditTransaction} onBack={handleNavigateBack} />}
          {currentScreen === 'history' && <HistoryScreen user={user} snapshots={historySnapshots.filter(s => user.role === UserRole.MASTER ? true : s.dsoId === activeDSO?.id)} activeTransactions={transactions} agents={agents} onDeleteSnapshot={(id) => { if(user.role === UserRole.MASTER) return; setHistorySnapshots(p => p.filter(s => s.id !== id)); }} onDeleteTransaction={handleDeleteTransaction} onEditTransaction={handleEditTransaction} onBack={handleNavigateBack} />}
          {currentScreen === 'profile' && <ProfileScreen user={user} onLogout={handleLogout} onBack={handleNavigateBack} onOpenChat={() => handleNavigate('community-chat')} onOpenBulkImport={() => handleNavigate('bulk-import')} onOpenBulkDsoImport={() => handleNavigate('bulk-dso-import')} onOpenCleanup={() => handleNavigate('cleanup')} onOpenDsoPasswords={() => handleNavigate('dso-passwords')} onOpenAdminReset={() => handleNavigate('admin-reset')} onOpenDsoList={() => handleNavigate('dso-list')} />}
          {currentScreen === 'community-chat' && <CommunityChatScreen user={user!} allUsers={users} messages={chatMessages} onSendMessage={(text) => setChatMessages(p => [...p, { id: Math.random().toString(36).substr(2, 9), senderId: user!.id, senderName: user!.name, senderRole: user!.role, text, timestamp: new Date().toISOString() }])} onBack={handleNavigateBack} />}
          {currentScreen === 'bulk-import' && <BulkImportScreen existingAgents={agents} onImport={(newA) => { setAgents(prev => { const next = [...prev]; newA.forEach(agent => { if (!next.some(existing => existing.mobile === agent.mobile)) next.push(agent); }); return next; }); handleNavigateBack(); }} onBack={handleNavigateBack} />}
          {currentScreen === 'bulk-dso-import' && <BulkDsoImportScreen onImport={(dsoPayload) => { setUsers(prev => { const next = [...prev]; dsoPayload.forEach(pd => { const existingIdx = next.findIndex(u => u.mobile === pd.mobile); if (existingIdx > -1) next[existingIdx] = { ...next[existingIdx], name: pd.name }; else next.push({ id: Math.random().toString(36).substr(2, 9), name: pd.name, mobile: pd.mobile, password: '112233', role: UserRole.DSO, status: 'active' }); }); return next; }); handleNavigateBack(); }} onBack={handleNavigateBack} />}
          {currentScreen === 'cleanup' && <CleanupToolScreen agents={agents} onConfirmDelete={(ids) => { setAgents(p => p.filter(a => !ids.includes(a.id))); handleNavigateBack(); }} onDeleteAll={() => { setAgents([]); setTransactions([]); setHistorySnapshots([]); handleNavigateBack(); }} onBack={handleNavigateBack} />}
          {currentScreen === 'dso-passwords' && <DsoPasswordManagerScreen dsos={users.filter(u => u.role === UserRole.DSO)} onUpdatePassword={(id, pass) => setUsers(prev => prev.map(u => u.id === id ? { ...u, password: pass } : u))} onBack={handleNavigateBack} />}
          {currentScreen === 'admin-reset' && <AdminPasswordResetScreen onReset={(curr, next) => { if (curr === user?.password) { setUsers(prev => prev.map(u => u.id === user!.id ? { ...u, password: next } : u)); alert('Password changed successfully'); handleNavigateBack(); } else { alert('Current password is incorrect'); } }} onBack={handleNavigateBack} />}
          {currentScreen === 'dso-list' && <DsoListScreen users={users.filter(u => u.role === UserRole.DSO)} onAdd={(name, mobile, pass) => setUsers(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), name, mobile, password: pass, role: UserRole.DSO, status: 'active' }])} onUpdate={(id, name, mobile) => setUsers(prev => prev.map(u => u.id === id ? { ...u, name, mobile } : u))} onUpdateStatus={(id, status) => setUsers(prev => prev.map(u => u.id === id ? { ...u, status } : u))} onBack={handleNavigateBack} />}
          {currentScreen === 'due-details' && <DueDetailsScreen user={user} agents={agents} onEdit={(id) => { handleNavigateWithParams('ledger', { agentId: id }); }} onReset={(id) => { if(user.role === UserRole.MASTER) return; if(window.confirm('Reset balance for this agent?')) { setAgents(p => p.map(a => a.id === id ? { ...a, currentDue: 0 } : a)); } }} onBack={handleNavigateBack} />}
        </main>

        {!['entry', 'bulk-import', 'bulk-dso-import', 'ledger', 'due-details'].includes(currentScreen) && (
          <div className="absolute bottom-16 left-0 right-0 px-8 z-[100] pointer-events-none">
            <nav className="glass-light rounded-[32px] h-[72px] flex items-center justify-around px-4 shadow-2xl pointer-events-auto border border-white/60">
              <NavBtn active={currentScreen === 'dashboard'} icon="🏠" onClick={() => handleNavigate('dashboard')} />
              <NavBtn active={['agents', 'master-dso-list'].includes(currentScreen)} icon="👥" onClick={() => handleNavigate('agents')} />
              {user.role !== UserRole.MASTER && (
                <div className="relative -top-8">
                  <button onClick={() => setShowResetModal(true)} className="w-16 h-16 ruby-gradient text-white rounded-full flex items-center justify-center shadow-2xl shadow-rose-400 active:scale-90 transition-all border-[6px] border-[#F8FAFC]">
                    <span className="text-2xl">🧹</span>
                  </button>
                </div>
              )}
              <NavBtn active={currentScreen === 'history'} icon="📁" onClick={() => handleNavigate('history')} />
              <NavBtn active={currentScreen === 'profile'} icon="⚙️" onClick={() => handleNavigate('profile')} />
            </nav>
          </div>
        )}
      </div>

      {showResetModal && user.role !== UserRole.MASTER && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[2000] flex items-center justify-center px-8">
          <div className="w-full bg-white rounded-[40px] p-8 shadow-2xl animate-in zoom-in-95 border border-slate-100 max-w-[320px]">
            <h2 className="text-xl font-black text-slate-900 text-center mb-2 tracking-tight">Daily Settlement</h2>
            <p className="text-slate-400 text-[10px] text-center font-bold mb-8 uppercase tracking-[0.2em]">Clear and archive logs</p>
            <div className="flex flex-col gap-3">
              <button onClick={() => {
                if (activeDSO) {
                  const dsoTxs = transactions.filter(t => t.dsoId === activeDSO.id);
                  const snapshot = {
                    id: Math.random().toString(36).substr(2, 9), date: new Date().toISOString(), dsoId: activeDSO.id, dsoName: activeDSO.name, totalDue: filteredAgents.reduce((s, a) => s + a.currentDue, 0),
                    stats: {
                      cashGiven: dsoTxs.filter(t => t.type === TransactionType.CASH_GIVEN).reduce((s, t) => s + t.amount, 0),
                      cashReceived: dsoTxs.filter(t => t.type === TransactionType.CASH_RECEIVED).reduce((s, t) => s + t.amount, 0),
                      b2bSend: dsoTxs.filter(t => t.type === TransactionType.B2B_SEND).reduce((s, t) => s + t.amount, 0),
                      b2bReceive: dsoTxs.filter(t => t.type === TransactionType.B2B_RECEIVE).reduce((s, t) => s + t.amount, 0),
                    },
                    transactions: [...dsoTxs],
                  };
                  setHistorySnapshots(p => [snapshot, ...p]);
                  setTransactions(p => p.filter(t => t.dsoId !== activeDSO.id));
                  setAgents(p => p.map(a => filteredAgents.some(fa => fa.id === a.id) ? { ...a, currentDue: 0 } : a));
                  setShowResetModal(false);
                  handleNavigate('dashboard');
                }
              }} className="w-full ruby-gradient text-white font-black py-4 rounded-2xl shadow-xl text-[10px] uppercase tracking-widest active:scale-95">Confirm</button>
              <button onClick={() => setShowResetModal(false)} className="w-full py-2 text-slate-400 font-bold text-[9px] uppercase tracking-widest">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const NavBtn = ({ active, icon, onClick }: { active: boolean, icon: string, onClick: () => void }) => (
  <button onClick={onClick} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${active ? 'bg-rose-50 text-[#E2136E]' : 'text-slate-300'}`}>
    <span className="text-xl">{icon}</span>
  </button>
);

export default App;