import { useState, useEffect } from 'react';
import { Shield, Zap, Activity, Link, Database, Search } from 'lucide-react';
import LeetCodeSearch from './components/LeetCodeSearch'; 
import HealthMonitor from './components/HealthMonitor';
import LinkValidator from './components/LinkValidator';
import DataSanitizer from './components/DataSanitizer';
import { adminAPI, workspaceAPI } from '@services/api';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('ingest');
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    workspaceAPI.getAll().then(res => {
      setWorkspaces(res.data);
      setLoading(false);
    });
  }, []);

  const TABS = [
    { id: 'ingest', label: 'Ingest', icon: Zap, color: 'text-yellow-400' },
    { id: 'health', label: 'System Health', icon: Activity, color: 'text-emerald-400' },
    { id: 'links', label: 'Link Validator', icon: Link, color: 'text-blue-400' },
    { id: 'data', label: 'Sanitizer', icon: Database, color: 'text-purple-400' },
  ];

  if (loading) return <div className="p-20 text-center animate-pulse text-slate-500">Accessing Admin Vault...</div>;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-8 pb-24">
      <div className="max-w-7xl mx-auto">
        

        <div className="flex items-center gap-4 mb-10">
          <div className="bg-indigo-500/10 p-3 rounded-2xl border border-indigo-500/20">
            <Shield className="text-indigo-500" size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">Root Terminal</h1>
            <p className="text-slate-500 text-sm font-mono uppercase tracking-widest">System Oversight & Content Control</p>
          </div>
        </div>


        <div className="flex gap-2 mb-8 bg-[#1e293b] p-1.5 rounded-2xl border border-slate-800 w-fit">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                ? 'bg-[#0f172a] text-white shadow-xl ring-1 ring-slate-700' 
                : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <tab.icon size={18} className={activeTab === tab.id ? tab.color : ''} />
              {tab.label}
            </button>
          ))}
        </div>


        <div className="transition-all duration-300">
          {activeTab === 'ingest' && <LeetCodeSearch workspaces={workspaces} />}
          {activeTab === 'health' && <HealthMonitor />}
          {activeTab === 'links' && <LinkValidator />}
          {activeTab === 'data' && <DataSanitizer workspaces={workspaces} />}
        </div>
      </div>
    </div>
  );
}