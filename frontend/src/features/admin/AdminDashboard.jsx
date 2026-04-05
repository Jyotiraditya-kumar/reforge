import { useState, useEffect } from 'react';
import { 
  Shield, Zap, Activity, Link, Database, 
  BrainCircuit, Terminal, Cpu, ArrowLeft, LayoutGrid 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Components
import LeetCodeSearch from './components/LeetCodeSearch'; 
import HealthMonitor from './components/HealthMonitor';
import LinkValidator from './components/LinkValidator';
import DataSanitizer from './components/DataSanitizer';
import GeminiGenerator from './components/GeminiGenerator'; 
import { adminAPI, workspaceAPI } from '@services/api';
import CacheManager from './components/CacheManager';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('neural'); 
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        const res = await workspaceAPI.getAll();
        setWorkspaces(res.data || []);
      } catch (err) {
        console.error("Critical System Failure: Could not reach workspace registry.");
      } finally {
        setLoading(false);
      }
    };
    initializeDashboard();
  }, []);

  const TABS = [
    { 
      id: 'ingest', 
      label: 'Ingest', 
      icon: Zap, 
      color: 'text-yellow-400',
      description: 'LeetCode & External Data Harvesting'
    },
    { 
      id: 'neural', 
      label: 'Neural Lab', 
      icon: BrainCircuit, 
      color: 'text-pink-400',
      description: 'Gemini AI Generation Pipeline'
    },
    { 
      id: 'health', 
      label: 'System Health', 
      icon: Activity, 
      color: 'text-emerald-400',
      description: 'Real-time EC2 & Container Metrics'
    },
    { 
      id: 'links', 
      label: 'Link Validator', 
      icon: Link, 
      color: 'text-blue-400',
      description: 'External Resource Integrity Check'
    },
    { 
      id: 'data', 
      label: 'Sanitizer', 
      icon: Database, 
      color: 'text-purple-400',
      description: 'Database Integrity & Normalization'
    },
    { 
    id: 'cache-manager', 
    label: 'Neural Cache', 
    icon: Database, 
    color: 'text-red-400',
    description: 'Redis Invalidation & Memory Management'
  },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center">
        <Cpu className="text-indigo-500 animate-spin mb-4" size={48} />
        <div className="text-center animate-pulse text-slate-500 font-mono tracking-widest uppercase text-sm">
          Accessing Admin Vault...
        </div>
      </div>
    );
  }

  const currentTab = TABS.find(t => t.id === activeTab);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-4 md:p-8 pb-24 font-sans selection:bg-indigo-500/30">
      <div className="max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-6 border-b border-slate-800/60">          
          <div className="flex items-center gap-4">
            <div className="bg-indigo-500/10 p-3 rounded-2xl border border-indigo-500/20 shadow-lg shadow-indigo-500/5">
              <Shield className="text-indigo-500" size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-black text-white tracking-tight uppercase italic">Root Terminal</h1>
                <span className="bg-slate-800 text-slate-400 text-[10px] px-2 py-0.5 rounded font-mono border border-slate-700">v3.1.0</span>
              </div>
              <p className="text-slate-500 text-[10px] font-mono uppercase tracking-[0.3em] mt-1 opacity-70">
                System Oversight & Content Control
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-4 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800/50">
              <div className="text-right">
                <p className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Workspace Context</p>
                <p className="text-xs font-bold text-slate-300">{workspaces.length} Nodes Online</p>
              </div>
              <div className="w-px h-6 bg-slate-800" />
              <Terminal size={18} className="text-slate-600" />
            </div>
            <button 
              onClick={() => navigate('/hub')}
              className="flex items-center gap-3 px-5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl hover:border-red-500/40 hover:bg-red-500/5 transition-all group shadow-xl"
            >
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-black text-slate-400 group-hover:text-white uppercase tracking-widest transition-colors">
                  Exit to Hub
                </span>
                <span className="text-[8px] font-mono text-slate-600 group-hover:text-red-500/50 uppercase transition-colors">
                  Terminate Session
                </span>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-800 group-hover:bg-red-500/10 transition-all">
                <ArrowLeft size={16} className="text-slate-500 group-hover:text-red-400" />
              </div>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 bg-[#1e293b] p-1.5 rounded-2xl border border-slate-800 w-fit shadow-2xl">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                activeTab === tab.id 
                ? 'bg-[#0f172a] text-white shadow-xl ring-1 ring-slate-700' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <tab.icon 
                size={18} 
                className={`${activeTab === tab.id ? tab.color : ''} ${activeTab === 'neural' && tab.id === 'neural' ? 'animate-pulse' : ''}`} 
              />
              <span className="uppercase tracking-tighter">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="mb-6 px-2 flex items-center gap-3">
            <div className={`w-1 h-4 rounded-full animate-pulse ${currentTab.color.replace('text', 'bg')}`} />
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
              Active Module: <span className="text-slate-300">{currentTab.description}</span>
            </span>
        </div>

        <div className="transition-all duration-500 ease-in-out">
          {activeTab === 'ingest' && <LeetCodeSearch workspaces={workspaces} />}
          {activeTab === 'neural' && <GeminiGenerator workspaces={workspaces} />}
          {activeTab === 'health' && <HealthMonitor />}
          {activeTab === 'links' && <LinkValidator />}
          {activeTab === 'data' && <DataSanitizer workspaces={workspaces} />}
          {activeTab === 'cache-manager' && <CacheManager />}
        </div>

      </div>
    </div>
  );
}