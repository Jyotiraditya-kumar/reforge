import { Activity, Users, Zap, AlertCircle, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { adminAPI } from '@services/api';

export default function HealthMonitor() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getSystemHealth().then(res => {
      setMetrics(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="py-20 text-center animate-pulse text-slate-500">Scanning neural patterns...</div>;

  const cards = [
    { label: 'Active Users', value: metrics.total_users, icon: Users, color: 'text-blue-400' },
    { label: 'Global Accuracy', value: metrics.global_accuracy, icon: TrendingUp, color: 'text-emerald-400' },
    { label: 'Total Problems', value: metrics.total_problems, icon: Zap, color: 'text-yellow-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map((card, i) => (
          <div key={i} className="bg-[#1e293b] border border-slate-800 p-6 rounded-2xl">
            <card.icon className={`${card.color} mb-4`} size={24} />
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{card.label}</p>
            <h3 className="text-3xl font-black text-white mt-1">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-6">
          <AlertCircle className="text-red-400" size={20} />
          <h3 className="text-sm font-bold text-white uppercase tracking-widest">Leach Problems (High Failure Rate)</h3>
        </div>
        <div className="space-y-3">
          {metrics.top_leaches.map((p, i) => (
            <div key={i} className="flex justify-between items-center p-4 bg-[#0f172a]/50 rounded-xl border border-slate-800">
              <span className="text-sm font-medium text-slate-300">{p.title}</span>
              <span className="text-xs font-black text-red-400 bg-red-400/10 px-3 py-1 rounded-full">
                {p.fails} Failed Attempts
              </span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[10px] text-slate-500 italic">
          * These problems are frequently marked as 'AGAIN' across the system. Consider checking their difficulty or solution.
        </p>
      </div>
    </div>
  );
}