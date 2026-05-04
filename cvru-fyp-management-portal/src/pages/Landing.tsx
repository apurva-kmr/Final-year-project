import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen, Users, CheckCircle, BarChart3, GraduationCap } from 'lucide-react';
import { seedDatabase } from '../utils/seed';

export default function Landing() {
  const navigate = useNavigate();

  React.useEffect(() => {
    seedDatabase();
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <GraduationCap className="text-brand-blue w-8 h-8" />
          <span className="text-xl heading-academic decoration-brand-gold decoration-2">DR. C.V. RAMAN UNIVERSITY</span>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => navigate('/login')}
            className="px-6 py-2 text-brand-navy font-medium hover:text-brand-blue transition-colors"
          >
            Faculty Login
          </button>
          <button 
            onClick={() => navigate('/login')}
            className="px-6 py-2 bg-brand-blue text-white rounded-lg font-medium shadow-lg hover:bg-blue-700 transition-all active:scale-95"
          >
            Student Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-8 pt-20 pb-32 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-brand-blue text-sm font-semibold rounded-full border border-blue-100"
          >
           2025-2026 Submission Portal Now Open
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-7xl heading-academic leading-[1.1]"
          >
            Manage. Submit. <span className="text-brand-blue">Succeed.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 max-w-xl leading-relaxed"
          >
            The comprehensive FYP management platform designed for the brilliant minds at Dr. C.V. Raman University, Bihar. Streamline your research transition from abstract to final submission.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex gap-4 pt-4"
          >
            <button 
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-brand-navy text-white rounded-xl font-bold text-lg shadow-2xl hover:bg-black transition-all active:scale-95"
            >
              Get Started for Students
            </button>
          </motion.div>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="flex-1 relative"
        >
          <div className="absolute inset-0 bg-brand-blue/10 blur-3xl rounded-full translate-x-10 translate-y-10" />
          <div className="relative glass-card p-4 rounded-3xl overflow-hidden rotate-2 shadow-2xl">
             <div className="bg-brand-navy h-96 rounded-2xl flex items-center justify-center text-white overflow-hidden">
                <img src="https://images.unsplash.com/photo-1523050853063-91329497e8a7?auto=format&fit=crop&q=80&w=2000" alt="University" className="w-full h-full object-cover opacity-50" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-t from-brand-navy/90 to-transparent">
                   <Users className="w-16 h-16 text-brand-gold mb-4" />
                   <h3 className="text-2xl font-serif font-bold">Academic Excellence</h3>
                   <p className="text-blue-100 mt-2">Empowering 500+ successful project outcomes annually.</p>
                </div>
             </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-24 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-8">
           <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { icon: BookOpen, title: "Abstract Management", desc: "Digital workflow for research approval" },
                { icon: Users, title: "Mentor Matching", desc: "Collaborate directly with expertise faculty" },
                { icon: CheckCircle, title: "Auto Evaluation", desc: "Real-time grading based on university rubrics" },
                { icon: BarChart3, title: "Progress Insights", desc: "Track every milestone of your project" }
              ].map((f, i) => (
                <div key={i} className="p-8 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-xl flex items-center justify-center mb-6">
                    <f.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg text-brand-navy mb-2">{f.title}</h3>
                  <p className="text-gray-500 text-sm">{f.desc}</p>
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-24 px-8 max-w-7xl mx-auto">
         <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center text-brand-navy">
            <div>
               <div className="text-5xl font-serif font-bold mb-2">500+</div>
               <div className="text-gray-500 uppercase tracking-widest text-xs font-bold">Projects Submitted</div>
            </div>
            <div>
               <div className="text-5xl font-serif font-bold mb-2">50+</div>
               <div className="text-gray-500 uppercase tracking-widest text-xs font-bold">Professors</div>
            </div>
            <div>
               <div className="text-5xl font-serif font-bold mb-2">10+</div>
               <div className="text-gray-500 uppercase tracking-widest text-xs font-bold">Departments</div>
            </div>
            <div>
               <div className="text-5xl font-serif font-bold mb-2">98%</div>
               <div className="text-gray-500 uppercase tracking-widest text-xs font-bold">On-time Completion</div>
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-navy text-white py-16 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="max-w-md">
            <h2 className="text-2xl font-serif font-bold mb-4">DR. C.V. RAMAN UNIVERSITY, BIHAR</h2>
            <p className="text-blue-100/60 leading-relaxed mb-6 italic">
              "Empowering Students. Simplifying Submissions. Advancing Academics."
            </p>
            <div className="space-y-2 text-sm text-blue-100/80">
              <p>Contact: +91 9135039039</p>
              <p>Email: info@cvru.edu.in</p>
            </div>
          </div>
          <div className="text-right">
             <div className="text-sm border-t border-white/10 pt-8">
               <p className="mb-2">Designed & Developed by</p>
               <h4 className="text-brand-gold font-bold text-lg">APURVA AI AUTOMATIONS</h4>
               <p className="text-white/40 mt-4 underline">Apurva Kumar (Final Year Project)</p>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
