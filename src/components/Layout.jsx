import { Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '../supabase';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let channel;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      channel = supabase
        .channel('user-notifications')
        .on('postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
          (payload) => {
            setToast(payload.new);
            setTimeout(() => setToast(null), 4000);
          })
        .subscribe();
    })();
    return () => { if (channel) supabase.removeChannel(channel); };
  }, []);

  const navItems = [
    { to: '/', label: 'Inventory' },
    { to: '/history', label: 'History' },
    { to: '/profile', label: 'Profile' },
  ];

  return (
    <div className="min-h-screen pb-28 bg-transparent text-ink">
      {children}

      {toast && (
        <div className="fixed top-4 inset-x-4 z-50 glass-toast text-white p-4 rounded-2xl animate-fade-up">
          <p className="font-medium text-sm">{toast.title}</p>
          <p className="text-xs opacity-90 mt-0.5">{toast.body}</p>
        </div>
      )}

      <nav className="fixed bottom-0 inset-x-0 z-40 glass-nav flex justify-around py-3 rounded-t-2xl">
        {navItems.map(n => (
          <Link
            key={n.to}
            to={n.to}
            className={`text-sm font-medium px-3 py-1 rounded-xl transition-colors ${
              pathname === n.to ? 'text-brand' : 'text-ink/60'
            }`}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
