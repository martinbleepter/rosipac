import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import MaskReveal from '../components/MaskReveal';
import TextMask from '../components/TextMask';

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [voiceFile, setVoiceFile] = useState(null);
  const [voicePreview, setVoicePreview] = useState(null);
  
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const [showImagePicker, setShowImagePicker] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const timerRef = useRef(null);

  const [permissions, setPermissions] = useState([]);
  const [shareUsername, setShareUsername] = useState('');
  const [shareCanEdit, setShareCanEdit] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [saving, setSaving] = useState(false);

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
      setQuantity(data.quantity.toString());
    }
  }

  async function uploadFile(bucket, file, defaultExt = '') {
    if (!file) return null;
    const ext = file.name ? file.name.split('.').pop() : defaultExt;
    const path = `${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;
    
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) throw new Error("Storage upload failed: " + error.message);
    
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async function save() {
    if (!name.trim()) return alert("Please enter a product name.");
    setSaving(true);
    
    try {
      const imageUrl = imageFile ? await uploadFile('rosipac-assets', imageFile) : item?.image_url;
      const voiceUrl = voiceFile ? await uploadFile('rosipac-assets', voiceFile, 'webm') : item?.voice_url;

      if (id === 'new') {
        const { data, error } = await supabase.from('inventory_items').insert({
          owner_id: (await supabase.auth.getUser()).data.user.id,
          name: name.trim(),
          quantity: parseInt(quantity) || 0,
          image_url: imageUrl,
          voice_url: voiceUrl,
          added_by: (await supabase.auth.getUser()).data.user.id,
        }).select().single();
        
        if (error) throw new Error("Database save failed: " + error.message);
        navigate(`/item/${data.id}`);
      } else {
        const { error } = await supabase.from('inventory_items').update({
          name: name.trim(),
          quantity: parseInt(quantity) || 0,
          image_url: imageUrl,
          voice_url: voiceUrl,
          edited_by: (await supabase.auth.getUser()).data.user.id,
        }).eq('id', id);
        
        if (error) throw new Error("Database update failed: " + error.message);
        setEditing(false);
        fetchItem();
      }
    } catch (err) {
      alert(err.message);
    }
    
    setSaving(false);
  }

  async function remove() {
    if (!confirm('Delete this item?')) return;
    const { error } = await supabase.from('inventory_items').delete().eq('id', id);
    if (error) alert(error.message);
    else navigate('/');
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], 'voice_note.webm', { type: 'audio/webm' });
        setVoiceFile(file);
        setVoicePreview(URL.createObjectURL(blob));
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordTime(0);
      setVoiceFile(null);
      setVoicePreview(null);
      
      timerRef.current = setInterval(() => {
        setRecordTime(prev => {
          if (prev >= 179) {
            recorder.stop();
            setIsRecording(false);
            clearInterval(timerRef.current);
            return 180;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      alert('Microphone access denied or not available.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    clearInterval(timerRef.current);
    setIsRecording(false);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setShowImagePicker(false);
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  async function grantPermission() {
    if (!shareUsername.trim()) return;
    const { data: profile, error: profileErr } = await supabase.from('profiles').select('id').eq('username', shareUsername.trim()).single();
    
    if (profileErr || !profile) return alert('User not found');
    
    const { error } = await supabase.from('item_permissions').insert({
      item_id: id, user_id: profile.id, can_edit: shareCanEdit, granted_by: currentUser.id,
    });
    if (error) return alert("Grant failed: " + error.message);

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

  if (!item && id !== 'new') return <p className="p-6 text-center text-ink/50">Loading...</p>;

  return (
    <MaskReveal>
      <div className="px-5 pt-6 pb-4 min-h-screen">
        <button onClick={() => navigate(-1)} className="mb-6 text-brand font-medium text-sm flex items-center gap-1">
          ← Back
        </button>

        {id === 'new' || editing ? (
          <div className="flex flex-col gap-5 bg-white p-6 rounded-3xl shadow-sm">
            <div className="mb-2">
               <TextMask text={id === 'new' ? 'Add Item' : 'Edit Item'} className="text-xl font-bold text-ink" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-ink/60 font-medium ml-1">Product Name</label>
              <input
                className="w-full px-4 py-3.5 rounded-xl bg-paper shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
                placeholder="e.g. Wireless Headphones" 
                value={name} 
                onChange={e => setName(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-ink/60 font-medium ml-1">Quantity</label>
              <input
                className="w-full px-4 py-3.5 rounded-xl bg-paper shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
                type="number" 
                placeholder="0" 
                value={quantity} 
                onChange={e => setQuantity(e.target.value)}
              />
            </div>
            
            <div className="flex flex-col gap-1.5 mt-2">
              <label className="text-xs text-ink/60 font-medium ml-1">Product Image</label>
              {imagePreview ? (
                <div className="relative w-full h-40 rounded-xl overflow-hidden shadow-sm">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button onClick={() => {setImageFile(null); setImagePreview(null);}} className="absolute top-2 right-2 bg-white/80 p-1.5 rounded-full text-xs font-bold text-red-500">X</button>
                </div>
              ) : (
                <button onClick={() => setShowImagePicker(true)} className="w-full py-4 rounded-xl bg-paper border border-ink/5 text-sm text-ink/70 font-medium flex items-center justify-center gap-2">
                  📷 Add Photo (Camera or Gallery)
                </button>
              )}
            </div>

            <div className="flex flex-col gap-1.5 mt-2">
              <label className="text-xs text-ink/60 font-medium ml-1">Voice Note (Max 3 mins)</label>
              
              {voicePreview ? (
                <div className="flex flex-col gap-2 p-3 bg-paper rounded-xl">
                  <audio src={voicePreview} controls className="w-full h-10" />
                  <button onClick={() => {setVoiceFile(null); setVoicePreview(null);}} className="text-xs text-red-500 font-medium self-end">Delete Recording</button>
                </div>
              ) : !isRecording ? (
                 <button onClick={startRecording} className="w-full py-4 rounded-xl bg-red-50 text-red-600 font-medium text-sm flex justify-center items-center gap-2">
                   🎤 Start Recording
                 </button>
              ) : (
                <button onClick={stopRecording} className="w-full py-4 rounded-xl bg-red-500 text-white font-medium text-sm flex justify-center items-center gap-2 animate-pulse shadow-md">
                   ⏹ Stop Recording ({formatTime(recordTime)})
                </button>
              )}
            </div>

            <button disabled={saving} onClick={save} className="w-full py-4 mt-4 rounded-xl bg-brand text-white font-medium shadow-md disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Item'}
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {item.image_url && (
              <img src={item.image_url} alt={item.name} className="w-full h-64 object-cover rounded-3xl shadow-sm" />
            )}
            
            <div>
              <TextMask text={item.name} className="text-2xl font-bold text-ink" />
              <TextMask text={`Quantity: ${item.quantity}`} className="text-lg text-ink/80 mt-1" delay={100} />
            </div>
            
            {item.voice_url && (
              <div className="flex flex-col gap-2">
                <span className="text-xs text-ink/50 font-medium ml-1">Voice Note</span>
                <audio controls src={item.voice_url} className="w-full h-10" />
              </div>
            )}
            
            <div className="text-sm text-ink/50 font-display bg-white/50 px-4 py-3 rounded-xl">
              Added by {item.owner.username} <br/>
              <span className="text-xs opacity-70">{new Date(item.created_at).toLocaleString()}</span>
            </div>
            
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setEditing(true); setImagePreview(item.image_url); setVoicePreview(item.voice_url); }} className="flex-1 py-3.5 rounded-xl bg-brand text-white font-medium shadow-md">
                Edit
              </button>
              <button onClick={remove} className="flex-1 py-3.5 rounded-xl bg-red-500 text-white font-medium shadow-md">
                Delete
              </button>
            </div>
          </div>
        )}

        {id !== 'new' && item?.owner_id === currentUser?.id && !editing && (
          <div className="mt-8 p-5 bg-white rounded-3xl shadow-sm">
            <h2 className="font-semibold text-sm mb-4">Share with others</h2>
            <div className="flex gap-2 mb-4 items-center">
              <input
                className="flex-1 px-3 py-2.5 rounded-xl bg-paper text-sm focus:ring-2 focus:ring-brand outline-none border-0 shadow-sm"
                placeholder="Username" value={shareUsername} onChange={e => setShareUsername(e.target.value)}
              />
              <label className="flex items-center text-xs text-ink/70 gap-1 shrink-0">
                <input type="checkbox" checked={shareCanEdit} onChange={e => setShareCanEdit(e.target.checked)} className="rounded text-brand focus:ring-brand" />
                Edit
              </label>
              <button onClick={grantPermission} className="px-4 py-2.5 rounded-xl bg-ink text-white text-xs font-medium shrink-0 shadow-sm">
                Grant
              </button>
            </div>
            <ul className="flex flex-col gap-3">
              {permissions.map(p => (
                <li key={p.id} className="flex justify-between items-center text-sm border-t border-paper pt-3">
                  <span className="font-display text-ink">{p.user.username}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] uppercase tracking-wide text-ink/40 bg-paper px-2 py-1 rounded-md">
                      {p.can_edit ? 'Can Edit' : 'View Only'}
                    </span>
                    <button onClick={() => revokePermission(p.id)} className="text-xs text-red-500 font-medium">
                      Revoke
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <input type="file" accept="image/*" capture="environment" ref={cameraRef} className="hidden" onChange={handleImageChange} />
      <input type="file" accept="image/*" ref={galleryRef} className="hidden" onChange={handleImageChange} />

      {showImagePicker && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 backdrop-blur-sm" onClick={() => setShowImagePicker(false)}>
          <div className="w-full bg-white rounded-t-3xl p-6 pb-12 flex flex-col gap-3 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h3 className="text-center font-medium text-ink mb-2">Add Product Image</h3>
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
    </MaskReveal>
  );
      }
