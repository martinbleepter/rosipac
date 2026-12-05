import { useState } from 'react';
import { supabase } from '../supabase';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [mode, setMode] = useState('login');
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) alert(error.message);
      else {
        await supabase.from('profiles').insert({
          id: data.user.id,
          username,
          avatar_url: null
        });
        navigate('/');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert(error.message);
      else navigate('/');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6">
      <img src="/logo.png" alt="ROSIPAC" className="w-24 mb-6 rounded-2xl" />
      <h1 className="text-2xl font-semibold mb-6">
        {mode === 'login' ? 'Login' : 'Create Account'}
      </h1>
      <form onSubmit={handle} className="w-full max-w-sm space-y-4">
        {mode === 'signup' && (
          <input
            className="w-full p-3 rounded-xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
        )}
        <input
          className="w-full p-3 rounded-xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none"
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className="w-full p-3 rounded-xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none"
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-brand text-white font-medium hover:opacity-90 transition"
        >
          {mode === 'login' ? 'Sign In' : 'Sign Up'}
        </button>
      </form>
      <button
        className="mt-4 text-sm text-brand underline"
        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
      >
        {mode === 'login' ? 'Create an account' : 'Already have an account?'}
      </button>
    </div>
  );
            }
