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
    { to: '/', label: 'Inventory', id: 'nav-inventory' },
    { to: '/history', label: 'History', id: 'nav-history' },
    { to: '/profile', label: 'Profile', id: 'nav-profile' },
  ];

  return (
    <div className="min-h-screen pb-32 bg-transparent text-ink">
      {children}
      {toast && (
        <div className="fixed top-6 inset-x-5 z-50 glass-toast text-white px-5 py-4 rounded-2xl animate-fade-up shadow-xl">
          <p className="font-medium text-sm">{toast.title}</p>
          <p className="text-xs opacity-90 mt-1">{toast.body}</p>
        </div>
      )}
      <nav className="fixed bottom-0 inset-x-0 z-40 glass-nav flex justify-around pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] rounded-t-3xl">
        {navItems.map(n => (
          <Link
            key={n.to}
            id={n.id}
            to={n.to}
            className={`text-sm font-medium px-5 py-2 rounded-2xl transition-colors ${
              pathname === n.to ? 'text-brand bg-brand/5' : 'text-ink/60'
            }`}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
