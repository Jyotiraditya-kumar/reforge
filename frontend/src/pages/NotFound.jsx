import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Terminal, AlertTriangle, ArrowLeft, Home, Cpu } from 'lucide-react';
import { motion } from 'framer-motion';

export  function NotFound() {
  const navigate = useNavigate();

  return (
    <div className=" bg-[#020617] flex flex-col flex-1 items-center justify-center p-6 relative overflow-hidden">
      
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 flex flex-col items-center text-center"
      >
        <div className="relative mb-8">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -inset-4 bg-red-500/10 blur-2xl rounded-full" 
          />
          <div className="p-6 bg-slate-900/50 border border-red-500/20 rounded-[2.5rem] backdrop-blur-xl relative">
            <AlertTriangle size={48} className="text-red-500 animate-pulse" />
          </div>
        </div>

        <h1 className="text-8xl md:text-9xl font-black text-white tracking-tighter opacity-10 mb-2 select-none">
          404
        </h1>
        
        <div className="space-y-2 mb-12">
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">
            Sector Connection Lost
          </h2>
          <p className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-[0.3em] max-w-xs mx-auto leading-relaxed">
            The coordinates you provided do not point to an active knowledge vault.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-md">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-3 px-8 py-4 bg-slate-900 border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:border-white/10 transition-all group"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            Previous Sector
          </button>
          
          <Link 
            to="/"
            className="flex items-center justify-center gap-3 px-8 py-4 bg-theme-primary text-slate-950 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-theme-primary/20"
          >
            <Home size={14} />
            Return to Hub
          </Link>
        </div>

      </motion.div>

      <div className="absolute top-0 left-0 w-96 h-96 bg-theme-primary/5 blur-[120px] rounded-full -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-500/5 blur-[120px] rounded-full translate-x-1/2 translate-y-1/2" />
    </div>
  );
}