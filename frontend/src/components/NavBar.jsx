import { useState } from 'react';
import { useAuth } from '@context/AuthContext';
import { useWorkspace } from '@context/WorkspaceContext';
import Logo from './Logo';
import { 
  LogOut, BarChart3, ShieldCheck, 
  Layers, Database, Zap, GraduationCap, 
  ChevronDown, Plus, CloudDownload, Settings, Check, Activity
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

  const getSectorIcon = (ws) => {
    const type = ws?.config?.labels?.grouping;
    if (type === 'Subjects' || ws?.name?.includes('GATE')) return <GraduationCap size={16} />;
    return <Zap size={16} />;
  };

  const navLinks = [
    { name: 'HUB', path: 'hub', icon: Database }, 
    { name: 'Explorer', path: 'explorer', icon: Layers }, 
    { name: 'Progress', path: 'progress', icon: Activity }, 
  ];

  return (
    <>
      <nav className="sticky top-0 z-50 bg-[#0f172a]/90 backdrop-blur-xl border-b border-slate-800 px-6 py-3">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          
          <div className="flex items-center gap-4">
            <Link to="/" className="shrink-0 mr-2 group">
              <Logo className="h-9 w-auto group-hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.5)] transition-all" />
            </Link>

            {showSectorUI && (
              <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="relative">
                  <button 
                    disabled={loading}
                    onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
                    className="flex items-center gap-3 px-4 py-2 bg-slate-900/40 hover:bg-slate-800 border border-slate-800 rounded-2xl transition-all disabled:opacity-50 group"
                  >
                    <div 
                      className="p-1.5 rounded-lg transition-colors"
                      style={{ 
                        backgroundColor: `${workspace?.config?.color || '#6366f1'}20`, 
                        color: workspace?.config?.color || '#6366f1' 
                      }}
                    >
                      {getSectorIcon(workspace)}
                    </div>
                    <div className="text-left hidden sm:block">
                      <p className="text-[7px] font-black text-slate-500 uppercase tracking-[0.2em] leading-none mb-1">Active Sector</p>
                      <p className="text-[11px] font-bold text-white leading-none italic uppercase truncate max-w-[100px]">
                         {loading ? 'Syncing...' : workspace.name}
                      </p>
                    </div>
                    <ChevronDown size={14} className={`text-slate-500 transition-transform ${isSwitcherOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isSwitcherOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setIsSwitcherOpen(false)} />
                      <div className="absolute top-full left-0 mt-3 w-72 bg-[#111827] border border-slate-800 rounded-[2rem] shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-2">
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
                          Architect New Sector
                        </button>
                      </div>
                    </>
                  )}
                </div>

                <button 
                  onClick={() => setIsIngestModalOpen(true)}
                  className="p-2.5 bg-orange-500/10 border border-orange-500/20 text-orange-500 rounded-xl hover:bg-orange-500 hover:text-white transition-all group shadow-lg shadow-orange-500/5"
                  title="Ingest Problems"
                >
                  <CloudDownload size={18} />
                </button>
              </div>
            )}
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1">
            {showSectorUI && !loading && navLinks.map((link) => {
              const fullPath = `/${workspace.key}/${link.path}`;
              const isActive = location.pathname.startsWith(fullPath);
              return (
                <Link 
                  key={link.name} 
                  to={fullPath} 
                  className={`font-bold transition-all text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 px-5 py-2.5 rounded-xl
                    ${isActive ? "text-white bg-white/5 border border-white/10" : "text-slate-500 hover:text-slate-200 hover:bg-slate-800/40"}`}
                >
                  <link.icon size={14} className={isActive ? "text-orange-500" : ""} /> {link.name}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            {user?.is_admin && (
              <Link to="/admin" className="p-2 text-slate-500 hover:text-orange-500 transition-all" title="Root Terminal">
                <ShieldCheck size={20} />
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 p-1 pr-3 rounded-full hover:border-slate-700 transition-all">
                <UserProfilePhoto user={user} onClick={() => setIsProfileOpen(true)} />
                <div className="w-[1px] h-4 bg-slate-800" />
                <button onClick={logout} className="p-1.5 text-slate-500 hover:text-red-400 transition-all">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="px-5 py-2 bg-orange-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-orange-600/20 hover:bg-orange-500 transition-all">
                Initialize
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Modals */}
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