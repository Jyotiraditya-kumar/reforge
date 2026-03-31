import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X, Trash2 } from 'lucide-react';

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, itemName }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="w-full max-w-sm bg-slate-900 border border-red-500/20 rounded-[2rem] shadow-2xl overflow-hidden"
      >
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-red-500/5">
          <div className="flex items-center gap-3 text-red-500">
            <AlertTriangle size={20} />
            <h2 className="text-xs font-black uppercase tracking-widest text-white">Confirm Purge</h2>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white p-1 transition-colors"><X size={20} /></button>
        </div>

        <div className="p-8 text-center space-y-6">
          <div className="space-y-2">
            <p className="text-sm text-slate-300 font-medium leading-relaxed">
              Are you sure you want to delete <span className="text-white font-black italic">"{itemName}"</span>?
            </p>
            <p className="text-[10px] text-red-400/60 font-bold uppercase tracking-tighter">
              This action is irreversible and will erase all associated cards.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <button 
              onClick={onConfirm}
              className="w-full py-4 bg-red-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-500/20"
            >
              <Trash2 size={16} /> Confirm Deletion
            </button>
            <button 
              onClick={onClose}
              className="w-full py-4 bg-slate-800 text-slate-300 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-700 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}