import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import MaskReveal from '../components/MaskReveal';

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [imageFile, setImageFile] = useState(null);
  const [voiceFile, setVoiceFile] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [shareUsername, setShareUsername] = useState('');
  const [shareCanEdit, setShareCanEdit] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (id === 'new') return;
    fetchItem();
  }, [id]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
      if (id !== 'new') {
        const { data } = await supabase
          .from('item_permissions')
          .select('id, can_edit, user:profiles!item_permissions_user_id_fkey(username), user_id')
          .eq('item_id', id);
        setPermissions(data || []);
      }
    })();
  }, [id]);

  async function fetchItem() {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('*, owner:profiles!inventory_items_owner_id_fkey(username, avatar_url)')
      .eq('id', id)
      .single();
    if (!error) {
      setItem(data);
      setName(data.name);
      setQuantity(data.quantity);
    }
  }

  async function uploadFile(bucket, file) {
    if (!file) return null;
    const path = `${Date.now()}_${file.name}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async function save() {
    const imageUrl = imageFile ? await uploadFile('rosipac-assets', imageFile) : item?.image_url;
    const voiceUrl = voiceFile ? await uploadFile('rosipac-assets', voiceFile) : item?.voice_url;

    if (id === 'new') {
      const { data, error } = await supabase.from('inventory_items').insert({
        owner_id: (await supabase.auth.getUser()).data.user.id,
        name,
        quantity,
        image_url: imageUrl,
        voice_url: voiceUrl,
        added_by: (await supabase.auth.getUser()).data.user.id,
      }).select().single();
      if (!error) navigate(`/item/${data.id}`);
    } else {
      await supabase.from('inventory_items').update({
        name,
        quantity,
        image_url: imageUrl,
        voice_url: voiceUrl,
        edited_by: (await supabase.auth.getUser()).data.user.id,
      }).eq('id', id);
      setEditing(false);
      fetchItem();
    }
  }

  async function remove() {
    if (!confirm('Delete this item?')) return;
    await supabase.from('inventory_items').delete().eq('id', id);
    navigate('/');
  }

  async function grantPermission() {
    if (!shareUsername.trim()) return;
    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', shareUsername.trim())
      .single();
    if (!profile) return alert('User not found');
    await supabase.from('item_permissions').insert({
      item_id: id,
      user_id: profile.id,
      can_edit: shareCanEdit,
      granted_by: currentUser.id,
    });
    setShareUsername('');
    const { data } = await supabase
      .from('item_permissions')
      .select('id, can_edit, user:profiles!item_permissions_user_id_fkey(username), user_id')
      .eq('item_id', id);
    setPermissions(data || []);
  }

  async function revokePermission(permId) {
    await supabase.from('item_permissions').delete().eq('id', permId);
    setPermissions(permissions.filter(p => p.id !== permId));
  }

  if (!item && id !== 'new') return <p className="p-4">Loading...</p>;

  return (
    <MaskReveal>
      <div className="p-4">
        <button onClick={() => navigate(-1)} className="mb-4 text-brand">
          ← Back
        </button>

        {id === 'new' || editing ? (
          <div className="space-y-4">
            <input
              className="w-full p-3 rounded-xl bg-white shadow-sm border-0"
              placeholder="Product name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <input
              className="w-full p-3 rounded-xl bg-white shadow-sm border-0"
              type="number"
              placeholder="Quantity"
              value={quantity}
              onChange={e => setQuantity(+e.target.value)}
            />
            <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} />
            <input type="file" accept="audio/*" onChange={e => setVoiceFile(e.target.files[0])} />
            <button
              onClick={save}
              className="w-full py-3 rounded-xl bg-brand text-white font-medium"
            >
              Save
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {item.image_url && (
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full h-56 object-cover rounded-2xl"
              />
            )}
            <h1 className="text-2xl font-bold">{item.name}</h1>
            <p className="text-lg">Quantity: {item.quantity}</p>
            {item.voice_url && (
              <audio controls src={item.voice_url} className="w-full mt-2" />
            )}
            <div className="text-sm text-gray-500 font-display">
              Added by {item.owner.username} · {new Date(item.created_at).toLocaleString()}
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setEditing(true)}
                className="flex-1 py-2 rounded-xl bg-brand text-white"
              >
                Edit
              </button>
              <button
                onClick={remove}
                className="flex-1 py-2 rounded-xl bg-red-500 text-white"
              >
                Delete
              </button>
            </div>
          </div>
        )}

        {id !== 'new' && item?.owner_id === currentUser?.id && (
          <div className="mt-8 p-4 bg-white rounded-2xl">
            <h2 className="font-medium mb-3">Share with others</h2>
            <div className="flex gap-2 mb-3">
              <input
                className="flex-1 p-2 rounded-xl bg-paper shadow-sm border-0 text-sm"
                placeholder="Username"
                value={shareUsername}
                onChange={e => setShareUsername(e.target.value)}
              />
              <label className="flex items-center text-xs gap-1">
                <input
                  type="checkbox"
                  checked={shareCanEdit}
                  onChange={e => setShareCanEdit(e.target.checked)}
                />
                Edit
              </label>
              <button
                onClick={grantPermission}
                className="px-3 rounded-xl bg-brand text-white text-sm"
              >
                Grant
              </button>
            </div>
            <ul className="space-y-2">
              {permissions.map(p => (
                <li key={p.id} className="flex justify-between items-center text-sm">
                  <span className="font-display">{p.user.username}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-ink/60">
                      {p.can_edit ? 'can edit' : 'view only'}
                    </span>
                    <button
                      onClick={() => revokePermission(p.id)}
                      className="text-xs text-red-500"
                    >
                      Revoke
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </MaskReveal>
  );
  }
