import React, { useState, useEffect } from 'react';
import { 
  Settings2, Palette, Layout, Tags, Check, 
  ChevronRight, ListFilter, Database, Plus, Hash, X, Eye
} from 'lucide-react';
import { workspaceAPI } from '@/services/api';

const TEMPLATES = {
  DSA: {
    color: 'indigo',
    labels: { grouping: 'Patterns' },
    fields: ['difficulty'], 
    filterable_tag_types: ['topic', 'company','difficulty'],
    virtual_filters: [{ label: 'Difficulty', tag_type: 'difficulty', path: 'difficulty' }],
    curated_lists: [{ id: 'lc', label: 'LeetCode Lists', options: [{ label: 'Blind 75', value: 'blind75' },{ label: 'Neetcode 150', value: 'neetcode150' }] }]
  },
  GATE: {
    color: 'violet',
    labels: { grouping: 'Subjects' },
    fields: ['marks', 'year'], 
    filterable_tag_types: ['topic', 'year', 'marks'],
    virtual_filters: [
      { label: 'Year', tag_type: 'year', path: 'year' },
      { label: 'Marks', tag_type: 'marks', path: 'marks' }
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

  const slugify = (text) => text.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').slice(0, 50);

  useEffect(() => { 
    if (step === 1) setSlug(slugify(name)); 
  }, [name, step]);

  const resetAndClose = () => {
    setStep(1);
    setName('');
    setCustomKey('');
    onClose();
  };

  const handleCreate = async () => {
    try {
      await workspaceAPI.createWorkspace({ name, key: slug, config });
      onCreated();
      resetAndClose();
    } catch (err) { 
      console.error("Vault Init Failed", err); 
    }
  };

  const toggleField = (field) => {
    const isSelected = config.fields.includes(field);
    if (isSelected) {
      setConfig({ ...config, fields: config.fields.filter(f => f !== field) });
    } else if (config.fields.length < 2) {
      setConfig({ ...config, fields: [...config.fields, field] });
    }
  };

  const addCustomFilter = () => {
    const key = customKey.toLowerCase().trim().replace(/\s+/g, '_');
    if (!key || config.filterable_tag_types.includes(key)) return;
    setConfig({
      ...config,
      filterable_tag_types: [...config.filterable_tag_types, key],
      virtual_filters: [...(config.virtual_filters || []), { label: customKey, tag_type: key, path: key }]
    });
    setCustomKey('');
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#0f172a]/90 backdrop-blur-xl p-6"
      onClick={resetAndClose}
    >
      <div 
        className="w-full max-w-xl bg-[#0f172a] border border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8 border-b border-slate-800 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-theme-primary/10 rounded-2xl text-theme-primary">
              <Settings2 size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white italic uppercase">Architect Sector</h2>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Step {step} of 2</p>
            </div>
          </div>
          <button 
            onClick={resetAndClose}
            className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-full transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="space-y-4">
                <input 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Sector Name (e.g. GATE CSE)" 
                  className="w-full bg-black/40 border border-slate-800 rounded-2xl px-6 py-4 text-white font-bold italic outline-none focus:border-theme-primary/50" 
                />
                <div className="grid grid-cols-2 gap-4">
                  {Object.keys(TEMPLATES).map(t => (
                    <button 
                      key={t} 
                      onClick={() => setConfig(TEMPLATES[t])} 
                      className={`p-4 rounded-2xl border transition-all text-left ${config.labels.grouping === TEMPLATES[t].labels.grouping ? 'border-theme-primary bg-theme-primary/5' : 'border-slate-800 bg-black/20'}`}
                    >
                      <p className={`text-xs font-black uppercase ${config.labels.grouping === TEMPLATES[t].labels.grouping ? 'text-theme-primary' : 'text-slate-400'}`}>{t} Mode</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-h-[800px] overflow-y-auto custom-scrollbar pr-2">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase">Theme</label>
                    <select 
                      value={config.color} 
                      onChange={(e) => setConfig({...config, color: e.target.value})} 
                      className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white font-bold uppercase"
                    >
                      <option value="indigo">Indigo</option>
                      <option value="violet">Violet</option>
                      <option value="rose">Rose</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase">Hierarchy</label>
                    <input 
                      value={config.labels.grouping} 
                      onChange={(e) => setConfig({...config, labels: { ...config.labels, grouping: e.target.value }})} 
                      className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white font-bold" 
                    />
                  </div>
                </div>

                {/* Field Architect Section */}
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Eye size={12}/> Visible Fields (Max 2)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {config.filterable_tag_types.filter(t => t !== 'topic').map(field => (
                      <button
                        key={field}
                        onClick={() => toggleField(field)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                          config.fields.includes(field) 
                            ? 'bg-theme-primary border-theme-primary text-white' 
                            : 'bg-black/40 border-slate-800 text-slate-500 hover:border-slate-600'
                        }`}
                      >
                        {field}
                      </button>
                    ))}
                    {config.labels.grouping === 'Patterns' && (
                       <button
                       onClick={() => toggleField('difficulty')}
                       className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                         config.fields.includes('difficulty') 
                           ? 'bg-theme-primary border-theme-primary text-white' 
                           : 'bg-black/40 border-slate-800 text-slate-500 hover:border-slate-600'
                       }`}
                     >
                       difficulty
                     </button>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <ListFilter size={12}/> Active Filters
                  </label>
                  <div className="grid gap-2">
                    {config.filterable_tag_types.map(tag => (
                      <div key={tag} className="flex items-center justify-between p-3 bg-theme-primary/5 border border-theme-primary/20 rounded-xl">
                        <span className="text-[11px] font-bold text-slate-200 uppercase">{tag}</span>
                        {tag !== 'topic' && tag !== 'subject' && (
                          <span className="px-2 py-1 bg-amber-500/10 text-amber-500 text-[8px] font-black rounded-lg border border-amber-500/20 uppercase">
                            Virtual (JSONB)
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <input 
                      value={customKey} 
                      onChange={(e) => setCustomKey(e.target.value)} 
                      placeholder="Add custom key..." 
                      className="flex-1 bg-black/60 border border-slate-800 rounded-xl px-4 py-2 text-xs text-white outline-none" 
                    />
                    <button 
                      onClick={addCustomFilter} 
                      className="p-2 bg-slate-800 rounded-xl hover:bg-theme-primary transition-all text-white"
                    >
                      <Plus size={18}/>
                    </button>
                  </div>
                </div>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-slate-800 bg-white/[0.02] flex gap-3">
          {step === 2 && (
            <button 
              onClick={() => setStep(1)} 
              className="px-6 py-4 bg-slate-800 text-slate-400 rounded-2xl font-black text-[10px] uppercase transition-colors hover:bg-slate-700"
            >
              Back
            </button>
          )}
          <button 
            onClick={step === 1 ? () => setStep(2) : handleCreate} 
            disabled={!name} 
            className="flex-1 py-4 bg-theme-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110"
          >
            {step === 1 ? 'Configure Schema' : 'Initialize Sector'}
          </button>
        </div>
      </div>
    </div>
  );
}