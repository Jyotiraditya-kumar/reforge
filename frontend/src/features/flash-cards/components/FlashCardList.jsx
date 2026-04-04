import React, { useMemo } from 'react';
import { Book, Zap, Loader2, SearchX, Plus, FileUp, Trash2, Box, Cpu, Pencil } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FlashCardList({ 
  decks, 
  isLoading, 
  onSelectDeck, 
  onAddCard, 
  onBulkUpload,
  onDeleteDeck, 
  searchQuery ,
  onEditDeck
}) {
  
  const filteredDecks = useMemo(() => {
    if (!decks) return [];
    return decks.filter(deck => 
      deck.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      deck.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [decks, searchQuery]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-slate-500 gap-4">
        <Loader2 className="animate-spin text-theme-primary" size={32} />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Syncing Vault...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-20">
      {filteredDecks.map((deck, idx) => (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          key={deck.id}
          onClick={() => onSelectDeck(deck)}
          className="group bg-slate-900/30 border border-white/5 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] hover:border-theme-primary/30 hover:bg-slate-900/60 transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between h-[22rem] md:h-72 shadow-2xl"
        >
          <div className="
            absolute z-20 transition-all duration-500 backdrop-blur-md
            /* Mobile: Persistent Bottom Row */
            bottom-0 left-0 right-0 h-16 flex flex-row items-center justify-around bg-slate-950/90 border-t border-white/5
            /* Desktop: Slide-in Right Side */
            md:top-0 md:bottom-0 md:left-auto md:right-0 md:w-14 md:h-auto md:flex-col md:border-t-0 md:border-l md:translate-x-14 md:group-hover:translate-x-0 md:bg-black/20
          ">
            <ActionButton 
              icon={<Plus size={18} />} 
              label="Add" 
              idleColor="text-theme-primary/40"
              activeColor="group-hover:text-theme-primary"
              onClick={(e) => { e.stopPropagation(); onAddCard(deck); }} 
            />
            <ActionButton 
              icon={<Pencil size={18} />} 
              label="Edit" 
              idleColor="text-theme-primary/40"
              activeColor="group-hover:text-theme-primary"
              onClick={(e) => { e.stopPropagation(); onEditDeck(deck); }} 
            />
            <ActionButton 
              icon={<FileUp size={18} />} 
              label="Bulk" 
              idleColor="text-amber-500/40"
              activeColor="group-hover:text-amber-500"
              onClick={(e) => { e.stopPropagation(); onBulkUpload(deck); }} 
            />
            <div className="w-[1px] h-6 bg-white/10 md:w-6 md:h-[1px]" />
            <ActionButton 
              icon={<Trash2 size={18} />} 
              label="Purge" 
              idleColor="text-red-500/40"
              activeColor="group-hover:text-red-500"
              onClick={(e) => { e.stopPropagation(); onDeleteDeck(deck); }} 
            />
          </div>

          <div className="md:group-hover:pr-10 transition-all duration-500">
            <div className="text-[9px] font-black text-theme-primary/40 md:group-hover:text-theme-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-2 transition-colors">
              <Cpu size={12} />
              Sector 0{idx + 1}
            </div>
            
            <h3 className="text-xl md:text-2xl font-black text-white mb-3 tracking-tight group-hover:text-theme-primary transition-colors">
              {deck.name}
            </h3>
            
            <p className="text-slate-500 text-xs font-bold leading-relaxed line-clamp-3 md:line-clamp-2 uppercase tracking-tight italic opacity-60 md:group-hover:opacity-100 transition-opacity">
              {deck.description || "System logs for this sector are unavailable."}
            </p>
          </div>

          <div className="flex items-center justify-between mb-16 md:mb-0 md:group-hover:pr-10 transition-all duration-500">
            <div className="flex items-center gap-6">
               <div className="flex flex-col">
                  <span className="text-xs font-black text-slate-300 md:group-hover:text-white transition-colors">{deck.card_count || 0}</span>
                  <span className="text-[7px] font-black text-slate-700 uppercase tracking-widest">Units</span>
               </div>
               <div className="w-[1px] h-6 bg-white/10" />
               <div className="flex flex-col">
                  <span className="text-xs font-black text-slate-500 md:group-hover:text-amber-500/80 transition-colors uppercase">
                    {deck.tag || 'CORE'}
                  </span>
                  <span className="text-[7px] font-black text-slate-700 uppercase tracking-widest">Type</span>
               </div>
            </div>
            
            <div className="hidden md:flex items-center gap-2 text-[9px] font-black text-theme-primary uppercase tracking-widest opacity-20 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
              Initialize <Zap size={10} className="fill-theme-primary" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function ActionButton({ icon, label, onClick, idleColor, activeColor }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 transition-all duration-300 active:scale-75 cursor-pointer group/btn ${idleColor} ${activeColor}`}
    >
      <div className="p-1 md:group-hover/btn:scale-125 transition-transform duration-300">
        {icon}
      </div>
      <span className="text-[6px] md:text-[7px] font-black uppercase tracking-tighter opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300">
        {label}
      </span>
    </button>
  );
}