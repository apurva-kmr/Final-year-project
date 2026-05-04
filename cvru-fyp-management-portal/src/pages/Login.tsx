import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, ShieldCheck, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Login() {
  const [role, setRole] = useState<'student' | 'professor' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password, role });
      login(data.token, data.user);
      toast.success('Welcome back, ' + data.user.full_name);
      
      // Navigate based on role
      if (data.user.role === 'student') navigate('/student/dashboard');
      else if (data.user.role === 'professor') navigate('/professor/dashboard');
      else navigate('/admin/dashboard');

    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 overflow-hidden bg-white">
      <ToastContainer position="top-right" aria-label="Notifications" />
      
      {/* Left Decoration */}
      <div className="hidden lg:flex flex-col justify-between p-16 bg-brand-navy text-white relative">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/20 to-transparent" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <GraduationCap className="w-10 h-10 text-brand-gold" />
            <span className="text-2xl font-serif font-bold tracking-tight">DR. C.V. RAMAN UNIVERSITY</span>
          </div>
          <h2 className="text-5xl font-serif font-bold leading-tight mb-6">
            Secure Portal for <br />
            <span className="text-brand-gold">Academic Excellence</span>
          </h2>
          <p className="text-blue-100/70 max-w-sm text-lg italic">
            "Access your research dashboard and manage your final year journey through centralized university standards."
          </p>
        </div>

        <div className="relative z-10 pt-12 border-t border-white/10">
          <p className="text-blue-100/40 text-sm">© 2026 CVRU FYP Management Portal</p>
          <p className="text-xs text-blue-100/20 mt-1">Version 2.4.0 (Enterprise Academic Edition)</p>
        </div>
      </div>

      {/* Right Form */}
      <div className="flex items-center justify-center p-8 bg-gray-50/50">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-serif font-bold text-brand-navy mb-2">Portal Access</h1>
            <p className="text-gray-500">Select your role and enter credentials to continue</p>
          </div>

          {/* Role Switcher */}
          <div className="flex p-1 bg-gray-200 rounded-xl mb-8">
            {(['student', 'professor', 'admin'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-bold capitalize transition-all ${
                  role === r ? 'bg-white text-brand-blue shadow-sm' : 'text-gray-500 hover:text-brand-navy'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">University Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-brand-blue transition-colors" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue focus:border-brand-blue transition-all disabled:opacity-50"
                  placeholder="e.g. name@cvru.edu.in"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-semibold text-gray-700">Access Key</label>
                <button type="button" className="text-xs text-brand-blue font-bold hover:underline">Forgot Access Key?</button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-brand-blue transition-colors" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue focus:border-brand-blue transition-all disabled:opacity-50"
                  placeholder="••••••••"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 px-1">
              <input type="checkbox" id="remember" className="rounded-md border-gray-300 text-brand-blue focus:ring-brand-blue" />
              <label htmlFor="remember" className="text-sm text-gray-600">Secure Session (Keep me logged in)</label>
            </div>

            <button
              disabled={loading}
              className="w-full py-4 bg-brand-navy text-white rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl shadow-brand-navy/10 active:scale-95 disabled:grayscale"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Sign In to Dashboard <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          {role === 'student' && (
             <div className="mt-8 text-center bg-blue-50 p-6 rounded-2xl border border-blue-100">
                <p className="text-sm text-blue-800 font-medium mb-4">Don't have an account yet?</p>
                <Link 
                  to="/register" 
                  className="inline-flex items-center gap-2 text-brand-blue font-bold hover:gap-3 transition-all"
                >
                  Apply for Student Access <ArrowRight className="w-4 h-4" />
                </Link>
             </div>
          )}
          
          <div className="mt-12 text-center text-xs text-gray-400">
             Internal Use Only • Dr. C.V. Raman University © 2026
          </div>
        </div>
      </div>
    </div>
  );
}
