import React, { useState } from 'react';
import { ChevronDown, Plus, Layout, Zap, GraduationCap, Settings } from 'lucide-react';
import { useWorkspace } from '@context/WorkspaceContext';

export default function WorkspaceSwitcher() {
  const { workspace, workspaces, switchWorkspace, isType } = useWorkspace();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-3 py-2 bg-slate-900/40 hover:bg-slate-800 border border-slate-800 rounded-2xl transition-all group relative z-50"
      >
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors
          ${isType('GATE') ? 'bg-purple-500/20 text-purple-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
          {isType('GATE') ? <GraduationCap size={18} /> : <Zap size={18} />}
        </div>
        
        <div className="text-left pr-2">
          <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] leading-none mb-1">Active Sector</p>
          <p className="text-xs font-bold text-white leading-none italic uppercase truncate max-w-[120px]">
            {workspace?.name || 'Initialize...'}
          </p>
        </div>
        <ChevronDown size={14} className={`text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40 cursor-default" 
            onClick={() => setIsOpen(false)} 
          />
          
          <div className="absolute top-full left-0 mt-3 w-72 bg-[#111827] border border-slate-800 rounded-[2rem] shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-2">
            <div className="p-3 max-h-[400px] overflow-y-auto custom-scrollbar space-y-1">
              {workspaces.map(ws => (
                <button
                  key={ws.id}
                  onClick={() => { switchWorkspace(ws.id); setIsOpen(false); }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl transition-all
                    ${workspace?.id === ws.id ? 'bg-theme-primary/10 border border-theme-primary/20' : 'hover:bg-slate-800/50 border border-transparent'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-1.5 h-1.5 rounded-full ${ws.metadata_config?.type === 'GATE' ? 'bg-purple-500' : 'bg-indigo-500'}`} />
                    <div className="text-left">
                      <p className={`text-[11px] font-bold uppercase italic ${workspace?.id === ws.id ? 'text-theme-primary' : 'text-slate-200'}`}>
                        {ws.name}
                      </p>
                      <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">
                        {ws.metadata_config?.type || 'General'} Sector
                      </p>
                    </div>
                  </div>
                  {workspace?.id === ws.id && <div className="w-1.5 h-1.5 bg-theme-primary rounded-full animate-pulse" />}
                </button>
              ))}
            </div>

            <div className="p-2 bg-black/40 border-t border-slate-800 grid grid-cols-2 gap-2">
              <button className="flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-800 transition-all">
                <Settings size={14} /> Config
              </button>
              <button 
                onClick={() => { setIsOpen(false); }}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-theme-primary/10 text-theme-primary border border-theme-primary/20 hover:bg-theme-primary hover:text-white transition-all group"
              >
                <Plus size={14} className="group-hover:rotate-90 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest">New</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}