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
    <div className="p-4">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <Link to="/profile" className="text-sm text-brand">Profile</Link>
      </header>

      <div className="space-y-3">
        {items.map(item => (
          <MaskReveal key={item.id}>
            <Link
              to={`/item/${item.id}`}
              className="block p-4 bg-white rounded-2xl shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-center space-x-3">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="w-14 h-14 rounded-xl object-cover"
                  />
                )}
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  <p className="text-xs text-gray-400 font-display">
                    by {item.owner.username}
                  </p>
                </div>
              </div>
            </Link>
          </MaskReveal>
        ))}
        {items.length === 0 && (
          <p className="text-center text-gray-400 mt-10">No items yet. Add one below.</p>
        )}
      </div>

      <Link
        to="/item/new"
        className="fixed bottom-24 right-6 z-30 w-14 h-14 rounded-full bg-brand text-white flex items-center justify-center shadow-lg text-2xl font-bold"
      >
        +
      </Link>
    </div>
  );
}
