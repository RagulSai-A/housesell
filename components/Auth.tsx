
import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

interface AuthProps {
  onSuccess: () => void;
}

const Auth: React.FC<AuthProps> = ({ onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('Check your email for the confirmation link!');
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden font-sans">
      {/* Immersive Blurred Mesh Background */}
      <div className="absolute inset-0 bg-[#120a1d]">
        <div className="absolute top-[-10%] left-[-5%] w-[60%] h-[60%] bg-[#401324] rounded-full blur-[120px] opacity-60"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[60%] h-[60%] bg-[#1a2b4b] rounded-full blur-[120px] opacity-60"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[40%] bg-[#3b185f] rounded-full blur-[150px] opacity-40"></div>
      </div>

      {/* Glassmorphism Card */}
      <div className="relative z-10 w-full max-w-[380px] p-8 mx-4 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[40px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500">
        
        {/* Top Avatar Placeholder */}
        <div className="flex justify-center mb-8 pt-4">
          <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center border border-white/20 shadow-inner">
            <i className="fa-solid fa-user text-white/30 text-4xl"></i>
          </div>
        </div>

        <form onSubmit={handleAuth} className="space-y-8">
          {error && (
            <div className="bg-red-500/20 text-red-200 p-3 rounded-xl text-xs font-medium border border-red-500/30 text-center animate-shake">
              {error}
            </div>
          )}

          {/* Email Input */}
          <div className="relative group">
            <div className="flex items-center border-b border-white/20 pb-2 group-focus-within:border-white/50 transition-colors">
              <i className="fa-solid fa-envelope text-white/50 mr-4 text-sm"></i>
              <input
                type="email"
                required
                className="w-full bg-transparent text-white placeholder-white/40 outline-none text-sm font-light tracking-wide"
                placeholder="Email ID"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="relative group">
            <div className="flex items-center border-b border-white/20 pb-2 group-focus-within:border-white/50 transition-colors">
              <i className="fa-solid fa-lock text-white/50 mr-4 text-sm"></i>
              <input
                type="password"
                required
                className="w-full bg-transparent text-white placeholder-white/40 outline-none text-sm font-light tracking-wide"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {/* Helper Links */}
          <div className="flex items-center justify-between text-[11px] text-white/60 font-medium">
            <label className="flex items-center cursor-pointer hover:text-white transition-colors">
              <input type="checkbox" className="mr-2 accent-indigo-500 w-3 h-3 bg-white/10 border-none rounded" />
              <span>Remember me</span>
            </label>
            <button type="button" className="hover:text-white transition-colors">
              Forgot Password?
            </button>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#2c1c63] to-[#4c2d8a] hover:from-[#3a2583] hover:to-[#5c36a8] text-white font-bold py-4 rounded-2xl shadow-xl active:scale-[0.98] transition-all flex items-center justify-center uppercase tracking-widest text-xs"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <span>{isLogin ? 'Login' : 'Sign Up'}</span>
            )}
          </button>

          {/* Toggle Mode */}
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="text-[11px] text-white/40 hover:text-white transition-colors font-medium tracking-wide"
            >
              {isLogin ? "DON'T HAVE AN ACCOUNT? REGISTER" : "ALREADY HAVE AN ACCOUNT? LOGIN"}
            </button>
          </div>
        </form>

        {/* Decorative corner light */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.3s ease-in-out; }
        
        /* Custom input focus states */
        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus {
          -webkit-text-fill-color: white;
          -webkit-box-shadow: 0 0 0px 1000px transparent inset;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>
    </div>
  );
};

export default Auth;
