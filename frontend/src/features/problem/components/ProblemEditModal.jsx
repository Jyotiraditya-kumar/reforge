import { useState, useEffect, useMemo } from 'react';
import { 
  X, Save, Loader2, Link2, Settings, Layers, 
  Trash2, Plus, ChevronDown, PlusCircle, List, GitBranch, Lock, Unlock 
} from 'lucide-react';
import {  problemsAPI,  workspaceAPI } from '@services/api';
import { useWorkspace } from '@context/WorkspaceContext';

const PROVIDER_OPTIONS = [
  { id: 'gfg', label: 'GeeksForGeeks' },
  { id: 'coding_ninja', label: 'Coding Ninjas' },
  { id: 'interviewbit', label: 'InterviewBit' }
];

export default function ProblemEditModal({ isOpen, onClose, problem }) {
  const { workspace, hierarchy, switchWorkspace } = useWorkspace(); 
  
  const [loading, setLoading] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);


  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [parentGroupId, setParentGroupId] = useState(''); 
  
  const [mirrors, setMirrors] = useState([]);
  const [isLocked, setIsLocked] = useState(false); 

  useEffect(() => {
    if (problem && isOpen) {
      setSelectedGroupId(problem.grouping_id || '');
      setIsLocked(problem.metadata_bag?.is_locked || false);
      setIsAddingNew(false);

      const initialMirrors = Object.entries(problem.metadata_bag?.mirror_links || {}).map(([key, url]) => ({
        key,
        url
      }));
      setMirrors(initialMirrors);
    }
  }, [problem, isOpen]);

  const addMirrorRow = () => {
    const selectedKeys = mirrors.map(m => m.key);
    const available = PROVIDER_OPTIONS.filter(opt => !selectedKeys.includes(opt.id));
    if (available.length > 0) {
      setMirrors([...mirrors, { key: available[0].id, url: '' }]);
    }
  };

  const updateMirror = (index, field, value) => {
    const newMirrors = [...mirrors];
    newMirrors[index][field] = value;
    setMirrors(newMirrors);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const mirrorObject = mirrors.reduce((acc, curr) => {
      if (curr.key && curr.url) acc[curr.key] = curr.url;
      return acc;
    }, {});

    try {
      const payload = {

        metadata_bag: {
          ...problem.metadata_bag,
          mirror_links: mirrorObject,
          is_locked: isLocked,
        },

        grouping_id: isAddingNew ? null : selectedGroupId,

        ...(isAddingNew && { 
            new_group_name: newGroupName, 
            parent_group_id: parentGroupId 
        })
      };

      await problemsAPI.update(problem.id, payload);
      

      await switchWorkspace(workspace.key); 
      onClose();
    } catch (err) {
      console.error("Master Override Failed:", err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-in zoom-in duration-200">
      <div className="bg-[#0f172a] border border-theme-primary/30 w-full max-w-xl rounded-[3rem] shadow-2xl overflow-hidden">
        

        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="bg-theme-primary/20 p-2 rounded-lg"><Settings className="text-theme-primary" size={18} /></div>
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-widest">Master Override</h3>
              <p className="text-[9px] text-slate-500 font-bold uppercase truncate max-w-[300px]">{problem.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={handleUpdate} className="p-8 space-y-8 max-h-[80vh] overflow-y-auto no-scrollbar">
          

          <div className="space-y-4">
             <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Layers size={14} className="text-theme-primary" /> Workspace Placement
              </label>
              <button 
                type="button"
                onClick={() => setIsAddingNew(!isAddingNew)}
                className="flex items-center gap-1.5 text-[9px] font-black text-theme-primary uppercase hover:opacity-80 transition-colors"
              >
                {isAddingNew ? <><List size={12}/> Select Existing</> : <><PlusCircle size={12}/> Create New</>}
              </button>
            </div>

            {isAddingNew ? (
              <div className="space-y-4 p-5 bg-theme-primary/5 border border-theme-primary/10 rounded-[2rem] animate-in slide-in-from-top-2">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Parent Group (e.g. Subject/Pattern)</label>
                  <div className="relative">
                    <GitBranch size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-theme-primary" />
                    <select required value={parentGroupId} onChange={(e) => setParentGroupId(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-10 text-xs text-white appearance-none outline-none focus:border-theme-primary" >
                      <option value="">Select Parent...</option>
                      {hierarchy?.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase ml-1">New Topic Name</label>
                  <input type="text" required value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} placeholder="e.g., Dynamic Programming" className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-5 text-xs text-white outline-none focus:border-theme-primary font-bold" />
                </div>
              </div>
            ) : (
              <div className="relative">
                <select value={selectedGroupId} onChange={(e) => setSelectedGroupId(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-4 px-6 text-xs text-white appearance-none focus:border-theme-primary outline-none cursor-pointer font-bold" >
                  <option value="">Independent (No Group)</option>

                  {hierarchy.map(g => ( <option key={g.id} value={g.id}>{g.name}</option> ))}
                </select>
                <ChevronDown size={16} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
            )}
          </div>

          <div className="h-px bg-slate-800/50" />


          <div className="space-y-6">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Access Control</label>
              <button
                type="button"
                onClick={() => setIsLocked(!isLocked)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${
                  isLocked ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}
              >
                {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                <span className="text-[10px] font-black uppercase tracking-tighter">
                  {isLocked ? 'Premium Restricted' : 'Public Access'}
                </span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Mirrors (Alternative Links)</label>
                {mirrors.length < PROVIDER_OPTIONS.length && (
                  <button type="button" onClick={addMirrorRow} className="text-[9px] font-black uppercase text-theme-primary flex items-center gap-1 hover:underline">
                    <Plus size={12} /> Add Provider
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {mirrors.map((mirror, index) => (
                  <div key={index} className="flex gap-2 items-center group animate-in slide-in-from-left-2 duration-300">
                    <div className="relative flex-1">
                      <Link2 size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" />
                      <input type="text" value={mirror.url} onChange={(e) => updateMirror(index, 'url', e.target.value)} placeholder="https://..." className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3.5 pl-10 pr-4 text-[11px] text-theme-primary/80 focus:border-theme-primary outline-none font-mono" />
                    </div>
                    <div className="relative min-w-[140px]">
                      <select value={mirror.key} onChange={(e) => updateMirror(index, 'key', e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3.5 px-4 text-[10px] font-black text-white uppercase appearance-none cursor-pointer">
                        {PROVIDER_OPTIONS.map(opt => (
                          <option key={opt.id} value={opt.id} disabled={mirrors.some((m, i) => m.key === opt.id && i !== index)}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    </div>
                    <button type="button" onClick={() => setMirrors(mirrors.filter((_, i) => i !== index))} className="p-3.5 bg-red-500/5 hover:bg-red-500/20 text-red-500/50 hover:text-red-500 rounded-2xl transition-all">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-theme-primary hover:opacity-90 text-white font-black py-5 rounded-[2rem] transition-all flex items-center justify-center gap-3 shadow-xl shadow-theme-primary/20">
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            Commit Configuration
          </button>
        </form>
      </div>
    </div>
  );
}