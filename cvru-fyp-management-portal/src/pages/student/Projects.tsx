import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  FolderKanban, 
  Search, 
  Filter, 
  ArrowRight,
  LayoutGrid,
  List as ListIcon,
  Tag
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { format } from 'date-fns';

export default function StudentProjects() {
  const [projects, setProjects] = useState([]);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState('all');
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

  const filteredProjects = projects.filter((p: any) => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl heading-academic flex items-center gap-3">
             <FolderKanban className="w-8 h-8 text-brand-blue" />
             My Research Repository
          </h1>
          <p className="text-gray-500 font-medium italic">Tracking your academic transitions and project milestones.</p>
        </div>

        <div className="flex bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm">
           <button 
             onClick={() => setView('grid')}
             className={`p-2.5 rounded-xl transition-all ${view === 'grid' ? 'bg-brand-blue text-white shadow-lg' : 'text-gray-400 hover:text-brand-navy'}`}
           >
              <LayoutGrid className="w-5 h-5" />
           </button>
           <button 
             onClick={() => setView('list')}
             className={`p-2.5 rounded-xl transition-all ${view === 'list' ? 'bg-brand-blue text-white shadow-lg' : 'text-gray-400 hover:text-brand-navy'}`}
           >
              <ListIcon className="w-5 h-5" />
           </button>
        </div>
      </header>

      {/* Filters Hub */}
      <div className="flex flex-wrap items-center gap-4">
         <div className="relative group flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-brand-blue transition-colors" />
            <input 
              type="text" 
              placeholder="Search projects by title or tech stack..."
              className="w-full pl-11 pr-4 py-3.5 bg-white border border-gray-100 rounded-2xl shadow-sm focus:ring-2 focus:ring-brand-blue outline-none"
            />
         </div>
         <div className="flex gap-2 bg-gray-100 p-1.5 rounded-2xl">
           {['all', 'draft', 'submitted', 'under_review', 'approved'].map((f) => (
             <button 
               key={f}
               onClick={() => setFilter(f)}
               className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                 filter === f ? 'bg-white text-brand-blue shadow-sm' : 'text-gray-500 hover:text-brand-navy'
               }`}
             >
               {f.replace('_', ' ')}
             </button>
           ))}
         </div>
      </div>

      {loading ? (
        <div className="p-20 text-center animate-pulse">Scanning academic database...</div>
      ) : filteredProjects.length > 0 ? (
        <div className={view === 'grid' ? 'grid md:grid-cols-2 xl:grid-cols-3 gap-8' : 'space-y-4'}>
           {filteredProjects.map((p: any) => (
             <motion.div 
               layout
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               key={p.id} 
               className={`bg-white border border-gray-100 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all flex flex-col group ${
                  view === 'grid' ? 'rounded-[2rem] p-8' : 'rounded-2xl p-6 flex-row items-center gap-8'
               }`}
             >
                <div className={`p-4 rounded-2xl mb-6 bg-blue-50 text-brand-blue w-fit group-hover:bg-brand-blue group-hover:text-white transition-colors ${view === 'list' && 'mb-0'}`}>
                   <Tag className="w-6 h-6" />
                </div>

                <div className="flex-1 space-y-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                       <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                         p.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-brand-blue'
                       }`}>
                         {p.status.replace('_', ' ')}
                       </span>
                       <span className="text-xs text-gray-400 font-bold uppercase">{p.department}</span>
                    </div>
                    <h3 className="text-xl font-bold text-brand-navy leading-tight line-clamp-2">{p.title}</h3>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                     <div className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-[10px] text-brand-navy">
                        {p.mentor_name[0]}
                     </div>
                     <span>{p.mentor_name}</span>
                  </div>
                </div>

                <div className={`mt-8 pt-6 border-t border-gray-50 flex items-center justify-between ${view === 'list' && 'mt-0 pt-0 border-t-0'}`}>
                   <div className="text-xs text-gray-400">
                      <p className="font-bold uppercase tracking-tighter">Last Update</p>
                      <p className="font-medium">{format(new Date(p.updated_at), 'MMM dd, yyyy')}</p>
                   </div>
                   <Link 
                     to={`/student/projects/${p.id}`}
                     className="px-6 py-2 bg-gray-50 text-brand-navy rounded-xl font-bold text-sm hover:bg-brand-blue hover:text-white transition-all active:scale-95 flex items-center gap-2"
                   >
                     Manage <ArrowRight className="w-4 h-4" />
                   </Link>
                </div>
             </motion.div>
           ))}
        </div>
      ) : (
        <div className="p-32 text-center glass-card rounded-[3rem] border-2 border-dashed border-gray-200">
           <FolderKanban className="w-16 h-16 text-gray-300 mx-auto mb-6" />
           <h3 className="text-2xl font-serif font-bold text-gray-400">Your repository is empty</h3>
           <p className="text-gray-500 mt-2 mb-8">Start your academic journey by proposing your first project.</p>
           <Link to="/student/submit" className="px-8 py-3 bg-brand-blue text-white rounded-xl font-bold hover:shadow-xl hover:shadow-brand-blue/20 transition-all">Create New Proposal</Link>
        </div>
      )}
    </div>
  );
}
