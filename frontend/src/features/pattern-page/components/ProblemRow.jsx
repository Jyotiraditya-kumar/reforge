import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, ChevronDown, History, ExternalLink, 
  Info, Clock, ShieldCheck ,Pencil,BookOpen
} from 'lucide-react';
import NoteEditor from '@problem/components/NotePreview';
import { useAuth } from '@context/AuthContext';
import ProblemDetailsModal from '@problem/components/ProblemDetailModal';
import { getMetadataStyle } from '@utils/themeConfig';
import { isProblemDue } from '@utils/utils';
import { forgeAPI } from '@/services/api';

export default function ProblemRow({ problem, onUpdate }) {
  const { user } = useAuth();
  

  const [showActions, setShowActions] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showModal, setShowModal] = useState(false); 
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [noteContent, setNoteContent] = useState(problem.note || "");

  const intervals = user?.preferences?.revision_intervals || { hard: 1, medium: 3, easy: 7 };

  const REVIEW_LEVELS = [
    { label: 'AGAIN', value: 'AGAIN', time: `${intervals.hard}d`, color: 'rose' },
    { label: 'HARD',  value: 'HARD',  time: `${intervals.medium}d`, color: 'amber' },
    { label: 'GOOD',  value: 'GOOD',  time: `${intervals.easy}d`, color: 'emerald' },
  ];

  useEffect(() => {
    setNoteContent(problem.note || "");
  }, [problem.note, problem.id]);

  const handleReview = async (rating) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {

      const res = await forgeAPI.submitReview(problem.id, rating,noteContent);
      if (res.status === 200) {
        onUpdate(res.data); 
        setShowActions(false);
        setIsEditing(false);
      }
    } catch (err) {
      console.error("Review failed", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isMastered = problem.status === 'Mastered';
  const isDue = isProblemDue(problem);

  return (
    <div className={`group relative flex flex-col w-full border rounded-[1.5rem] transition-all duration-500 overflow-hidden
        ${isSubmitting ? "opacity-60 pointer-events-none" : ""}
        ${isDue 
          ? "bg-rose-500/[0.03] border-rose-500/20 shadow-lg shadow-rose-500/5" 
          : "bg-slate-900/40 border-slate-800 hover:border-slate-700 shadow-sm"
        }`}>
      

      <div className="absolute top-0 left-0 h-[2px] bg-theme-primary transition-all duration-1000" 
           style={{ width: `${Math.min((problem.total_reviews || 0) * 20, 100)}%` }} />

      <div className="p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-4 min-w-0">

            <div className={`w-2.5 h-2.5 rounded-full shrink-0 transition-all duration-500 ${
              isMastered ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)]' : 
              isDue ? 'bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.6)]' : 'bg-slate-700'
            }`} />
            
            <div className="flex flex-col min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">

                {['difficulty', 'marks', 'year'].map(key => (
                  problem.metadata_bag?.[key] && (
                    <span key={key} className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase tracking-tighter ${getMetadataStyle(key, problem.metadata_bag[key])}`}>
                      {problem.metadata_bag[key]}
                    </span>
                  )
                ))}
                
                {isMastered && (
                  <span className="flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 uppercase">
                    <ShieldCheck size={10} /> Mastered
                  </span>
                )}
              </div>

              <h4 className="text-sm font-bold text-white truncate flex items-center gap-2 transition-colors">
                <a href={problem.link} target="_blank" rel="noreferrer" className="hover:text-theme-primary flex items-center gap-1.5 transition-colors italic tracking-tight">
                  {problem.title}
                  <ExternalLink size={12} className="opacity-40" />
                </a>
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end lg:self-auto">
            <button onClick={() => setShowModal(true)} className="p-2.5 rounded-xl bg-slate-800/80 text-slate-500 hover:text-theme-primary border border-slate-700 transition-all">
              <Info size={18} />
            </button>
            <button 
              onClick={() => setShowActions(!showActions)}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all border
                ${showActions ? 'bg-theme-primary border-theme-primary text-white shadow-xl shadow-theme-primary/20' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'}
              `}
            >
              <CheckCircle2 size={22} />
            </button>
          </div>
        </div>


        <div className="grid grid-cols-3 gap-3 bg-black/20 rounded-2xl p-4 border border-slate-800/50 mb-5 text-center">
          <div>
            <span className="text-[8px] block text-slate-500 font-black uppercase tracking-[0.2em] mb-1">Last Activity</span>
            <span className="text-[10px] font-mono text-emerald-500 font-black uppercase">{problem.last_completed_relative || "Unsolved"}</span>
          </div>
          <div className="border-x border-slate-800/50">
            <span className="text-[8px] block text-slate-500 font-black uppercase tracking-[0.2em] mb-1">Retention</span>
            <span className="text-[10px] font-mono text-slate-300 font-black">{problem.total_reviews || 0} Cycles</span>
          </div>
          <div>
            <span className="text-[8px] block text-slate-500 font-black uppercase tracking-[0.2em] mb-1">Next Sync</span>
            <span className={`text-[10px] font-mono font-black ${isDue ? 'text-rose-400' : 'text-slate-400'}`}>
                {problem.next_review ? new Date(problem.next_review).toLocaleDateString('en-IN') : <span className="text-slate-700">NA</span>}
            </span>
          </div>
        </div>


        <div className="flex items-center justify-between">
          <div className="flex gap-2.5 items-center">
            <History size={12} className="text-slate-600" />
            <div className="flex gap-1.5">
              {(problem.history || []).slice(-8).map((s, idx) => (
                <div key={idx} className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                  s.rating === 'GOOD' ? 'bg-emerald-500' : s.rating === 'HARD' ? 'bg-amber-500' : 'bg-rose-500'
                }`} />
              ))}
              {isSubmitting && <div className="w-1.5 h-1.5 rounded-full border border-dashed border-theme-primary animate-spin" />}
            </div>
          </div>
          
          <button 
            onClick={() => setIsExpanded(!isExpanded)} 
            className="flex items-center gap-2 text-[10px] font-black text-slate-500 hover:text-theme-primary uppercase tracking-[0.15em] transition-colors"
          >
            {isExpanded ? 'Hide Data' : 'Logic Notes'}
            <ChevronDown size={14} className={`transition-transform duration-500 ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        </div>


        {showActions && (
          <div className="mt-6 pt-6 border-t border-slate-800 animate-in slide-in-from-top-4 duration-500">
             <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <Pencil size={12} /> Syncing Progress to Vault
                </span>
                <span className="text-[9px] text-theme-primary font-mono italic">IST Sync Active</span>
             </div>
             
             <div className="rounded-xl overflow-hidden border border-slate-800 mb-4 bg-black/20">
               <NoteEditor md_mode="write" onChange={setNoteContent} height="120px" content={noteContent} />
             </div>

            <div className="grid grid-cols-3 gap-3">
              {REVIEW_LEVELS.map((level) => (
                <button
                  key={level.value}
                  disabled={isSubmitting}
                  onClick={() => handleReview(level.value)}
                  className={`flex flex-col items-center py-3 rounded-xl transition-all border-2
                    ${level.color === 'rose' ? 'bg-rose-500/5 hover:bg-rose-500/20 text-rose-400 border-rose-500/10' : 
                      level.color === 'amber' ? 'bg-amber-500/5 hover:bg-amber-500/20 text-amber-400 border-amber-500/10' : 
                      'bg-emerald-500/5 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/10'}
                  `}
                >
                  <span className="text-[10px] font-black mb-0.5 tracking-tighter uppercase">{level.label}</span>
                  <span className="text-[9px] opacity-60 font-mono">+{level.time}</span>
                </button>
              ))}
            </div>
          </div>
        )}


        {isExpanded && !showActions && (
          <div className="mt-6 pt-6 border-t border-slate-800 animate-in zoom-in-95 duration-500">
             <div className="flex items-center gap-2 mb-3 text-[9px] font-black text-slate-600 uppercase tracking-widest">
               <BookOpen size={12} /> Stored Logic Note
             </div>
             <div className="p-4 rounded-xl bg-black/20 border border-slate-800/50">
               <NoteEditor md_mode="preview" content={noteContent} height="auto" writeDisabled={true} />
             </div>
          </div>
        )}
      </div>

      {showModal && <ProblemDetailsModal isOpen={showModal} onClose={() => setShowModal(false)} problem={problem} />}
    </div>
  );
}