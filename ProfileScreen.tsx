import React from 'react';
import { User, UserRole } from '../types';

interface ProfileScreenProps {
  user: User | null;
  onLogout: () => void;
  onBack: () => void;
  onOpenChat: () => void;
  onOpenBulkImport: () => void;
  onOpenBulkDsoImport: () => void;
  onOpenCleanup: () => void;
  onOpenDsoPasswords: () => void;
  onOpenAdminReset: () => void;
  onOpenDsoList: () => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ 
  user, onLogout, onBack, onOpenChat, onOpenBulkImport, onOpenBulkDsoImport, onOpenCleanup, onOpenDsoPasswords, onOpenAdminReset, onOpenDsoList
}) => {
  if (!user) return null;

  const isAdmin = user.role === UserRole.ADMIN;
  const isMaster = user.role === UserRole.MASTER;
  const canManage = isAdmin || isMaster;

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC] overflow-hidden font-sans">
      <header className="p-8 bg-white border-b border-slate-100 flex items-center justify-between shrink-0 z-20">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="w-12 h-12 flex items-center justify-center bg-slate-50 border border-slate-200/60 rounded-2xl text-slate-400 active:scale-95 transition-all">
            ←
          </button>
          <h1 className="text-2xl font-extrabold text-[#1A1A1A] tracking-tight">Security Center</h1>
        </div>
        <button 
          onClick={onLogout}
          className="w-12 h-12 flex items-center justify-center bg-rose-50 rounded-2xl text-[#E11D48] shadow-sm border border-rose-100 active:scale-95 transition-all"
        >
          🚪
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-8 pb-12 space-y-12 custom-scrollbar">
        {/* Executive Badge */}
        <div className="bg-white p-10 rounded-[48px] shadow-sm border border-slate-100 flex flex-col items-center relative overflow-hidden">
          <div className="w-24 h-24 bg-[#E2136E] text-white text-3xl font-extrabold flex items-center justify-center rounded-[32px] shadow-xl shadow-rose-100 mb-6 border-4 border-white">
            {user?.name?.charAt(0) || '?'}
          </div>
          <h2 className="text-2xl font-extrabold text-[#1A1A1A] leading-tight text-center">{user?.name}</h2>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.4em] mt-2">{user?.mobile}</p>
          <span className="mt-6 bg-[#1A1A1A] text-white text-[8px] font-extrabold px-5 py-2 rounded-full uppercase tracking-[0.2em]">
            LEVEL: {user?.role} AUTHORIZED
          </span>
        </div>

        {canManage ? (
          <div className="space-y-10">
            <section className="space-y-4">
              <p className="text-[10px] font-extrabold text-slate-300 uppercase tracking-[0.4em] ml-2">Audit Control</p>
              <div className="grid grid-cols-1 gap-4">
                <AdminActionCard title="Distribution Network" desc="Manage active officer registry" icon="👥" onClick={onOpenDsoList} />
                <AdminActionCard title="Credential Hub" desc="Manage security access keys" icon="🔒" onClick={onOpenDsoPasswords} />
                <AdminActionCard title="Coordination" desc="Global network broadcast" icon="🛰️" onClick={onOpenChat} />
              </div>
            </section>

            <section className="space-y-4">
              <p className="text-[10px] font-extrabold text-slate-300 uppercase tracking-[0.4em] ml-2">Core Operations</p>
              <div className="grid grid-cols-2 gap-4">
                <AdminSmallCard title="Import Hub" icon="📊" onClick={onOpenBulkImport} />
                <AdminSmallCard title="System Purge" icon="🧹" onClick={onOpenCleanup} />
                <AdminSmallCard title="Encryption" icon="🔑" onClick={onOpenAdminReset} />
                <AdminSmallCard title="Sync Staff" icon="👤" onClick={onOpenBulkDsoImport} />
              </div>
            </section>
          </div>
        ) : (
          <section className="space-y-4">
            <p className="text-[10px] font-extrabold text-slate-300 uppercase tracking-[0.4em] ml-2">Network Control</p>
            <div 
              onClick={onOpenChat}
              className="bg-[#E2136E] p-10 rounded-[48px] shadow-xl active:scale-[0.99] transition-all cursor-pointer relative overflow-hidden group"
            >
              <p className="text-white text-[10px] font-extrabold uppercase tracking-[0.3em] mb-3 opacity-60">Distribution Sync</p>
              <h3 className="text-2xl font-extrabold text-white leading-tight">Join Coordination Center</h3>
              <p className="text-white/70 text-xs mt-2 font-medium">Real-time broadcast with administrative staff</p>
              <div className="mt-8 flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                 <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-widest">Secure Link Online</span>
              </div>
            </div>
          </section>
        )}

        <footer className="text-center pt-12 pb-8 opacity-10">
           <p className="text-[10px] font-extrabold text-[#1A1A1A] uppercase tracking-[0.5em]">Enterprise Edition v36.0.4</p>
        </footer>
      </div>
    </div>
  );
};

const AdminActionCard = ({ title, desc, icon, onClick }: { title: string, desc: string, icon: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="w-full bg-white p-7 rounded-[32px] border border-slate-100 flex justify-between items-center active:scale-[0.99] transition-all text-left group shadow-sm"
  >
    <div className="flex items-center gap-6">
      <div className="w-14 h-14 bg-slate-50 text-[#1A1A1A] rounded-2xl flex items-center justify-center text-xl group-hover:text-[#E2136E] transition-colors border border-slate-50">
        {icon}
      </div>
      <div>
        <h3 className="text-base font-extrabold text-[#1A1A1A]">{title}</h3>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{desc}</p>
      </div>
    </div>
    <span className="text-slate-200 group-hover:text-[#E2136E] transition-colors text-xl">→</span>
  </button>
);

const AdminSmallCard = ({ title, icon, onClick }: { title: string, icon: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="bg-white p-8 rounded-[32px] border border-slate-100 flex flex-col items-center justify-center gap-4 active:scale-95 transition-all group shadow-sm"
  >
    <div className="w-12 h-12 bg-slate-50 rounded-[20px] flex items-center justify-center text-2xl border border-slate-50">
      {icon}
    </div>
    <span className="text-[9px] font-extrabold text-[#1A1A1A] uppercase tracking-[0.2em]">{title}</span>
  </button>
);

export default ProfileScreen;