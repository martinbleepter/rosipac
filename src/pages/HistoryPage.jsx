import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import MaskReveal from '../components/MaskReveal';

export default function HistoryPage() {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLogs();
  }, []);

  async function fetchLogs() {
    const { data, error } = await supabase
      .from('activity_logs')
      .select('*, user:profiles!activity_logs_user_id_fkey(username, avatar_url), item:inventory_items!activity_logs_item_id_fkey(name)')
      .order('created_at', { ascending: false });
    if (!error) setLogs(data);
  }

  const filteredLogs = logs.filter(log => {
    const term = search.toLowerCase();
    return (
      log.user.username.toLowerCase().includes(term) ||
      (log.item?.name || '').toLowerCase().includes(term) ||
      log.action.toLowerCase().includes(term)
    );
  });

  return (
    <MaskReveal>
      <div className="px-5 pt-8 pb-4">
        <h1 className="text-2xl font-bold mb-6">Activity History</h1>
        
        <input
          className="w-full px-4 py-3 mb-6 rounded-xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
          placeholder="Search by item, user, or action..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="flex flex-col gap-4">
          {filteredLogs.map(log => (
            <div key={log.id} className="p-5 bg-white rounded-2xl shadow-sm flex flex-col gap-2">
              <p className="text-sm text-ink/80">
                <strong className="font-display text-ink">{log.user.username}</strong> {log.action}{' '}
                <strong className="text-ink">{log.item?.name}</strong>
              </p>
              <p className="text-xs text-ink/40">
                {new Date(log.created_at).toLocaleString()}
              </p>
            </div>
          ))}
          {filteredLogs.length === 0 && (
            <p className="text-center text-ink/40 mt-10">No matching activity found.</p>
          )}
        </div>
      </div>
    </MaskReveal>
  );
}
