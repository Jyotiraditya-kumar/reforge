import React, { useState, useEffect, useCallback } from 'react';
import { 
  ChevronLeft, ChevronRight, Shuffle, X, 
  Loader2, Edit3, Sparkles, Library 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { flashcardsAPI } from '@/services/api';
import MarkdownRenderer from './MarkdownRenderer';
import CreateCardModal from './CreateCardModal';

export default function ReviewSession({ deck, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cards, setCards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchCards = useCallback(async () => {
    if (!deck?.id) return;
    setIsLoading(true);
    try {
      const response = await flashcardsAPI.getCards(deck.id);
      setCards(response.data);
    } catch (err) {
      console.error("Recall synchronization failed", err);
    } finally {
      setIsLoading(false);
    }
  }, [deck.id]);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  const handleNext = useCallback(() => {
    if (cards.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  }, [cards.length]);

  const handlePrev = useCallback(() => {
    if (cards.length <= 1) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  }, [cards.length]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isEditModalOpen || cards.length === 0) return;
      if (e.code === 'Space') { e.preventDefault(); setIsFlipped(prev => !prev); }
      if (e.code === 'ArrowRight') handleNext();
      if (e.code === 'ArrowLeft') handlePrev();
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFlipped, handleNext, handlePrev, isEditModalOpen, cards.length, onClose]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col pt-20 items-center justify-center gap-4 min-h-[60vh]">
        <Loader2 className="animate-spin text-theme-primary" size={32} />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 animate-pulse">Syncing Recall Data...</p>
      </div>
    );
  }

  if (!cards.length) {
    return (
      <div className="flex-1 flex flex-col pt-20 items-center justify-center gap-6 text-center px-6">
        <Library size={40} className="text-slate-800" />
        <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">Sector is currently empty.</p>
        <button onClick={onClose} className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Exit Terminal</button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[110] bg-[#020617] flex flex-col overflow-hidden">
      
      <header className="w-full max-w-5xl mx-auto px-4 pt-20 md:pt-24 shrink-0">
        <div className="flex justify-between items-center bg-slate-900/60 p-4 md:p-5 rounded-[2rem] border border-white/5 backdrop-blur-md">
          <div className="flex flex-col">
            <span className="text-[8px] font-black text-theme-primary uppercase tracking-[0.2em] mb-1">Active Recall Session</span>
            <h2 className="text-sm md:text-lg font-bold text-white tracking-tight italic uppercase truncate max-w-[150px] md:max-w-none">{deck.name}</h2>
          </div>
          <div className="flex gap-2">
            <div className="group relative">
              <button onClick={() => setIsEditModalOpen(true)} className="p-2.5 bg-white/5 text-slate-400 hover:text-theme-primary hover:bg-theme-primary/10 rounded-xl border border-white/5 transition-all duration-300">
                <Edit3 size={14} />
              </button>
              <Tooltip label="Edit Data" />
            </div>

            <div className="group relative">
              <button onClick={() => { setIsFlipped(false); setCards([...cards].sort(() => Math.random() - 0.5)); setCurrentIndex(0); }} className="p-2.5 bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl border border-white/5 transition-all duration-300">
                <Shuffle size={14} />
              </button>
              <Tooltip label="Randomize" />
            </div>

            <div className="group relative">
              <button onClick={onClose} className="p-2.5 bg-red-500/10 text-red-500 hover:bg-red-600 hover:text-white rounded-xl border border-red-500/20 transition-all duration-300">
                <X size={14} />
              </button>
              <Tooltip label="Exit Recall" />
            </div>
          </div>
        </div>

        <div className="mt-4 px-2">
          <div className="h-1 bg-slate-800/50 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-theme-primary shadow-[0_0_15px_rgba(var(--theme-primary-rgb),0.6)]"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full flex flex-col items-center justify-center p-6 [perspective:1500px]">
        <motion.div
          key={currentIndex}
          initial={false}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 25 }}
          onClick={() => setIsFlipped(!isFlipped)}
          className="w-full max-w-2xl aspect-[16/10] min-h-[380px] relative [transform-style:preserve-3d] cursor-pointer"
        >
          <div 
            className="absolute inset-0 bg-slate-900 border-2 border-white/5 rounded-[2.5rem] flex flex-col shadow-2xl overflow-hidden"
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          >
             <CardLabel title="Challenge" isBack={false} bgColor="bg-slate-900" />
             <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar p-8 md:p-12">
               <div className="w-full max-w-lg mx-auto my-auto text-center text-slate-100 text-lg md:text-xl font-medium leading-relaxed">
                 <MarkdownRenderer content={cards[currentIndex]?.front} />
               </div>
             </div>
          </div>

          <div 
            className="absolute inset-0 bg-gradient-to-br from-slate-950 via-[#0a0f1d] to-indigo-950/30 border-2 border-theme-primary/20 rounded-[2.5rem] flex flex-col shadow-[0_0_50px_rgba(var(--theme-primary-rgb),0.1)] overflow-hidden"
            style={{ 
              backfaceVisibility: 'hidden', 
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)' 
            }}
          >
             <CardLabel title="Solution" isBack={true} tags={cards[currentIndex]?.tags} bgColor="bg-[#080d19]" />
             
             <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar p-8 md:p-12 pt-24">
               <div className="w-full max-w-lg mx-auto my-auto text-left text-slate-200">
                 <div className="prose prose-invert prose-sm md:prose-base max-w-none flex flex-col items-start">
                    <MarkdownRenderer content={cards[currentIndex]?.back} />
                 </div>
               </div>
             </div>
          </div>
        </motion.div>

        <div className="mt-8 hidden md:flex items-center gap-6 opacity-20 hover:opacity-100 transition-all duration-700">
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 rounded text-[9px] text-slate-300 font-mono">SPACE</kbd>
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Flip</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700 font-black">/</div>
          <div className="flex items-center gap-2">
            <kbd className="px-2 py-1 bg-slate-800 border border-slate-700 rounded text-[9px] text-slate-300 font-mono">← →</kbd>
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Navigate</span>
          </div>
        </div>
      </main>

      <footer className="w-full flex items-center justify-center gap-4 md:gap-8 pt-4 pb-28 md:pb-12 shrink-0 bg-gradient-to-t from-black/40 to-transparent">
        <button onClick={handlePrev} className="p-6 md:p-4 bg-slate-900 text-slate-500 hover:text-white rounded-full border border-white/5 active:scale-75 transition-all"><ChevronLeft size={24} /></button>
        
        <div className="flex flex-col items-center bg-slate-900/80 px-6 md:px-10 py-3 rounded-2xl border border-white/10 shadow-xl backdrop-blur-xl">
            <span className="text-2xl font-black text-white leading-none tabular-nums">{currentIndex + 1}</span>
            <div className="w-8 h-[1px] bg-white/5 my-2" />
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{cards.length}</span>
        </div>

        <button onClick={handleNext} className="p-6 md:p-4 bg-slate-900 text-slate-500 hover:text-white rounded-full border border-white/5 active:scale-75 transition-all"><ChevronRight size={24} /></button>
      </footer>

      <CreateCardModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)}
        listId={deck.id}
        initialData={cards[currentIndex]}
        onCreated={fetchCards}
      />
    </div>
  );
}

function CardLabel({ title, isBack, tags = [], bgColor = "bg-slate-900" }) {
  return (
    <div className={`absolute top-0 left-0 right-0 px-8 py-6 flex justify-between items-start pointer-events-none z-20 ${bgColor} border-b border-white/5 shadow-sm`}>
      <div className="flex items-center gap-2 text-slate-500">
        {isBack ? <Sparkles size={11} className="text-theme-primary" /> : <div className="w-1.5 h-1.5 rounded-full bg-theme-primary/50" />}
        <span className="text-[9px] font-black uppercase tracking-[0.2em]">{title}</span>
      </div>
      
      {isBack && tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 justify-end max-w-[70%]">
          {tags.map((tag, i) => (
            <span key={i} className="px-2 py-0.5 rounded-md text-[7px] font-black uppercase tracking-widest bg-theme-primary/20 border-l-2 border-theme-primary text-theme-primary/90 backdrop-blur-sm shadow-sm">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function Tooltip({ label, position = "center" }) {
  const positionClasses = {
    center: "left-1/2 -translate-x-1/2",
    right: "right-0",
    left: "left-0"
  };

  return (
    <div className={`absolute -bottom-10 ${positionClasses[position]} hidden group-hover:flex flex-col items-center z-30 pointer-events-none animate-in fade-in slide-in-from-top-1 duration-200`}>
      <div className="w-2 h-2 bg-slate-800 rotate-45 -mb-1 border-t border-l border-white/10" />
      <div className="bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border border-white/10 shadow-2xl whitespace-nowrap">
        {label}
      </div>
    </div>
  );
}