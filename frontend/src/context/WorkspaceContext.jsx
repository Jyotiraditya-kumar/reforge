import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { workspaceAPI } from '@services/api';

const WorkspaceContext = createContext(null);

const VAULT_COLORS = {
  indigo: '#6366f1',
  violet: '#a855f7',
  purple: '#a855f7',
  emerald: '#10b981',
  rose: '#f43f5e',
  amber: '#f59e0b',
  slate: '#64748b'
};

export const WorkspaceProvider = ({ children }) => {
    const { wsKey } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    

    const isMounted = useRef(true);

    const [workspaces, setWorkspaces] = useState([]); 
    const [workspace, setWorkspace] = useState(null);
    const [hierarchy, setHierarchy] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const updateThemeVariables = useCallback((colorName) => {
        const hex = VAULT_COLORS[colorName] || colorName || VAULT_COLORS.indigo;
        const root = document.documentElement;
        root.style.setProperty('--theme-primary', hex);
        
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        root.style.setProperty('--theme-primary-rgb', `${r}, ${g}, ${b}`);
    }, []);

    const refreshWorkspaces = useCallback(async () => {
        try {
            const res = await workspaceAPI.getAll();
            if (isMounted.current) setWorkspaces(res.data);
            return res.data;
        } catch (err) {
            console.error("Vault Error: Failed to fetch sectors", err);
            return [];
        }
    }, []);

    const loadWorkspaceData = useCallback(async (targetId) => {
        if (!isMounted.current) return;
        setLoading(true);
        setError(null);
        
        try {
            const [wsRes, hRes] = await Promise.all([
                workspaceAPI.getDetails(targetId),
                workspaceAPI.getHierarchy(targetId)
            ]);

            if (isMounted.current) {
                setWorkspace(wsRes.data);
                setHierarchy(hRes.data);
                updateThemeVariables(wsRes.data.config?.color);
                document.title = `Vault | ${wsRes.data.name}`;
            }
        } catch (err) {
            if (isMounted.current) setError("Failed to sync sector data");
        } finally {
            if (isMounted.current) setLoading(false);
        }
    }, [updateThemeVariables]);


    useEffect(() => {
        isMounted.current = true;

        const sync = async () => {

            const publicPaths = ['/', '/login', '/register', '/privacy'];
            if (publicPaths.includes(location.pathname)) {
                if (isMounted.current) setLoading(false);
                return;
            }

            const list = await refreshWorkspaces();
            if (!isMounted.current) return;


            if (wsKey) {
                const target = list.find(w => w.key === wsKey);
                if (target) {

                    if (workspace?.key !== wsKey) {
                        await loadWorkspaceData(target.id);
                    } else {
                        setLoading(false);
                    }
                } else {

                    const saved = localStorage.getItem('active_workspace_key');
                    const fallback = list.find(w => w.key === saved) || list[0];
                    if (fallback) navigate(`/${fallback.key}/hub`, { replace: true });
                }
            } 

            else if (location.pathname === '/hub' && list.length > 0) {
                const saved = localStorage.getItem('active_workspace_key');
                const fallback = list.find(w => w.key === saved) || list[0];
                navigate(`/${fallback.key}/hub`, { replace: true });
            } else {
                if (isMounted.current) setLoading(false);
            }
        };

        sync();

        return () => { isMounted.current = false; };
    }, [wsKey, location.pathname, navigate, refreshWorkspaces, loadWorkspaceData]);

    const switchWorkspace = useCallback((wsId) => {
        const target = workspaces.find(ws => ws.id === wsId);
        if (target) {
            localStorage.setItem('active_workspace_key', target.key);

            const pathParts = location.pathname.split('/').filter(Boolean);
            const currentView = pathParts.length >= 2 ? pathParts[1] : 'hub';
            
            navigate(`/${target.key}/${currentView}`);
        }
    }, [workspaces, navigate, location.pathname]);

    const value = {
        workspaces,
        workspace,
        hierarchy,
        loading,
        error,
        refreshWorkspaces,
        switchWorkspace,
        config: workspace?.config || {}
    };

    return (
        <WorkspaceContext.Provider value={value}>
            {children}
        </WorkspaceContext.Provider>
    );
};


export const useWorkspace = () => {
    const context = useContext(WorkspaceContext);
    return context; 
};