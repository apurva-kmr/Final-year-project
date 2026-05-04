import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages (to be created)
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

// Student
import StudentDashboard from './pages/student/Dashboard';
import StudentProjects from './pages/student/Projects';
import SubmitProject from './pages/student/SubmitProject';
import ProjectDetail from './pages/student/ProjectDetail';

// Professor
import ProfessorDashboard from './pages/professor/Dashboard';
import ProfessorProjects from './pages/professor/Projects';
import EvaluateProject from './pages/professor/EvaluateProject';

// Shared Layout
import Layout from './components/common/Layout';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: string[] }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="h-screen w-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/" replace />;

  return <>{children}</>;
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Student Routes */}
      <Route path="/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="projects" element={<StudentProjects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="submit" element={<SubmitProject />} />
      </Route>

      {/* Professor Routes */}
      <Route path="/professor" element={
        <ProtectedRoute allowedRoles={['professor']}>
          <Layout />
        </ProtectedRoute>
      }>
        <Route path="dashboard" element={<ProfessorDashboard />} />
        <Route path="projects" element={<ProfessorProjects />} />
        <Route path="projects/:id/evaluate" element={<EvaluateProject />} />
      </Route>
    </Routes>
  );
}
