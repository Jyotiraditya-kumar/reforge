import { Navigate } from 'react-router-dom';

const AdminRoute = ({ user, loading, children }) => {
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!user || !user.is_admin) {

    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;