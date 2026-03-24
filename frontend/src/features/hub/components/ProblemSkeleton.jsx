export const ProblemSkeleton = () => (
  <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-4 h-[220px] animate-pulse w-full max-w-sm md:max-w-md h-[250px]">
    <div className="flex justify-between items-start mb-6">
      <div className="space-y-3 w-2/3">
        <div className="h-4 bg-slate-700 rounded-md w-1/3"></div>
        <div className="h-5 bg-slate-700 rounded-md w-full"></div>
      </div>
      <div className="w-10 h-10 bg-slate-700 rounded-full"></div>
    </div>
    <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-800/50 mb-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-2 text-center">
          <div className="h-2 bg-slate-800 rounded w-1/2 mx-auto"></div>
          <div className="h-3 bg-slate-700 rounded w-3/4 mx-auto"></div>
        </div>
      ))}
    </div>
    <div className="flex justify-between items-center">
      <div className="h-3 bg-slate-800 rounded w-1/4"></div>
      <div className="h-4 w-4 bg-slate-800 rounded"></div>
    </div>
  </div>
);