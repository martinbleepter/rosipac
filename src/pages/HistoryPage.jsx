import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import MaskReveal from '../components/MaskReveal';

export default function HistoryPage() {
  const [logs, setLogs] = useState([]);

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

  return (
    <MaskReveal>
      <div className="p-4 pb-20">
        <h1 className="text-2xl font-bold mb-4">Activity History</h1>
        <div className="space-y-3">
          {logs.map(log => (
            <div
              key={log.id}
              className="p-4 bg-white rounded-2xl shadow-sm"
            >
              <p className="text-sm">
                <strong className="font-display">{log.user.username}</strong> {log.action}{' '}
                <strong>{log.item?.name}</strong>
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(log.created_at).toLocaleString()}
              </p>
            </div>
          ))}
          {logs.length === 0 && (
            <p className="text-center text-gray-400 mt-10">No activity yet.</p>
          )}
        </div>
      </div>
    </MaskReveal>
  );
}
