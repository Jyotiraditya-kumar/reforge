import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, CloudDownload, CheckCircle, Plus, 
  Layers, Loader2, Settings, Key, X, 
  Database, AlertTriangle, Clock, ShieldAlert
} from 'lucide-react';
import { problemsAPI } from '@/services/api';
import { useWorkspace } from '@context/WorkspaceContext';

export default function IngestProblemModal({ isOpen, onClose, onAdded }) {
  const { workspace } = useWorkspace();
  
  const [tag, setTag] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  
  
  const [cookies, setCookies] = useState(() => localStorage.getItem('gate_cookies') || '');
  const [cookieTime, setCookieTime] = useState(() => localStorage.getItem('gate_cookies_time') || null);

  useEffect(() => {
    localStorage.setItem('gate_cookies', cookies);
    if (cookies.trim().length > 0) {
      const now = new Date().toISOString();
      localStorage.setItem('gate_cookies_time', now);
      setCookieTime(now);
    } else {
      localStorage.removeItem('gate_cookies_time');
      setCookieTime(null);
    }
  }, [cookies]);

  const sessionStatus = useMemo(() => {
    if (!cookies || cookies.trim().length === 0) {
      return { label: 'No Session', color: 'rose', icon: <ShieldAlert size={12}/>, isError: true };
    }
    const hours = (new Date() - new Date(cookieTime)) / (1000 * 60 * 60);
    if (hours > 24) {
      return { label: 'Session Stale', color: 'amber', icon: <Clock size={12}/>, isError: true };
    }
    return { label: 'Session Active', color: 'emerald', icon: <CheckCircle size={12}/>, isError: false };
  }, [cookies, cookieTime]);

  const groupedResults = useMemo(() => {
    return results.reduce((acc, prob) => {
      const s = prob.subject || 'General';
      if (!acc[s]) acc[s] = [];
      acc[s].push(prob);
      return acc;
    }, {});
  }, [results]);

  const handleSearch = async () => {
    if (!tag) return;
    setLoading(true);
    try {
      const res = await problemsAPI.previewExternal(tag, {
        type: workspace?.metadata_config?.type || 'GATE',
        cookies: cookies 
      });
      setResults(res.data);
      setSelectedIds(new Set(res.data.map(r => r.external_id))); 
    } catch (err) {
      if (err.response?.status === 403) setShowSettings(true);
      console.error("Scrape failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (selectedIds.size === 0) return;
    setLoading(true);
    try {
      const toAdd = results.filter(r => selectedIds.has(r.external_id));

      await problemsAPI.bulkCommit(toAdd, workspace.id);

      onAdded();
      onClose();
      setResults([]);
      setTag('');
      window.location.reload();
    } catch (err) {
      console.error("Vault Ingestion Failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    const next = new Set(selectedIds);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === results.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(results.map(r => r.external_id)));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center bg-[#020617]/95 backdrop-blur-xl p-2 md:p-10" onClick={onClose}>
      <div 
        className="w-full max-w-6xl bg-[#0b1221] border border-slate-800 rounded-[2.5rem] md:rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col h-[95vh] md:h-auto md:max-h-[90vh] animate-in fade-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* HEADER */}
        <div className="p-5 md:p-8 border-b border-slate-800 bg-white/[0.02] shrink-0">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            <div className="flex items-center gap-4">
              <div className="p-3 md:p-4 bg-theme-primary/10 rounded-2xl md:rounded-3xl text-theme-primary">
                <CloudDownload size={20} className="md:w-6 md:h-6" />
              </div>
              <div>
                <h2 className="text-lg md:text-xl font-black text-white italic uppercase tracking-tight">Smart Ingestion</h2>
                <p className="text-[8px] md:text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">External Data Sync</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div 
                onClick={() => setShowSettings(true)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer transition-all ${
                  sessionStatus.isError 
                  ? `bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse` 
                  : 'bg-emerald-500/5 border-emerald-500/10 text-emerald-500/60'
                }`}
              >
                {sessionStatus.icon}
                <span className="text-[9px] font-black uppercase tracking-widest">{sessionStatus.label}</span>
              </div>

              <div className="flex items-center bg-black/60 border border-slate-800 rounded-xl md:rounded-2xl px-4 py-2.5 md:w-64 focus-within:border-theme-primary/50 transition-all shadow-inner">
                <Search size={14} className="text-slate-600 mr-2" />
                <input 
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="e.g. gate-set-1"
                  className="bg-transparent border-none outline-none text-white text-[11px] font-bold w-full placeholder:text-slate-800"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={handleSearch} disabled={loading} className="flex-1 sm:flex-none px-6 py-2.5 bg-theme-primary text-white text-[10px] font-black uppercase rounded-xl md:rounded-2xl hover:brightness-110 active:scale-95 transition-all disabled:opacity-50">
                  {loading ? '...' : 'Fetch'}
                </button>
                <button onClick={() => setShowSettings(!showSettings)} className={`p-2.5 rounded-xl md:rounded-2xl border transition-all ${showSettings ? 'bg-theme-primary text-white shadow-[0_0_15px_rgba(99,102,241,0.3)]' : 'bg-slate-900 border-slate-800 text-slate-500'}`}>
                  <Settings size={18} />
                </button>
                <button onClick={onClose} className="hidden lg:block p-2 text-slate-600 hover:text-white"><X size={24}/></button>
              </div>
            </div>
          </div>
        </div>

        {!showSettings && sessionStatus.isError && (
          <div className={`px-6 py-2 border-b flex items-center justify-between transition-colors ${
            sessionStatus.color === 'rose' ? 'bg-rose-500/5 border-rose-500/10 text-rose-500/70' : 'bg-amber-500/5 border-amber-500/10 text-amber-500/70'
          }`}>
            <div className="flex items-center gap-2">
              <AlertTriangle size={12} />
              <p className="text-[9px] font-bold uppercase tracking-widest leading-none">
                {sessionStatus.label === 'No Session' ? 'Authentication Required' : 'Tokens Expired'} — Ingestion may fail.
              </p>
            </div>
            <button onClick={() => setShowSettings(true)} className="text-[9px] font-black uppercase underline decoration-2 underline-offset-4">Fix Token</button>
          </div>
        )}

        {showSettings && (
          <div className="px-6 md:px-10 py-5 bg-theme-primary/5 border-b border-slate-800 animate-in slide-in-from-top-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-3 text-theme-primary">
                <Key size={16} />
                <label className="text-[10px] font-black uppercase tracking-widest">Session Cookies</label>
              </div>
              {cookieTime && (
                <div className="flex items-center gap-2 text-[8px] font-bold text-slate-500 uppercase tracking-widest bg-black/20 px-3 py-1 rounded-full">
                  <Clock size={10}/> Updated: {new Date(cookieTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              )}
            </div>
            <textarea 
              value={cookies}
              onChange={(e) => setCookies(e.target.value)}
              placeholder="PHPSESSID=...; cf_clearance=...;"
              className="w-full h-20 bg-black/60 border border-slate-800 rounded-2xl p-4 text-[10px] font-mono text-theme-primary focus:border-theme-primary/50 outline-none transition-all no-scrollbar"
            />
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 md:p-10 custom-scrollbar bg-black/5">
          {loading && results.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20">
              <Loader2 className="animate-spin text-theme-primary" size={32} />
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] animate-pulse">Syncing Sector Data...</p>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-12">
              {Object.entries(groupedResults).map(([subject, problems]) => (
                <div key={subject} className="space-y-4">
                  <div className="flex items-center gap-4 px-2">
                    <h3 className="text-[10px] font-black text-theme-primary uppercase tracking-[0.2em] italic">{subject}</h3>
                    <div className="h-[1px] flex-1 bg-slate-800/50" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                    {problems.map((prob) => {
                      const isSelected = selectedIds.has(prob.external_id);
                      return (
                        <div 
                          key={prob.external_id}
                          onClick={() => toggleSelect(prob.external_id)}
                          className={`group p-4 md:p-6 rounded-2xl md:rounded-[2.5rem] border transition-all cursor-pointer relative overflow-hidden
                            ${isSelected ? 'border-theme-primary bg-theme-primary/10 shadow-xl shadow-theme-primary/5' : 'border-slate-800 bg-slate-900/20 hover:border-slate-700'}`}
                        >
                          <div className="flex justify-between items-start mb-3 gap-3">
                            <h4 className={`text-[11px] font-bold leading-snug line-clamp-2 ${isSelected ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
                              {prob.title}
                            </h4>
                            <CheckCircle size={18} className={`shrink-0 transition-all ${isSelected ? 'text-theme-primary scale-110' : 'text-slate-950'}`} fill={isSelected ? "currentColor" : "none"} />
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {Object.entries(prob.metadata_bag || {}).map(([key, val]) => (
                              <span key={key} className="text-[8px] font-black uppercase px-2 py-0.5 rounded-lg border border-slate-800 text-slate-600 bg-black/20">
                                {val}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20">
              <Database size={40} className="text-slate-800 animate-pulse" />
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-700 uppercase tracking-widest italic">Awaiting Sector Feed</p>
                <p className="text-[8px] text-slate-800 font-bold uppercase tracking-widest">Connect to external source to populate vault...</p>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="p-5 md:p-10 border-t border-slate-800 bg-black/40 flex flex-col md:flex-row items-center justify-between gap-6 shrink-0">
          <div className="flex items-center justify-between w-full md:w-auto md:justify-start gap-8">
            <div className="text-left">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Staged</p>
              <div className="flex items-baseline gap-1 leading-none mt-1">
                 <span className="text-3xl md:text-5xl font-black text-theme-primary italic">{selectedIds.size}</span>
                 <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Problems</span>
              </div>
            </div>
            <button 
              onClick={toggleSelectAll} 
              className="px-4 py-2 border border-slate-800 rounded-xl text-[9px] font-black text-slate-400 uppercase tracking-widest hover:text-white hover:bg-slate-800 transition-all"
            >
               {selectedIds.size === results.length ? 'Discard All' : 'Select All'}
            </button>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <button onClick={onClose} className="flex-1 md:flex-none text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-rose-400 transition-colors">Abort</button>
            <button 
              onClick={handleCommit}
              disabled={selectedIds.size === 0 || loading}
              className="flex-[2] md:flex-none px-12 py-5 bg-theme-primary text-white rounded-[2rem] font-black text-[10px] md:text-[11px] uppercase tracking-[0.3em] shadow-2xl shadow-theme-primary/30 transition-all disabled:opacity-20 disabled:grayscale active:scale-95"
            >
              Commit to {workspace?.name}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}