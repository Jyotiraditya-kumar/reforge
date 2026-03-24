import React from 'react';
import { Shield, Clock, Mail, User, ShieldAlert, Cpu, Terminal } from 'lucide-react';

export default function PolicyVault() {
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-300 font-sans selection:bg-orange-500/30">
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="hidden sm:block w-[1px] h-8 bg-slate-800" />
            <div className="hidden sm:block">
              <h1 className="text-sm font-black text-white italic tracking-widest uppercase flex items-center gap-2">
                <Shield className="text-orange-500" size={16} /> Privacy Protocol
              </h1>
              <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em] flex items-center gap-2 mt-0.5">
                <Clock size={10} /> Active Revision: March 24, 2026
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12 md:py-20">
        <div className="prose prose-invert prose-slate max-w-none">
          
          <section className="bg-orange-500/5 border border-orange-500/10 p-8 rounded-[2.5rem] mb-16 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 text-orange-500/10 rotate-12">
               <ShieldAlert size={120} />
            </div>
            <p className="text-sm leading-relaxed text-slate-400 m-0 relative z-10">
              This Privacy Protocol outlines the methodology for the collection, hardening, and protection of your data within the <span className="text-white font-bold italic text-orange-500">Reforge Engine</span>. By initializing a session, you consent to the data encryption and synchronization procedures described herein.
            </p>
          </section>

          <div className="space-y-20">
            <div>
              <h2 className="text-white italic font-black text-2xl mb-8 flex items-center gap-4">
                <span className="text-orange-500 bg-orange-500/10 px-3 py-1 rounded-lg not-italic text-sm">01</span> 
                Core Directives & Definitions
              </h2>
              
              <div className="grid gap-6 md:grid-cols-2">
                <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl">
                  <h3 className="text-orange-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <Terminal size={14} /> System Concepts
                  </h3>
                  <ul className="space-y-4 text-xs list-none p-0">
                    <li className="flex gap-4">
                      <strong className="text-white min-w-[90px] uppercase font-black italic tracking-tighter">Neural Link:</strong>
                      <span>A unique account created for You to synchronize your progress.</span>
                    </li>
                    <li className="flex gap-4">
                      <strong className="text-white min-w-[90px] uppercase font-black italic tracking-tighter">Vault Data:</strong>
                      <span>All patterns, problems, and metadata stored within your profile.</span>
                    </li>
                    <li className="flex gap-4">
                      <strong className="text-white min-w-[90px] uppercase font-black italic tracking-tighter">Hardened:</strong>
                      <span>Refers to data protected by commercially reasonable encryption standards.</span>
                    </li>
                  </ul>
                </div>
                
                <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl">
                  <h3 className="text-orange-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                    <Cpu size={14} /> Entity Specification
                  </h3>
                  <ul className="space-y-4 text-xs list-none p-0">
                    <li className="flex gap-4">
                      <strong className="text-white min-w-[80px] uppercase font-black italic tracking-tighter">Engine:</strong>
                      <span>Reforge (Powered by DSA Prep), Uttar Pradesh, India.</span>
                    </li>
                    <li className="flex gap-4">
                      <strong className="text-white min-w-[80px] uppercase font-black italic tracking-tighter">Terminal:</strong>
                      <a href="https://reforge.duckdns.org/" className="text-orange-400 underline break-all font-mono">reforge.duckdns.org</a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-white italic font-black text-2xl mb-8 flex items-center gap-4">
                <span className="text-orange-500 bg-orange-500/10 px-3 py-1 rounded-lg not-italic text-sm">02</span> 
                Ingestion Parameters
              </h2>
              
              <div className="space-y-8">
                <div className="border-l-4 border-orange-500/30 pl-8">
                  <h3 className="text-white font-black italic text-lg mb-4 uppercase tracking-tight">Identity Attributes</h3>
                  <p className="text-sm text-slate-400 mb-8 max-w-2xl">
                    To maintain the integrity of your <span className="text-white">Neural Link</span>, we collect specific identifiers required for multi-sector synchronization.
                  </p>
                  
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="bg-[#1e293b] border border-orange-500/30 p-6 rounded-[2rem] relative">
                      <div className="absolute top-6 right-6 w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
                      <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">Mandatory</p>
                      <p className="text-sm font-bold text-white flex items-center gap-3">
                        <Mail size={16} className="text-orange-500" /> Primary Email
                      </p>
                    </div>

                    <div className="bg-slate-900/30 border border-slate-800 p-6 rounded-[2rem]">
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Optional</p>
                      <p className="text-sm font-bold text-slate-400 flex items-center gap-3">
                        <User size={16} className="text-slate-600" /> Identity Alias & Photo
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-l-4 border-slate-800 pl-8">
                  <h3 className="text-white font-black italic text-lg mb-2 uppercase tracking-tight">Telemetry Data</h3>
                  <p className="text-sm text-slate-500">
                    Standard usage logs are captured to optimize system latency and detect unauthorized intrusion.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-white italic font-black text-2xl mb-8 flex items-center gap-4">
                <span className="text-orange-500 bg-orange-500/10 px-3 py-1 rounded-lg not-italic text-sm">04</span> 
                Retention Matrix
              </h2>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { label: "Neural Link", period: "24 Months", detail: "Post deactivation" },
                  { label: "System Logs", period: "24 Months", detail: "Security forensics" },
                  { label: "Core Metadata", period: "Indefinite", detail: "Anonymized logic training" },
                ].map((item, idx) => (
                  <div key={idx} className="bg-orange-500/5 border border-orange-500/10 p-6 rounded-3xl text-center group hover:bg-orange-500/10 transition-all">
                    <p className="text-[10px] font-black uppercase text-orange-500 mb-2 tracking-widest">{item.label}</p>
                    <p className="text-2xl font-black text-white italic">{item.period}</p>
                    <p className="text-[9px] text-slate-600 uppercase mt-2 font-black tracking-tighter">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] border border-slate-800 p-10 rounded-[3rem] relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 text-orange-500/5 group-hover:text-orange-500/10 transition-colors">
                  <Shield size={120} />
               </div>
               <h3 className="text-white italic font-black text-2xl mb-4 relative z-10">Hardened Security</h3>
               <p className="text-sm text-slate-400 leading-relaxed max-w-xl relative z-10">
                 We deploy multi-layered defensive protocols to secure your Personal Data. However, acknowledge that no digital architecture is impenetrable. We maintain the highest standards to protect your <span className="text-orange-500 font-bold italic">Reforge Intelligence</span>.
               </p>
            </div>

            <div className="text-center pt-16 border-t border-slate-800">
              <h2 className="text-white italic font-black text-4xl mb-4 uppercase tracking-tighter">Inquiry Terminal</h2>
              <p className="text-slate-500 text-sm mb-10 font-bold uppercase tracking-[0.3em]">Direct data administrator access</p>
              <a 
                href="mailto:admin.dsaprep@gmail.com" 
                className="inline-flex items-center gap-4 bg-orange-600 hover:bg-orange-500 text-white px-10 py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-[0_0_30px_rgba(234,88,12,0.2)] hover:scale-105 active:scale-95"
              >
                <Mail size={18} /> Establish Connection
              </a>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}