const UserProfilePhoto = ({ user,onClick }) => {
  return (
    <div className="flex items-center gap-3" onClick={onClick}>
      <img 
        src={user.profile_picture || 'https://ui-avatars.com/api/?name=' + (user?.name || user.username)} 
        alt="Profile" 
        className="w-10 h-10 rounded-full border-2 border-blue-500 shadow-sm"
        referrerPolicy="no-referrer"
      />
      <span className="font-medium">{user?.name||user.username}</span>
    </div>
  );
};

export default UserProfilePhoto;