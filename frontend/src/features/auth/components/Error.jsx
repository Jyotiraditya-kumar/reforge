import { AlertCircle } from 'lucide-react';

export function Error({ error }) {
    return (
        <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20 p-3 rounded-xl 
text-red-400 text-[10px] font-bold uppercase tracking-wider animate-in fade-in slide-in-from-top-2">
            <AlertCircle size={14} />
            {error}
        </div>
    )
}