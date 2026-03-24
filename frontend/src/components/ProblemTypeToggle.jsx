import React from 'react';
import { Shield, BookOpen } from 'lucide-react';

const ProblemTypeToggle = ({ currentMode, setMode }) => {
  return (
    <div className="relative flex bg-black/40 p-1.5 rounded-2xl border border-slate-800 shadow-inner overflow-hidden">
      <div 
        className={`absolute top-1.5 bottom-1.5 transition-all duration-500 rounded-xl shadow-lg
          ${currentMode === 'dsa' 
            ? 'left-1.5 w-[calc(50%-6px)] bg-blue-600/20 border border-blue-500/30' 
            : 'left-[50%] w-[calc(50%-6px)] bg-purple-600/20 border border-purple-500/30'
          }`}
      />

      <button 
        onClick={() => setMode('dsa')}
        className={`relative z-10 flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl transition-all duration-300
          ${currentMode === 'dsa' ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <Shield size={16} className={currentMode === 'dsa' ? 'animate-pulse' : ''} />
        <span className="text-[10px] font-black uppercase tracking-widest italic">LeetCode</span>
      </button>

      <button 
        onClick={() => setMode('gate')}
        className={`relative z-10 flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl transition-all duration-300
          ${currentMode === 'gate' ? 'text-purple-400' : 'text-slate-500 hover:text-slate-300'}`}
      >
        <BookOpen size={16} className={currentMode === 'gate' ? 'animate-pulse' : ''} />
        <span className="text-[10px] font-black uppercase tracking-widest italic">GATE / PGEE</span>
      </button>
    </div>
  );
};

export default ProblemTypeToggle;