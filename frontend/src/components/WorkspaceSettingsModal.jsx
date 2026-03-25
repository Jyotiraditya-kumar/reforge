import React, { useState, useEffect } from 'react';
import { Settings2, Palette, Layout, Tags, Check, Save, X, Database, ListFilter, Trash2, AlertTriangle, Plus, Hash, Eye } from 'lucide-react';
import { workspaceAPI } from '@/services/api';
import { useWorkspace } from '@context/WorkspaceContext';

export default function WorkspaceSettingsModal({ isOpen, onClose }) {
  const { workspace, switchWorkspace, refreshWorkspaces } = useWorkspace();
  const [tempConfig, setTempConfig] = useState(null);
  const [customKey, setCustomKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (workspace?.config) {
      const baseConfig = JSON.parse(JSON.stringify(workspace.config));
      if (!baseConfig.fields) baseConfig.fields = [];
      setTempConfig(baseConfig);
    }
  }, [workspace, isOpen]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await workspaceAPI.updateConfig(workspace.id, tempConfig);
      await switchWorkspace(workspace.id);
      onClose();
      window.location.reload();
    } catch (err) { 
      console.error(err); 
    } finally { 
      setIsSaving(false); 
    }
  };

  const toggleField = (field) => {
    const isSelected = tempConfig.fields.includes(field);
    if (isSelected) {
      setTempConfig({ ...tempConfig, fields: tempConfig.fields.filter(f => f !== field) });
    } else if (tempConfig.fields.length < 2) {
      setTempConfig({ ...tempConfig, fields: [...tempConfig.fields, field] });
    }
  };

  const toggleVirtual = (tag) => {
    const virtuals = tempConfig.virtual_filters || [];
    const isVirtual = virtuals.some(f => f.tag_type === tag);
    const nextVirtual = isVirtual 
      ? virtuals.filter(f => f.tag_type !== tag) 
      : [...virtuals, { label: tag.toUpperCase(), tag_type: tag, path: tag }];
    setTempConfig({ ...tempConfig, virtual_filters: nextVirtual });
  };

  const addCustom = () => {
    const key = customKey.toLowerCase().trim().replace(/\s+/g, '_');
    if (!key || tempConfig.filterable_tag_types.includes(key)) return;
    setTempConfig({
      ...tempConfig,
      filterable_tag_types: [...tempConfig.filterable_tag_types, key],
      virtual_filters: [...(tempConfig.virtual_filters || []), { label: customKey, tag_type: key, path: key }]
    });
    setCustomKey('');
  };

  if (!isOpen || !tempConfig) return null;

  const isGate = workspace.key.toLowerCase().includes('gate');
  const baseline = isGate ? ['topic', 'subject', 'marks', 'year'] : ['topic', 'company', 'difficulty'];
  const allOptions = Array.from(new Set([...baseline, ...tempConfig.filterable_tag_types]));

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#020617]/95 backdrop-blur-xl p-6">
      <div className="w-full max-w-2xl bg-[#0b1221] border border-slate-800 rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 flex flex-col max-h-[90vh]">
        
        <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-white/[0.02]">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-theme-primary/10 rounded-2xl text-theme-primary"><Settings2 size={24} /></div>
            <h2 className="text-xl font-black text-white italic uppercase">Sector Settings</h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={24}/></button>
        </div>

        <div className="p-8 space-y-10 overflow-y-auto custom-scrollbar flex-1">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><Palette size={12}/> Theme</label>
              <select value={tempConfig.color} onChange={(e) => setTempConfig({...tempConfig, color: e.target.value})} className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white font-bold uppercase">
                <option value="indigo">Indigo</option><option value="violet">Violet</option><option value="rose">Rose</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><Layout size={12}/> Hierarchy</label>
              <input value={tempConfig.labels?.grouping || ''} onChange={(e) => setTempConfig({...tempConfig, labels: { ...tempConfig.labels, grouping: e.target.value }})} className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white" />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-2"><Eye size={12}/> Visible Fields (Max 2)</label>
            <div className="flex flex-wrap gap-2">
              {allOptions.filter(opt => opt !== 'topic' && opt !== 'subject').map(field => (
                <button
                  key={field}
                  onClick={() => toggleField(field)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                    tempConfig.fields.includes(field) 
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
               {allOptions.map(tag => {
                 const isActive = tempConfig.filterable_tag_types.includes(tag);
                 const isVirtual = (tempConfig.virtual_filters || []).some(f => f.tag_type === tag);
                 return (
                   <div key={tag} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${isActive ? 'border-theme-primary/30 bg-theme-primary/5' : 'border-slate-800 bg-black/20 opacity-40'}`}>
                      <div className="flex items-center gap-4">
                        <button onClick={() => setTempConfig({...tempConfig, filterable_tag_types: isActive ? tempConfig.filterable_tag_types.filter(t => t !== tag) : [...tempConfig.filterable_tag_types, tag]})} className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${isActive ? 'bg-theme-primary border-theme-primary' : 'border-slate-700'}`}>
                          {isActive && <Check size={12} className="text-white" />}
                        </button>
                        <span className="text-[11px] font-bold text-slate-200 uppercase">{tag}</span>
                      </div>
                      {isActive && !['topic', 'subject'].includes(tag) && (
                        <button onClick={() => toggleVirtual(tag)} className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[8px] font-black uppercase ${isVirtual ? 'border-amber-500 text-amber-500 bg-amber-500/10' : 'text-slate-500'}`}>
                          <Database size={10} /> {isVirtual ? 'JSONB' : 'Table'}
                        </button>
                      )}
                   </div>
                 );
               })}
            </div>
            <div className="flex gap-2">
              <input value={customKey} onChange={(e) => setCustomKey(e.target.value)} placeholder="Add new filter key..." className="flex-1 bg-black/60 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white" onKeyDown={e => e.key === 'Enter' && addCustom()} />
              <button onClick={addCustom} className="p-3 bg-slate-800 rounded-xl hover:bg-theme-primary transition-all"><Plus size={18}/></button>
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-slate-800 bg-black/40 flex justify-end gap-4">
          <button onClick={onClose} className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase">Cancel</button>
          <button onClick={handleSave} disabled={isSaving} className="px-12 py-4 bg-theme-primary text-white rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest shadow-xl shadow-theme-primary/20 transition-all">
            {isSaving ? 'Saving...' : 'Apply Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}