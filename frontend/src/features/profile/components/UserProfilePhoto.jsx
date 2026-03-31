import React from 'react';

const UserProfilePhoto = ({ user, onClick }) => {
  const displayName = user?.name || user?.username || 'User';
  const avatarUrl = user?.profile_picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0f172a&color=fff`;

  return (
    <div 
      className="flex items-center gap-3 cursor-pointer group p-0.5 md:pr-2 rounded-full transition-all active:scale-95"
      onClick={onClick}
    >
      <div className="relative shrink-0">
        <div className="absolute inset-0 bg-theme-primary/20 rounded-full blur-md group-hover:bg-theme-primary/40 transition-all" />
        <img 
          src={avatarUrl} 
          alt="Profile" 
          className="relative w-8 h-8 md:w-9 md:h-9 rounded-full border border-white/10 group-hover:border-theme-primary/50 object-cover transition-all"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#0f172a] rounded-full shadow-lg" />
      </div>

      <div className="hidden md:flex flex-col items-start leading-none">
        <span className="text-[10px] font-black text-white uppercase tracking-tight group-hover:text-theme-primary transition-colors">
          {displayName}
        </span>
        {user?.is_admin && (
          <span className="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-1">
            Admin
          </span>
        )}
      </div>
    </div>
  );
};

export default UserProfilePhoto;