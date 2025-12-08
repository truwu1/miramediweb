import React, { useState } from 'react';
import { supabase } from '../src/integrations/supabase/client'; // Corrected import path
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { Lock, Loader2, Info } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message || 'Credenciales incorrectas. Inténtalo de nuevo.');
      setLoading(false);
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <div className="mb-8">
        <Logo className="h-12" />
      </div>
      
      <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
            <h1 className="font-display font-bold text-2xl text-white">Acceso Administrativo</h1>
            <p className="text-gray-500 text-sm mt-2">Introduce tus credenciales de Mira Media</p>
        </div>

        {/* Demo Mode Hint - REMOVED */}
        {/* <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-lg mb-6 flex items-start gap-3">
            <Info className="text-blue-400 shrink-0 mt-0.5" size={18} />
            <div className="text-xs text-blue-200 text-left">
                <p className="font-bold mb-1">Modo Demo Activo</p>
                <p>Base de datos no conectada. Usa estas credenciales:</p>
                <ul className="mt-2 list-disc pl-4 opacity-80">
                    <li>Email: <strong>admin@miramedia.com</strong></li>
                    <li>Pass: <strong>admin</strong></li>
                </ul>
            </div>
        </div> */}

        {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded mb-6 text-sm text-center">
                {error}
            </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:border-mira-red outline-none transition-colors"
              required 
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-gray-400">Contraseña</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black border border-white/10 rounded-lg p-3 text-white focus:border-mira-red outline-none transition-colors"
              required 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-white hover:bg-gray-200 text-black font-bold py-4 rounded-lg uppercase tracking-widest transition-colors flex justify-center items-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" /> : <><Lock size={18} /> Entrar al CMS</>}
          </button>
        </form>
      </div>
    </div>
  );
};