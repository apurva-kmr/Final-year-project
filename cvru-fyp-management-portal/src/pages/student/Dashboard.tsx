import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileCheck, 
  Clock, 
  Award, 
  MessageSquare, 
  ArrowRight,
  TrendingUp,
  History,
  Bell
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { format } from 'date-fns';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total: 0,
    underReview: 0,
    approved: 0,
    messages: 0
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get('/projects/my');
        setRecentProjects(data.slice(0, 3));
        setStats({
          total: data.length,
          underReview: data.filter((p: any) => p.status === 'under_review' || p.status === 'submitted').length,
          approved: data.filter((p: any) => p.status === 'approved').length,
          messages: 0
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div>Loading Analytics...</div>;

  return (
    <div className="space-y-10 max-w-6xl">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Submissions', val: stats.total, icon: FileCheck, color: 'brand-blue', bg: 'blue-50' },
          { label: 'Under Review', val: stats.underReview, icon: Clock, color: 'brand-gold', bg: 'amber-50' },
          { label: 'Approved', val: stats.approved, icon: Award, color: 'emerald-600', bg: 'emerald-50' },
          { label: 'Unread Chats', val: stats.messages, icon: MessageSquare, color: 'indigo-600', bg: 'indigo-50' },
        ].map((s, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i} 
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm group hover:shadow-xl hover:-translate-y-1 transition-all"
          >
            <div className={`w-12 h-12 bg-${s.bg} text-${s.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
              <s.icon className="w-6 h-6" />
            </div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{s.label}</p>
            <h3 className="text-3xl font-serif font-bold text-brand-navy mt-1">{s.val}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
           <div className="flex items-center justify-between px-2">
              <h3 className="text-xl font-bold text-brand-navy flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-blue" />
                Submission Trajectory
              </h3>
              <button className="text-brand-blue text-sm font-bold hover:underline">View All Projects</button>
           </div>
           
           <div className="space-y-4">
              {recentProjects.length > 0 ? recentProjects.map((p: any) => (
                <div key={p.id} className="bg-white p-6 rounded-3xl border border-gray-100 hover:shadow-lg transition-all flex items-center justify-between">
                   <div className="flex items-center gap-5">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold bg-gray-50 ${
                        p.status === 'approved' ? 'text-emerald-600' : p.status === 'rejected' ? 'text-red-500' : 'text-brand-blue'
                      }`}>
                         {p.title[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-brand-navy">{p.title}</h4>
                        <div className="flex items-center gap-3 mt-1">
                           <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                             p.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-brand-blue'
                           }`}>
                             {p.status.replace('_', ' ')}
                           </span>
                           <span className="text-xs text-gray-400 font-medium italic">Sent to {p.mentor_name}</span>
                        </div>
                      </div>
                   </div>
                   <div className="text-right flex flex-col items-end gap-2">
                      <p className="text-xs font-bold text-gray-400">{format(new Date(p.created_at), 'MMM dd, h:mm a')}</p>
                      <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                        <ArrowRight className="w-5 h-5 text-gray-400" />
                      </button>
                   </div>
                </div>
              )) : (
                <div className="p-20 text-center bg-gray-100/50 rounded-3xl border-2 border-dashed border-gray-200">
                    <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">No activity recorded for this session yet.</p>
                </div>
              )}
           </div>
        </div>

        {/* Support Card */}
        <div className="space-y-6">
           <div className="bg-brand-navy p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl shadow-brand-navy/30">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/20 rounded-full blur-3xl -translate-y-12 translate-x-12" />
              <Award className="w-12 h-12 text-brand-gold mb-6" />
              <h4 className="text-2xl font-serif font-bold mb-3">Academic Support</h4>
              <p className="text-blue-100/60 text-sm leading-relaxed mb-8">
                Stuck with your research methodology? Reach out to your assigned mentor or check the university guidelines.
              </p>
              <button className="w-full py-4 bg-white text-brand-navy rounded-2xl font-bold hover:bg-brand-gold hover:text-white transition-all shadow-xl">
                 Open Knowledge Base
              </button>
           </div>

           <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
             <h5 className="font-bold text-brand-navy mb-6 flex items-center gap-2">
                <Bell className="w-4 h-4 text-brand-gold" />
                Deadlines
             </h5>
             <div className="space-y-4">
                <div className="flex gap-4">
                   <div className="w-10 h-10 bg-red-50 text-red-500 rounded-xl flex flex-col items-center justify-center">
                      <span className="text-[10px] font-bold uppercase">May</span>
                      <span className="text-sm font-bold">15</span>
                   </div>
                   <div>
                      <p className="text-sm font-bold text-gray-700">Internal Review #1</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">Submit Research Phase</p>
                   </div>
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
