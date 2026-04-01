import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@context/AuthContext';
import { WorkspaceProvider } from '@context/WorkspaceContext';
import { Login, Register, LandingPage, HubPage, ExplorerPage,FlashCardPage,NotFound } from '@pages';
import ProgressPage from '@progress/Progress';
import Navbar from './components/NavBar';
import PolicyVault from './components/PolicyVault';
import Footer from './components/Footer';
import LoadingScreen from './components/LoadingScreen';
import AdminDashboard from '@admin/AdminDashboard';
import AdminRoute from '@admin/components/AdminRoute';
import 'katex/dist/katex.min.css';

export default function App() {
  const { user, loading: authLoading,loading } = useAuth();

  if (authLoading) return <LoadingScreen></LoadingScreen>;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col">
      
      <main className="flex-grow flex flex-col">
        <Routes>
          <Route path="/" element={<><Navbar user={user} /><LandingPage /></>} />
          <Route path="/privacy" element={<><Navbar user={user} /><PolicyVault /></>} />
          <Route path="/login" element={<><Login /></>} />
          <Route path="/register" element={<><Register /></>} />
          <Route 
            path="/admin" 
            element={
              <AdminRoute user={user} loading={loading}>
                <AdminDashboard />
              </AdminRoute>
            } 
          />
          
          <Route 
            path="/:wsKey/*" 
            element={
              user ? (
                <WorkspaceProvider>
                  <Navbar user={user} />
                  <Routes>
                    <Route path="hub" element={<HubPage />} />
                    <Route path="progress" element={<ProgressPage />} />
                    <Route path="explorer" element={<ExplorerPage />} />
                    <Route path="explorer/:groupId" element={<ExplorerPage />} />
                    <Route path="flashcards" element={<FlashCardPage />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </WorkspaceProvider>
              ) : <Navigate to="/login" />
            } 
          />

          <Route path="/hub" element={
            user ? (
              <WorkspaceProvider>
                <div className="flex h-screen items-center justify-center font-black uppercase text-xs tracking-widest text-slate-500">
                  Redirecting to Sector...
                </div>
              </WorkspaceProvider>
            ) : <Navigate to="/login" />
          } />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}