import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  ClipboardList, 
  Activity, 
  Users, 
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowUpRight
} from 'lucide-react';
import api from '../../services/api';
import { format } from 'date-fns';

export default function ProfessorDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/projects/my'); // Returns assigned projects for professor
        
        const stats = {
          total: data.length,
          pending: data.filter((p: any) => p.status === 'submitted' || p.status === 'under_review').length,
          approved: data.filter((p: any) => p.status === 'approved').length,
          byDept: data.reduce((acc: any, p: any) => {
            acc[p.department] = (acc[p.department] || 0) + 1;
            return acc;
          }, {})
        };

        const chartData = Object.entries(stats.byDept).map(([name, value]) => ({ name, value }));

        setData({ ...stats, chartData, projects: data.slice(0, 5) });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-20 text-center animate-pulse">Analyzing faculty data...</div>;

  const COLORS = ['#2563EB', '#F59E0B', '#0A1628', '#10B981', '#6366F1'];

  return (
    <div className="space-y-10">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Assigned', val: data.total, icon: ClipboardList, color: 'text-brand-blue', bg: 'bg-blue-50' },
          { label: 'Pending Review', val: data.pending, icon: Clock, color: 'text-brand-gold', bg: 'bg-amber-50' },
          { label: 'Successfully Graded', val: data.approved, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'System Health', val: 'Optimum', icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        ].map((item, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i} 
            className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm"
          >
            <div className={`w-12 h-12 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center mb-6`}>
               <item.icon className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
            <h3 className="text-3xl font-serif font-bold text-brand-navy mt-1">{item.val}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-10">
         {/* Chart Section */}
         <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
            <div className="flex items-center justify-between">
               <h3 className="text-xl font-bold text-brand-navy">Departmental Distribution</h3>
               <button className="text-brand-blue text-xs font-bold uppercase tracking-widest flex items-center gap-1 hover:underline">
                  Full Analytics <ArrowUpRight className="w-3 h-3" />
               </button>
            </div>
            <div className="h-80 w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 12, fontWeight: 600}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94A3B8', fontSize: 12, fontWeight: 600}} dx={-10} />
                    <Tooltip cursor={{fill: '#F8FAFC'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                    <Bar dataKey="value" fill="#2563EB" radius={[8, 8, 0, 0]} barSize={40} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         {/* Recently Submitted */}
         <div className="bg-brand-navy p-8 rounded-[3rem] text-white space-y-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -translate-y-12 translate-x-12" />
            <div className="relative z-10 flex items-center justify-between">
               <h3 className="text-lg font-bold">Priority Review</h3>
               <span className="w-8 h-8 rounded-full bg-brand-gold text-brand-navy flex items-center justify-center font-bold text-xs">{data.pending}</span>
            </div>
            
            <div className="space-y-6 relative z-10">
               {data.projects.length > 0 ? data.projects.map((p: any) => (
                 <div key={p.id} className="flex gap-4 group cursor-pointer">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-bold text-brand-gold group-hover:bg-brand-gold group-hover:text-brand-navy transition-all">
                       {p.student_name[0]}
                    </div>
                    <div>
                       <h4 className="text-sm font-bold truncate max-w-[150px]">{p.title}</h4>
                       <p className="text-[10px] text-blue-100/50 font-bold uppercase mt-0.5">{p.student_name}</p>
                    </div>
                 </div>
               )) : (
                 <div className="py-20 text-center opacity-20 italic">No pending project interactions.</div>
               )}
            </div>
            
            <button className="w-full py-4 bg-white/10 border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/20 transition-all flex items-center justify-center gap-2 mt-auto">
               View All Submissions <ArrowUpRight className="w-4 h-4" />
            </button>
         </div>
      </div>
    </div>
  );
}
