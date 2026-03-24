import { Hammer } from "lucide-react";
import { Link } from "react-router-dom";

export function CallToAction() {
    return (
        <section className="py-32 text-center border-t border-slate-800/50">
            <div className="max-w-3xl mx-auto px-6">
                <div className="relative inline-block mb-6">
                    <div className="absolute inset-0 bg-orange-500 blur-2xl opacity-20 animate-pulse"></div>
                    <div className="relative p-4 bg-orange-500/10 rounded-2xl border border-orange-500/20">
                        <Hammer size={40} className="text-orange-500 rotate-12" />
                    </div>
                </div>
                
                <h2 className="text-4xl md:text-5xl font-black text-white uppercase italic tracking-tighter">
                    Time to <span className="text-orange-500">Reforge.</span>
                </h2>
                
                <p className="text-slate-400 mt-6 mb-12 text-lg font-medium leading-relaxed">
                    Don't let your logic go cold. Join the elite engineers hardening their 
                    <span className="text-white"> DSA Patterns</span> and <span className="text-white">GATE Subjects</span> through the cycle of mastery.
                </p>
                
                <Link 
                    to="/login" 
                    className="group inline-flex items-center gap-3 bg-orange-600 text-white px-12 py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-orange-500 hover:shadow-[0_0_40px_rgba(249,115,22,0.4)] transition-all active:scale-95"
                >
                    Initialize Reforge Protocol
                    <div className="w-1.5 h-4 bg-white/30 rounded-full animate-pulse group-hover:bg-white" />
                </Link>
            </div>
        </section>
    )
}