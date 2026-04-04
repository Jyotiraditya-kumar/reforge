import { useState } from 'react';
import { useAuth } from '@context/AuthContext';
import { useWorkspace } from '@context/WorkspaceContext';
import Logo from './Logo';
import { 
  LogOut, Layers, Database, Zap, 
  ChevronDown, Plus, CloudDownload, Settings, Activity, Library, X, ShieldCheck
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import ProfileModal from '../features/profile/components/ProfileModal';
import UserProfilePhoto from '../features/profile/components/UserProfilePhoto';
import NewWorkspaceModal from './NewWorkspaceModal';
import IngestProblemModal from './IngestProblemModal';
import WorkspaceSettingsModal from './WorkspaceSettingsModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const context = useWorkspace();
  
  const { 
    workspace = null, 
    workspaces = [], 
    switchWorkspace = () => {}, 
    refreshWorkspaces = () => {}, 
    loading = false 
  } = context || {}; 

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNewWSModalOpen, setIsNewWSModalOpen] = useState(false);
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);

  const isInsideSector = location.pathname.split('/').filter(Boolean).length >= 2;
  const showSectorUI = user && workspace && isInsideSector;
  const activeWsKey = workspace?.key || localStorage.getItem('active_workspace_key') || workspaces[0]?.key;

  const navLinks = [
    { name: 'HUB', path: 'hub', icon: Database }, 
    { name: 'Explorer', path: 'explorer', icon: Layers }, 
    { name: 'Progress', path: 'progress', icon: Activity }, 
    { name: 'Recall', path: 'flashcards', icon: Library }, 
  ];

  return (
    <>
      <nav className="sticky top-0 z-[100] bg-slate-950 border-b border-white/5 px-3 md:px-6 py-2 shadow-xl">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center gap-2">
          
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <Link to="/" className="shrink-0">
              <Logo className="h-6 md:h-8" />
            </Link>

            {showSectorUI && (
              <div className="flex items-center bg-white/[0.03] p-1 rounded-xl border border-white/5 shrink-0">
                <div className="relative">
                  <button 
                    onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
                    className="flex items-center gap-2 px-2 md:px-3 py-1.5 hover:bg-white/5 rounded-lg transition-all min-w-[40px] h-[32px] md:h-[38px]"
                  >
                    <div className="p-1 rounded-md bg-theme-primary/10 text-theme-primary shrink-0">
                      <Zap size={14} />
                    </div>
                    <span className="hidden md:inline-block text-xs font-bold text-white uppercase italic truncate max-w-[120px]">
                      {workspace?.name}
                    </span>
                    <ChevronDown size={12} className={`text-slate-500 transition-transform ${isSwitcherOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isSwitcherOpen && (
                    <div className="hidden md:block">
                      <div className="fixed inset-0 z-40" onClick={() => setIsSwitcherOpen(false)} />
                      <div className="absolute top-full left-0 mt-3 w-60 bg-[#111827] border border-slate-800 rounded-[2rem] shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-2">
                        <div className="p-3 max-h-80 overflow-y-auto custom-scrollbar space-y-1">
                          {workspaces.map(ws => {
                            const isActive = workspace?.id === ws.id;
                            const wsColor = ws.config?.color || '#6366f1';
                            return (
                              <div
                                key={ws.id}
                                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all group border
                                  ${isActive ? 'bg-white/5 border-slate-700' : 'hover:bg-slate-800/50 border-transparent'}`}
                              >
                                <button
                                  onClick={() => { switchWorkspace(ws.id); setIsSwitcherOpen(false); }}
                                  className="flex items-center gap-3 flex-1 text-left"
                                >
                                   <div 
                                    className={`w-2 h-2 rounded-full transition-all ${isActive ? 'scale-125' : 'opacity-40'}`} 
                                    style={{ 
                                        backgroundColor: wsColor,
                                        boxShadow: isActive ? `0 0 12px ${wsColor}` : 'none' 
                                    }} 
                                   />
                                   <div className="text-left">
                                     <p className={`text-[11px] font-bold uppercase italic ${isActive ? 'text-white' : 'text-slate-400'}`}>
                                       {ws.name}
                                     </p>
                                     <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest">
                                       {ws.config?.labels?.grouping || 'General'} SECTOR
                                     </p>
                                   </div>
                                </button>
                                
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setIsSettingsOpen(true);
                                    setIsSwitcherOpen(false);
                                  }}
                                  className={`p-2 text-slate-500 hover:text-white rounded-lg transition-colors ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                                >
                                  <Settings size={14} />
                                </button>
                              </div>
                            )
                          })}
                        </div>
                        <button 
                          onClick={() => { setIsNewWSModalOpen(true); setIsSwitcherOpen(false); }}
                          className="w-full flex items-center justify-center gap-2 p-4 bg-black/40 border-t border-slate-800 text-orange-500 hover:bg-orange-500 hover:text-white transition-all group font-black text-[10px] uppercase tracking-widest"
                        >
                          <Plus size={14} className="group-hover:rotate-90 transition-transform" />
                          New Workspace
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="w-[1px] h-4 bg-white/10 mx-1 shrink-0" />
                <button 
                  onClick={() => setIsIngestModalOpen(true)}
                  className="p-1.5 text-orange-500 hover:bg-orange-500/10 rounded-lg transition-all shrink-0"
                >
                  <CloudDownload size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="hidden lg:flex items-center bg-white/[0.03] p-1 rounded-xl border border-white/5">
            {user && !loading && activeWsKey && navLinks.map((link) => {
              const fullPath = `/${activeWsKey}/${link.path}`;
              const isActive = location.pathname.startsWith(fullPath);
              return (
                <Link 
                  key={link.name} to={fullPath} 
                  className={`px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2
                    ${isActive ? "bg-theme-primary text-slate-950" : "text-slate-500 hover:text-white"}`}
                >
                  <link.icon size={12} /> {link.name}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center shrink-0">
            {user?.is_admin && (
             <Link 
              to="/admin" 
              className="relative p-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 
                        hover:border-orange-500/50 hover:bg-orange-500/10 transition-all duration-500 group shadow-lg shadow-emerald-900/10"
              title="Access Root Terminal"
            >
              <div className="absolute inset-0 bg-emerald-500/10 blur-md rounded-full animate-pulse group-hover:hidden" />
              <div className="absolute inset-0 bg-orange-500/20 blur-xl rounded-full opacity-0 
                              group-hover:opacity-100 transition-opacity duration-300 animate-pulse" />
                <ShieldCheck 
                size={20} 
                className="text-emerald-500/70 group-hover:text-orange-400 group-hover:drop-shadow-[0_0_10px_rgba(249,115,22,0.5)]
                          transition-all duration-500 relative z-10" 
              />
              <div className="absolute top-1.5 right-1.5 w-1 h-1 bg-emerald-500/50 rounded-full 
                              group-hover:bg-orange-500 group-hover:animate-ping transition-all duration-300" />
            </Link>
            )}
            {user ? (
              <div className="flex items-center gap-2 bg-white/[0.03] border border-white/5 p-1 rounded-full">
                <UserProfilePhoto user={user} onClick={() => setIsProfileOpen(true)} className="h-7 w-7 md:h-8 md:w-8" />
                <button onClick={logout} className="hidden md:flex p-1.5 text-slate-500 hover:text-red-400 transition-colors ml-1">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="px-3 py-1.5 bg-theme-primary text-slate-950 text-[10px] font-black uppercase tracking-widest rounded-lg">
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>

      {isSwitcherOpen && (
        <div className="md:hidden fixed inset-0 z-[200] flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md animate-in fade-in" onClick={() => setIsSwitcherOpen(false)} />
          <div className="relative bg-[#0f172a] border-t border-slate-800 rounded-t-[2.5rem] shadow-2xl w-full max-h-[85vh] overflow-hidden flex flex-col animate-in slide-in-from-bottom-full duration-300">
            <div className="flex items-center justify-between px-8 pt-6 pb-2">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Select Sector</span>
              <button onClick={() => setIsSwitcherOpen(false)} className="p-2 bg-slate-800 rounded-full text-slate-400"><X size={16} /></button>
            </div>
            <div className="p-4 overflow-y-auto custom-scrollbar space-y-2 mb-6">
              {workspaces.map(ws => (
                <div key={ws.id} className={`flex items-center justify-between p-4 rounded-2xl border ${workspace?.id === ws.id ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-slate-900/40 border-slate-800/50'}`}>
                  <button onClick={() => { switchWorkspace(ws.id); setIsSwitcherOpen(false); }} className="flex items-center gap-4 flex-1 text-left">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ws.config?.color || '#6366f1' }} />
                    <p className="text-xs font-bold uppercase italic text-white">{ws.name}</p>
                  </button>
                  <button onClick={() => { setIsSettingsOpen(true); setIsSwitcherOpen(false); }} className="p-2 text-slate-500"><Settings size={16} /></button>
                </div>
              ))}
            </div>
            <div className="p-4 bg-black/40 border-t border-slate-800/50 pb-10">
              <button onClick={() => { setIsNewWSModalOpen(true); setIsSwitcherOpen(false); }} className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-orange-500 text-white font-black text-xs uppercase tracking-widest">
                <Plus size={18} /> New Workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {user && activeWsKey && !isSwitcherOpen && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] bg-slate-950 border-t border-white/5 px-6 py-3 pb-8">
          <div className="flex justify-between items-center max-w-md mx-auto">
            {navLinks.map((link) => {
              const fullPath = `/${activeWsKey}/${link.path}`;
              const isActive = location.pathname.startsWith(fullPath);
              return (
                <Link key={link.name} to={fullPath} className={`flex flex-col items-center gap-1.5 ${isActive ? "text-theme-primary" : "text-slate-600"}`}>
                  <link.icon size={20} strokeWidth={isActive ? 3 : 2} />
                  <span className="text-[8px] font-black uppercase tracking-widest">{link.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
      {context && (
        <>
          <NewWorkspaceModal isOpen={isNewWSModalOpen} onClose={() => setIsNewWSModalOpen(false)} onCreated={refreshWorkspaces} />
          <WorkspaceSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
          <IngestProblemModal isOpen={isIngestModalOpen} onClose={() => setIsIngestModalOpen(false)} onAdded={refreshWorkspaces} />
        </>
      )}
    </>
  );
}