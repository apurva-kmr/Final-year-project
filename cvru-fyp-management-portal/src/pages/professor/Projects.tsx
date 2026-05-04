import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Search, 
  ArrowRight, 
  FileCheck, 
  Clock, 
  Filter,
  MoreVertical
} from 'lucide-react';
import api from '../../services/api';
import { format } from 'date-fns';

export default function ProfessorProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const { data } = await api.get('/projects/my');
        setProjects(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  return (
    <div className="space-y-8 max-w-7xl">
      <header className="flex justify-between items-center">
         <div className="space-y-1">
            <h1 className="text-3xl heading-academic flex items-center gap-3">
               <Users className="w-8 h-8 text-brand-blue" />
               Scholarly Assignments
            </h1>
            <p className="text-gray-400 font-medium text-sm">Reviewing individual research trajectories for the current term.</p>
         </div>
         <button className="px-5 py-2.5 bg-brand-navy text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg">Export CSV</button>
      </header>

      <div className="glass-card rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-xl">
         <div className="p-6 border-b border-gray-100 flex items-center gap-4 bg-gray-50/30">
            <div className="flex-1 relative group">
               <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-brand-blue transition-colors" />
               <input 
                 type="text" 
                 placeholder="Filter by student name or project title..." 
                 className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-brand-blue shadow-sm"
               />
            </div>
            <button className="p-3 bg-white border border-gray-200 rounded-xl text-gray-400 hover:text-brand-navy">
               <Filter className="w-5 h-5" />
            </button>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-gray-50/50">
                  <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    <th className="px-8 py-5">Student Identity</th>
                    <th className="px-8 py-5">Project Focus</th>
                    <th className="px-8 py-5">Submission State</th>
                    <th className="px-8 py-5">Final Mark</th>
                    <th className="px-8 py-5 text-right">Actions</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr><td colSpan={5} className="p-10 text-center animate-pulse">Syncing assignment records...</td></tr>
                  ) : projects.length > 0 ? projects.map((p: any) => (
                    <tr key={p.id} className="hover:bg-blue-50/20 transition-colors group">
                       <td className="px-8 py-6">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-xl bg-brand-navy text-brand-gold flex items-center justify-center font-bold shadow-lg">
                                {p.student_name[0]}
                             </div>
                             <div>
                                <p className="text-sm font-bold text-brand-navy">{p.student_name}</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">{p.department}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <p className="text-sm font-bold text-brand-navy line-clamp-1 max-w-[250px]">{p.title}</p>
                          <p className="text-[10px] text-gray-400 font-medium">Submitted {format(new Date(p.created_at), 'MMM dd, h:mm a')}</p>
                       </td>
                       <td className="px-8 py-6">
                          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${
                             p.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                          }`}>
                             {p.status === 'approved' ? <FileCheck className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                             {p.status.replace('_', ' ')}
                          </div>
                       </td>
                       <td className="px-8 py-6">
                          <p className="text-lg font-serif font-bold text-gray-300">--</p>
                       </td>
                       <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                             <button 
                               onClick={() => navigate(`/professor/projects/${p.id}/evaluate`)}
                               className="px-4 py-2 bg-brand-blue text-white rounded-xl text-xs font-bold hover:bg-blue-700 shadow-md shadow-brand-blue/10 active:scale-95 transition-all"
                             >
                                Evaluate
                             </button>
                             <button className="p-2 text-gray-300 hover:text-brand-navy">
                                <MoreVertical className="w-5 h-5" />
                             </button>
                          </div>
                       </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={5} className="p-20 text-center text-gray-400 italic">No assigned projects detected in your academic scope.</td></tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
}
