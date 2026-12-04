import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import AuthPage from './pages/AuthPage';
import InventoryList from './pages/InventoryList';
import ItemDetail from './pages/ItemDetail';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';
import Layout from './components/Layout';

export default function App() {
  const [session, setSession] = useState(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={!session ? <AuthPage /> : <Navigate to="/" />} />
        {session && (
          <>
            <Route path="/" element={<InventoryList />} />
            <Route path="/item/:id" element={<ItemDetail />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </>
        )}
        <Route path="*" element={<Navigate to={session ? '/' : '/auth'} />} />
      </Routes>
    </BrowserRouter>
  );
}
