import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Heart, Lock, Mail, Loader2, Sparkles, UserCheck, ShieldCheck } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@orphanage.org');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState('SUPER_ADMIN');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to HR Backend Server (http://localhost:5000). Please start the backend server with "npm start" in the server directory.');
      } else {
        setError(err.response.data?.error || 'Invalid email or password');
      }
    } finally {
      setLoading(false);
    }
  };

  const setDemoRole = (roleKey, demoEmail, demoPass) => {
    setError('');
    setSelectedRole(roleKey);
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-tr from-brand-600 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white shadow-lg shadow-brand-600/30 mb-3">
            <Heart className="w-8 h-8 fill-white" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Orphanage HR Portal</h2>
          <p className="text-xs text-slate-500 mt-1">Centralized HR Management System • 12+ Branches</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-xs font-semibold p-3.5 rounded-xl mb-4 border border-red-200 flex items-start gap-2 leading-relaxed">
            <span className="shrink-0 font-bold">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                placeholder="name@orphanage.org"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-xl shadow-lg shadow-brand-600/30 transition-all flex items-center justify-center gap-2 text-sm mt-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In to HR Portal'}
          </button>
        </form>

        {/* 1-Click Fast Role Demo Picker */}
        <div className="mt-7 pt-5 border-t border-slate-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center mb-2.5 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Fast Role Demo Selector
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => setDemoRole('SUPER_ADMIN', 'admin@orphanage.org', 'admin123')}
              className={`p-2.5 rounded-xl font-semibold border text-left transition-all flex items-center gap-1.5 ${
                selectedRole === 'SUPER_ADMIN'
                  ? 'bg-purple-100 text-purple-900 border-purple-300 ring-2 ring-purple-400/30 shadow-sm'
                  : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border-purple-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
              <div className="truncate">
                <p className="font-bold leading-tight">Super Admin</p>
                <p className="text-[10px] opacity-75 font-normal">admin123</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDemoRole('BRANCH_HR', 'sunita.blr@orphanage.org', 'password123')}
              className={`p-2.5 rounded-xl font-semibold border text-left transition-all flex items-center gap-1.5 ${
                selectedRole === 'BRANCH_HR'
                  ? 'bg-blue-100 text-blue-900 border-blue-300 ring-2 ring-blue-400/30 shadow-sm'
                  : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border-blue-200'
              }`}
            >
              <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <div className="truncate">
                <p className="font-bold leading-tight">Bangalore HR</p>
                <p className="text-[10px] opacity-75 font-normal">password123</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDemoRole('VOLUNTEER_1', 'pooja.vol@gmail.com', 'password123')}
              className={`p-2.5 rounded-xl font-semibold border text-left transition-all flex items-center gap-1.5 ${
                selectedRole === 'VOLUNTEER_1'
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300 ring-2 ring-emerald-400/30 shadow-sm'
                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
              }`}
            >
              <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="truncate">
                <p className="font-bold leading-tight">Teaching Vol.</p>
                <p className="text-[10px] opacity-75 font-normal">Pooja (Christ Univ)</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setDemoRole('VOLUNTEER_2', 'vikram.vol@gmail.com', 'password123')}
              className={`p-2.5 rounded-xl font-semibold border text-left transition-all flex items-center gap-1.5 ${
                selectedRole === 'VOLUNTEER_2'
                  ? 'bg-amber-100 text-amber-900 border-amber-300 ring-2 ring-amber-400/30 shadow-sm'
                  : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
              }`}
            >
              <UserCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <div className="truncate">
                <p className="font-bold leading-tight">Arts Volunteer</p>
                <p className="text-[10px] opacity-75 font-normal">Vikram (Bangalore Univ)</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
