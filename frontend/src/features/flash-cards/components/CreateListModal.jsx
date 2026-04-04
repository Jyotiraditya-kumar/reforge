import React, { useEffect, useState } from 'react';
import { X, FolderPlus, Type, AlignLeft, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { workspaceAPI,flashcardsAPI } from '@/services/api';

export default function CreateListModal({ isOpen, onClose, onCreated, workspaceId,initialData }) {
  const [formData, setFormData] = useState({ name: '' , description: '',list_id: null});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    let callBack = null;
    if (isEditMode) {
      callBack =()=> flashcardsAPI.updateFlashcardList(formData.list_id, formData);
    } else {
      callBack =() => workspaceAPI.createFlashcardList(workspaceId, formData);
    }
    try {
        await callBack();
      onCreated(); 
      onClose();
    } catch (err) {
      console.error("Database connection failed", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (initialData) {
      setFormData({ name: initialData.name, description: initialData.description ,list_id: initialData.id});
      setIsEditMode(true);
    } else {
      setFormData({ name: '', description: '' });
    }
  }, [initialData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900 border border-slate-800/50 rounded-[2rem] shadow-2xl overflow-hidden"
      >
        <div className="p-8 border-b border-slate-800/50 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-theme-primary/10 rounded-2xl text-theme-primary">
              <FolderPlus size={24} />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">New Deck</h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-xl transition-all">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Deck Title</label>
            <div className="relative">
              <Type className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
              <input 
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="e.g. Operating Systems"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-slate-100 focus:outline-none focus:border-theme-primary/50 transition-all placeholder:text-slate-700 font-bold"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Overview</label>
            <div className="relative">
              <AlignLeft className="absolute left-4 top-4 text-slate-600" size={18} />
              <textarea 
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="What will you master here?"
                rows="3"
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-slate-100 focus:outline-none focus:border-theme-primary/50 transition-all placeholder:text-slate-700 resize-none font-medium text-sm"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className="group w-full py-5 bg-theme-primary text-slate-950 font-black uppercase tracking-widest rounded-2xl hover:bg-white hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? 'Syncing...' : (
              <>
                <Sparkles size={18} /> Initialize Vault
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}