import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  X, PlusSquare, Sparkles, Eye, Edit3, FileText,
  Bold, Italic, Code, Sigma, List, Heading1, Save, Trash2, Hash, ChevronRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { flashcardsAPI } from '@/services/api';
import MarkdownRenderer from './MarkdownRenderer';
import DeleteConfirmModal from './DeleteConfirmModal';

export default function CreateCardModal({ isOpen, onClose, listId, onCreated, initialData }) {
  const [formData, setFormData] = useState({ front: '', back: '', tags: [] });
  const [tagInput, setTagInput] = useState(""); 
  const [tagSuggestions, setTagSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeTab, setActiveTab] = useState('write');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [csvInput, setCsvInput] = useState("");
  const [showCsvInput, setShowCsvInput] = useState(false);
  const textareaRef = useRef(null);
  const suggestionRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        front: initialData?.front || '',
        back: initialData?.back || '',
        tags: initialData?.tags || []
      });
      setActiveTab('write');
      setTagInput("");
      setCsvInput("");
      setShowCsvInput(false);
      
      const fetchTags = async () => {
        try {
          const res = await flashcardsAPI.getGlobalTags();
          setTagSuggestions(res.data || []);
        } catch (err) { console.error(err); }
      };
      fetchTags();
    }
  }, [initialData, isOpen]);

  const handleParseCsv = () => {
    if (!csvInput.trim()) return;
    try {
      const lines = csvInput.trim().split(/\r?\n/).filter(line => line.trim());
      if (lines.length < 2) return alert("Header and data row required.");

      const splitCsvLine = (line) => {
        const result = [];
        let current = '', inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          if (line[i] === '"' && line[i + 1] === '"') { current += '"'; i++; }
          else if (line[i] === '"') inQuotes = !inQuotes;
          else if (line[i] === ',' && !inQuotes) { result.push(current.trim()); current = ''; }
          else current += line[i];
        }
        result.push(current.trim());
        return result;
      };

      const headers = splitCsvLine(lines[0]).map(h => h.toLowerCase());
      const dataValues = splitCsvLine(lines[1]);
      const colMap = {
        front: headers.findIndex(h => h.includes('front') || h.includes('question')),
        back: headers.findIndex(h => h.includes('back') || h.includes('answer') || h.includes('explanation')),
        tags: headers.findIndex(h => h.includes('tag') || h.includes('topic'))
      };

      if (colMap.front === -1 || colMap.back === -1) return alert("Headers must include 'front' and 'back'.");
      const clean = (str) => str ? str.replace(/\\n/g, '\n').replace(/^"|"$/g, '') : '';

      setFormData({
        front: clean(dataValues[colMap.front]),
        back: clean(dataValues[colMap.back]),
        tags: colMap.tags !== -1 ? clean(dataValues[colMap.tags]).split(/[, ]+/).filter(t => t) : []
      });
      setShowCsvInput(false);
    } catch (err) { alert("Parsing Error. Check quotes and headers."); }
  };

  const filteredSuggestions = useMemo(() => {
    const input = tagInput.trim().toLowerCase();
    if (!input) return [];
    return tagSuggestions.filter(s => 
      s.toLowerCase().includes(input) && !formData.tags.includes(s)
    ).slice(0, 5); 
  }, [tagInput, tagSuggestions, formData.tags]);

  const addTag = (input) => {
    const cleanTags = input.split(/[, ]+/)
      .map(t => t.replace(/#/g, '').trim())
      .filter(t => t !== "" && !formData.tags.includes(t));
    
    if (cleanTags.length > 0) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, ...cleanTags] }));
    }
    setTagInput("");
    setShowSuggestions(false);
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tagToRemove) }));
  };

  const insertSnippet = (before, after = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = formData.back;
    const newText = text.substring(0, start) + before + text.substring(start, end) + after + text.substring(end);
    setFormData({ ...formData, back: newText });
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.front || !formData.back) return;
    setIsSubmitting(true);
    try {
      initialData?.id 
        ? await flashcardsAPI.updateCard(initialData.id, formData)
        : await flashcardsAPI.addCard(listId, formData);
      onCreated();
      onClose();
    } catch (err) { console.error(err); } finally { setIsSubmitting(false); }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        >
          <div className="p-6 border-b border-white/5 flex justify-between items-center bg-slate-900/50 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-theme-primary/10 rounded-2xl text-theme-primary border border-theme-primary/20">
                {initialData ? <Edit3 size={20} /> : <PlusSquare size={20} />}
              </div>
              <div>
                <h2 className="text-lg font-black text-white tracking-tight uppercase leading-none">
                  {initialData ? 'Refine Logic' : 'Synthesize Card'}
                </h2>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-1">Vault Sector: {listId}</p>
              </div>
            </div>
            <div className="flex gap-2">
              {!initialData && (
                <button type="button" onClick={() => setShowCsvInput(!showCsvInput)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[10px] font-black transition-all ${showCsvInput ? 'bg-theme-primary text-slate-950 border-theme-primary' : 'bg-slate-800 text-slate-400 border-white/5 hover:text-white'}`}>
                  <FileText size={14} /> {showCsvInput ? 'CLOSE' : 'CSV INGEST'}
                </button>
              )}
              <button onClick={onClose} className="text-slate-500 hover:text-white transition-all p-2 bg-slate-800/50 rounded-xl border border-white/5"><X size={20} /></button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6 overflow-y-auto custom-scrollbar">
            {showCsvInput && (
              <div className="bg-slate-950/50 p-4 rounded-3xl border border-dashed border-slate-700 space-y-3 mb-4">
                <textarea value={csvInput} onChange={(e) => setCsvInput(e.target.value)} placeholder='front,back,tags\n"Question","Solution","Math"' className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs font-mono text-indigo-300 min-h-[100px] focus:outline-none" />
                <button type="button" onClick={handleParseCsv} className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Parse & Fill</button>
              </div>
            )}

            <div className="space-y-3 relative">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                <Hash size={12} className="text-theme-primary" /> Classifications
              </label>
              
              <div className="flex flex-wrap gap-2 p-3 bg-slate-950/50 border border-slate-800 rounded-[1.5rem] focus-within:border-theme-primary/40 focus-within:bg-slate-950 transition-all">
                <AnimatePresence>
                  {formData.tags.map(tag => (
                    <motion.span 
                      initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
                      key={tag} 
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/80 border border-white/5 rounded-xl text-[10px] font-black text-slate-300 hover:border-theme-primary/30 transition-colors group"
                    >
                      <span className="text-theme-primary opacity-50">#</span>{tag}
                      <button type="button" onClick={() => removeTag(tag)} className="text-slate-500 group-hover:text-red-400 transition-colors"><X size={12} /></button>
                    </motion.span>
                  ))}
                </AnimatePresence>
                
                <input 
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      addTag(tagInput);
                    }
                  }}
                  placeholder={formData.tags.length === 0 ? "Add tags (Math, PGEE)..." : ""}
                  className="flex-1 bg-transparent border-none outline-none text-slate-200 text-xs min-w-[140px] py-1"
                />
              </div>

              <AnimatePresence>
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                    className="absolute z-[130] left-0 right-0 mt-2 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl"
                  >
                    {filteredSuggestions.map(s => (
                      <button
                        key={s} type="button"
                        onClick={() => addTag(s)}
                        className="w-full flex items-center justify-between px-5 py-3 text-[11px] font-bold text-slate-300 hover:bg-theme-primary hover:text-slate-950 transition-all border-b border-white/5 last:border-none"
                      >
                        <span className="flex items-center gap-2"><Hash size={10} className="opacity-50" /> {s}</span>
                        <ChevronRight size={12} className="opacity-30" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Front (Concept / Question)</label>
              <textarea 
                required value={formData.front}
                onChange={(e) => setFormData({...formData, front: e.target.value})}
                placeholder="e.g. Master Theorem Case 1"
                className="w-full bg-slate-950/50 border border-slate-800 rounded-[1.5rem] px-6 py-4 text-slate-100 focus:outline-none focus:border-theme-primary/40 focus:bg-slate-950 transition-all font-bold min-h-[100px] resize-none"
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Back (Explanation / Solution)</label>
                <div className="flex bg-slate-950 rounded-xl p-1 border border-slate-800 scale-90 md:scale-100">
                  <button type="button" onClick={() => setActiveTab('write')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all flex items-center gap-2 ${activeTab === 'write' ? 'bg-slate-800 text-theme-primary shadow-lg' : 'text-slate-600'}`}><Edit3 size={12} /> WRITE</button>
                  <button type="button" onClick={() => setActiveTab('preview')} className={`px-4 py-2 rounded-lg text-[10px] font-black transition-all flex items-center gap-2 ${activeTab === 'preview' ? 'bg-slate-800 text-theme-primary shadow-lg' : 'text-slate-600'}`}><Eye size={12} /> PREVIEW</button>
                </div>
              </div>

              <div className={`relative min-h-[250px] w-full bg-slate-950/50 border border-slate-800 transition-all overflow-hidden rounded-[1.5rem]`}>
                {activeTab === 'write' ? (
                  <div className="flex flex-col h-full">
                    <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-900/50 border-b border-slate-800">
                      <ToolbarButton icon={<Sigma size={14}/>} onClick={() => insertSnippet("$$", "$$")} title="Math Block" />
                      <ToolbarButton icon={<span className="text-[10px] font-bold">$</span>} onClick={() => insertSnippet("$", "$")} title="Inline Math" />
                      <ToolbarButton icon={<Code size={14}/>} onClick={() => insertSnippet("```\n", "\n```")} />
                      <div className="w-[1px] h-4 bg-slate-800 mx-1" />
                      <ToolbarButton icon={<Bold size={14}/>} onClick={() => insertSnippet("**", "**")} />
                      <ToolbarButton icon={<List size={14}/>} onClick={() => insertSnippet("- ", "")} />
                    </div>
                    <textarea
                      ref={textareaRef}
                      required value={formData.back}
                      onChange={(e) => setFormData({...formData, back: e.target.value})}
                      className="w-full flex-1 bg-transparent p-6 text-slate-300 focus:outline-none resize-none font-mono text-sm leading-relaxed"
                    />
                  </div>
                ) : (
                  <div className="p-8 text-left flex flex-col items-start h-full overflow-y-auto custom-scrollbar">
                    <div className="prose prose-invert prose-sm max-w-none text-left w-full items-start flex flex-col">
                      <MarkdownRenderer content={formData.back || "*Empty response...*"} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              {initialData && (
                <button 
                  type="button" onClick={() => setShowDeleteConfirm(true)}
                  className="px-6 bg-red-500/5 text-red-500 border border-red-500/10 rounded-[1.5rem] hover:bg-red-500 hover:text-white transition-all active:scale-95 flex items-center justify-center"
                >
                  <Trash2 size={20} />
                </button>
              )}
              <button 
                type="submit" disabled={isSubmitting}
                className="flex-1 py-5 bg-theme-primary text-slate-950 font-black uppercase tracking-[0.2em] rounded-[1.5rem] hover:bg-white hover:scale-[1.01] transition-all shadow-[0_0_20px_rgba(var(--theme-primary-rgb),0.3)] disabled:opacity-50"
              >
                {isSubmitting ? 'Syncing...' : (initialData ? 'Update Card' : 'Add to Vault')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>

      <DeleteConfirmModal 
        isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)}
        onConfirm={async () => {
          await flashcardsAPI.deleteCard(initialData.id);
          onCreated();
          onClose();
        }}
        itemName={formData.front || "this card"}
      />
    </>
  );
}

function ToolbarButton({ icon, onClick, title }) {
  return (
    <button type="button" onClick={onClick} title={title} className="p-2.5 text-slate-500 hover:text-theme-primary hover:bg-slate-800 rounded-xl transition-all">
      {icon}
    </button>
  );
}