/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, lazy, Suspense, ReactNode } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams, useLocation, Navigate, Link } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';

// Lazy loaded views for code-splitting
const Register = lazy(() => import('./pages/Register'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const CoursePlayer = lazy(() => import('./pages/CoursePlayer'));
const Quiz = lazy(() => import('./pages/Quiz'));

import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, AlertCircle, Volume2, RefreshCw, ShieldAlert, ChevronRight, Linkedin, Github, Twitter } from 'lucide-react';
import { sounds } from './lib/sounds';

// Import custom generated anime avatars for the creators
// @ts-ignore
const premAvatar = '/images/developer.jpg';
// @ts-ignore
const sugadevAvatar = '/images/admin.jpg';

// ProtectedRoute component that waits for auth initialization before redirecting
function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { userProfile, loading } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-150px)]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-7 w-7 animate-spin text-cyan-500" />
          <span className="text-xs text-gray-400 font-medium font-sans">Verifying credentials...</span>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && userProfile.role !== 'admin' && userProfile.role !== 'superadmin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-180px)] px-6 text-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-red-500/5 border border-red-500/20 rounded-3xl p-8 backdrop-blur-xl shadow-[0_0_50px_rgba(239,68,68,0.1)]"
        >
          <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-400 mb-6 animate-pulse">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-3 font-sans">Access Denied</h1>
          <p className="text-sm text-gray-400 mb-8 leading-relaxed font-sans">
            You do not have the administrative privileges required to access the Console Panel. If you believe this is an error, please log in with an authorized administrator account.
          </p>
          <div className="flex flex-col gap-3">
            <Link 
              to="/dashboard"
              className="w-full inline-flex items-center justify-center px-6 py-3 bg-red-500 hover:bg-red-600 active:scale-[0.98] transition-all rounded-xl font-medium text-sm text-white shadow-lg shadow-red-500/20 font-sans"
            >
              Go to Learning Dashboard
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return <>{children}</>;
}

// HomeRoute handles initial dashboard routing transitions
function HomeRoute() {
  const { userProfile, loading } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-150px)]">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-7 w-7 animate-spin text-cyan-500" />
          <span className="text-xs text-gray-400 font-medium font-sans">Initializing...</span>
        </div>
      </div>
    );
  }

  if (userProfile) {
    if (userProfile.role === 'admin' || userProfile.role === 'superadmin') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

// Wrappers to parse route parameters and pass them down as component props
function CoursePlayerRoute({ setView }: { setView: (name: string, params?: any) => void }) {
  const { courseId } = useParams<{ courseId: string }>();
  return <CoursePlayer courseId={courseId} setView={setView} />;
}

function QuizRoute({ setView }: { setView: (name: string, params?: any) => void }) {
  const { courseId } = useParams<{ courseId: string }>();
  return <Quiz courseId={courseId} setView={setView} />;
}

function StudentDashboardRoute({ setView }: { setView: (name: string, params?: any) => void }) {
  const location = useLocation();
  const state = location.state as { tab?: string } | undefined;
  return <StudentDashboard setView={setView} initialTab={state?.tab} />;
}

function MainAppContent() {
  const { 
    userProfile, 
    loading, 
    notification, 
    soundEnabled,
    themeColor,
    glassUI,
    neonButtons,
    animatedBackground,
    particleEffects,
    threeDScroll,
    floatingObjects,
    blurEffects,
    gradientAnimations
  } = useApp();
  
  const navigate = useNavigate();
  const location = useLocation();

  // Custom setView wrapper mapping legacy state actions to React Router paths
  const changeView = (name: string, params: any = {}) => {
    if (soundEnabled) {
      sounds.playPageTransition();
    }
    
    // Scroll window to top on navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (name === 'home') {
      navigate('/');
    } else if (name === 'login') {
      navigate('/login');
    } else if (name === 'register') {
      navigate('/register');
    } else if (name === 'student-dashboard') {
      navigate('/dashboard', { state: params });
    } else if (name === 'admin-dashboard') {
      navigate('/admin', { state: params });
    } else if (name === 'course-player') {
      navigate(`/course/${params?.courseId || ''}`);
    } else if (name === 'quiz') {
      navigate(`/quiz/${params?.courseId || ''}`);
    } else {
      navigate('/');
    }
  };

  // Map react router's current path into view name for the Navbar component
  const getCurrentViewName = () => {
    const path = location.pathname;
    if (path === '/') return 'home';
    if (path === '/login') return 'login';
    if (path === '/register') return 'register';
    if (path === '/dashboard') return 'student-dashboard';
    if (path === '/admin') return 'admin-dashboard';
    if (path.startsWith('/course/')) return 'course-player';
    if (path.startsWith('/quiz/')) return 'quiz';
    return 'home';
  };

  const currentView = getCurrentViewName();

  // Seamlessly redirect authenticated users from login/register back to dashboards
  useEffect(() => {
    if (userProfile && (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/register')) {
      if (userProfile.role === 'admin' || userProfile.role === 'superadmin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [userProfile, location.pathname]);

  // Dynamic Background classes based on themeColor
  const bgClass = themeColor === 'white' 
    ? 'bg-slate-50 text-slate-800' 
    : themeColor === 'black' 
    ? 'bg-[#000000] text-white' 
    : themeColor === 'purple' 
    ? 'bg-[#090514] text-slate-100' 
    : 'bg-[#020617] text-slate-100';

  // Dynamic Glow Colors
  const glow1Color = themeColor === 'white' 
    ? 'bg-sky-400/20' 
    : themeColor === 'black' 
    ? 'bg-rose-600/20' 
    : themeColor === 'purple' 
    ? 'bg-fuchsia-600/20' 
    : 'bg-cyan-600/20';

  const glow2Color = themeColor === 'white' 
    ? 'bg-indigo-400/20' 
    : themeColor === 'black' 
    ? 'bg-violet-600/20' 
    : themeColor === 'purple' 
    ? 'bg-purple-600/20' 
    : 'bg-blue-600/20';

  // Animation classes
  const glow1Anim = animatedBackground ? 'animate-pulse-glow' : '';
  const glow2Anim = animatedBackground ? 'animate-float-slow' : '';

  // Blur classes
  const blur1Class = blurEffects ? 'blur-[120px]' : 'blur-[20px]';
  const blur2Class = blurEffects ? 'blur-[150px]' : 'blur-[20px]';

  return (
    <div className={`min-h-screen flex flex-col ${bgClass} transition-colors duration-500 relative overflow-hidden`}>
      {/* Dynamic Ambient Gradient Background Animations overlay */}
      {gradientAnimations && (
        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 via-transparent to-purple-500/5 animate-gradient-bg pointer-events-none z-0" />
      )}

      {/* Background Ambient Glows */}
      <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] ${glow1Color} ${blur1Class} ${glow1Anim} rounded-full pointer-events-none z-0`} />
      <div className={`absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] ${glow2Color} ${blur2Class} ${glow2Anim} rounded-full pointer-events-none z-0`} />
      
      {/* Floating Particles Overlay Decor */}
      {particleEffects && (
        <>
          <div className="absolute top-1/4 left-1/3 w-1.5 h-1.5 bg-cyan-400 rounded-full blur-[1px] opacity-40 pointer-events-none z-0 animate-float-slow" />
          <div className="absolute top-1/2 left-2/3 w-2 h-2 bg-blue-400 rounded-full blur-[1px] opacity-20 pointer-events-none z-0 animate-float-fast" />
          <div className="absolute bottom-1/4 right-1/4 w-1 h-1 bg-purple-400 rounded-full blur-[1px] opacity-30 pointer-events-none z-0 animate-float-slow" />
        </>
      )}
      
      {/* 1. Global Navigation Bar */}
      <Navbar currentView={currentView} setView={changeView} />

      {/* 2. Slide-down Floating Toast Notification banner */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -40, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -40, x: '-50%' }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-slate-900 border border-emerald-500/25 shadow-2xl flex items-center gap-3 text-sm text-white backdrop-blur-md max-w-md w-[90%] select-none font-sans"
          >
            <div className="h-6 w-6 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
              <Sparkles className="h-4 w-4 animate-spin" />
            </div>
            <p className="flex-grow text-xs font-semibold">{notification}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Render View Panel with Suspense and Router mapping */}
      <main className="flex-grow">
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-[calc(100vh-150px)]">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="h-7 w-7 animate-spin text-cyan-500" />
              <span className="text-xs text-gray-400 font-medium">Loading module...</span>
            </div>
          </div>
        }>
          <Routes>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/home" element={<Home setView={changeView} />} />
            <Route path="/login" element={<Login setView={changeView} />} />
            <Route path="/register" element={<Register setView={changeView} />} />
            
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <StudentDashboardRoute setView={changeView} />
              </ProtectedRoute>
            } />
            
            <Route path="/admin" element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard setView={changeView} />
              </ProtectedRoute>
            } />
            
            <Route path="/course/:courseId" element={
              <ProtectedRoute>
                <CoursePlayerRoute setView={changeView} />
              </ProtectedRoute>
            } />
            
            <Route path="/quiz/:courseId" element={
              <ProtectedRoute>
                <QuizRoute setView={changeView} />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Suspense>

        {/* Website Team (Developer & Admin) Section */}
        <section className="developer-section" id="developer-section">
          <h2>Website Team</h2>
          <div className="developer-container">
            {/* Developer */}
            <div className="developer-card relative group">
              <img 
                src="/images/developer.jpg" 
                alt="S.PremKumar" 
                referrerPolicy="no-referrer"
                className="team-image transition-all duration-300"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/images/placeholder.png";
                }}
              />
              <h3>S.PremKumar</h3>
              <h4>💻 Developer & Creator</h4>
              
              {/* Social Media Links */}
              <div className="flex items-center justify-center gap-3 mt-2 mb-4">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-full bg-slate-800 hover:bg-[#0077b5]/20 text-gray-400 hover:text-[#0077b5] transition-all cursor-pointer border border-slate-700/50 hover:border-[#0077b5]/30 inline-flex items-center justify-center"
                  title="Connect on LinkedIn"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-full bg-slate-800 hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer border border-slate-700/50 hover:border-white/20 inline-flex items-center justify-center"
                  title="Connect on GitHub"
                >
                  <Github className="h-4 w-4" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-full bg-slate-800 hover:bg-[#1da1f2]/20 text-gray-400 hover:text-[#1da1f2] transition-all cursor-pointer border border-slate-700/50 hover:border-[#1da1f2]/30 inline-flex items-center justify-center"
                  title="Connect on Twitter"
                >
                  <Twitter className="h-4 w-4" />
                </a>
              </div>

              <p>
                S.PremKumar is the Creator and Developer of the CourseMint
                platform. He designed and developed the website with a
                modern UI, responsive design, secure authentication,
                fast performance, and a better learning experience.
              </p>
            </div>

            {/* Admin */}
            <div className="developer-card relative group">
              <img 
                src="/images/admin.jpg" 
                alt="L.Sugadev" 
                referrerPolicy="no-referrer"
                className="team-image transition-all duration-300"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/images/placeholder.png";
                }}
              />
              <h3>L.Sugadev</h3>
              <h4>🛡️ Admin & Management</h4>
              
              {/* Social Media Links */}
              <div className="flex items-center justify-center gap-3 mt-2 mb-4">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-full bg-slate-800 hover:bg-[#0077b5]/20 text-gray-400 hover:text-[#0077b5] transition-all cursor-pointer border border-slate-700/50 hover:border-[#0077b5]/30 inline-flex items-center justify-center"
                  title="Connect on LinkedIn"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-full bg-slate-800 hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer border border-slate-700/50 hover:border-white/20 inline-flex items-center justify-center"
                  title="Connect on GitHub"
                >
                  <Github className="h-4 w-4" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-full bg-slate-800 hover:bg-[#1da1f2]/20 text-gray-400 hover:text-[#1da1f2] transition-all cursor-pointer border border-slate-700/50 hover:border-[#1da1f2]/30 inline-flex items-center justify-center"
                  title="Connect on Twitter"
                >
                  <Twitter className="h-4 w-4" />
                </a>
              </div>

              <p>
                L.Sugadev manages CourseMint administration, student
                support, course management, content updates,
                website monitoring, and overall platform operations.
              </p>
            </div>
          </div>
        </section>

        {/* 24×7 Contact Support */}
        <section className="contact-support">
          <h2>📞 24×7 Contact Support</h2>
          <p>Need help? Our support team is available 24 hours a day, 7 days a week.</p>
          <div className="contact-box">
            <div className="contact-item">
              <h3>📧 Email</h3>
              <a href="mailto:coursemintwebsite@gmail.com">
                coursemintwebsite@gmail.com
              </a>
            </div>
            <div className="contact-item">
              <h3>🕒 Support Hours</h3>
              <p>24 Hours × 7 Days</p>
            </div>
            <div className="contact-item">
              <h3>💬 Response Time</h3>
              <p>Within 24 Hours</p>
            </div>
          </div>
        </section>
      </main>

    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppProvider>
        <MainAppContent />
      </AppProvider>
    </Router>
  );
}
