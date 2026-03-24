import { Layers, Activity, Database } from "lucide-react";

function FeatureCard({ icon, title, description }) {
    return (
        <div className="group p-8 rounded-3xl bg-slate-900/50 border border-slate-800 hover:border-orange-500/50 transition-all duration-300">
            <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-orange-500/10 transition-all shadow-inner">
                {icon}
            </div>
            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-3 italic">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed font-medium">
                {description}
            </p>
        </div>
    );
};

export function FeatureGrid() {
    return (
        <section className="py-24 bg-slate-900/30 border-y border-slate-800">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid md:grid-cols-3 gap-8">
                    <FeatureCard 
                        icon={<Layers className="text-orange-500" />}
                        title="Multi-Sector Reforge"
                        description="Seamlessly switch between DSA Patterns and GATE Subjects. Strike at different disciplines within a unified engineering environment."
                    />
                    <FeatureCard 
                        icon={<Activity className="text-emerald-500" />}
                        title="Thermal Stability"
                        description="Monitor your neural retention. Identify 'cold' concepts that need to be reforged and track your cognitive density across sectors."
                    />
                    <FeatureCard 
                        icon={<Database className="text-blue-500" />}
                        title="Hardened Metadata"
                        description="Surgically filter through custom metadata tags. Sort by marks, year, or company to isolate the exact patterns you need to master."
                    />
                </div>
            </div>
        </section>
    )
};