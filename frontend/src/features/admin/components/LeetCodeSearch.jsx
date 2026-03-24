import { Search, Plus, Loader2, CheckCircle2, Inbox, Layers } from 'lucide-react';
import { useState } from 'react';
import { adminAPI } from '@services/api';

export default function LeetCodeSearch({ workspaces = [] }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedSlugs, setSelectedSlugs] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [targetWs, setTargetWs] = useState(workspaces[0]?.id || '');
  const [isAdding, setIsAdding] = useState(false);

  const handleSearch = async (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      if (!query.trim()) return;
      setIsSearching(true);
      try {
        const res = await adminAPI.searchLeetcode(query);
        setResults(res.data.results || []);
        setSelectedSlugs([]);
      } finally { setIsSearching(false); }
    }
  };

  const toggleSelect = (slug) => {
    setSelectedSlugs(prev => 
      prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]
    );
  };

  const handleBulkAdd = async () => {
    if (!targetWs || selectedSlugs.length === 0) return;
    setIsAdding(true);
    try {
      const selectedData = results.filter(r => selectedSlugs.includes(r.slug));
      await adminAPI.bulkAddProblems({
        workspace_id: targetWs,
        problems: selectedData
      });
      setResults(prev => prev.filter(p => !selectedSlugs.includes(p.slug)));
      setSelectedSlugs([]);
    } catch (err) {
      alert("Injection failed. Check if Sector is selected.");
    } finally { setIsAdding(false); }
  };

  return (
    <div className="bg-[#1e293b] rounded-2xl p-6 border border-slate-800 shadow-xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-yellow-500/10 p-2 rounded-lg"><Layers className="text-yellow-500" size={20} /></div>
          <h2 className="text-xl font-bold text-white">Bulk Content Ingest</h2>
        </div>
        
        <div className="flex gap-2">
          <select 
            value={targetWs}
            onChange={(e) => setTargetWs(e.target.value)}
            className="bg-[#0f172a] border border-slate-700 text-slate-300 text-xs rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
          >
            <option value="">Select Sector...</option>
            {workspaces.map(ws => <option key={ws.id} value={ws.id}>{ws.name}</option>)}
          </select>

          {selectedSlugs.length > 0 && (
            <button 
              onClick={handleBulkAdd}
              disabled={isAdding}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold animate-in fade-in zoom-in"
            >
              {isAdding ? 'Injecting...' : `Inject ${selectedSlugs.length} Problems`}
            </button>
          )}
        </div>
      </div>

      <div className="relative mb-6">
        <input 
          type="text" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={handleSearch}
          placeholder="Search LeetCode Master Library..."
          className="w-full bg-[#0f172a] border border-slate-700 rounded-xl py-3 px-11 text-slate-200 outline-none focus:border-indigo-500"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
      </div>

      <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
        {results.map((prob) => {
  const isSelected = selectedSlugs.includes(prob.slug);
  
  return (
    <div 
      key={prob.slug} 
      onClick={() => toggleSelect(prob.slug)}
      className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer group ${
        isSelected 
        ? 'bg-indigo-500/10 border-indigo-500/40 shadow-[0_0_15px_rgba(99,102,241,0.1)]' 
        : 'bg-[#0f172a]/50 border-slate-800 hover:border-slate-700'
      }`}
    >
      <div className="flex items-center gap-4">

        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
          isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-slate-700 bg-[#0f172a]'
        }`}>
          {isSelected && <CheckCircle2 size={12} className="text-white" />}
        </div>

        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-bold text-slate-100 group-hover:text-white transition-colors">
              {prob.title}
            </h3>
            

            <span className={`text-[10px] font-black px-2 py-0.5 rounded border uppercase ${
              prob.difficulty === 'EASY' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' :
              prob.difficulty === 'MEDIUM' ? 'text-amber-400 border-amber-500/20 bg-amber-500/5' :
              'text-red-400 border-red-500/20 bg-red-500/5'
            }`}>
              {prob.difficulty}
            </span>
          </div>


          <div className="flex gap-2">
            {prob.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[10px] bg-slate-800 text-slate-500 px-2 py-0.5 rounded border border-slate-700 group-hover:border-slate-600 transition-colors">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>


      <button 
        onClick={(e) => {
          e.stopPropagation(); 
          handleAddProblem(prob);
        }}
        disabled={isAdding}
        className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-50"
      >
        <Plus size={14} /> Add
      </button>
    </div>
  );
})}
      </div>
    </div>
  );
}