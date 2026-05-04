import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Upload, 
  Trash2, 
  File as FileIcon, 
  ExternalLink, 
  Download,
  CheckCircle,
  MessageSquare,
  History,
  AlertCircle,
  Loader2,
  Github,
  FolderKanban
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchProject = async () => {
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data);
    } catch (err) {
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    const file = acceptedFiles[0];
    const formData = new FormData();
    formData.append('file', file);
    formData.append('file_type', file.type.includes('pdf') ? 'report' : 'presentation');

    try {
      await api.post(`/projects/${id}/files`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('File uploaded successfully');
      fetchProject();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }, [id]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    maxSize: 50 * 1024 * 1024,
    multiple: false
  } as any);

  if (loading) return <div className="p-20 text-center animate-pulse">Retrieving academic record...</div>;
  if (!project) return <div className="p-20 text-center">Project not found.</div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'rejected': return 'bg-red-50 text-red-600 border-red-100';
      case 'under_review': return 'bg-amber-50 text-amber-600 border-amber-100';
      default: return 'bg-blue-50 text-blue-600 border-blue-100';
    }
  };

  return (
    <div className="space-y-10 max-w-6xl pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-start justify-between gap-8">
        <div className="space-y-4">
           <Link to="/student/projects" className="text-sm font-bold text-gray-400 hover:text-brand-blue flex items-center gap-1 transition-all">
              <History className="w-4 h-4" /> Back to Repository
           </Link>
           <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border ${getStatusColor(project.status)}`}>
                {project.status.replace('_', ' ')}
              </span>
              <span className="text-xs text-gray-400 font-bold uppercase tracking-tighter">Project ID: {project.id.slice(0,8)}</span>
           </div>
           <h1 className="text-4xl heading-academic leading-tight">{project.title}</h1>
           <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm border border-gray-100">
                 <div className="w-8 h-8 rounded-lg bg-blue-50 text-brand-blue flex items-center justify-center font-bold text-xs">{project.mentor_name[0]}</div>
                 <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase">Supervisor</p>
                    <p className="text-sm font-bold text-brand-navy leading-none">{project.mentor_name}</p>
                 </div>
              </div>
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-3 px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-black transition-all">
                   <Github className="w-4 h-4" /> <span className="text-sm font-bold">Repository</span>
                </a>
              )}
           </div>
        </div>

        <div className="flex gap-3">
           <button className="px-6 py-3 bg-white border border-gray-200 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> Contact Mentor
           </button>
           <button className="px-6 py-3 bg-brand-blue text-white rounded-2xl font-bold hover:shadow-xl hover:shadow-brand-blue/20 transition-all">
              Final Submit
           </button>
        </div>
      </header>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Left Column: Details & Files */}
        <div className="lg:col-span-2 space-y-10">
           {/* Abstract Section */}
           <section className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8">
                 <FileText className="w-20 h-20 text-gray-50 -rotate-12" />
              </div>
              <h2 className="text-xl font-bold text-brand-navy mb-6 flex items-center gap-2">
                 <Info className="w-5 h-5 text-brand-blue" />
                 Project Abstract
              </h2>
              <p className="text-gray-600 leading-relaxed text-lg whitespace-pre-wrap">
                 {project.abstract}
              </p>
              
              {project.tech_stack && (
                <div className="mt-8 pt-8 border-t border-gray-50 flex flex-wrap gap-2">
                  {project.tech_stack.split(',').map((tag: string) => (
                    <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-500 rounded-lg text-xs font-bold uppercase tracking-wider">
                      #{tag.trim()}
                    </span>
                  ))}
                </div>
              )}
           </section>

           {/* File Manager */}
           <section className="space-y-6">
              <div className="flex items-center justify-between px-2">
                 <h2 className="text-xl font-bold text-brand-navy flex items-center gap-2">
                    <FolderKanban className="w-5 h-5 text-brand-blue" />
                    Project Deliverables
                 </h2>
                 <p className="text-xs text-gray-400 font-bold uppercase">Max Size: 50MB per file</p>
              </div>

              {/* Upload Zone */}
              <div 
                {...getRootProps()} 
                className={`p-10 border-2 border-dashed rounded-[2.5rem] transition-all cursor-pointer flex flex-col items-center justify-center text-center gap-4 bg-white ${
                   isDragActive ? 'border-brand-blue bg-blue-50/30' : 'border-gray-200 hover:border-brand-blue hover:bg-gray-50/50'
                }`}
              >
                 <input {...getInputProps()} />
                 {uploading ? (
                   <div className="flex flex-col items-center gap-4">
                      <Loader2 className="w-12 h-12 text-brand-blue animate-spin" />
                      <p className="text-brand-navy font-bold">Encrypting and uploading file...</p>
                   </div>
                 ) : (
                   <>
                      <div className="w-16 h-16 bg-blue-50 text-brand-blue rounded-3xl flex items-center justify-center">
                         <Upload className="w-8 h-8" />
                      </div>
                      <div>
                         <p className="text-lg font-bold text-brand-navy">Drag & Drop Documents</p>
                         <p className="text-gray-400 text-sm">Click to browse Files (PDF, ZIP, DOCX, PPT)</p>
                      </div>
                   </>
                 )}
              </div>

              {/* File List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                 {project.files && project.files.length > 0 ? project.files.map((file: any) => (
                   <motion.div 
                     initial={{ opacity: 0, x: -10 }}
                     animate={{ opacity: 1, x: 0 }}
                     key={file.id} 
                     className="bg-white p-5 rounded-2xl border border-gray-100 flex items-center justify-between group shadow-sm hover:shadow-md transition-all"
                   >
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-blue-50 text-brand-blue rounded-xl flex items-center justify-center">
                            <FileIcon className="w-5 h-5" />
                         </div>
                         <div>
                            <h4 className="text-sm font-bold text-brand-navy max-w-[120px] truncate" title={file.file_name}>{file.file_name}</h4>
                            <p className="text-[10px] text-gray-400 font-bold uppercase">
                               {(file.file_size / 1024 / 1024).toFixed(2)} MB • {file.file_type}
                            </p>
                         </div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button className="p-2 text-gray-400 hover:text-brand-blue hover:bg-blue-50 rounded-lg transition-all">
                            <Download className="w-4 h-4" />
                         </button>
                         <button className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all">
                            <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                   </motion.div>
                 )) : (
                   <div className="md:col-span-2 p-12 text-center bg-gray-50 rounded-3xl border border-gray-100 text-gray-400 italic font-medium">
                      Fundamental architecture files pending upload.
                   </div>
                 )}
              </div>
           </section>
        </div>

        {/* Right Column: Status & Evaluation */}
        <div className="space-y-10">
           {/* Final Status */}
           <section className="bg-brand-navy p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-y-8 translate-x-8" />
              <div className="relative z-10 space-y-6">
                 <h3 className="text-xl font-bold flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-brand-gold" />
                    Project Roadmap
                 </h3>
                 
                 <div className="space-y-8 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
                    {[
                      { step: 'Proposal Sent', date: format(new Date(project.created_at), 'MMM dd'), done: true },
                      { step: 'Under Review', date: project.submission_date ? format(new Date(project.submission_date), 'MMM dd') : '--', done: project.status !== 'draft' },
                      { step: 'Final Evaluation', date: '--', done: project.status === 'approved' || project.status === 'rejected' }
                    ].map((s, i) => (
                      <div key={i} className="flex gap-6 relative">
                         <div className={`w-6 h-6 rounded-full border-4 border-brand-navy z-10 flex items-center justify-center transition-colors ${
                            s.done ? 'bg-brand-gold' : 'bg-white/20'
                         }`} />
                         <div>
                            <p className={`text-sm font-bold ${s.done ? 'text-white' : 'text-white/40'}`}>{s.step}</p>
                            <p className="text-[10px] font-bold text-white/30 uppercase">{s.date}</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           </section>

           {/* Evaluation Result */}
           {project.evaluation ? (
              <section className="glass-card p-8 rounded-[2.5rem] space-y-6 border-emerald-100/50">
                 <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-brand-navy">Feedback Card</h3>
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center font-serif text-2xl font-bold shadow-sm">
                       {project.evaluation.grade}
                    </div>
                 </div>
                 
                 <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-2xl">
                       <p className="text-xs font-bold text-gray-400 uppercase mb-2">Professor's Remarks</p>
                       <p className="text-sm text-gray-600 italic">"{project.evaluation.feedback_text}"</p>
                    </div>
                    <div className="flex items-center justify-between px-2">
                       <p className="text-sm font-bold text-gray-700">Accumulated Score</p>
                       <p className="text-xl font-serif font-bold text-brand-blue">{project.evaluation.marks_obtained} / 100</p>
                    </div>
                 </div>
              </section>
           ) : (
              <div className="p-8 bg-amber-50/50 rounded-[2.5rem] border border-amber-100 text-center space-y-4">
                 <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                 <p className="text-sm text-amber-800 font-medium">Evaluation pending supervisor review.</p>
              </div>
           )}
        </div>
      </div>
    </div>
  );
}

function Info(props: any) {
  return <AlertCircle {...props} />
}
