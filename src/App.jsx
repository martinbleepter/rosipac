import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import Layout from './components/Layout';
import Onboarding from './components/Onboarding';
import AuthPage from './pages/AuthPage';
import InventoryList from './pages/InventoryList';
import ItemDetail from './pages/ItemDetail';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  const [session, setSession] = useState(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      {session && <Onboarding userId={session.user.id} />}
      <Routes>
        <Route path="/auth" element={!session ? <AuthPage /> : <Navigate to="/" />} />
        {session && (
          <>
            <Route path="/" element={<Layout><InventoryList /></Layout>} />
            <Route path="/item/:id" element={<Layout><ItemDetail /></Layout>} />
            <Route path="/history" element={<Layout><HistoryPage /></Layout>} />
            <Route path="/profile" element={<Layout><ProfilePage /></Layout>} />
          </>
        )}
        <Route path="*" element={<Navigate to={session ? '/' : '/auth'} />} />
      </Routes>
    </BrowserRouter>
  );
}
