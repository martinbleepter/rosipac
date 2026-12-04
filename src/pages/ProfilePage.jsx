import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [username, setUsername] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    setProfile(data);
    setUsername(data.username);
  }

  async function save() {
    let avatarUrl = profile.avatar_url;
    if (avatarFile) {
      const path = `${Date.now()}_${avatarFile.name}`;
      await supabase.storage.from('rosipac-assets').upload(path, avatarFile);
      const { data } = supabase.storage.from('rosipac-assets').getPublicUrl(path);
      avatarUrl = data.publicUrl;
    }
    await supabase.from('profiles').update({ username, avatar_url: avatarUrl }).eq('id', profile.id);
    fetchProfile();
  }

  async function enablePush() {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: import.meta.env.VITE_VAPID_PUBLIC_KEY,
    });
    const { endpoint, keys } = sub.toJSON();
    await supabase.from('push_subscriptions').upsert({
      user_id: profile.id,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
    });
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate('/auth');
  }

  if (!profile) return <p className="p-4">Loading...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-display mb-6">{username || 'Profile'}</h1>
      <div className="space-y-4">
        {profile.avatar_url && (
          <img
            src={profile.avatar_url}
            alt="Avatar"
            className="w-20 h-20 rounded-full object-cover"
          />
        )}
        <input
          className="w-full p-3 rounded-xl bg-white shadow-sm border-0"
          value={username}
          onChange={e => setUsername(e.target.value)}
        />
        <input type="file" accept="image/*" onChange={e => setAvatarFile(e.target.files[0])} />
        <button
          onClick={save}
          className="w-full py-3 rounded-xl bg-brand text-white font-medium"
        >
          Save
        </button>
        <button
          onClick={enablePush}
          className="w-full py-3 rounded-xl bg-ink text-white font-medium"
        >
          Enable Push Notifications
        </button>
        <button
          onClick={logout}
          className="w-full py-3 rounded-xl bg-red-500 text-white font-medium"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
