import { useState } from 'react';
import { Zap, ShieldAlert, Database, Terminal, Search, Info } from 'lucide-react';
import { adminAPI } from '@services/api';

export default function CacheManager() {
  const [customPattern, setCustomPattern] = useState('cache:*');
  const [isPurging, setIsPurging] = useState(false);

  // Predefined popular routes for quick selection
  const QUICK_PATTERNS = [
    { label: 'All Cache', value: 'cache:*' },
    { label: 'Workspaces', value: 'cache:*/api/workspaces*' },
    { label: 'Problems', value: 'cache:*/api/problems*' },
    { label: 'Mastery Stats', value: 'cache:*/api/problems/patterns*' },
    { label: 'Flashcards', value: 'cache:*/api/flashcards*' },
  ];

  const handlePurge = async (pattern = null) => {
    const isNuclear = !pattern;
    const target = pattern || "FULL DATABASE";
    
    const confirmMsg = isNuclear 
      ? "☢️ NUCLEAR OPTION: Flush entire Redis DB? All apps will lose cache." 
      : `Surgical Purge: Remove keys matching [ ${target} ]?`;
      
    if (!window.confirm(confirmMsg)) return;

    setIsPurging(true);
    try {
      await adminAPI.purgeCache(pattern);
      // Success feedback could go here
    } catch (err) {
      alert("Neural Purge Failure: Check EC2 Logs");
    } finally {
      setIsPurging(false);
    }
  };

  return (
    <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <Database className="text-indigo-400" size={20} />
          <div>
            <h2 className="text-lg font-bold text-white leading-none">Neural Cache Control</h2>
            <p className="text-[10px] font-mono text-slate-500 uppercase mt-1 tracking-widest">Redis Persistence Layer</p>
          </div>
        </div>
        {isPurging && (
          <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
            <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
            <span className="text-[10px] font-mono text-indigo-400 uppercase">Executing...</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Targeted Controls */}
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-4">
            <label className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em] block">
              Surgical Invalidation Pattern
            </label>
            
            <div className="relative group">
              <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-indigo-400 transition-colors" size={16} />
              <input 
                type="text"
                value={customPattern}
                onChange={(e) => setCustomPattern(e.target.value)}
                className="w-full bg-[#0f172a] border border-slate-700 rounded-xl pl-12 pr-28 py-4 text-sm font-mono text-indigo-300 focus:ring-2 ring-indigo-500/20 outline-none transition-all"
                placeholder="cache:user_id:path*"
              />
              <button 
                onClick={() => handlePurge(customPattern)}
                disabled={isPurging || !customPattern}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all active:scale-95 disabled:opacity-50"
              >
                Purge Match
              </button>
            </div>

            {/* Quick-Select Chips */}
            <div className="flex flex-wrap gap-2 pt-2">
              {QUICK_PATTERNS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setCustomPattern(p.value)}
                  className={`text-[9px] font-bold px-3 py-1.5 rounded-md border transition-all ${
                    customPattern === p.value 
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' 
                    : 'bg-slate-800/40 border-slate-700 text-slate-500 hover:border-slate-500 hover:text-slate-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: High-Risk Controls */}
        <div className="lg:col-span-4">
          <div className="h-full flex flex-col justify-end p-6 bg-red-500/5 border border-red-500/10 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
               <ShieldAlert size={80} className="text-red-500" />
            </div>
            
            <div className="relative z-10">
              <h3 className="text-xs font-black text-red-400 uppercase tracking-widest mb-1">Nuclear Option</h3>
              <p className="text-[9px] text-slate-500 font-mono mb-4 leading-relaxed">
                Flush current DB index. Immediate eviction of all cached neural vectors.
              </p>
              
              <button 
                onClick={() => handlePurge()}
                disabled={isPurging}
                className="w-full flex items-center justify-center gap-2 py-3 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-600/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
              >
                <Zap size={14} />
                Flush DB
              </button>
            </div>
          </div>
        </div>

      </div>

      <div className="pt-4 flex items-center gap-2 text-slate-600 border-t border-slate-800/50">
        <Info size={12} />
        <span className="text-[9px] font-mono uppercase tracking-tighter">
          Wildcards (*) match any character sequence. Use carefully on patterns like "cache:*".
        </span>
      </div>
    </div>
  );
}