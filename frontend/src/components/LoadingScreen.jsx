const LoadingScreen = ({ message = "Initialising Neural Link..." }) => (
  <div className="fixed inset-0 min-h-screen bg-[#0f172a] flex flex-col items-center justify-center z-[9999]">
    <div className="relative">
      <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
      <div className="absolute inset-0 m-auto w-8 h-8 bg-indigo-500 rounded-full animate-pulse blur-sm opacity-50" />
    </div>
    
    <div className="mt-8 flex flex-col items-center space-y-2">
      <span className="text-slate-400 font-mono text-xs uppercase tracking-[0.3em] animate-pulse">
        {message}
      </span>
      <div className="w-48 h-[2px] bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full bg-indigo-500 animate-loading-bar" />
      </div>
    </div>

    <style>{`
      @keyframes loading-bar {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
      }
      .animate-loading-bar {
        width: 100%;
        animation: loading-bar 1.5s infinite ease-in-out;
      }
    `}</style>
  </div>
);

export default LoadingScreen;