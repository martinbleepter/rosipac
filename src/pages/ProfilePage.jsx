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

  if (!profile) return <p className="p-6 text-center text-ink/50">Loading...</p>;

  return (
    <div className="px-5 pt-8 pb-4">
      <h1 className="text-2xl font-display mb-8">{username || 'Profile'}</h1>
      
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-5 bg-white p-5 rounded-3xl shadow-sm">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt="Avatar"
              className="w-20 h-20 rounded-full object-cover shrink-0 border-2 border-paper shadow-sm"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-paper flex items-center justify-center text-2xl shrink-0 text-brand font-bold">
              {username.charAt(0).toUpperCase()}
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <label className="text-xs text-ink/60 font-medium mb-1 block">Change Avatar</label>
            <input type="file" accept="image/*" onChange={e => setAvatarFile(e.target.files[0])} className="text-sm w-full" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
           <label className="text-xs text-ink/60 font-medium ml-1">Username</label>
           <input
            className="w-full px-5 py-4 rounded-2xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </div>

        <button
          onClick={save}
          className="w-full py-4 mt-2 rounded-2xl bg-brand text-white font-medium shadow-md"
        >
          Save Changes
        </button>
        
        <div className="h-px w-full bg-ink/5 my-2"></div>

        <button
          onClick={enablePush}
          className="w-full py-4 rounded-2xl bg-ink text-white font-medium shadow-md"
        >
          Enable Push Notifications
        </button>
        
        <button
          onClick={logout}
          className="w-full py-4 rounded-2xl bg-red-50 text-red-600 font-medium"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
