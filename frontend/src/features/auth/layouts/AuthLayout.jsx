import Logo from '@/components/Logo'

export const AuthLayout = ({ children }) => {
  return (
    <div className="flex-grow flex flex-col items-center justify-center px-6 py-4 min-h-0">
      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl backdrop-blur-sm">
          <div className="flex justify-center mb-6">
            <Logo baseBackground='dark' className="h-10" />
          </div>
          {children}
        </div>
      </div>
    </div>

  );
};