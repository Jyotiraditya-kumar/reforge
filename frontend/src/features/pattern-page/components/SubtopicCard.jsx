import React, { useState, useMemo } from 'react';
import { ChevronDown, Target, CheckCircle } from 'lucide-react';
import ProblemRow from './ProblemRow';
import { isProblemDue } from '@utils/utils';

export default function SubtopicCard({ sub, onUpdate, showOnlyDue, hideCompleted }) {
  const [isExpanded, setIsExpanded] = useState(false);


  const visibleProblems = useMemo(() => {
    return sub.problems.filter(p => {
      const isDue = isProblemDue(p);
      const dueMatch = !showOnlyDue || isDue;
      const isCleared = p.status === 'Mastered' && !isDue;
      const completedMatch = !hideCompleted || !isCleared;
      return dueMatch && completedMatch;
    });
  }, [sub.problems, showOnlyDue, hideCompleted]);

  if (visibleProblems.length === 0 && (showOnlyDue || hideCompleted)) return null;

  return (
    <div className={`border rounded-[2rem] transition-all duration-500 overflow-hidden ${
      isExpanded 
      ? (sub.is_fully_cleared ? 'border-emerald-500/40 bg-emerald-500/[0.02]' : 'border-theme-primary/40 bg-theme-primary/[0.03]') 
      : 'border-slate-800/60 bg-slate-900/30 hover:border-slate-700'
    }`}>
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-6 lg:p-8 flex items-center justify-between text-left transition-colors"
      >
        <div className="flex-1 pr-6">
          <div className="flex items-center gap-2 mb-2">
            <Target size={14} className={sub.is_fully_cleared ? "text-emerald-500" : "text-theme-primary"} />
            <h3 className="text-lg font-black text-slate-100 tracking-tight uppercase italic flex items-center gap-2">
              {sub.name}
              {sub.is_fully_cleared && <CheckCircle size={18} className="text-emerald-500" />}
            </h3>
          </div>
          <span className="text-[10px] font-mono font-black text-slate-500 uppercase tracking-widest">
            {sub.problems.length} Units in Sector
          </span>
        </div>

        <div className={`p-3 rounded-2xl bg-slate-800/50 transition-all duration-500 ${isExpanded ? 'rotate-180 text-theme-primary' : 'text-slate-400'}`}>
          <ChevronDown size={20} />
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-slate-800/50 bg-black/30 p-4 lg:p-6 space-y-3 animate-in fade-in duration-300">
          {visibleProblems.map((prob) => (
            <ProblemRow 
              key={prob.id} 
              problem={prob} 
              onUpdate={onUpdate} 
            />
          ))}
        </div>
      )}
    </div>
  );
}