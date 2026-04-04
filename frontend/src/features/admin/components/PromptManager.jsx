import { useState } from 'react';
import { Plus, Save, X, Terminal } from 'lucide-react';
import { adminAPI } from '@services/api';

export default function PromptManager({ onPromptCreated }) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [template, setTemplate] = useState('');

  const handleSave = async () => {
    if (!name || !template) return;
    try {
      await adminAPI.createPrompt({ name, template, is_active: true });
      setName('');
      setTemplate('');
      setIsOpen(false);
      onPromptCreated(); 
    } catch (err) {
      alert("Failed to register neural template.");
    }
  };

  if (!isOpen) return (
    <button 
      onClick={() => setIsOpen(true)}
      className="flex items-center gap-2 text-[10px] font-mono text-pink-400 hover:text-pink-300 transition-colors uppercase tracking-widest mt-2"
    >
      <Plus size={12} /> Register New Logic Template
    </button>
  );

  return (
    <div className="mt-4 p-4 bg-[#0f172a] border border-pink-500/20 rounded-xl animate-in slide-in-from-top-2">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
            <Terminal size={14} className="text-pink-500" />
            <span className="text-xs font-bold text-white uppercase">New Prompt Script</span>
        </div>
        <button onClick={() => setIsOpen(false)}><X size={14} className="text-slate-500" /></button>
      </div>
      
      <input 
        type="text"
        placeholder="Template Name (e.g. Concise_V1)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-3 py-2 text-xs mb-3 outline-none focus:border-pink-500/50"
      />
      
      <textarea 
        placeholder="Instruction Set... Use {subject} as placeholder."
        value={template}
        onChange={(e) => setTemplate(e.target.value)}
        className="w-full bg-[#1e293b] border border-slate-700 rounded-lg px-3 py-2 text-xs h-32 mb-3 resize-none outline-none focus:border-pink-500/50 font-mono"
      />

      <button 
        onClick={handleSave}
        className="w-full bg-pink-600/20 hover:bg-pink-600/30 text-pink-400 border border-pink-600/30 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
      >
        <Save size={14} /> Commit to Registry
      </button>
    </div>
  );
}