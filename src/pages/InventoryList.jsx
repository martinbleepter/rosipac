import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { Link } from 'react-router-dom';
import MaskReveal from '../components/MaskReveal';

export default function InventoryList() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetchItems();
    const channel = supabase
      .channel('inventory-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory_items' }, fetchItems)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function fetchItems() {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*, owner:profiles!inventory_items_owner_id_fkey(username)')
      .order('created_at', { ascending: false });
    if (!error) setItems(data);
  }

  return (
    <div className="px-5 pt-8 pb-4">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Inventory</h1>
      </header>

      <div className="flex flex-col gap-4">
        {items.map(item => (
          <MaskReveal key={item.id}>
            <Link
              to={`/item/${item.id}`}
              className="block p-4 bg-white rounded-2xl shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center gap-4">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-base truncate">{item.name}</p>
                  <p className="text-sm text-ink/60 mt-0.5">Qty: {item.quantity}</p>
                  <p className="text-xs text-ink/40 font-display mt-1 truncate">
                    by {item.owner.username}
                  </p>
                </div>
              </div>
            </Link>
          </MaskReveal>
        ))}
        {items.length === 0 && (
          <div className="text-center py-12">
            <p className="text-ink/40">No items yet.</p>
            <p className="text-sm text-ink/30 mt-1">Tap + to add your first item.</p>
          </div>
        )}
      </div>

      <Link
        to="/item/new"
        className="fixed bottom-[max(6rem,calc(env(safe-area-inset-bottom)+5rem))] right-6 z-30 w-14 h-14 rounded-full bg-brand text-white flex items-center justify-center shadow-lg text-3xl font-light pb-1"
      >
        +
      </Link>
    </div>
  );
}
