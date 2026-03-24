import { Trophy, Flame, Target, AlertTriangle } from 'lucide-react';
import ActivityHeatmap from './components/ActivityHeatmap';
import { useEffect, useState } from 'react';
import { forgeAPI } from '@services/api'; 

export default function ProgressPage() {
    const [activityData, setActivityData] = useState([]);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {

                const [activityRes, statsRes] = await Promise.all([
                    forgeAPI.fetchActivity(),
                    forgeAPI.fetchDashboard() 
                ]);
                setActivityData(activityRes.data);
                setDashboardData(statsRes.data);
            } catch (err) {
                console.error("Failed to load analytics", err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);


    if (loading || !dashboardData) {
        return (
            <div className="p-20 text-center text-slate-500 font-mono animate-pulse text-sm uppercase tracking-widest">
                Compiling Neural Analytics...
            </div>
        );
    }


    const { 
        stats = {}, 
        sectors = [], 
        dsa_lists = [], 
        distribution = {} 
    } = dashboardData;

    const dynamicStats = [
        { label: 'Total Solved', value: stats.total_solved, icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
        { label: 'Current Streak', value: stats.streak, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        { label: 'Accuracy', value: stats.accuracy, icon: Target, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { label: 'Overdue', value: stats.overdue, icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-500/10' },
    ];

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 p-6 pb-20">
            <div className="max-w-7xl mx-auto space-y-8">
                

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {dynamicStats.map((stat, idx) => (
                        <div key={idx} className="bg-[#1e293b] border border-slate-800 p-5 rounded-2xl shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{stat.label}</p>
                                    <h3 className="text-2xl font-black mt-1 text-white">{stat.value || 0}</h3>
                                </div>
                                <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                                    <stat.icon size={24} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    <div className="lg:col-span-2">
                        <ActivityHeatmap data={activityData} />
                    </div>


                    <div className="bg-[#1e293b] border border-slate-800 p-6 rounded-2xl">
                        <h3 className="text-sm font-bold mb-6 uppercase tracking-widest text-slate-500">Difficulty Mastery</h3>
                        <div className="mt-4 space-y-4">
                             {['EASY', 'MEDIUM', 'HARD'].map(level => (
                                <div key={level} className="flex justify-between items-center text-[11px] font-bold">
                                    <span className={`${
                                        level === 'EASY' ? 'text-emerald-400' : 
                                        level === 'MEDIUM' ? 'text-yellow-400' : 'text-red-400'
                                    } uppercase`}>{level}</span>
                                    <span className="bg-slate-900 px-3 py-1 rounded-md text-slate-300">
                                        {distribution[level] || 0}
                                    </span>
                                </div>
                             ))}
                        </div>
                    </div>
                </div>


                <div className="bg-[#1e293b] border border-slate-800 p-6 rounded-2xl">
                    <h3 className="text-sm font-bold mb-6 uppercase tracking-widest text-slate-500">Sector Progress</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {sectors.map((sector, idx) => (
                            <ProgressBar key={idx} label={sector.name} progress={sector.progress} total={sector.total} color="bg-indigo-500" />
                        ))}

                        {dsa_lists.map((list, idx) => (
                            <ProgressBar key={`dsa-${idx}`} label={list.name} progress={list.progress} total={list.total} color={list.color} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ProgressBar({ label, progress, total, color }) {
    const percentage = total > 0 ? (progress / total) * 100 : 0;
    return (
        <div className="space-y-3">
            <div className="flex justify-between items-end">
                <span className="text-sm font-bold text-white uppercase tracking-tight">{label}</span>
                <span className="text-xs text-slate-400 font-mono">{progress} / {total}</span>
            </div>
            <div className="w-full h-2 bg-slate-900 rounded-full border border-slate-800 overflow-hidden">
                <div 
                    className={`${color} h-full transition-all duration-700 ease-out`}
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
}