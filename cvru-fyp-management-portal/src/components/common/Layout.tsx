import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  PlusCircle, 
  MessageSquare, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const studentNav = [
    { label: 'Overview', path: '/student/dashboard', icon: LayoutDashboard },
    { label: 'My Projects', path: '/student/projects', icon: FolderKanban },
    { label: 'Submit New', path: '/student/submit', icon: PlusCircle },
    { label: 'Messages', path: '/student/messages', icon: MessageSquare },
    { label: 'Account', path: '/student/profile', icon: User },
  ];

  const professorNav = [
    { label: 'Overview', path: '/professor/dashboard', icon: LayoutDashboard },
    { label: 'Assigned', path: '/professor/projects', icon: FolderKanban },
    { label: 'Evaluate', path: '/professor/evaluate', icon: CheckCircle },
    { label: 'Messages', path: '/professor/messages', icon: MessageSquare },
  ];

  const currentNav = user?.role === 'student' ? studentNav : professorNav;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-72 bg-brand-navy text-white h-screen sticky top-0 border-r border-white/5">
         <div className="p-8 flex items-center gap-3 mb-12 border-b border-white/5 pb-10">
            <GraduationCap className="text-brand-gold w-10 h-10" />
            <div>
              <h1 className="text-sm font-bold tracking-widest leading-none">CVRU</h1>
              <p className="text-[10px] text-blue-100/50 font-bold uppercase mt-1">FYP PORTAL</p>
            </div>
         </div>

         <nav className="flex-1 px-4 space-y-2">
            {currentNav.map((item) => (
              <Link 
                key={item.path} 
                to={item.path}
                className={`flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
                  location.pathname === item.path 
                    ? 'bg-brand-blue text-white shadow-lg shadow-brand-blue/20' 
                    : 'text-blue-100/50 hover:bg-white/5 hover:text-white'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
         </nav>

         <div className="p-4 border-t border-white/5">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-bold text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out Securely
            </button>
         </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
         {/* Mobile Header */}
         <header className="lg:hidden p-4 bg-brand-navy flex items-center justify-between sticky top-0 z-50">
            <div className="flex items-center gap-2">
               <GraduationCap className="text-brand-gold w-8 h-8" />
               <span className="text-white font-bold text-xs uppercase tracking-widest">CVRU Portal</span>
            </div>
            <button onClick={() => setSidebarOpen(true)} className="p-2 text-white">
               <Menu className="w-6 h-6" />
            </button>
         </header>

         {/* Top Stats/User Header Desktop */}
         <header className="hidden lg:flex items-center justify-between px-10 py-6 bg-white border-b border-gray-100">
            <div>
               <h2 className="text-xl font-bold text-brand-navy block">Welcome back, {user?.full_name}</h2>
               <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Logged in as {user?.role} • Dr. C.V. Raman University</p>
            </div>
            <div className="flex items-center gap-6">
               <div className="flex bg-gray-50 p-1.5 rounded-xl gap-2 border border-gray-100">
                  <button className="p-2 hover:bg-white rounded-lg text-gray-400 hover:text-brand-blue hover:shadow-sm transition-all relative">
                     <Bell className="w-5 h-5" />
                     <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                  </button>
                  <button className="p-2 hover:bg-white rounded-lg text-gray-400 hover:text-brand-blue hover:shadow-sm transition-all">
                     <MessageSquare className="w-5 h-5" />
                  </button>
               </div>
               <div className="flex items-center gap-4 pl-6 border-l border-gray-200">
                  <div className="text-right">
                     <p className="text-sm font-bold text-brand-navy">{user?.full_name}</p>
                     <p className="text-[10px] text-gray-400 font-bold uppercase">{user?.department || 'University Faculty'}</p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-brand-navy text-brand-gold flex items-center justify-center font-bold text-lg shadow-lg">
                    {user?.full_name[0]}
                  </div>
               </div>
            </div>
         </header>

         <main className="p-6 lg:p-10 flex-1 overflow-auto">
            <Outlet />
         </main>
      </div>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
           <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
           <aside className="absolute top-0 right-0 w-80 h-full bg-brand-navy shadow-2xl flex flex-col motion-safe:animate-in motion-safe:slide-in-from-right">
              <div className="p-8 flex items-center justify-between border-b border-white/5">
                 <div className="flex items-center gap-3">
                    <GraduationCap className="text-brand-gold w-8 h-8" />
                    <span className="text-white font-bold text-xs uppercase tracking-widest">Navigation</span>
                 </div>
                 <button onClick={() => setSidebarOpen(false)} className="text-white bg-white/10 p-2 rounded-lg">
                    <X className="w-6 h-6" />
                 </button>
              </div>
              <nav className="flex-1 p-6 space-y-4">
                 {currentNav.map((item) => (
                   <Link 
                     key={item.path} 
                     to={item.path} 
                     onClick={() => setSidebarOpen(false)}
                     className={`flex items-center gap-4 p-4 rounded-2xl text-sm font-bold transition-all ${
                       location.pathname === item.path ? 'bg-brand-blue text-white' : 'text-blue-100/50'
                     }`}
                   >
                     <item.icon className="w-5 h-5" />
                     {item.label}
                   </Link>
                 ))}
                 <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl text-sm font-bold text-red-400 border border-red-400/20"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </nav>
           </aside>
        </div>
      )}
    </div>
  );
}

// Add this to make standard components work
function CheckCircle(props: any) {
  return <FolderKanban {...props} />
}
