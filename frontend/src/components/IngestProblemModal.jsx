import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, CloudDownload, CheckCircle, Plus, 
  Layers, Loader2, Settings, Key, X, 
  CheckSquare, Square, Database, LayoutGrid, List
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
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'


  const [cookies, setCookies] = useState(() => localStorage.getItem('gate_cookies') || '');

  useEffect(() => {
    localStorage.setItem('gate_cookies', cookies);
  }, [cookies]);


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
    <div className="fixed inset-0 z-[250] flex items-center justify-center bg-[#020617]/95 backdrop-blur-xl p-4 md:p-10">
      <div className="w-full max-w-6xl bg-[#0b1221] border border-slate-800 rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
        
        <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-black/20">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-theme-primary/10 rounded-3xl text-theme-primary">
              <CloudDownload size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white italic uppercase tracking-tight">Smart Ingestion</h2>
              <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Automated Sector Routing Enabled</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="flex items-center bg-black/60 border border-slate-800 rounded-2xl px-5 py-3 w-80 focus-within:border-theme-primary/50 transition-all shadow-inner">
                <Search size={16} className="text-slate-600 mr-3" />
                <input 
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="e.g. gatecse-2026-set1"
                  className="bg-transparent border-none outline-none text-white text-xs font-bold w-full placeholder:text-slate-800"
                />
             </div>
             <button onClick={handleSearch} disabled={loading} className="px-6 py-3 bg-theme-primary text-white text-[11px] font-black uppercase rounded-2xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50">
                {loading ? 'Sourcing...' : 'Fetch'}
             </button>
             <button onClick={() => setShowSettings(!showSettings)} className={`p-3 rounded-2xl border transition-all ${showSettings ? 'bg-theme-primary text-white' : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-white'}`}>
                <Settings size={20} />
             </button>
             <button onClick={onClose} className="ml-4 p-2 text-slate-600 hover:text-white transition-colors"><X size={24}/></button>
          </div>
        </div>

        {showSettings && (
          <div className="px-10 py-6 bg-theme-primary/5 border-b border-slate-800 animate-in slide-in-from-top-4">
            <div className="flex items-center gap-3 mb-3 text-theme-primary">
               <Key size={16} />
               <label className="text-[10px] font-black uppercase tracking-widest">GateOverflow Session Tokens</label>
            </div>
            <textarea 
              value={cookies}
              onChange={(e) => setCookies(e.target.value)}
              placeholder="PHPSESSID=...; cf_clearance=...;"
              className="w-full h-20 bg-black/60 border border-slate-800 rounded-[2rem] p-5 text-[11px] font-mono text-theme-primary focus:border-theme-primary/50 outline-none transition-all no-scrollbar"
            />
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-black/5">
          {loading && results.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center space-y-6">
              <Loader2 className="animate-spin text-theme-primary" size={48} />
              <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.5em] animate-pulse">Consulting External APIs</p>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-12">
              {Object.entries(groupedResults).map(([subject, problems]) => (
                <div key={subject} className="space-y-4">
                  <div className="flex items-center gap-4 px-2">
                    <h3 className="text-xs font-black text-theme-primary uppercase tracking-[0.3em] italic">{subject}</h3>
                    <div className="h-[1px] flex-1 bg-slate-800/50" />
                    <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{problems.length} Problems</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {problems.map((prob) => {
                      const isSelected = selectedIds.has(prob.external_id);
                      return (
                        <div 
                          key={prob.external_id}
                          onClick={() => toggleSelect(prob.external_id)}
                          className={`group p-6 rounded-[2.5rem] border transition-all cursor-pointer relative overflow-hidden
                            ${isSelected ? 'border-theme-primary bg-theme-primary/10 shadow-xl shadow-theme-primary/5' : 'border-slate-800 bg-slate-900/20 hover:border-slate-700 hover:bg-slate-900/40'}`}
                        >
                          <div className="flex justify-between items-start mb-4 gap-4">
                            <h4 className={`text-[12px] font-bold leading-snug pr-2 ${isSelected ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
                              {prob.title}
                            </h4>
                            <div className={`shrink-0 transition-all duration-300 ${isSelected ? 'scale-110 text-theme-primary' : 'text-slate-800'}`}>
                              <CheckCircle size={20} fill={isSelected ? "currentColor" : "none"} className={isSelected ? "text-slate-950" : ""} />
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(prob.metadata_bag || {}).map(([key, val]) => (
                              <span key={key} className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-xl border
                                ${val.toString().includes('2') ? 'border-purple-500/30 text-purple-400 bg-purple-500/5' : 'border-slate-800 text-slate-500'}`}>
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
             <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
               <div className="w-24 h-24 rounded-[3rem] bg-slate-900/50 flex items-center justify-center border border-slate-800/50 animate-bounce duration-[3s]">
                  <Database size={40} className="text-slate-700" />
               </div>
               <div className="space-y-2">
                  <p className="text-sm font-black text-slate-500 uppercase tracking-widest italic">Vault Buffer Empty</p>
                  <p className="text-[10px] text-slate-700 font-bold uppercase tracking-widest">Awaiting external data feed...</p>
               </div>
             </div>
          )}
        </div>

        <div className="p-10 border-t border-slate-800 bg-black/40 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="text-left">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Staged for Ingestion</p>
              <div className="flex items-baseline gap-2">
                 <span className="text-4xl font-black text-theme-primary italic">{selectedIds.size}</span>
                 <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Units</span>
              </div>
            </div>

            <button 
              onClick={toggleSelectAll} 
              className="px-6 py-3 border border-slate-800 rounded-2xl text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-white hover:border-slate-600 transition-all"
            >
               {selectedIds.size === results.length ? 'Discard All' : 'Select All Discovery'}
            </button>
          </div>

          <div className="flex items-center gap-6">
            <button onClick={onClose} className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] hover:text-rose-400 transition-colors">Abort</button>
            <button 
              onClick={handleCommit}
              disabled={selectedIds.size === 0 || loading}
              className="px-12 py-5 bg-theme-primary text-white rounded-[2rem] font-black text-[11px] uppercase tracking-[0.3em] shadow-2xl shadow-theme-primary/30 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-20 disabled:grayscale"
            >
              {loading ? 'Initializing Secure Commit...' : `Commit to ${workspace?.name}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}