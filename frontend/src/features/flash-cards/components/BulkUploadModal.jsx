import React, { useState, useCallback } from 'react';
import { X, FileUp, CheckCircle2, Loader2, AlertCircle, Eye, Table } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { flashcardsAPI } from '@/services/api';
import MarkdownRenderer from './MarkdownRenderer';

export default function BulkUploadModal({ isOpen, onClose, listId, onCreated }) {
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState([]); 
  const [status, setStatus] = useState('idle'); 
  const [error, setError] = useState(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    
    setFile(selectedFile);
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const rows = text.split('\n').filter(row => row.trim() !== '');
        const headers = rows[0].split(',').map(h => h.trim().toLowerCase());
        
        const frontIdx = headers.indexOf('front');
        const backIdx = headers.indexOf('back');

        if (frontIdx === -1 || backIdx === -1) {
          throw new Error("CSV must have 'front' and 'back' columns.");
        }

        const parsed = rows.slice(1, 6).map(row => {
          const cols = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // Regex to handle commas inside quotes
          return {
            front: cols[frontIdx]?.replace(/^"|"$/g, ''),
            back: cols[backIdx]?.replace(/^"|"$/g, '')
          };
        });

        setPreviewData(parsed);
        setStatus('preview');
        setError(null);
      } catch (err) {
        setError(err.message);
        setFile(null);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleConfirmUpload = async () => {
    setStatus('uploading');
    try {
      await flashcardsAPI.bulkUpload(listId, file);
      setStatus('success');
      setTimeout(() => {
        onCreated();
        handleClose();
      }, 1500);
    } catch (err) {
      setError("Server rejection. Check CSV formatting.");
      setStatus('preview');
    }
  };

  const handleClose = () => {
    setFile(null);
    setPreviewData([]);
    setStatus('idle');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        
        <div className="p-6 border-b border-slate-800/50 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-3 text-theme-primary">
            <FileUp size={20} />
            <h2 className="text-lg font-black uppercase tracking-tight text-white">Bulk Injection</h2>
          </div>
          <button onClick={handleClose} className="text-slate-500 hover:text-white p-2 transition-colors"><X size={20} /></button>
        </div>

        <div className="p-6 md:p-10">
          <AnimatePresence mode="wait">
            
            {status === 'idle' && (
              <motion.div key="idle" exit={{ opacity: 0, y: -20 }} className="space-y-6">
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-slate-800 rounded-[2rem] hover:border-theme-primary/40 transition-all cursor-pointer bg-slate-950/50 group">
                  <input type="file" className="hidden" accept=".csv" onChange={handleFileSelect} />
                  <FileUp className="text-slate-700 group-hover:text-theme-primary mb-3" size={40} />
                  <span className="text-xs font-bold text-slate-500">Drop CSV to analyze structure</span>
                </label>
                {error && <div className="flex items-center gap-2 text-red-400 text-[10px] font-black uppercase tracking-widest bg-red-400/5 p-3 rounded-xl border border-red-400/10"><AlertCircle size={14}/> {error}</div>}
              </motion.div>
            )}

            {(status === 'preview' || status === 'uploading') && (
              <motion.div key="preview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="flex items-center justify-between px-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Eye size={14} className="text-theme-primary" /> Integrity Check (Top 5 Rows)
                  </span>
                  <button onClick={() => setStatus('idle')} className="text-[10px] font-black text-theme-primary hover:underline">Change File</button>
                </div>

                <div className="space-y-3 max-h-[350px] overflow-y-auto no-scrollbar pr-2">
                  {previewData.map((card, i) => (
                    <div key={i} className="grid grid-cols-2 gap-4 bg-slate-950/50 p-4 rounded-2xl border border-slate-800">
                      <div className="text-[10px] text-slate-400 border-r border-slate-800 pr-4 italic">
                        {card.front}
                      </div>
                      <div className="overflow-hidden">
                        <MarkdownRenderer content={card.back} />
                      </div>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={handleConfirmUpload}
                  disabled={status === 'uploading'}
                  className="w-full py-5 bg-theme-primary text-slate-950 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg flex items-center justify-center gap-2"
                >
                  {status === 'uploading' ? <><Loader2 className="animate-spin" size={16}/> Writing to Vault...</> : "Commit to Database"}
                </button>
              </motion.div>
            )}

            {status === 'success' && (
              <motion.div key="success" initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex flex-col items-center justify-center py-10 gap-4 text-center">
                <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h3 className="text-white font-bold">Injection Successful</h3>
                  <p className="text-xs text-slate-500 mt-1">Updating your study infrastructure...</p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}