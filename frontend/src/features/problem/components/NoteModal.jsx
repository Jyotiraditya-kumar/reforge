import ReactDom from 'react-dom';
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function NoteModal({ isOpen, onClose, onSave, initialNote }) {
  const [note, setNote] = useState(initialNote);

  useEffect(() => { setNote(initialNote); }, [initialNote]);

  if (!isOpen) return null;

  return ReactDom.createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1e293b] w-full max-w-lg rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h3 className="text-lg font-bold text-white">Problem Notes</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <textarea
          className="p-4 bg-transparent text-slate-200 focus:outline-none min-h-[200px] resize-none"
          placeholder="Write your logic, edge cases, or approach here..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
          autoFocus
        />

        <div className="p-4 bg-slate-800/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors">
            Cancel
          </button>
          <button 
            onClick={() => { onSave(note); onClose(); }}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-indigo-900/20"
          >
            Save Note
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}