import { useEffect, useState, useMemo } from 'react';
import FilterDropdown from './FilterDropdown';
import { ChevronDown, Search } from 'lucide-react';
import { workspaceAPI } from '@services/api'; 
import { useWorkspace } from '@context/WorkspaceContext';

export default function FilterBar({ onFilterChange, filters, setFilters }) {
  const { workspace, config } = useWorkspace();
  const [tagOptions, setTagOptions] = useState([]);
  const [hierarchyOptions, setHierarchyOptions] = useState([]);


  useEffect(() => {
    if (!workspace?.id) return;


    workspaceAPI.getTags(workspace.id)
      .then(res => setTagOptions(res.data))
      .catch(err => console.error("Tags fetch failed", err));


    workspaceAPI.getHierarchy(workspace.id)
      .then(res => setHierarchyOptions(res.data))
      .catch(err => console.error("Hierarchy fetch failed", err));

  }, [workspace?.id]);


useEffect(() => {
  if (!workspace?.id) return;



  workspaceAPI.getTags(workspace.id, filters.grouping_id)
    .then(res => setTagOptions(res.data))
    .catch(err => console.error("Filtered tags fetch failed", err));

}, [workspace?.id, filters.grouping_id]);


  const ui = useMemo(() => ({
    groupLabel: config.labels?.grouping || "Hierarchy",
    searchPlaceholder: `Search ${workspace?.name || 'vault'}...`,

    tagGroups: config.filterable_tag_types || ['topic'] 
  }), [config, workspace]);


  const sortOptions = useMemo(() => [
    { label: 'Priority (SR)', value: 'next_review_asc' },
    { label: 'Newest', value: 'created_at_desc' },
    ...(config.fields?.includes('difficulty') ? [
      { label: 'Difficulty Asc', value: 'difficulty_asc' },
      { label: 'Difficulty Desc', value: 'difficulty_desc' }
    ] : [])
  ], [config]);

  const updateFilter = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="bg-[#1a1f26] p-4 rounded-xl space-y-4 w-full border border-slate-800 shadow-2xl transition-all">

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        

        <FilterDropdown
          label={`All ${ui.groupLabel}`}
          value={filters.grouping_id}
          options={hierarchyOptions.map(g => ({ label: g.name, value: g.id }))}
          onChange={(v) => updateFilter('grouping_id', v)}
          onClear={() => updateFilter('grouping_id', '')}
        />


        {ui.tagGroups.map(type => {


  const isRelational = type === 'topic' || type === 'subject'|| type === 'company';

  return (
    <FilterDropdown
      key={type}
      label={`All ${type.charAt(0).toUpperCase() + type.slice(1)}s`}

      value={filters[type] || ''} 
      options={tagOptions
        .filter(t => t.tag_type === type)
        .map(t => ({ 
          label: t.name, 
          value: isRelational ? t.id : t.name 
        }))}
      onChange={(v) => updateFilter(type, v)}
      onClear={() => updateFilter(type, '')}
    />
  );
})}


        {config.curated_lists?.map(list => (
          <FilterDropdown
            key={list.id}
            label={list.label}
            value={filters.list}
            options={list.options}
            onChange={(v) => updateFilter('list', v)}
            onClear={() => updateFilter('list', '')}
          />
        ))}
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <FilterDropdown
          label="Sort By"
          value={filters.sort}
          options={sortOptions}
          onChange={(v) => updateFilter('sort', v)}
          onClear={() => updateFilter('sort', 'next_review_asc')}
        />
        
        <div className="relative flex items-center bg-[#282e38] border border-slate-700 rounded-lg px-3 py-2 focus-within:border-theme-primary focus-within:ring-1 focus-within:ring-theme-primary/30 transition-all">
          <Search size={14} className="text-slate-500 mr-2" />
          <input
            type="text"
            placeholder={ui.searchPlaceholder}
            className="bg-transparent outline-none w-full text-sm text-slate-300 placeholder:text-slate-500"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
          />
        </div>
      </div>


      <div className="flex flex-wrap gap-6 px-1 py-1 border-t border-slate-800/50 pt-3">
        <GenericToggle 
          label="Due in Forge" 
          checked={filters.dueOnly} 
          onChange={(v) => updateFilter('dueOnly', v)} 
        />
        <GenericToggle 
          label="Hide Completed" 
          checked={filters.hideCompleted} 
          onChange={(v) => updateFilter('hideCompleted', v)} 
        />
      </div>
    </div>
  );
}

const GenericToggle = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-2 cursor-pointer group">
    <div className="relative">
      <input
        type="checkbox"
        className="sr-only peer"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className="w-8 h-4 bg-slate-700 rounded-full peer peer-checked:bg-theme-primary transition-colors"></div>
      <div className="absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
    </div>
    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest group-hover:text-slate-200 transition-colors">
      {label}
    </span>
  </label>
);