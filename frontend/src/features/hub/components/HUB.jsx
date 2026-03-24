import { useEffect, useState, useCallback, useRef } from 'react';
import {  problemsAPI } from '@services/api';
import FilterBar from './FilterBar';
import ReviewCard from './ProblemCardTracker';
import Pagination from './Pagination';
import { ProblemSkeleton } from './ProblemSkeleton';
import { useWorkspace } from '@context/WorkspaceContext';

const INITIAL_FILTERS = {
  grouping_id: '',
  tag: '',
  sort: 'next_review_asc',
  search: '',
  list: '',
  dueOnly: false,
  hideCompleted: false
};

export function HUB() {
  const { workspace, loading: workspaceLoading } = useWorkspace();
  const [problems, setProblems] = useState([]);
  const [totalProblems, setTotalProblems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [filters, setFilters] = useState(INITIAL_FILTERS);



  useEffect(() => {
    if (workspace?.id) {
      setFilters(INITIAL_FILTERS);
      setPage(1);
    }
  }, [workspace?.id]);

  const handleUpdateProblem = useCallback((updatedProblem) => {
    setProblems(prev => prev.map(p => 
      p.id === updatedProblem.id ? { ...p, ...updatedProblem } : p
    ));
  }, []);



  useEffect(() => {
    if (!workspace?.id || workspaceLoading) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await problemsAPI.getList({
          page,
          workspace_id: workspace.id,
          ...filters
        });

        setProblems(res.data.problems);
        setTotalPages(res.data.total_pages);
        setTotalProblems(res.data.total_items);
      } catch (error) {
        console.error("Forge Sync Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page, filters, workspace?.id, workspaceLoading]);

  const handleFilterUpdate = (newFilters) => {
    setFilters(newFilters);
    setPage(1); 
  };

  const clearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] p-4 md:p-12 text-slate-100 transition-colors duration-500">
      <div className="max-w-7xl mx-auto">
        

        <FilterBar 
          key={workspace?.id} 
          onFilterChange={handleFilterUpdate} 
          filters={filters} 
          setFilters={setFilters} 
        />

        <div className="mt-8">

          <div className="mb-6 flex items-center justify-between">
            <div className={`text-sm font-medium transition-colors ${workspace?.key === 'gate' ? 'text-purple-400' : 'text-indigo-400'}`}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className={`w-4 h-4 border-2 rounded-full animate-spin border-t-transparent ${workspace?.key === 'gate' ? 'border-purple-400' : 'border-indigo-400'}`}></div>
                  Syncing {workspace?.name}...
                </span>
              ) : (
                <>
                  Found <span className="font-bold text-white">{totalProblems}</span> 
                  {filters.search ? ` matches for "${filters.search}"` : ` total items in ${workspace?.name?.toUpperCase()}`}
                </>
              )}
            </div>
            
            {!loading && (
              <div className="hidden sm:block text-[10px] uppercase tracking-widest text-slate-500 font-bold opacity-60">
                {`${workspace?.name} Engine`}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch min-h-[400px]">
            {loading ? (
              [...Array(6)].map((_, i) => <ProblemSkeleton key={i} />)
            ) : problems.length > 0 ? (
              problems.map((p) => (
                <ReviewCard 
                  key={p.id} 
                  problem={p} 
                  onUpdate={handleUpdateProblem} 
                />
              ))
            ) : (
              <NoResults clearFilters={clearFilters} workspaceKey={workspace?.key} />
            )}
          </div>
        </div>

        {!loading && totalPages > 1 && (
          <div className="mt-12">
            <Pagination 
              currentPage={page} 
              totalPages={totalPages} 
              onPageChange={setPage} 
            />
          </div>
        )}
      </div>
    </div>
  );
}

const NoResults = ({ clearFilters, workspaceKey }) => (
  <div className="col-span-full py-20 text-center bg-[#1e293b]/30 rounded-3xl border border-dashed border-slate-800">
    <p className="text-slate-500 font-medium italic">
      The Forge is empty for these parameters.
    </p>
    <button 
      onClick={clearFilters}
      className={`mt-4 text-sm font-bold hover:underline transition-colors ${workspaceKey === 'gate' ? 'text-purple-500' : 'text-indigo-500'}`}
    >
      Clear all active filters
    </button>
  </div>
);