import { useState, useMemo } from 'react';
import { 
  X, Brain, Tag, History, Edit3, Layers, Building2
} from 'lucide-react';
import { useAuth } from '@context/AuthContext';
import { useWorkspace } from '@context/WorkspaceContext';
import ProblemEditModal from './ProblemEditModal';
import { getMetadataStyle } from '@/utils/themeConfig';

export default function ProblemDetailsModal({ isOpen, onClose, problem }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { user } = useAuth();
  const { workspace, config } = useWorkspace();
  const isAdmin = user?.is_admin;

  if (!isOpen || !problem) return null;

  const metadata = problem.metadata_bag || {};


  const companyTags = useMemo(() => 
    problem.tags?.filter(t => t.tag_type === 'company') || [], 
  [problem.tags]);

  const topicTags = useMemo(() => 
    problem.tags?.filter(t => t.tag_type === 'topic' || !t.tag_type) || [], 
  [problem.tags]);

  return (
    <>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
        <div className="bg-[#1e293b] border border-slate-700 w-[95%] md:w-full max-w-2xl max-h-[90vh] md:max-h-[85vh] rounded-[2rem] md:rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col shadow-theme-primary/10 transition-all">
          

          <div className="p-5 md:p-6 md:px-8 border-b border-slate-800 flex justify-between items-center bg-slate-900/80 shrink-0">
            <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
              <div className="bg-theme-primary/20 p-2 md:p-2.5 rounded-xl md:rounded-2xl shrink-0">
                <Brain className="text-theme-primary" size={20} />
              </div>
              <div className="overflow-hidden">
                <h2 className="text-[11px] md:text-sm font-black text-white uppercase tracking-tight italic truncate pr-2">
                  {problem.title}
                </h2>
                <p className="text-[8px] md:text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">
                  {workspace?.name} Audit Log
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 md:gap-3 shrink-0">
              {isAdmin && (
                <button 
                  onClick={() => setIsEditOpen(true)}
                  className="flex items-center gap-2 bg-theme-primary/10 hover:bg-theme-primary border border-theme-primary/20 text-theme-primary hover:text-white px-3 md:px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all"
                  title="Master Override"
                >
                  <Edit3 size={14} />
                  <span className="hidden sm:inline">Master Override</span>
                </button>
              )}
              <button onClick={onClose} className="bg-slate-800 p-2 rounded-full text-slate-400 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-8 overflow-y-auto custom-scrollbar flex-1">
            

            <div className="grid grid-cols-2 gap-4 md:gap-8">
              {config.fields?.map(field => (
                <div key={field} className="space-y-2 md:space-y-3">
                  <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase flex items-center gap-2 tracking-widest">
                    <Layers size={12} className="text-theme-primary shrink-0"/> {field.replace('_', ' ')}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-[10px] md:text-[11px] bg-theme-primary/10 text-theme-primary px-3 py-1 rounded-lg border border-theme-primary/20 font-bold uppercase whitespace-nowrap">
                      {metadata[field] || 'Not Specified'}
                    </span>
                  </div>
                </div>
              ))}
            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 border-t border-slate-800/50 pt-6">


              {(companyTags.length > 0 || workspace?.key === 'dsa') && (
                <div className="space-y-3">
                  <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase flex items-center gap-2 tracking-widest">
                    <Building2 size={12} className="text-slate-400 shrink-0"/> Target Companies
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {companyTags.length > 0 ? companyTags.map(t => (
                      <span key={t.id} className={`text-[10px] md:text-[11px] px-3 py-1 rounded-lg border font-bold ${getMetadataStyle("company",null)}`}>
                        {t.name}
                      </span>
                    )) : <span className="text-[10px] text-slate-600 italic">No company data</span>}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase flex items-center gap-2 tracking-widest">
                  <Tag size={12} className="text-theme-primary opacity-60 shrink-0"/> 
                  {workspace?.key === 'gate' ? 'Curriculum Topics' : 'Technical Topics'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {topicTags.length > 0 ? topicTags.map(t => (
                    <span key={t.id} className={`text-[10px] md:text-[11px] px-3 py-1 rounded-lg border font-bold ${getMetadataStyle("topic",null)}`}>
                      #{t.name}
                    </span>
                  )) : <span className="text-[10px] text-slate-600 italic">No topics assigned</span>}
                </div>
              </div>
            </div>


            <div className="space-y-4 border-t border-slate-800/50 pt-6">
              <span className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase flex items-center gap-2 tracking-widest">
                <History size={12} className="text-orange-500 shrink-0"/> Historical Review Timeline
              </span>
              <div className="border border-slate-800/50 rounded-[1.5rem] overflow-x-auto bg-black/30 custom-scrollbar">
                <table className="w-full text-left text-[10px] md:text-[11px] min-w-[450px]">
                  <thead className="bg-slate-800/80 text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="px-5 py-4 font-black uppercase tracking-widest">Session Date</th>
                      <th className="px-5 py-4 font-black uppercase tracking-widest text-center">Score</th>
                      <th className="px-5 py-4 font-black uppercase tracking-widest">Reviewer Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {problem.history?.length > 0 ? [...problem.history].reverse().map((s, i) => (
                      <tr key={i} className="hover:bg-theme-primary/5 transition-colors group">
                        <td className="px-5 py-4 text-slate-400 font-mono whitespace-nowrap">
                          {new Date(s.reviewed_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`px-2.5 py-1 rounded-md text-[8px] md:text-[9px] font-black ${
                            s.rating === 'GOOD' ? 'bg-emerald-500/10 text-emerald-500' : 
                            s.rating === 'HARD' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'
                          }`}>
                            {s.rating}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-300 italic group-hover:text-white transition-colors">
                          {s.session_note || <span className="text-slate-700">—</span>}
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="3" className="px-5 py-10 text-center text-slate-600 italic">No review history recorded.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isEditOpen && (
        <ProblemEditModal 
          isOpen={isEditOpen} 
          onClose={() => setIsEditOpen(false)} 
          problem={problem} 
        />
      )}
    </>
  );
}