import React from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';

export default function SidebarNode({ node, onSelect, activeId, expandedId, setExpandedId, depth = 0 }) {
  const hasChildren = node.children && node.children.length > 0;
  const isActive = activeId === node.id;
  const isExpanded = expandedId === node.id;

  const handleToggle = (e) => {
    e.stopPropagation();
    onSelect(node.id);
    if (hasChildren) {

      setExpandedId(isExpanded ? null : node.id);
    }
  };

  return (
    <div className="mb-1">
      <div 
        onClick={handleToggle}
        className={`group flex items-center gap-3 px-4 py-2.5 rounded-xl cursor-pointer transition-all border
          ${isActive 
            ? 'bg-theme-primary/10 border-theme-primary/20 text-theme-primary shadow-sm shadow-theme-primary/5' 
            : 'border-transparent text-slate-500 hover:bg-slate-800/50 hover:text-slate-300'}
        `}
      >
        <div className="flex-shrink-0">
          {hasChildren ? (
            isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} className="opacity-40" />
          ) : (
            <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-theme-primary animate-pulse' : 'bg-slate-700'}`} />
          )}
        </div>
        <span className={`text-[11px] font-black uppercase tracking-tight truncate ${isActive ? 'opacity-100' : 'opacity-70'}`}>
          {node.name}
        </span>
      </div>

      {isExpanded && hasChildren && (
        <div className="mt-1 border-l border-slate-800/50 ml-6 space-y-1 animate-in slide-in-from-top-2 duration-200">
          {node.children.map(child => (
            <SidebarNode 
              key={child.id} 
              node={child} 
              onSelect={onSelect} 
              activeId={activeId} 
              expandedId={null} 
              setExpandedId={() => {}} 
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}