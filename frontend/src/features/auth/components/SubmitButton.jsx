export function SubmitButton({ text, color = 'orange', isloading, ...props }) {
  // Define full class strings so Tailwind's JIT engine can find them
  const colorVariants = {
    orange: "bg-orange-600 hover:bg-orange-500 shadow-orange-900/40",
    emerald: "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/40",
    indigo: "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-900/40",
    slate: "bg-slate-700 hover:bg-slate-600 shadow-slate-900/40",
  };

  const activeColor = colorVariants[color] || colorVariants.orange;

  return (
    <button
      {...props}
      type="submit"
      disabled={isloading?.loading}
      className={`w-full ${activeColor} text-white py-4 rounded-xl font-black uppercase 
      tracking-widest text-[10px] transition-all shadow-lg active:scale-[0.98] 
      disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {isloading?.loading ? isloading.text : text}
    </button>
  );
}