import { ChevronDown, X } from 'lucide-react';

export default function FilterDropdown({ label, value, options, onChange, onClear, className = "" }) {
  const selectedLabel = options.find(o => String(o.value) === String(value))?.label;

  return (
    <div className={`
      relative flex items-center bg-[#282e38] border rounded-md px-3 py-1.5 transition-all group
      ${value 
        ? "border-theme-primary/50 text-slate-200" 
        : "border-slate-700 text-slate-400 hover:border-slate-600"}
      ${className}
    `}>
      
      <select 
        value={value || ""} 
        onChange={(e) => {
          if (e.target.value === "") {
            onClear();
          } else {
            onChange(e.target.value);
          }
        }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 bg-[#1e293b] text-slate-200"
      >
        <option value="">{`✕ Close`}</option>
        {options.map(opt => (
          <option 
            key={`${opt.label}-${opt.value}`} 
            value={opt.value}
            className="bg-[#1e293b] text-slate-200 py-2" 
          >
            {opt.label}
          </option>
        ))}
      </select>

      <span className={`text-[11px] font-bold uppercase tracking-wider truncate mr-2 pointer-events-none
        ${value ? "text-theme-primary" : "text-slate-500"}`}>
        {value ? selectedLabel : label}
      </span>

      <div className="flex items-center gap-2 ml-auto">
        {value && (
          <button 
            type="button"
            onClick={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
              onClear(); 
            }} 
            className="hover:text-red-400 text-slate-500 z-20 relative transition-colors p-1 -m-1"
          >
            <X size={14} />
          </button>
        )}
        <div className="h-3 w-[1px] bg-slate-700" />
        <ChevronDown 
          size={12} 
          className={`transition-transform group-hover:text-slate-200 ${value ? "text-theme-primary" : "text-slate-500"}`} 
        />
      </div>
    </div>
  );
}