import { Terminal, ChevronRight, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@context/AuthContext";

export function HeroSection() {
    const { user } = useAuth();
        const lastActiveWs = localStorage.getItem('active_workspace_key');
    const startPath = user 
        ? (lastActiveWs ? `/${lastActiveWs}/hub` : '/hub') 
        : '/login';

    return (
        <section className="relative pt-20 pb-32 overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-500/10 via-transparent to-transparent -z-10" />
            <div className="max-w-7xl mx-auto px-6 text-center">
                <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 px-4 py-1.5 rounded-full text-orange-400 text-xs font-black uppercase tracking-widest mb-8 animate-pulse">
                    <Terminal size={14} /> System Status: Neural Core Active
                </div>
                
                <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter text-white uppercase leading-[0.9]">
                    Temper. Strike. <br />
                    <span className="text-orange-500 underline decoration-orange-500/30">Reforge.</span>
                </h1>
                
                <p className="mt-8 text-slate-400 max-w-2xl mx-auto text-lg md:text-xl font-medium leading-relaxed">
                    The cycle of mastery for top-tier engineers. Whether it's <span className="text-white">DSA Patterns</span> or <span className="text-white">GATE Subjects</span>, reforge your knowledge until it becomes unbreakable.
                </p>
                
                <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link 
                        to={startPath} 
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-orange-600 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-orange-500 hover:shadow-[0_0_30px_rgba(249,115,22,0.4)] transition-all text-sm group"
                    >
                        Initialize Reforge <Zap size={18} className="group-hover:fill-current" />
                    </Link>
                    <Link 
                        to="/privacy" 
                        className="w-full sm:w-auto flex items-center justify-center gap-2 border border-slate-800 bg-slate-900/50 px-10 py-4 rounded-2xl font-black uppercase tracking-widest hover:border-slate-600 transition-all text-sm text-slate-300"
                    >
                        View Protocol
                    </Link>
                </div>
            </div>
        </section>
    );
};