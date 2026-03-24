import { Eye, EyeOff } from 'lucide-react'

export function ShowPasswordButton({ onClick, showConfirm }) {
    return (

        <button
            type="button"
            onClick={onClick}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-emerald-500 transition-colors"
        >
            {!showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
    );
};