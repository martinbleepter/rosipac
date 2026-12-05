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
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12">
      {/* Constrained logo size so it doesn't overflow */}
      <img 
        src="/logo.png" 
        alt="ROSIPAC" 
        className="w-full max-w-[120px] h-auto object-contain mb-10 rounded-2xl" 
      />
      
      <h1 className="text-2xl font-semibold mb-8 text-ink">
        {mode === 'login' ? 'Welcome Back' : 'Create Account'}
      </h1>

      <form onSubmit={handle} className="w-full max-w-sm flex flex-col gap-4">
        {mode === 'signup' && (
          <input
            className="w-full px-5 py-4 rounded-2xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
        )}
        <input
          className="w-full px-5 py-4 rounded-2xl bg-white shadow-sm border-0 focus:ring-2 focus:ring-brand outline-none text-sm"
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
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
        
        <button
          type="submit"
          className="w-full py-4 mt-2 rounded-2xl bg-brand text-white font-medium hover:opacity-90 transition text-sm shadow-md"
        >
          {mode === 'login' ? 'Sign In' : 'Sign Up'}
        </button>
      </form>

      <button
        className="mt-8 text-sm text-brand font-medium"
        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
      >
        {mode === 'login' ? 'Create an account' : 'Already have an account?'}
      </button>
    </div>
  );
            }
