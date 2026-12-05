import { useEffect, useState, useRef } from 'react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [username, setUsername] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const [showImagePicker, setShowImagePicker] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    
    const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    
    if (data) {
      setProfile(data);
      setUsername(data.username || user.email?.split('@')[0] || 'User');
      setPreviewUrl(data.avatar_url);
    } else {
      // Fallback if profile row was missed during signup
      const defaultName = user.email?.split('@')[0] || 'User';
      setProfile({ id: user.id, username: defaultName });
      setUsername(defaultName);
    }
    setLoading(false);
  }

  async function save() {
    let avatarUrl = profile.avatar_url || previewUrl;
    
    if (avatarFile) {
      const path = `${Date.now()}_${avatarFile.name}`;
      const { error: uploadError } = await supabase.storage.from('rosipac-assets').upload(path, avatarFile);
      if (uploadError) return alert("Upload failed: " + uploadError.message);
      
      const { data } = supabase.storage.from('rosipac-assets').getPublicUrl(path);
      avatarUrl = data.publicUrl;
    }

    const { error } = await supabase.from('profiles').upsert({ 
      id: profile.id, 
      username, 
      avatar_url: avatarUrl 
    });

    if (error) {
      alert("Save failed: " + error.message);
    } else {
      alert("Profile updated!");
      setPreviewUrl(avatarUrl);
      fetchProfile();
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setShowImagePicker(false);
    }
  };

  async function logout() {
    await supabase.auth.signOut();
    navigate('/auth');
  }

  if (loading) return <p className="p-6 text-center text-ink/50">Loading...</p>;

  return (
    <div className="px-5 pt-8 pb-4">
      <div className="flex flex-col items-center gap-4 mb-10">
        <div className="relative">
          {previewUrl ? (
            <img src={previewUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover shadow-md border-4 border-white" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-brand text-white flex items-center justify-center text-3xl font-bold shadow-md border-4 border-white">
              {username.charAt(0).toUpperCase()}
            </div>
          )}
          <button onClick={() => setShowImagePicker(true)} className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-lg text-brand">
            ✏️
          </button>
        </div>
        <h1 className="text-2xl font-display font-semibold">{username}</h1>
      </div>
      
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
           <label className="text-xs text-ink/60 font-medium ml-1">Update Username</label>
           <input
            className="w-full px-5 py-4 rounded-2xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </div>

        <button onClick={save} className="w-full py-4 mt-2 rounded-2xl bg-brand text-white font-medium shadow-md">
          Save Changes
        </button>
        
        <div className="h-px w-full bg-ink/5 my-2"></div>
        
        <button onClick={logout} className="w-full py-4 rounded-2xl bg-red-50 text-red-600 font-medium">
          Log Out
        </button>
      </div>

      <input type="file" accept="image/*" capture="user" ref={cameraRef} className="hidden" onChange={handleFileChange} />
      <input type="file" accept="image/*" ref={galleryRef} className="hidden" onChange={handleFileChange} />

      {showImagePicker && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm" onClick={() => setShowImagePicker(false)}>
          <div className="w-full bg-white rounded-t-3xl p-6 pb-12 flex flex-col gap-3 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h3 className="text-center font-medium text-ink mb-2">Change Profile Picture</h3>
            <button onClick={() => cameraRef.current.click()} className="w-full py-4 rounded-xl bg-brand text-white font-medium shadow-md">
              Take Photo (Camera)
            </button>
            <button onClick={() => galleryRef.current.click()} className="w-full py-4 rounded-xl bg-paper text-ink font-medium">
              Choose from Gallery
            </button>
            <button onClick={() => setShowImagePicker(false)} className="w-full py-3 mt-2 text-ink/50 font-medium text-sm">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
            }
