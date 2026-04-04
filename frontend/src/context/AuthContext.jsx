import { createContext, useState, useContext, useEffect } from 'react';
import { checkLogin, loginUser, logoutUser } from '../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    async function fetchUser() {
      setLoading(true);
      try {
        const userData = await checkLogin();
        setUser(userData);




        const authPaths = ['/login', '/register'];
        if (userData && authPaths.includes(location.pathname)) {
          const savedKey = localStorage.getItem('active_workspace_key');
          navigate(savedKey ? `/${savedKey}/hub` : '/hub', { replace: true });
        }
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [navigate, location.pathname]);

  const login = async (username, password) => {
    try {
      const response = await loginUser({ 
        username: (username.trim().toLowerCase()), 
        password 
      });
      const userData = response.data;
      
      setUser(userData);
      
      const savedKey = localStorage.getItem('active_workspace_key');
      navigate(savedKey ? `/${savedKey}/hub` : '/hub', { replace: true });
      
      return userData;
    } catch (error) {
      setUser(null);
      console.error("Login failed:", error);
      return null;
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
      navigate('/', { replace: true }); 
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);