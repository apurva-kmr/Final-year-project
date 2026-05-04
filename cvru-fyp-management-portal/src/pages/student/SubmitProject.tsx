import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Rocket, 
  Send, 
  Info, 
  CheckCircle2, 
  Loader2, 
  Github,
  Layout, 
  Layers
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function SubmitProject() {
  const [loading, setLoading] = useState(false);
  const [professors, setProfessors] = useState([]);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    department: 'CSE',
    tech_stack: '',
    mentor_id: '',
    github_url: '',
    demo_url: ''
  });

  useEffect(() => {
    const fetchProfessors = async () => {
      try {
        const { data } = await api.get('/users/professors');
        setProfessors(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfessors();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.abstract.length < 200) {
      toast.warn(`Abstract is too short (${formData.abstract.length}/200 chars)`);
      return;
    }
    setLoading(true);
    try {
      await api.post('/projects', formData);
      toast.success('Project submission initialized! Go to project files to upload reports.');
      navigate('/student/projects');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-10 mb-20">
      <header className="space-y-2">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-blue/10 text-brand-blue rounded-xl flex items-center justify-center">
               <Rocket className="w-6 h-6" />
            </div>
            <h1 className="text-3xl heading-academic">New FYP Proposal</h1>
         </div>
         <p className="text-gray-500 font-medium max-w-xl">
           Submit your initial project proposal and abstract for mentor review. All academic standards must be met for approval.
         </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-8">
         <div className="glass-card p-10 rounded-3xl space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/5 rounded-full blur-3xl -z-10" />
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-navy flex items-center gap-2">
                <Info className="w-4 h-4 text-brand-blue" />
                Project Title
              </label>
              <input 
                required
                type="text" 
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="e.g. AI Driven Crop Health Monitoring System for Bihar Agriculture"
                className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-blue focus:bg-white transition-all outline-none text-lg font-medium"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-8">
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Academic Department</label>
                  <div className="relative">
                    <Layout className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select 
                      required
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      className="w-full pl-11 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-blue outline-none appearance-none"
                    >
                      {['CSE', 'IT', 'ECE', 'ME', 'CE', 'BCA', 'MCA'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
               </div>
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Assign Mentor</label>
                  <div className="relative">
                    <Layers className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <select 
                      required
                      value={formData.mentor_id}
                      onChange={(e) => setFormData({...formData, mentor_id: e.target.value})}
                      className="w-full pl-11 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-blue outline-none appearance-none"
                    >
                      <option value="">Select Professor</option>
                      {professors.map((p: any) => <option key={p.id} value={p.id}>{p.full_name} ({p.department})</option>)}
                    </select>
                  </div>
               </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-bold text-gray-700">Research Abstract</label>
                <span className={`text-xs font-bold ${formData.abstract.length >= 200 ? 'text-brand-blue' : 'text-red-400'}`}>
                   {formData.abstract.length} / 200 min characters
                </span>
              </div>
              <textarea 
                required
                value={formData.abstract}
                onChange={(e) => setFormData({...formData, abstract: e.target.value})}
                rows={8}
                placeholder="Detail your research objectives, methodology, and expected outcomes..."
                className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-blue focus:bg-white transition-all outline-none leading-relaxed"
              ></textarea>
            </div>

            <div className="space-y-2">
               <label className="text-sm font-bold text-gray-700">Tech Stack & Tools</label>
               <input 
                 type="text" 
                 value={formData.tech_stack}
                 onChange={(e) => setFormData({...formData, tech_stack: e.target.value})}
                 placeholder="e.g. Python, TensorFlow, React, SQL (separated by commas)"
                 className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-blue outline-none"
               />
            </div>

            <div className="grid md:grid-cols-2 gap-8 pt-4">
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <Github className="w-4 h-4" /> GitHub Repository
                  </label>
                  <input 
                    type="url" 
                    value={formData.github_url}
                    onChange={(e) => setFormData({...formData, github_url: e.target.value})}
                    placeholder="https://github.com/..."
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-blue outline-none"
                  />
               </div>
               <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    Live Demo Link
                  </label>
                  <input 
                    type="url" 
                    value={formData.demo_url}
                    onChange={(e) => setFormData({...formData, demo_url: e.target.value})}
                    placeholder="https://myproj-app.com"
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-blue outline-none"
                  />
               </div>
            </div>
         </div>

         <div className="bg-brand-blue/5 p-8 rounded-3xl border border-brand-blue/10 flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-brand-blue">
                 <CheckCircle2 className="w-6 h-6" />
               </div>
               <div>
                  <p className="font-bold text-brand-navy">Review Confirmation</p>
                  <p className="text-xs text-gray-500">Manual review will take 2-4 academic days.</p>
               </div>
            </div>
            <button 
              type="submit"
              disabled={loading}
              className="px-10 py-4 bg-brand-navy text-white rounded-2xl font-bold flex items-center gap-3 hover:bg-black transition-all shadow-xl shadow-brand-navy/20 active:scale-95 disabled:grayscale"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Initiate Submission <Send className="w-4 h-4" /></>}
            </button>
         </div>
      </form>
    </div>
  );
}
