
export const DIFFICULTY_COLORS = {
  'EASY': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]',
  'MEDIUM': 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.05)]',
  'HARD': 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.05)]',
  'N/A': 'bg-slate-800/50 text-slate-500 border-slate-700'
};


export const MARKS_COLORS = {
  '1': 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  '2': 'bg-violet-500/10 text-violet-400 border-violet-500/20',
};


export const STATUS_THEMES = {
  'LEARNING': 'bg-blue-500/10 text-blue-400 border-blue-500/20 ring-1 ring-blue-500/10',
  'REVIEW': 'bg-orange-500/10 text-orange-400 border-orange-500/20 ring-1 ring-orange-500/10',
  'MASTERED': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20 ring-1 ring-cyan-500/10',
  'STALE': 'bg-slate-700/30 text-slate-500 border-slate-700/50', 
};

export const CARD_THEMES = {
  overdue: "bg-gradient-to-br from-[#2d0a0a] to-[#0f172a] border-red-500/40 shadow-red-900/20",
  dueToday: "bg-gradient-to-br from-[#2d1c0a] to-[#0f172a] border-amber-500/40 shadow-amber-900/20",
  default: "bg-gradient-to-br from-[#0f172a] to-[#1e293b] border-slate-800/50 shadow-sm",
  
  mastered: "bg-gradient-to-br from-[#061c1a] to-[#0f172a] border-cyan-500/30 shadow-cyan-900/10"
};

export const TAG_THEMES = {
  'company': 'bg-indigo-500/5 text-indigo-300 border-indigo-500/20 px-2 py-0.5 rounded-md hover:bg-indigo-500/10 transition-colors',
  'topic': 'bg-slate-800/80 text-slate-300 border-slate-700 px-2 py-0.5 rounded-md hover:border-slate-500 transition-colors',
  'year': 'bg-white/5 text-slate-400 border-white/10 font-mono tracking-tighter'
};


export const getMetadataStyle = (field, value) => {
  const valStr = String(value).toUpperCase();

  if (field === 'difficulty') {
    return DIFFICULTY_COLORS[valStr] || DIFFICULTY_COLORS['N/A'];
  }

  if (field === 'marks') {
    return MARKS_COLORS[valStr] || 'bg-slate-800 text-slate-400 border-slate-700';
  }

  if (field === 'status') {
    return STATUS_THEMES[valStr] || STATUS_THEMES['LEARNING'];
  }

  if (field === 'year') {
    return TAG_THEMES['year'];
  }

  if (TAG_THEMES[field]) {
    return TAG_THEMES[field];
  }

  return 'bg-theme-primary/10 text-theme-primary border-theme-primary/30';
};