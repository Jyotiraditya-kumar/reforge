import React, { useState, useMemo } from 'react';
import { X, Target, ArrowLeft, CheckCircle2, EyeOff, Clock } from 'lucide-react';
import SubtopicCard from './SubtopicCard';
import { isProblemDue } from '@utils/utils';

export default function PatternDetailOverlay({ pattern, onClose, onUpdate, showOnlyDue, hideCompleted }) {
  const [expandedSubtopics, setExpandedSubtopics] = useState({});


  const stats = useMemo(() => {
    return {
      total: pattern.stats.total,
      mastered: pattern.stats.mastered,
      overdue: pattern.stats.overdue,
      progress: pattern.stats.progress
    };
  }, [pattern]);


  const filteredSubtopics = useMemo(() => {
    if (!pattern.subgroups) return [];

    return pattern.subgroups.map(sub => {
      const visibleProblems = sub.problems.filter(p => {
        const isDue = isProblemDue(p);
        const dueMatch = !showOnlyDue || isDue;
        

        const isCleared = p.status === 'Mastered' && !isDue;
        const completedMatch = !hideCompleted || !isCleared;
        
        return dueMatch && completedMatch;
      });

      return { ...sub, problems: visibleProblems };
    }).filter(sub => sub.problems.length > 0); 
  }, [pattern, showOnlyDue, hideCompleted]);

  return (
    <div className="fixed inset-0 z-[100] bg-[#0f172a] overflow-y-auto animate-in fade-in zoom-in-95 duration-300 custom-scrollbar">

      <div className="sticky top-0 z-[110] w-full bg-[#0f172a]/90 backdrop-blur-xl border-b border-slate-800 shadow-2xl">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <button onClick={onClose} className="p-2.5 hover:bg-slate-800 rounded-xl text-slate-400 transition-colors shrink-0">
              <ArrowLeft size={20} />
            </button>
            <div className="truncate">
              <h2 className="text-sm font-black text-white truncate italic tracking-tight uppercase">
                {pattern.name}
              </h2>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-theme-primary transition-all duration-500" 
                    style={{ width: `${stats.progress}%` }} 
                  />
                </div>
                <span className="text-[9px] text-theme-primary font-black uppercase tracking-tighter">
                  {stats.progress}% Mastery
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 lg:gap-8">

            <div className="hidden md:flex items-center gap-2 mr-2">
               {showOnlyDue && <Clock size={14} className="text-orange-500" />}
               {hideCompleted && <EyeOff size={14} className="text-theme-primary" />}
            </div>

            <div className="hidden sm:flex flex-col items-center">
              <span className="text-[8px] font-black text-slate-500 uppercase mb-0.5 tracking-widest text-center">Overdue</span>
              <span className={`text-xs font-mono font-bold ${stats.overdue > 0 ? 'text-red-500' : 'text-slate-600'}`}>
                {stats.overdue}
              </span>
            </div>
            
            <div className="flex flex-col items-center border-l border-slate-800 pl-4 lg:pl-8">
              <span className="text-[8px] font-black text-slate-500 uppercase mb-0.5 tracking-widest text-center">Mastered</span>
              <span className="text-xs font-mono font-bold text-emerald-500">
                {stats.mastered}/{stats.total}
              </span>
            </div>
            
            <button onClick={onClose} className="ml-2 p-2 bg-slate-800 hover:bg-red-500/20 hover:text-red-400 rounded-xl transition-all">
              <X size={20} />
            </button>
          </div>
        </div>
      </div>


      <div className="max-w-4xl mx-auto px-6 py-12">
        <header className="mb-12">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-4 bg-theme-primary/10 rounded-[1.5rem] text-theme-primary border border-theme-primary/10 shadow-inner">
                <Target size={32} />
            </div>
            <div>
              <h1 className="text-4xl lg:text-6xl font-black text-white tracking-tighter italic leading-tight uppercase">
                {pattern.name}
              </h1>
              <div className="flex items-center gap-3 mt-2">
                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Technique Deep Dive</p>
                {(showOnlyDue || hideCompleted) && (
                  <span className="text-[8px] bg-theme-primary/10 text-theme-primary px-2 py-0.5 rounded-full font-black uppercase tracking-widest border border-theme-primary/20">
                    Filters Active
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>


        <div className="grid gap-6">
          {filteredSubtopics.length > 0 ? (
            filteredSubtopics.map(sub => (
              <SubtopicCard 
                key={sub.id} 
                sub={sub} 
                isExpanded={!!expandedSubtopics[sub.id]} 
                onToggle={() => setExpandedSubtopics(prev => ({ ...prev, [sub.id]: !prev[sub.id] }))}
                onUpdate={onUpdate}
              />
            ))
          ) : (
            <div className="py-20 text-center bg-slate-900/20 border border-dashed border-slate-800 rounded-[3rem]">
              <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4 opacity-50" />
              <h3 className="text-xl font-black text-white italic uppercase">Vault Cleared</h3>
              <p className="text-sm text-slate-500 font-bold mt-2 px-10">
                No problems match your current filter criteria. Turn off "Due Only" or "Hide Mastered" to see more.
              </p>
            </div>
          )}
        </div>

        <footer className="mt-20 py-16 border-t border-slate-800/50 text-center">
          <button 
            onClick={onClose}
            className="px-10 py-4 bg-slate-800 hover:bg-theme-primary text-white rounded-2xl font-bold transition-all shadow-xl group hover:scale-105 active:scale-95 uppercase tracking-widest text-xs"
          >
            Finish Session
          </button>
        </footer>
      </div>
    </div>
  );
}