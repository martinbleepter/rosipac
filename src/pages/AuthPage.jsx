import { useState } from 'react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';
import TextMask from '../components/TextMask';

export default function AuthPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState('login');
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    const dummyEmail = `${username.trim().toLowerCase()}@rosipac.app`;

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email: dummyEmail, password });
      if (error) return alert(error.message);
      
      await supabase.from('profiles').insert({
        id: data.user.id,
        username: username.trim(),
        avatar_url: null
      });
      navigate('/');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: dummyEmail, password });
      if (error) return alert("Invalid username or password");
      navigate('/');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12">
      <img src="/logo.png" alt="ROSIPAC" className="w-full max-w-[120px] h-auto object-contain mb-10 rounded-2xl" />
      
      <div className="mb-8 text-center">
        <TextMask text={mode === 'login' ? 'Welcome Back' : 'Create Account'} className="text-2xl font-semibold text-ink" />
      </div>

      <form onSubmit={handle} className="w-full max-w-sm flex flex-col gap-4">
        <input
          className="w-full px-5 py-4 rounded-2xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          required
        />
        <input
          className="w-full px-5 py-4 rounded-2xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="w-full py-4 mt-2 rounded-2xl bg-brand text-white font-medium hover:opacity-90 transition text-sm shadow-md">
          {mode === 'login' ? 'Sign In' : 'Sign Up'}
        </button>
      </form>

      <button className="mt-8 text-sm text-brand font-medium" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
        {mode === 'login' ? 'Create an account' : 'Already have an account?'}
      </button>
    </div>
  );
}
