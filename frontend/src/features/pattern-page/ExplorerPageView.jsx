import { useState, useEffect, useCallback } from 'react';
import { useWorkspace } from '@context/WorkspaceContext';
import { 
  Layers, ChevronRight, Clock, EyeOff, LayoutGrid, Info, ShieldAlert 
} from 'lucide-react';
import PatternDetailOverlay from './components/PatternDetailOverlay';
import SidebarNode from './components/SidebarNode';
import { problemsAPI } from '@services/api';

export function ExplorerPageView() {
  const { workspace, hierarchy, loading: wsLoading } = useWorkspace();
  

  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [expandedNodeId, setExpandedNodeId] = useState(null);
  const [selectedPattern, setSelectedPattern] = useState(null);
  

  const [masteryCards, setMasteryCards] = useState([]);
  const [loading, setLoading] = useState(false);
  

  const [showOnlyDue, setShowOnlyDue] = useState(false);
  const [hideCompleted, setHideCompleted] = useState(false);


  const fetchMasteryData = useCallback(async () => {
    if (!workspace?.id) return;
    setLoading(true);
    try {

      const res = await problemsAPI.getMasteryStats({
        workspace_id: workspace.id,
        parent_id: selectedGroupId 
      });


      const filtered = res.data.filter(g => 
        !g.name.toLowerCase().includes('general dsa')
      );
      
      setMasteryCards(filtered);
    } catch (err) {
      console.error("Mastery API Failure", err);
    } finally {
      setLoading(false);
    }
  }, [workspace?.id, selectedGroupId]);

  useEffect(() => {
    fetchMasteryData();
  }, [fetchMasteryData]);


  const getHeaderTitle = () => {
    if (!selectedGroupId) return "Mastery Explorer";
    const findNode = (nodes, id) => {
      for (const n of nodes) {
        if (n.id === id) return n;
        if (n.children) {
          const found = findNode(n.children, id);
          if (found) return found;
        }
      }
      return null;
    };
    return findNode(hierarchy, selectedGroupId)?.name || "Section Overview";
  };

  if (wsLoading) return <div className="h-screen bg-[#0f172a]" />;

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-[#0f172a]">
      

      <aside className="hidden md:flex w-80 border-r border-slate-800 bg-[#111827] flex flex-col shrink-0 no-scrollbar overflow-y-auto z-20 shadow-2xl">
        <div className="p-6 border-b border-slate-800 bg-black/20">
          <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-theme-primary mb-1">Navigation</h2>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">{workspace?.name}</p>
        </div>
        
        <nav className="p-4 space-y-1">
          <button 
            onClick={() => { setSelectedGroupId(null); setExpandedNodeId(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all border mb-4 
              ${!selectedGroupId ? 'bg-theme-primary/10 border-theme-primary/20 text-theme-primary shadow-lg' : 'border-transparent text-slate-500 hover:bg-slate-800'}`}
          >
            <LayoutGrid size={16} /> 
            <span className="text-[11px] font-black uppercase italic tracking-tight">Vault Root</span>
          </button>

          {hierarchy.map(node => (
            <SidebarNode 
              key={node.id} 
              node={node} 
              activeId={selectedGroupId} 
              onSelect={setSelectedGroupId} 
              expandedNodeId={expandedNodeId} 
              setExpandedNodeId={setExpandedNodeId} 
            />
          ))}
        </nav>
      </aside>


      <main className="flex-1 overflow-y-auto p-8 no-scrollbar scroll-smooth relative">
        <header className="max-w-6xl mx-auto mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
             <h1 className="text-5xl font-black text-white italic tracking-tighter mb-2 uppercase">
               {getHeaderTitle()}
             </h1>
             <div className="flex items-center gap-3">
               <div className="w-2 h-2 rounded-full bg-theme-primary animate-pulse" />
               <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Curriculum Architecture</p>
             </div>
          </div>

          <div className="flex gap-3">
             <FilterBtn active={showOnlyDue} onClick={() => setShowOnlyDue(!showOnlyDue)} icon={<Clock size={14}/>} label="Due Only" color="orange" />
             <FilterBtn active={hideCompleted} onClick={() => setHideCompleted(!hideCompleted)} icon={<EyeOff size={14}/>} label="Hide Mastered" color="indigo" />
          </div>
        </header>


        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
          {loading ? (
            [...Array(6)].map((_, i) => <div key={i} className="h-64 bg-slate-900/50 rounded-[2.5rem] animate-pulse border border-slate-800" />)
          ) : masteryCards.length > 0 ? (
            masteryCards.map(card => (
              <PatternCard 
                key={card.id} 
                data={card} 
                onClick={() => setSelectedPattern(card)} 
              />
            ))
          ) : (
            <div className="col-span-full py-32 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-[3rem] bg-black/10 text-center">
               <Info size={40} className="text-slate-700 mb-4" />
               <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">No Sub-sectors Found</p>
            </div>
          )}
        </div>
      </main>


      {selectedPattern && (
        <PatternDetailOverlay 
          pattern={selectedPattern} 
          onClose={() => setSelectedPattern(null)}
          showOnlyDue={showOnlyDue}
          hideCompleted={hideCompleted}
          onUpdate={fetchMasteryData} 
        />
      )}
    </div>
  );
}

function PatternCard({ data, onClick }) {
  const { stats, name } = data;
  const isMastered = stats.progress === 100 && stats.total > 0;
  const hasOverdue = stats.overdue > 0;

  return (
    <button 
      onClick={onClick}
      className={`group relative bg-slate-900/40 border p-8 rounded-[2.5rem] transition-all text-left overflow-hidden 
        ${isMastered ? 'border-emerald-500/40 bg-emerald-500/[0.02]' : 'border-slate-800 hover:border-theme-primary/50 shadow-xl'}`}
    >
      <div className="flex justify-between items-start mb-8">
        <div className="p-4 rounded-2xl bg-theme-primary/10 text-theme-primary group-hover:bg-theme-primary group-hover:text-white transition-all">
          <Layers size={24} />
        </div>
        
        {hasOverdue && !isMastered && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-full text-[9px] font-black text-rose-500 uppercase">
             <ShieldAlert size={12} /> {stats.overdue} Due
          </div>
        )}
      </div>
      
      <h3 className="text-xl font-black text-white italic mb-2 uppercase tracking-tight">{name}</h3>
      
      <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 flex justify-between">
        <span>{stats.total} Units</span>
        <span className="text-theme-primary font-mono">{Math.round(stats.progress)}%</span>
      </div>

      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
        <div 
          className="h-full bg-theme-primary transition-all duration-1000 shadow-[0_0_10px_var(--theme-primary)]" 
          style={{ width: `${stats.progress}%` }} 
        />
      </div>
    </button>
  );
}

function FilterBtn({ active, onClick, icon, label, color }) {
  const styles = {
    orange: active ? 'bg-orange-500/20 border-orange-500 text-orange-400' : 'bg-slate-900/60 border-slate-800 text-slate-500',
    indigo: active ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400' : 'bg-slate-900/60 border-slate-800 text-slate-500'
  };
  return (
    <button onClick={onClick} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-[10px] font-black uppercase transition-all ${styles[color]}`}>
      {icon} {label}
    </button>
  );
}