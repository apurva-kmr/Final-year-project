import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { User, GraduationCap, School, Phone, Lock, ArrowRight, Loader2 } from 'lucide-react';
import api from '../services/api';
import { toast, ToastContainer } from 'react-toastify';

export default function Register() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    roll_number: '',
    department: '',
    password: '',
    role: 'student'
  });

  const departments = ['CSE', 'IT', 'ECE', 'ME', 'CE', 'BCA', 'MCA', 'MBA'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', formData);
      toast.success('Registration successful! Please login.');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
      <ToastContainer aria-label="Notifications" />
      
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-xl border border-gray-100 mb-6 group hover:scale-110 transition-transform">
             <GraduationCap className="w-8 h-8 text-brand-blue group-hover:text-brand-gold transition-colors" />
          </div>
          <h1 className="heading-academic text-4xl mb-3">Student Enrollment</h1>
          <p className="text-gray-500 font-medium italic">Dr. C.V. Raman University • 2026 Technical Session</p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-12 px-8">
           {[1, 2, 3].map((i) => (
             <React.Fragment key={i}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all relative ${
                  step >= i ? 'bg-brand-blue text-white shadow-xl shadow-brand-blue/20' : 'bg-white text-gray-400 border border-gray-200'
                }`}>
                  {i}
                  <span className="absolute -bottom-8 text-[10px] uppercase tracking-tighter text-gray-400 whitespace-nowrap">
                    {i === 1 ? 'Identity' : i === 2 ? 'Academic' : 'Security'}
                  </span>
                </div>
                {i < 3 && (
                  <div className={`flex-1 h-1 mx-4 rounded-full transition-colors ${step > i ? 'bg-brand-blue' : 'bg-gray-200'}`} />
                )}
             </React.Fragment>
           ))}
        </div>

        <motion.form 
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={handleSubmit} 
          className="glass-card p-10 rounded-3xl space-y-6"
        >
          {step === 1 && (
            <div className="space-y-6">
               <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Full Name</label>
                    <div className="relative">
                       <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                       <input 
                         required
                         type="text" 
                         value={formData.full_name}
                         onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                         placeholder="Apurva Kumar"
                         className="w-full pl-11 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none"
                        />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">University Email</label>
                    <div className="relative">
                       <School className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                       <input 
                         required
                         type="email" 
                         value={formData.email}
                         onChange={(e) => setFormData({...formData, email: e.target.value})}
                         placeholder="apurva@cvru.edu.in"
                         className="w-full pl-11 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none"
                        />
                    </div>
                  </div>
               </div>
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Phone Number</label>
                  <div className="relative">
                     <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                     <input 
                       required
                       type="tel" 
                       value={formData.phone}
                       onChange={(e) => setFormData({...formData, phone: e.target.value})}
                       placeholder="+91 9135039039"
                       className="w-full pl-11 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none"
                      />
                  </div>
               </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
               <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Roll Number</label>
                    <input 
                      required
                      type="text" 
                      value={formData.roll_number}
                      onChange={(e) => setFormData({...formData, roll_number: e.target.value})}
                      placeholder="e.g. 2022/CSE/045"
                      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none"
                     />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-700">Department</label>
                    <select
                      required
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none"
                    >
                      <option value="">Select Dept</option>
                      {departments.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
               </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Create Access Key (Password)</label>
                  <div className="relative">
                     <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                     <input 
                       required
                       type="password" 
                       minLength={8}
                       value={formData.password}
                       onChange={(e) => setFormData({...formData, password: e.target.value})}
                       placeholder="Min 8 characters, Secure"
                       className="w-full pl-11 pr-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none"
                      />
                  </div>
                  <p className="text-[10px] text-gray-400 p-1">Use uppercase, numbers, and special characters for a strong key.</p>
               </div>
            </div>
          )}

          <div className="flex gap-4 pt-6">
            {step > 1 && (
               <button 
                 type="button"
                 onClick={() => setStep(step - 1)}
                 className="flex-1 py-4 text-gray-500 font-bold hover:bg-gray-100 rounded-2xl transition-all"
               >
                 Back
               </button>
            )}
            <button 
              type="submit"
              disabled={loading}
              className="flex-[2] py-4 bg-brand-blue text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 shadow-xl shadow-brand-blue/20 transition-all active:scale-95"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>{step < 3 ? 'Continue' : 'Verify & Complete'} <ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>
        </motion.form>

        <div className="mt-8 text-center">
           <Link to="/login" className="text-gray-500 text-sm hover:text-brand-blue">
             Already have access? <span className="font-bold underline">Login here</span>
           </Link>
        </div>
      </div>
    </div>
  );
}
