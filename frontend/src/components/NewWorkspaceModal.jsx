import React, { useState, useEffect } from 'react';
import { 
  Settings2, Palette, Layout, Check, Save, X, 
  Database, ListFilter, Plus, Eye, ChevronRight 
} from 'lucide-react';
import { workspaceAPI } from '@/services/api';

const TEMPLATES = {
  DSA: {
    color: 'indigo',
    labels: { grouping: 'Patterns' },
    fields: ['difficulty'], 
    filterable_tag_types: ['topic', 'company', 'difficulty'],
    virtual_filters: [{ label: 'DIFFICULTY', tag_type: 'difficulty', path: 'difficulty' }],
    curated_lists: [{ id: 'lc', label: 'LeetCode Lists', options: [{ label: 'Blind 75', value: 'blind75' },{ label: 'Neetcode 150', value: 'neetcode150' }] }]
  },
  GATE: {
    color: 'violet',
    labels: { grouping: 'Subjects' },
    fields: ['marks', 'year'], 
    filterable_tag_types: ['topic', 'year', 'marks'],
    virtual_filters: [
      { label: 'YEAR', tag_type: 'year', path: 'year' },
      { label: 'MARKS', tag_type: 'marks', path: 'marks' }
    ],
    curated_lists: []
  }
};

export default function NewWorkspaceModal({ isOpen, onClose, onCreated }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [config, setConfig] = useState(TEMPLATES.DSA);
  const [customKey, setCustomKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const slugify = (text) => text.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').slice(0, 50);

  useEffect(() => { 
    if (step === 1) setSlug(slugify(name)); 
  }, [name, step]);

  const handleCreate = async () => {
    setIsSaving(true);
    try {
      await workspaceAPI.createWorkspace({ name, key: slug, config });
      onCreated();
      resetAndClose();
    } catch (err) { 
      console.error("Sector Initialization Failed", err); 
    } finally {
      setIsSaving(false);
    }
  };

  const resetAndClose = () => {
    setStep(1);
    setName('');
    setCustomKey('');
    onClose();
  };

  const toggleField = (field) => {
    const isSelected = config.fields.includes(field);
    if (isSelected) {
      setConfig({ ...config, fields: config.fields.filter(f => f !== field) });
    } else if (config.fields.length < 2) {
      setConfig({ ...config, fields: [...config.fields, field] });
    }
  };

  const toggleFilter = (tag) => {
    if (['topic', 'subject'].includes(tag)) return; 
    const isActive = config.filterable_tag_types.includes(tag);
    const nextFilters = isActive 
        ? config.filterable_tag_types.filter(t => t !== tag) 
        : [...config.filterable_tag_types, tag];
    
    const nextFields = isActive ? config.fields.filter(f => f !== tag) : config.fields;

    setConfig({ ...config, filterable_tag_types: nextFilters, fields: nextFields });
  };

  const toggleVirtual = (tag) => {
    const virtuals = config.virtual_filters || [];
    const isVirtual = virtuals.some(f => f.tag_type === tag);
    const nextVirtual = isVirtual 
      ? virtuals.filter(f => f.tag_type !== tag) 
      : [...virtuals, { label: tag.toUpperCase(), tag_type: tag, path: tag }];
    setConfig({ ...config, virtual_filters: nextVirtual });
  };

  const addCustom = () => {
    const key = customKey.toLowerCase().trim().replace(/\s+/g, '_');
    if (!key || config.filterable_tag_types.includes(key)) return;
    setConfig({
      ...config,
      filterable_tag_types: [...config.filterable_tag_types, key],
      virtual_filters: [...(config.virtual_filters || []), { label: customKey.toUpperCase(), tag_type: key, path: key }]
    });
    setCustomKey('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#020617]/95 backdrop-blur-xl p-6" onClick={resetAndClose}>
      <div 
        className="w-full max-w-2xl bg-[#0b1221] border border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="p-8 border-b border-slate-800 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-theme-primary/10 rounded-2xl text-theme-primary">
              <Settings2 size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white italic uppercase">Architect Sector</h2>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Phase {step} of 2</p>
            </div>
          </div>
          <button onClick={resetAndClose} className="p-2 text-slate-500 hover:text-white rounded-full transition-all">
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar flex-1">
          {step === 1 ? (
            <div className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Designation</label>
                <input 
                  autoFocus
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Sector Name (e.g. LeetCode DSA)" 
                  className="w-full bg-black/40 border border-slate-800 rounded-2xl px-6 py-4 text-white font-bold italic outline-none focus:border-theme-primary/50 transition-all" 
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Choose Blueprint</label>
                <div className="grid grid-cols-2 gap-4">
                  {Object.keys(TEMPLATES).map(t => (
                    <button 
                      key={t} 
                      onClick={() => setConfig(TEMPLATES[t])} 
                      className={`p-6 rounded-[2rem] border transition-all text-left relative overflow-hidden group ${
                        config.labels.grouping === TEMPLATES[t].labels.grouping 
                        ? 'border-theme-primary bg-theme-primary/5' 
                        : 'border-slate-800 bg-black/20 hover:border-slate-700'
                      }`}
                    >
                      <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                        config.labels.grouping === TEMPLATES[t].labels.grouping ? 'text-theme-primary' : 'text-slate-500'
                      }`}>
                        {t} Template
                      </p>
                      <p className="text-sm font-bold text-white italic uppercase">
                        {TEMPLATES[t].labels.grouping} Focus
                      </p>
                      {config.labels.grouping === TEMPLATES[t].labels.grouping && (
                        <div className="absolute top-4 right-4 text-theme-primary"><Check size={16}/></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><Palette size={12}/> Theme</label>
                  <select value={config.color} onChange={(e) => setConfig({...config, color: e.target.value})} className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white font-bold uppercase outline-none focus:border-theme-primary/50">
                    <option value="indigo">Indigo</option><option value="violet">Violet</option><option value="rose">Rose</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><Layout size={12}/> Hierarchy</label>
                  <input value={config.labels.grouping} onChange={(e) => setConfig({...config, labels: { ...config.labels, grouping: e.target.value }})} className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white font-bold outline-none focus:border-theme-primary/50" />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><Eye size={12}/> Visible Fields (Max 2)</label>
                <div className="flex flex-wrap gap-2">
                  {config.filterable_tag_types.filter(opt => !['topic', 'subject'].includes(opt)).map(field => (
                    <button
                      key={field}
                      onClick={() => toggleField(field)}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                        config.fields.includes(field) 
                          ? 'bg-theme-primary border-theme-primary text-white' 
                          : 'bg-black/20 border-slate-800 text-slate-500 hover:border-slate-700'
                      }`}
                    >
                      {field}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><ListFilter size={12}/> Active Filters</label>
                <div className="grid gap-2">
                  {config.filterable_tag_types.map(tag => {
                    const isVirtual = (config.virtual_filters || []).some(f => f.tag_type === tag);
                    const isCore = ['topic', 'subject'].includes(tag);
                    return (
                      <div key={tag} className={`flex items-center justify-between p-4 rounded-2xl border transition-all border-theme-primary/30 bg-theme-primary/5`}>
                        <div className="flex items-center gap-4">
                          <button 
                            disabled={isCore}
                            onClick={() => toggleFilter(tag)} 
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${isCore ? 'bg-theme-primary border-theme-primary cursor-not-allowed opacity-50' : 'bg-theme-primary border-theme-primary cursor-pointer'}`}
                          >
                            <Check size={12} className="text-white" />
                          </button>
                          <span className="text-[11px] font-bold text-slate-200 uppercase">{tag}</span>
                        </div>
                        {!isCore && (
                          <button onClick={() => toggleVirtual(tag)} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[8px] font-black uppercase transition-all ${isVirtual ? 'border-amber-500 text-amber-500 bg-amber-500/10' : 'text-slate-500 border-slate-800 bg-black/20'}`}>
                            <Database size={10} /> {isVirtual ? 'JSONB' : 'Table'}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input value={customKey} onChange={(e) => setCustomKey(e.target.value)} placeholder="Add custom filter tag..." className="flex-1 bg-black/60 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-theme-primary/50" onKeyDown={e => e.key === 'Enter' && addCustom()} />
                  <button onClick={addCustom} className="p-3 bg-slate-800 rounded-xl hover:bg-theme-primary transition-all text-white"><Plus size={18}/></button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-slate-800 bg-black/40 flex gap-4">
          {step === 2 && (
            <button onClick={() => setStep(1)} className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase hover:text-white transition-colors">
              Back
            </button>
          )}
          <button 
            onClick={step === 1 ? () => setStep(2) : handleCreate} 
            disabled={!name || isSaving} 
            className="flex-1 py-4 bg-theme-primary text-white rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.2em] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110 shadow-xl shadow-theme-primary/20"
          >
            {isSaving ? 'Initializing...' : step === 1 ? 'Configure Architecture' : 'Initialize Sector'}
          </button>
        </div>
      </div>
    </div>
  );
}