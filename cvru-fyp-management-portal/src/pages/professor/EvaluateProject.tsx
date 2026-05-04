import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Award, 
  FileSearch, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  ArrowLeft,
  Loader2,
  FileText,
  Download
} from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-toastify';

export default function EvaluateProject() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [scores, setScores] = useState({
    innovation: 0,
    technical: 0,
    documentation: 0,
    presentation: 0,
    viva: 0
  });
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const { data } = await api.get(`/projects/${id}`);
        setProject(data);
      } catch (err) {
        toast.error('Project not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  const total = (Object.values(scores) as number[]).reduce((a: number, b: number) => a + b, 0);
  
  const getGrade = (mark: number) => {
    if (mark >= 90) return 'A+';
    if (mark >= 80) return 'A';
    if (mark >= 70) return 'B+';
    if (mark >= 60) return 'B';
    if (mark >= 50) return 'C';
    return 'F';
  };

  const handleSubmit = async (status: 'approved' | 'revision_requested' | 'rejected') => {
    setSubmitting(true);
    try {
      // Note: Backend needs an /evaluations endpoint, adding it to logic shortly
      await api.post(`/evaluations`, {
        project_id: id,
        marks_obtained: total,
        total_marks: 100,
        grade: getGrade(total),
        feedback_text: feedback,
        criteria_scores: JSON.stringify(scores),
        status
      });
      toast.success('Evaluation published precisely.');
      navigate('/professor/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Evaluation failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div>Inspecting project architecture...</div>;

  return (
    <div className="max-w-6xl space-y-10 pb-20">
      <header className="space-y-4">
         <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-brand-blue uppercase tracking-widest transition-all">
            <ArrowLeft className="w-4 h-4" /> Academic Backtrack
         </button>
         <h1 className="text-3xl heading-academic leading-tight">Project Scholarly Review</h1>
         <div className="flex items-center gap-4 py-2 border-y border-gray-100">
            <div className="w-12 h-12 rounded-2xl bg-brand-navy text-brand-gold flex items-center justify-center font-bold shadow-lg">
               {project.student_name[0]}
            </div>
            <div>
               <p className="text-sm font-bold text-brand-navy">{project.student_name}</p>
               <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Roll No: {project.roll_number}</p>
            </div>
         </div>
      </header>

      <div className="grid lg:grid-cols-2 gap-12">
         {/* Project Info & Files */}
         <div className="space-y-8">
            <section className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
               <h3 className="text-lg font-bold text-brand-navy flex items-center gap-2">
                  <FileText className="w-5 h-5 text-brand-blue" /> Proposal Abstract
               </h3>
               <p className="text-gray-500 text-sm leading-relaxed whitespace-pre-wrap">{project.abstract}</p>
            </section>

            <section className="space-y-4">
               <h3 className="text-lg font-bold text-brand-navy px-2">Assigned Deliverables</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {project.files?.map((f: any) => (
                    <div key={f.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between group">
                       <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-50 text-brand-blue rounded-lg flex items-center justify-center"><Download className="w-4 h-4" /></div>
                          <span className="text-xs font-bold text-brand-navy truncate max-w-[100px]">{f.file_name}</span>
                       </div>
                       <button className="p-2 text-gray-300 hover:text-brand-blue opacity-0 group-hover:opacity-100 transition-all"><FileSearch className="w-4 h-4" /></button>
                    </div>
                  ))}
               </div>
            </section>
         </div>

         {/* Evaluation Form */}
         <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-2xl space-y-8">
            <h3 className="text-2xl font-serif font-bold text-brand-navy flex items-center gap-2">
               <Award className="w-6 h-6 text-brand-gold" /> Grading Matrix
            </h3>

            <div className="space-y-6">
               {[
                 { label: 'Innovation & Originality', key: 'innovation', max: 20 },
                 { label: 'Technical Implementation', key: 'technical', max: 25 },
                 { label: 'Documentation Quality', key: 'documentation', max: 20 },
                 { label: 'Presentation Standards', key: 'presentation', max: 15 },
                 { label: 'Viva/Demo Readiness', key: 'viva', max: 20 }
               ].map((c) => (
                 <div key={c.key} className="space-y-2">
                    <div className="flex justify-between items-center px-1">
                       <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{c.label}</label>
                       <span className="text-sm font-bold text-brand-blue">{(scores as any)[c.key]} / {c.max}</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max={c.max} 
                      value={(scores as any)[c.key]}
                      onChange={(e) => setScores({...scores, [c.key]: parseInt(e.target.value)})}
                      className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-brand-blue"
                    />
                 </div>
               ))}
            </div>

            <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
               <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Aggregate Score</p>
                  <p className="text-4xl font-serif font-bold text-brand-navy">{total} <span className="text-gray-200">/ 100</span></p>
               </div>
               <div className="text-center">
                  <div className="w-16 h-16 bg-brand-blue text-white rounded-2xl flex items-center justify-center text-3xl font-serif font-bold shadow-xl shadow-brand-blue/20">
                     {getGrade(total)}
                  </div>
                  <p className="text-[10px] font-bold text-brand-blue uppercase mt-2">Calculated Grade</p>
               </div>
            </div>

            <div className="space-y-2">
               <label className="text-sm font-bold text-gray-700">Professor's Formal Feedback</label>
               <textarea 
                 value={feedback}
                 onChange={(e) => setFeedback(e.target.value)}
                 rows={4}
                 placeholder="Provide detailed academic feedback and suggestions for improvement..."
                 className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-brand-blue outline-none text-sm leading-relaxed"
               ></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4">
               <button 
                 onClick={() => handleSubmit('approved')}
                 disabled={submitting}
                 className="py-4 bg-brand-blue text-white rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all flex flex-col items-center gap-2 shadow-lg shadow-brand-blue/20"
               >
                  <CheckCircle2 className="w-5 h-5" /> Approve
               </button>
               <button 
                 onClick={() => handleSubmit('revision_requested')}
                 disabled={submitting}
                 className="py-4 bg-white border border-brand-gold text-brand-gold rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-amber-50 transition-all flex flex-col items-center gap-2"
               >
                  <AlertCircle className="w-5 h-5" /> Revision
               </button>
               <button 
                 onClick={() => handleSubmit('rejected')}
                 disabled={submitting}
                 className="py-4 bg-white border border-red-500 text-red-500 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-50 transition-all flex flex-col items-center gap-2"
               >
                  <XCircle className="w-5 h-5" /> Reject
               </button>
            </div>
         </div>
      </div>
    </div>
  );
}
