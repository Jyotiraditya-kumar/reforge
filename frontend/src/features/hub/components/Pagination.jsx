import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';

export default function Pagination({ currentPage, totalPages, onPageChange }) {

  const getPageNumbers = () => {
    const pages = [];
    const showMax = 5; 

    if (totalPages <= showMax) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {

      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-12 mb-8 select-none">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="p-2 rounded-lg bg-[#1a0b2e] border border-[#4c1d95]/50 text-slate-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-[#2d1b4d] hover:text-white transition-all active:scale-95"
      >
        <ChevronLeft size={18} />
      </button>
      <div className="flex items-center gap-1.5">
        {getPageNumbers().map((page, index) => {
          if (page === '...') {
            return (
              <span key={`dots-${index}`} className="px-2 text-slate-600">
                <MoreHorizontal size={16} />
              </span>
            );
          }

          const isActive = page === currentPage;

          return (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`
                min-w-[36px] h-9 rounded-lg text-xs font-bold transition-all border
                ${isActive 
                  ? "bg-[#8b5cf6] border-[#a78bfa] text-white shadow-[0_0_15px_rgba(139,92,246,0.4)]" 
                  : "bg-[#1a0b2e] border-[#4c1d95]/30 text-slate-400 hover:border-[#8b5cf6]/50 hover:text-slate-200"
                }
              `}
            >
              {page}
            </button>
          );
        })}
      </div>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="p-2 rounded-lg bg-[#1a0b2e] border border-[#4c1d95]/50 text-slate-400 disabled:opacity-20 disabled:cursor-not-allowed hover:bg-[#2d1b4d] hover:text-white transition-all active:scale-95"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}