import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useWorkspace } from '@context/WorkspaceContext';
import FlashcardList from './FlashCardList';
import ReviewSession from './ReviewSession';
import CreateListModal from './CreateListModal';
import CreateCardModal from './CreateCardModal';
import BulkUploadModal from './BulkUploadModal';
import DeleteConfirmModal from './DeleteConfirmModal';
import { Layers, ArrowLeft, Plus, Search, Filter, Hash, Tag } from 'lucide-react';
import { workspaceAPI, flashcardsAPI } from '@/services/api';

export function FlashCardPage() {
  const { workspace: activeWorkspace } = useWorkspace();
  const [activeDeck, setActiveDeck] = useState(null);
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [addingToDeck, setAddingToDeck] = useState(null); 
  const [bulkUploadDeck, setBulkUploadDeck] = useState(null);
  const [deckToDelete, setDeckToDelete] = useState(null);
  const [deckToEdit, setDeckToEdit] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [decks, setDecks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const dynamicTags = useMemo(() => {
    if (!decks || decks.length === 0) return ["All"];
    const tagsFromDecks = decks.map(d => d.tag).filter(Boolean);
        return ["All", ...new Set(tagsFromDecks)];
  }, [decks]);

  const fetchDecks = useCallback(async () => {
    if (!activeWorkspace?.id) return;
    setIsLoading(true);
    try {
      const response = await workspaceAPI.getFlashcardLists(activeWorkspace.id);
      setDecks(response.data);
    } catch (err) {
      console.error("Vault synchronization failed", err);
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspace?.id]);

  useEffect(() => {
    fetchDecks();
  }, [fetchDecks]);

  const handleConfirmDelete = async () => {
    if (!deckToDelete) return;
    try {
      await flashcardsAPI.deleteFlashcardList(deckToDelete.id);
      setDecks(prev => prev.filter(d => d.id !== deckToDelete.id));
      setDeckToDelete(null);
    } catch (err) {
      console.error("Purge failed:", err);
    }
  };

  if (activeDeck) {
    return (
      <div className="fixed inset-0 z-[60] bg-[#0f172a] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md shrink-0">
          <button 
            onClick={() => setActiveDeck(null)}
            className="flex items-center gap-2 text-slate-500 hover:text-theme-primary transition-all font-black text-[10px] uppercase tracking-[0.2em] group"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> 
            Exit Session
          </button>
          <div className="text-right">
             <span className="text-[7px] font-black text-slate-600 uppercase block leading-none mb-1">Active Sector</span>
             <span className="text-xs font-bold text-white uppercase italic tracking-wider">{activeDeck.name}</span>
          </div>
        </div>
        <div className="flex-1 overflow-hidden relative">
           <ReviewSession deck={activeDeck} onClose={() => setActiveDeck(null)} />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0f172a] min-h-screen">
      <div className="p-4 md:p-8 max-w-7xl mx-auto w-full">
        
        {/* 1. Header */}
        <header className="mb-8 md:mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div className="w-full md:w-auto">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 bg-theme-primary/10 rounded-xl border border-theme-primary/20 shadow-[0_0_15px_rgba(var(--theme-primary-rgb),0.1)]">
                 <Layers className="text-theme-primary" size={22} />
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase">Knowledge Vault</h1>
            </div>
            <p className="text-slate-500 font-bold text-xs md:text-sm flex items-center gap-2">
              Study Infrastructure for <span className="text-theme-primary px-2 py-0.5 bg-theme-primary/5 rounded-md border border-theme-primary/10 tracking-wider">{activeWorkspace?.name || "Global Context"}</span>
            </p>
          </div>
          <button 
            onClick={() => setIsListModalOpen(true)}
            className="w-full md:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-theme-primary text-slate-950 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all shadow-[0_10px_20px_rgba(var(--theme-primary-rgb),0.2)]"
          >
            <Plus size={18} strokeWidth={3} /> Create Deck
          </button>
        </header>


        <div className="w-full">
          <FlashcardList 
            decks={decks}
            isLoading={isLoading}
            searchQuery={searchQuery}
            activeTab={activeTab}
            onSelectDeck={(deck) => setActiveDeck(deck)} 
            onAddCard={(deck) => setAddingToDeck(deck)}
            onBulkUpload={(deck) => setBulkUploadDeck(deck)}
            onDeleteDeck={(deck) => setDeckToDelete(deck)}
            onEditDeck={(deck) => setDeckToEdit(deck)}
          />
        </div>

        <CreateListModal isOpen={isListModalOpen} onClose={() => setIsListModalOpen(false)} workspaceId={activeWorkspace?.id} onCreated={fetchDecks} />
        <CreateListModal isOpen={!!deckToEdit} onClose={() => setDeckToEdit(null)} workspaceId={activeWorkspace?.id} onCreated={fetchDecks} initialData={deckToEdit} />
        <CreateCardModal isOpen={!!addingToDeck} onClose={() => setAddingToDeck(null)} listId={addingToDeck?.id} onCreated={fetchDecks} />
        <BulkUploadModal isOpen={!!bulkUploadDeck} onClose={() => setBulkUploadDeck(null)} listId={bulkUploadDeck?.id} onCreated={fetchDecks} />
        <DeleteConfirmModal isOpen={!!deckToDelete} onClose={() => setDeckToDelete(null)} onConfirm={handleConfirmDelete} itemName={deckToDelete?.name} />
      </div>
    </div>
  );
}