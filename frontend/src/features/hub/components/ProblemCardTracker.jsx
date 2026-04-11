import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, ChevronDown, History, ExternalLink, Zap, Brain, 
  Pencil, AlertCircle, Info, Tag, Clock, GraduationCap, Archive 
} from 'lucide-react';
import { forgeAPI } from '@services/api';
import NoteEditor from '@problem/components/NotePreview';
import { useAuth } from '@context/AuthContext';
import { useWorkspace } from '@context/WorkspaceContext';
import ProblemDetailsModal from '@problem/components/ProblemDetailModal';
import { default_revision_interval } from '@/config';
import { getMetadataStyle } from '@utils/themeConfig';

export default function ReviewCard({ problem, onUpdate, onArchive }) {
  const { user } = useAuth();
  const { config } = useWorkspace();
  const [showActions, setShowActions] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [noteContent, setNoteContent] = useState(problem.note || "");
  const [showModal, setShowModal] = useState(false);

  const metadata = problem.metadata_bag || {};
  
  const isOverdue = problem.status === 'Overdue' || 
                    (problem.next_review && new Date(problem.next_review) < new Date());
  const isDueToday = problem.next_review && 
                     new Date(problem.next_review).toDateString() === new Date().toDateString();

  const REVIEW_LEVELS = useMemo(() => [
    { label: 'AGAIN', value: 'AGAIN', time: `${(user?.preferences?.revision_intervals || default_revision_interval)?.hard}d`, color: 'red' },
    { label: 'HARD', value: 'HARD', time: `${(user?.preferences?.revision_intervals || default_revision_interval)?.medium}d`, color: 'amber' },
    { label: 'GOOD', value: 'GOOD', time: `${(user?.preferences?.revision_intervals || default_revision_interval)?.easy}d`, color: 'emerald' },
  ], [user]);

  const handleReview = async (rating) => {
    try {
      const res = await forgeAPI.submitReview(problem.id, rating, noteContent);
      if (res.status === 200) {
        onUpdate(res.data);
        setShowActions(false);
      }
    } catch (err) { console.error("Review submission failed:", err); }
  };

  const getThemeStyles = () => {
    if (isOverdue && !isDueToday) return "bg-gradient-to-br from-[#1a0505] to-[#0f172a] border-red-500/30 shadow-red-900/10";
    if (isDueToday) return "bg-gradient-to-br from-[#1a1205] to-[#0f172a] border-amber-500/30 shadow-amber-900/10";
    
    return `bg-gradient-to-br from-[#0f172a] to-[#141b2b] border-slate-800/80 shadow-[0_0_15px_rgba(var(--theme-primary-rgb),0.05)]`;
  };

  return (
    <div className={`w-full max-w-[500px] rounded-2xl p-4 border transition-all duration-500 relative group ${getThemeStyles()}`}>
      
      <div className="absolute top-0 left-0 h-1 bg-theme-primary transition-all duration-700 rounded-t-2xl opacity-60" 
           style={{ width: `${Math.min((problem.total_reviews || 0) * 20, 100)}%` }} />

      <div className="px-1 py-1">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              
              {config.fields?.map(field => {
                const value = metadata[field] ;
                return ( value &&
                  <span 
                    key={field} 
                    className={`text-[9px] font-black px-2 py-0.5 rounded-lg border uppercase tracking-wider transition-all ${getMetadataStyle(field, value)}`}
                  >
                    {value}
                  </span>
                );
              })}
              {problem.curated_badges?.map(badge => (
                  <span 
                    key={badge} 
                    className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[8px] font-black uppercase tracking-tighter"
                  >
                    {badge}
                  </span>
                ))}

              
            </div>
            
            <h3 className="font-bold text-slate-100 text-[15px] leading-tight group-hover:translate-x-1 transition-transform">
              <a href={problem.link} target="_blank" rel="noreferrer" className="hover:text-theme-primary flex items-center gap-2 transition-colors">
                {problem.title} <ExternalLink size={12} className="opacity-20 group-hover:opacity-100 transition-opacity" />
              </a>
            </h3>
          </div>
          <div className="flex items-center gap-2">
          <button 
                onClick={() => setShowModal(true)} 
                className="p-1.5 rounded-xl bg-theme-primary/10 text-theme-primary hover:bg-theme-primary hover:text-white transition-all border border-theme-primary/20 shadow-sm"
                title="View Details"
              >
                <Info size={13} strokeWidth={2.5} />
              </button>

          <button 
            onClick={() => setShowActions(!showActions)}
            title='Mark Reviewed'
            className={`shrink-0 w-9 h-9 rounded-2xl flex items-center justify-center transition-all
              ${showActions 
                ? 'bg-theme-primary text-white shadow-lg shadow-theme-primary/30 scale-110' 
                : 'bg-slate-800/50 text-slate-500 hover:text-white border border-slate-700/50'}
            `}
          >
            <CheckCircle2 size={20} />
          </button>
          </div>
        </div>

        <div className="grid grid-cols-3 text-[10px] font-black text-slate-500 border-y border-slate-800/50 py-3 mb-3 uppercase tracking-widest">
          <div className="text-left">
            <span className="text-[8px] block opacity-40 mb-1">Last Reviewed</span>
            <span className="text-emerald-500 font-black">{problem.last_completed_relative || 'New'}</span>
          </div>
          <div className="text-center border-x border-slate-800/50">
            <span className="text-[8px] block opacity-40 mb-1"># Reviews</span>
            <span className="text-slate-200 font-black">{problem.total_reviews || 0}</span>
          </div>
          <div className="text-right">
            <span className="text-[8px] block opacity-40 mb-1">Next Review</span>
            <span className={isOverdue && !isDueToday ? "text-red-500" : isDueToday ? "text-amber-500" : "text-theme-primary"}>
              {problem.next_review ? new Date(problem.next_review).toLocaleDateString() : 'Unscheduled'}
            </span>
          </div>
        </div>

        <div className="flex gap-2 items-center h-5 mb-3">
          <History size={12} className="text-slate-700 shrink-0" />
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
            {problem.history?.slice(-12).map((session, idx) => (
              <div 
                key={idx} 
                className={`w-2 h-2 rounded-full shrink-0 shadow-sm ${
                  session.rating === 'GOOD' ? 'bg-emerald-500 shadow-emerald-900/40' : 
                  session.rating === 'HARD' ? 'bg-amber-500 shadow-amber-900/40' : 'bg-red-500 shadow-red-900/40'
                }`} 
                title={`${session.rating}: ${new Date(session.reviewed_at).toLocaleDateString()}`} 
              />
            ))}
          </div>
        </div>

        {showActions && (
          <div className="animate-in slide-in-from-top-2 duration-300 mb-4 space-y-3">
            <NoteEditor onChange={setNoteContent} md_mode={'write'} content={noteContent} height={'120px'} />
            <div className="flex gap-2">
              {REVIEW_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => handleReview(level.value)}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black transition-all border flex flex-col items-center
                    ${level.color === 'red' ? 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white' : 
                      level.color === 'amber' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500 hover:text-white' : 
                      'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500 hover:text-white'}
                  `}
                >
                  {level.label}
                  <span className="text-[8px] font-bold opacity-60 lowercase mt-0.5">+{level.time}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          {/* Metadata Section */}
          <div className="flex gap-4 text-[9px] font-black text-slate-600 uppercase tracking-widest items-center">
             {metadata.complexity ? (
               <span className="flex items-center gap-1.5 group-hover:text-slate-400 transition-colors">
                 <Zap size={11} className="text-theme-primary" /> {metadata.complexity}
               </span>
             ) : (
               <span className="flex items-center gap-1.5 group-hover:text-slate-400 transition-colors">
                 <Tag size={11} className="text-theme-primary" /> 
                 {problem.tags?.find(t => t.tag_type === 'topic' || t.tag_type === 'subject')?.name || 'Standard Unit'}
               </span>
             )}

             {problem.status === 'Mastered' && (
               <span className="flex items-center gap-1 text-amber-500 animate-in zoom-in">
                 <GraduationCap size={11} /> Mastered
               </span>
             )}
          </div>

          {/* Right-Aligned Actions */}
          <div className="flex items-center gap-3">
            <button 
               onClick={() => onArchive(problem.id)}
               className="flex items-center gap-1 text-[9px] font-black text-slate-700 hover:text-rose-500 transition-colors uppercase tracking-widest"
             >
               <Archive size={11} />
               <span>Archive</span>
            </button>

            <button 
              onClick={() => setIsExpanded(!isExpanded)} 
              className="text-slate-700 hover:text-white transition-colors bg-slate-800/30 p-1 rounded-lg"
            >
              <ChevronDown size={18} className={`transition-transform duration-500 ${isExpanded ? 'rotate-180 text-theme-primary' : ''}`} />
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-slate-800/50 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <NoteEditor md_mode={'preview'} content={noteContent} height={'200px'} writeDisabled={true} />
          </div>
        )}
      </div>
      
      {showModal && <ProblemDetailsModal isOpen={showModal} onClose={() => setShowModal(false)} problem={problem} />}
    </div>
  );
}