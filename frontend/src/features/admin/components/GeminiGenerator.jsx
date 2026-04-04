import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Sparkles, Loader2, PlusSquare, Send, History, 
  Database, BrainCircuit, AlertCircle, CheckCircle2,
  Terminal, Cpu, Eye, X, Layers, Clock, Zap
} from 'lucide-react';
import { adminAPI } from '@services/api';
import PromptManager from './PromptManager';
import MarkdownRenderer from '@flash-cards/components/MarkdownRenderer';

export default function GeminiGenerator({ workspaces }) {
  const [lists, setLists] = useState([]);
  const [prompts, setPrompts] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingLists, setFetchingLists] = useState(false);
  const [committingId, setCommittingId] = useState(null); 
  
  const [previewTask, setPreviewTask] = useState(null);

  // Form State
  const [selectedWorkspace, setSelectedWorkspace] = useState('');
  const [listMode, setListMode] = useState('existing'); 
  const [selectedList, setSelectedList] = useState('');
  const [newListName, setNewListName] = useState('');
  const [isManual, setIsManual] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState('');
  const [subject, setSubject] = useState('');
  const [customPersona, setCustomPersona] = useState('Act as a Senior Software Engineer and Technical Educator.');
  const [customTopics, setCustomTopics] = useState('');


  const activeTasks = useMemo(() => {
    return tasks.filter(task => task.status !== 'archived');
  }, [tasks]);

  const hasActiveWorkflows = useMemo(() => {
    return activeTasks.some(task => ['pending', 'processing'].includes(task.status));
  }, [activeTasks]);

  const refreshData = useCallback(async () => {
    try {
      const [promptsRes, tasksRes] = await Promise.all([
        adminAPI.getPrompts(),
        adminAPI.getTasks()
      ]);
      setPrompts(promptsRes.data || []);
      setTasks(tasksRes.data || []);
    } catch (err) {
      console.error("Neural Terminal: Sync Failure", err);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    let interval = null;
    
    if (hasActiveWorkflows) {
      interval = setInterval(refreshData, 3000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [hasActiveWorkflows, refreshData]);

  useEffect(() => {
    if (selectedWorkspace && selectedWorkspace !== "" && listMode === 'existing') {
      setFetchingLists(true);
      adminAPI.getWorkspaceLists(selectedWorkspace)
        .then(res => setLists(res.data || []))
        .catch(() => setLists([]))
        .finally(() => setFetchingLists(false));
    } else {
      setLists([]);
    }
  }, [selectedWorkspace, listMode]);

  const handleStartWorkflow = async () => {
    if (!selectedWorkspace || !selectedPrompt) return;
    if (listMode === 'existing' && !selectedList) return;
    if (listMode === 'new' && !newListName) return;
    if (isManual && (!subject || !customPersona)) return;

    setLoading(true);
    const payload = {
      workspace_id: parseInt(selectedWorkspace),
      is_custom: isManual,
      prompt_id: parseInt(selectedPrompt),
      list_metadata: {
        mode: listMode,
        list_id: listMode === 'existing' ? parseInt(selectedList) : null,
        list_name: listMode === 'new' ? newListName.trim() : null
      }
    };

    if (isManual) {
      payload.subject = subject.trim();
      payload.custom_config = {
        persona: customPersona,
        topics: customTopics.split(',').map(t => t.trim()).filter(t => t !== '')
      };
    }
    
    try {
      await adminAPI.createTask(payload);
      if (isManual) { setSubject(''); setCustomTopics(''); }
      refreshData();
    } catch (e) {
      alert("Pipeline initialization error.");
    } finally { setLoading(false); }
  };

  const handleCommit = async (taskId) => {
    setCommittingId(taskId);
    try {
      await adminAPI.commitTask(taskId);
      setPreviewTask(null); 
      await refreshData(); 
    } catch (e) {
      alert("Neural Commit Failure.");
    } finally {
      setCommittingId(null); 
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-500 relative">
      <div className="lg:col-span-5 xl:col-span-4 space-y-6">
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
          <div className="flex items-center gap-2 mb-8 border-b border-slate-800 pb-4">
            <div className="bg-pink-500/10 p-2 rounded-lg">
                <Sparkles className="text-pink-400" size={20} />
            </div>
            <div>
                <h2 className="text-lg font-bold text-white tracking-tight leading-none">Neural Config</h2>
                <p className="text-[9px] font-mono text-slate-500 uppercase mt-1 tracking-tighter">Inference Parameters</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-[10px] font-mono text-slate-500 uppercase mb-2 block tracking-widest text-indigo-400">Environment Target</label>
              <select 
                value={selectedWorkspace}
                onChange={(e) => setSelectedWorkspace(e.target.value)}
                className="w-full bg-[#0f172a] border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:ring-2 ring-pink-500/20 outline-none transition-all"
              >
                <option value="">Select Workspace</option>
                {workspaces.map(ws => <option key={ws.id} value={ws.id}>{ws.name}</option>)}
              </select>
            </div>

            <div className="pt-4 border-t border-slate-800">
              <div className="flex justify-between items-center mb-3">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest text-pink-400/80">Inference Logic</label>
                <button 
                  onClick={() => setIsManual(!isManual)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-md transition-all flex items-center gap-1 ${
                    isManual ? 'bg-pink-500 text-white shadow-lg' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Cpu size={12} /> {isManual ? "MANUAL ACTIVE" : "OVERRIDE"}
                </button>
              </div>

              <div className="space-y-3">
                <select 
                  value={selectedPrompt}
                  onChange={(e) => setSelectedPrompt(e.target.value)}
                  className="w-full bg-[#0f172a] border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 focus:ring-2 ring-pink-500/20 outline-none"
                >
                  <option value="">Select Logic Template</option>
                  {prompts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                {!isManual && <PromptManager onPromptCreated={refreshData} />}
              </div>

              {isManual && (
                <div className="mt-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                  <div className="relative">
                    <Terminal className="absolute left-3 top-3 text-pink-500" size={14} />
                    <input 
                      placeholder="Persona"
                      value={customPersona}
                      onChange={(e) => setCustomPersona(e.target.value)}
                      className="w-full bg-[#0f172a] border border-pink-500/20 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-300 outline-none"
                    />
                  </div>
                  <textarea 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Custom Neural Domain..."
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 h-24 resize-none"
                  />
                  <input 
                    placeholder="Topics (comma separated)"
                    value={customTopics}
                    onChange={(e) => setCustomTopics(e.target.value)}
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-xl px-4 py-2 text-xs text-slate-300 outline-none"
                  />
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-800">
                <label className="text-[10px] font-mono text-slate-500 uppercase mb-3 block tracking-widest text-emerald-400/80">Storage Strategy</label>
                <div className="flex bg-[#0f172a] rounded-xl p-1 mb-4 border border-slate-800">
                    <button onClick={() => setListMode('existing')} className={`flex-1 py-2 text-xs font-bold rounded-lg ${listMode === 'existing' ? 'bg-[#1e293b] text-white shadow-lg' : 'text-slate-500'}`}>Existing List</button>
                    <button onClick={() => setListMode('new')} className={`flex-1 py-2 text-xs font-bold rounded-lg ${listMode === 'new' ? 'bg-[#1e293b] text-white shadow-lg' : 'text-slate-500'}`}>New Registry</button>
                </div>

                {listMode === 'existing' ? (
                    <div className="relative">
                        <select disabled={!selectedWorkspace || fetchingLists} value={selectedList} onChange={(e) => setSelectedList(e.target.value)} className="w-full bg-[#0f172a] border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 appearance-none">
                            <option value="">{fetchingLists ? 'Fetching...' : 'Select Target List'}</option>
                            {lists.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </select>
                        {fetchingLists && <Loader2 className="absolute right-3 top-3.5 animate-spin text-slate-600" size={16} />}
                    </div>
                ) : (
                    <input type="text" placeholder="New List Designation..." value={newListName} onChange={(e) => setNewListName(e.target.value)} className="w-full bg-[#0f172a] border border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-200 outline-none" />
                )}
            </div>

            <button onClick={handleStartWorkflow} disabled={loading} className="w-full bg-gradient-to-br from-pink-600 to-indigo-700 text-white font-black py-4 rounded-xl shadow-xl flex items-center justify-center gap-3 active:scale-95 disabled:opacity-20 transition-all">
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
              START EXTRACTION
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 xl:col-span-8">
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-6 shadow-2xl h-full flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-slate-800 p-2 rounded-lg"><History className="text-slate-400" size={20} /></div>
              <div><h2 className="text-lg font-bold text-white">Active Workflows</h2></div>
            </div>
            <div className="flex items-center gap-2 bg-[#0f172a] px-3 py-1.5 rounded-full border border-slate-800">
                <div className={`w-1.5 h-1.5 rounded-full ${hasActiveWorkflows ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`} />
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                  {hasActiveWorkflows ? 'Inference Active' : 'Neural Core Idle'}
                </span>
            </div>
          </div>

          <div className="space-y-4 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar">
            {activeTasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-slate-600 opacity-40">
                <BrainCircuit size={64} strokeWidth={1} className="mb-4" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Pending Inference Cycles</p>
              </div>
            )}
            
            {activeTasks.map(task => (
              <div key={task.id} className="group bg-[#0f172a]/50 border border-slate-800 p-5 rounded-2xl flex items-center justify-between hover:border-slate-600 transition-all">
                <div className="flex items-center gap-5">
                    <div className={`p-3 rounded-xl border ${
                      task.status === 'completed' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 
                      task.status === 'failed' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 
                      'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'
                    }`}>
                        {task.status === 'completed' ? <CheckCircle2 size={24} /> : task.status === 'failed' ? <AlertCircle size={24} /> : <Loader2 className="animate-spin" size={24} />}
                    </div>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-3 mb-1">
                            <span className="text-[10px] font-mono text-slate-500 tracking-tighter">ID_{task.id}</span>
                            <span className={`text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-tighter ${
                              task.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                            }`}>{task.status}</span>
                            {task.result_json?.cards && (
                              <span className="text-[9px] font-black text-indigo-400 uppercase flex items-center gap-1">
                                <Layers size={10} /> {task.result_json.cards.length} Generated
                              </span>
                            )}
                        </div>
                        <span className="font-bold text-slate-100 text-lg leading-tight">{task?.list_metadata?.list_name || 'Automated Batch'}</span>
                        <div className="flex items-center gap-3 mt-1.5">
                           <span className="text-[9px] text-slate-500 flex items-center gap-1 font-mono">
                             <Clock size={10} /> {new Date(task.created_at).toLocaleTimeString()}
                           </span>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                   {task.status === 'completed' && (
                     <button 
                        onClick={() => setPreviewTask(task)}
                        className="p-3 bg-slate-800 hover:bg-slate-700 text-indigo-400 rounded-xl transition-all shadow-lg hover:scale-105 active:scale-95"
                        title="Review Extraction"
                     >
                        <Eye size={20} />
                     </button>
                   )}

                   {task.status === 'completed' ? (
                     <button 
                       onClick={() => handleCommit(task.id)}
                       disabled={committingId === task.id}
                       className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-black text-[10px] tracking-widest shadow-lg active:scale-95 disabled:opacity-50 transition-all uppercase"
                     >
                       {committingId === task.id ? <Loader2 className="animate-spin" size={14} /> : <Zap size={14} />}
                       Commit
                     </button>
                   ) : (
                     <div className="bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-800/50">
                        <span className="text-slate-600 font-mono text-[9px] uppercase tracking-[0.2em] animate-pulse">Processing</span>
                     </div>
                   )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {previewTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-slate-950/90 backdrop-blur-md">
          <div className="bg-[#0f172a] border border-white/10 w-full max-w-6xl max-h-[90vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-slate-900/50">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-theme-primary/10 rounded-2xl border border-theme-primary/20">
                  <Layers className="text-theme-primary" size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tight italic">Review Neural Payload</h3>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{previewTask.subject} extraction output</p>
                </div>
              </div>
              <button 
                onClick={() => setPreviewTask(null)} 
                className="p-2 hover:bg-white/5 rounded-full text-slate-500 transition-all"
              >
                <X size={28} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-[#020617]">
              {previewTask.result_json?.cards?.map((card, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/5 border border-white/5 rounded-[2rem] overflow-hidden">
                  <div className="p-8 bg-slate-900/40">
                    <div className="flex items-center gap-2 mb-4">
                       <div className="w-1.5 h-1.5 rounded-full bg-theme-primary" />
                       <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em]">Front Challenge</span>
                    </div>
                    <MarkdownRenderer content={card.front} />
                  </div>
                  <div className="p-8 bg-black/20">
                    <div className="flex items-center gap-2 mb-4">
                       <Sparkles size={11} className="text-pink-400" />
                       <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em]">Back Solution</span>
                    </div>
                    <MarkdownRenderer content={card.back} />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-8 border-t border-white/5 bg-slate-900/50 flex justify-end gap-4">
              <button 
                onClick={() => setPreviewTask(null)} 
                className="px-8 py-3 rounded-xl text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-white transition-all"
              >
                Discard Batch
              </button>
              <button 
                onClick={() => handleCommit(previewTask.id)}
                disabled={committingId === previewTask.id}
                className="bg-theme-primary text-slate-950 px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg shadow-theme-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
              >
                {committingId === previewTask.id ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                Confirm Registry Commit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}