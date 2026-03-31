import { useState } from 'react';
import { useAuth } from '@context/AuthContext';
import { useWorkspace } from '@context/WorkspaceContext';
import Logo from './Logo';
import { 
  LogOut, ShieldCheck, Layers, Database, Zap, 
  ChevronDown, Plus, CloudDownload, Settings, Activity, Library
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

  const navLinks = [
    { name: 'HUB', path: 'hub', icon: Database }, 
    { name: 'Explorer', path: 'explorer', icon: Layers }, 
    { name: 'Progress', path: 'progress', icon: Activity }, 
    { name: 'Recall', path: 'flashcards', icon: Library }, 
  ];

  return (
    <>
      <nav className="sticky top-0 z-[100] bg-slate-950/80 backdrop-blur-2xl border-b border-white/5 px-4 md:px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center">
          
          <div className="flex items-center gap-2 md:gap-4">
            <Link to="/" className="shrink-0 mr-1 md:mr-2">
              <Logo className="h-7 md:h-9 w-auto hover:opacity-80 transition-opacity" />
            </Link>

            {showSectorUI && (
              <div className="flex items-center gap-1.5 bg-white/[0.03] p-1 rounded-2xl border border-white/5">
                <div className="relative">
                  <button 
                    onClick={() => setIsSwitcherOpen(!isSwitcherOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 hover:bg-white/5 rounded-xl transition-all"
                  >
                    <div className="p-1 rounded-lg bg-theme-primary/10 text-theme-primary">
                      <Zap size={14} />
                    </div>
                    <span className="text-[10px] md:text-xs font-bold text-white uppercase italic truncate max-w-[70px] md:max-w-[120px]">
                      {workspace?.name}
                    </span>
                    <ChevronDown size={12} className={`text-slate-500 transition-transform ${isSwitcherOpen ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {isSwitcherOpen && (
                    <>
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
                    </>
                  )}
                </div>

                <div className="w-[1px] h-4 bg-white/10 mx-1" />
                <button 
                  onClick={() => setIsIngestModalOpen(true)}
                  className="p-1.5 text-orange-500 hover:bg-orange-500/10 rounded-lg transition-all"
                >
                  <CloudDownload size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="hidden lg:flex items-center bg-white/[0.03] p-1 rounded-2xl border border-white/5">
            {showSectorUI && !loading && navLinks.map((link) => {
              const fullPath = `/${workspace?.key}/${link.path}`;
              const isActive = location.pathname.startsWith(fullPath);
              return (
                <Link 
                  key={link.name} to={fullPath} 
                  className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2
                    ${isActive ? "bg-theme-primary text-slate-950" : "text-slate-500 hover:text-white"}`}
                >
                  <link.icon size={12} /> {link.name}
                </Link>
              );
            })}
          </div>

<div className="flex items-center gap-2 md:gap-3">
  {user ? (
    <div className="flex items-center gap-2 md:gap-3 bg-white/[0.03] border border-white/5 p-1 md:pr-3 rounded-full hover:border-white/10 transition-all">
      <UserProfilePhoto user={user} onClick={() => setIsProfileOpen(true)} />
      <div className="w-[1px] h-4 bg-white/10" />
      <button 
        onClick={logout} 
        className="p-1.5 text-slate-500 hover:text-red-400 transition-colors flex items-center justify-center"
        title="Logout"
      >
        <LogOut size={16} />
      </button>
    </div>
  ) : (
    <Link to="/login" className="px-4 py-2 bg-theme-primary text-slate-950 text-[10px] font-black uppercase tracking-widest rounded-lg">
      Login
    </Link>
  )}
</div>
        </div>
      </nav>

      {showSectorUI && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] bg-slate-950/90 backdrop-blur-xl border-t border-white/5 px-6 py-3 pb-8">
          <div className="flex justify-between items-center max-w-md mx-auto">
            {navLinks.map((link) => {
              const fullPath = `/${workspace?.key}/${link.path}`;
              const isActive = location.pathname.startsWith(fullPath);
              return (
                <Link 
                  key={link.name} to={fullPath} 
                  className={`flex flex-col items-center gap-1.5 ${isActive ? "text-theme-primary" : "text-slate-600"}`}
                >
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