import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  getAllUsers, 
  getCertificates, 
  deleteCertificate,
  addCourse, 
  updateCourse, 
  deleteCourse,
  updateWebsiteSettings,
  exportFullDatabase,
  restoreDatabase,
  updateUserProfile,
  seedInitialData,
  uploadFile
} from '../firebase/dbHelpers';
import { Course, Video, Quiz, UserProfile, Certificate, WebsiteSettings } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  BookOpen, 
  Users, 
  Award, 
  Settings, 
  Plus, 
  Trash2, 
  Edit, 
  Save, 
  Download, 
  Upload, 
  Check, 
  PlusCircle, 
  MinusCircle, 
  LogOut,
  Sparkles,
  ShieldAlert,
  Search,
  BookMarked,
  Layers,
  HelpCircle,
  RefreshCw
} from 'lucide-react';
import { sounds } from '../lib/sounds';

interface AdminDashboardProps {
  setView: (view: string, params?: any) => void;
}

export default function AdminDashboard({ setView }: AdminDashboardProps) {
  const { userProfile, courses, soundEnabled, triggerNotification, refreshCourses } = useApp();
  
  // Tab Routing
  const [activeTab, setActiveTab] = useState<'analytics' | 'courses' | 'students' | 'certificates' | 'settings'>('analytics');

  // DB States
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loadingDb, setLoadingDb] = useState(false);

  // Search/Filters
  const [searchQuery, setSearchQuery] = useState('');

  // Course Creator/Editor modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  
  // Course Form States
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseThumbnail, setCourseThumbnail] = useState('');
  const [courseIntroUrl, setCourseIntroUrl] = useState('');
  const [courseCategory, setCourseCategory] = useState('Development');

  // File Upload states
  const [isUploadingThumbnail, setIsUploadingThumbnail] = useState(false);
  const [thumbnailProgress, setThumbnailProgress] = useState(0);
  const [isUploadingIntro, setIsUploadingIntro] = useState(false);
  const [introProgress, setIntroProgress] = useState(0);
  
  // Videos array in Form
  const [formVideos, setFormVideos] = useState<{ 
    title: string; 
    youtubeURL: string; 
    order: number;
    isUploading?: boolean;
    progress?: number;
  }[]>([
    { title: 'Lesson 1: Getting Started', youtubeURL: 'https://www.youtube.com/watch?v=xJAfLdUgVJg', order: 1 }
  ]);
  
  // Quiz array in Form
  const [formQuiz, setFormQuiz] = useState<{ question: string; options: string[]; answer: number }[]>([
    { 
      question: 'What is the correct answer to this test question?', 
      options: ['Option A', 'Option B', 'Option C', 'Option D'], 
      answer: 0 
    }
  ]);

  // Settings Panel Form State (Super Admin Only)
  const [settingsBanner, setSettingsBanner] = useState('');
  const [settingsWelcome, setSettingsWelcome] = useState('');
  const [settingsBackupFile, setSettingsBackupFile] = useState('');

  // Custom Confirmation / Alert state
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void | Promise<void>;
    confirmText?: string;
    cancelText?: string;
    isDanger?: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const [alertState, setAlertState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
  });

  const openConfirm = (
    title: string,
    message: string,
    onConfirm: () => void | Promise<void>,
    isDanger: boolean = true,
    confirmText: string = 'Confirm',
    cancelText: string = 'Cancel'
  ) => {
    setConfirmState({
      isOpen: true,
      title,
      message,
      onConfirm,
      confirmText,
      cancelText,
      isDanger,
    });
  };

  const openAlert = (title: string, message: string) => {
    setAlertState({
      isOpen: true,
      title,
      message,
    });
  };

  // Load and cache all datasets
  const loadDashboardData = async () => {
    setLoadingDb(true);
    try {
      const u = await getAllUsers();
      setUsers(u);
      const c = await getCertificates();
      setCertificates(c);
      await refreshCourses();

      if (userProfile?.role === 'superadmin') {
        setSettingsBanner("🚀 Welcome to CourseMint — Learn 3D Graphics, Advanced Animations, and Full-Stack Development!");
        setSettingsWelcome("Unleash Your Full Creative Developer Potential");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    if (userProfile) {
      loadDashboardData();
    }
  }, [userProfile]);

  // Form Controls
  const handleOpenCreateForm = () => {
    if (soundEnabled) sounds.playClick();
    setEditingCourseId(null);
    setCourseTitle('');
    setCourseDesc('');
    setCourseThumbnail('https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80');
    setCourseIntroUrl('https://www.youtube.com/watch?v=xJAfLdUgVJg');
    setCourseCategory('Development');
    setFormVideos([{ title: 'Lesson 1: Introduction', youtubeURL: 'https://www.youtube.com/watch?v=xJAfLdUgVJg', order: 1 }]);
    setFormQuiz([{ question: 'Which is correct?', options: ['Option A', 'Option B', 'Option C', 'Option D'], answer: 0 }]);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (course: Course) => {
    if (soundEnabled) sounds.playClick();
    setEditingCourseId(course.id);
    setCourseTitle(course.title);
    setCourseDesc(course.description);
    setCourseThumbnail(course.thumbnail);
    setCourseIntroUrl(course.youtubeURL);
    setCourseCategory(course.category || 'Development');
    
    // Fill videos
    if (course.videos && course.videos.length > 0) {
      setFormVideos(course.videos.map(v => ({ title: v.title, youtubeURL: v.youtubeURL, order: v.order })));
    } else {
      setFormVideos([{ title: 'Lesson 1: Introduction', youtubeURL: course.youtubeURL, order: 1 }]);
    }

    // Fill quiz
    if (course.quiz && course.quiz.questions && course.quiz.questions.length > 0) {
      setFormQuiz(course.quiz.questions.map(q => ({ question: q.question, options: [...q.options], answer: q.answer })));
    } else {
      setFormQuiz([{ question: 'What is the correct answer?', options: ['Option A', 'Option B', 'Option C', 'Option D'], answer: 0 }]);
    }

    setIsFormOpen(true);
  };

  // Upload handler functions for form
  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingThumbnail(true);
    setThumbnailProgress(0);
    try {
      const downloadUrl = await uploadFile(file, 'course-thumbnails', (progress) => {
        setThumbnailProgress(progress);
      });
      setCourseThumbnail(downloadUrl);
      triggerNotification("Thumbnail image uploaded successfully!");
    } catch (err: any) {
      triggerNotification(`Thumbnail upload failed: ${err.message}`);
    } finally {
      setIsUploadingThumbnail(false);
    }
  };

  const handleIntroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingIntro(true);
    setIntroProgress(0);
    try {
      const downloadUrl = await uploadFile(file, 'course-videos', (progress) => {
        setIntroProgress(progress);
      });
      setCourseIntroUrl(downloadUrl);
      triggerNotification("Intro video uploaded successfully!");
    } catch (err: any) {
      triggerNotification(`Intro video upload failed: ${err.message}`);
    } finally {
      setIsUploadingIntro(false);
    }
  };

  const handleLessonVideoUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const copy = [...formVideos];
    copy[idx].isUploading = true;
    copy[idx].progress = 0;
    setFormVideos(copy);

    try {
      const downloadUrl = await uploadFile(file, 'course-videos', (progress) => {
        const pCopy = [...formVideos];
        pCopy[idx].progress = progress;
        setFormVideos(pCopy);
      });
      
      const fCopy = [...formVideos];
      fCopy[idx].youtubeURL = downloadUrl;
      fCopy[idx].isUploading = false;
      setFormVideos(fCopy);
      triggerNotification(`Lesson ${idx + 1} video uploaded successfully!`);
    } catch (err: any) {
      const errCopy = [...formVideos];
      errCopy[idx].isUploading = false;
      setFormVideos(errCopy);
      triggerNotification(`Lesson video upload failed: ${err.message}`);
    }
  };

  const handleAddVideoField = () => {
    setFormVideos([...formVideos, { title: '', youtubeURL: '', order: formVideos.length + 1 }]);
  };

  const handleRemoveVideoField = (idx: number) => {
    if (formVideos.length <= 1) return;
    const copy = [...formVideos];
    copy.splice(idx, 1);
    // recalculate orders
    const reformatted = copy.map((v, i) => ({ ...v, order: i + 1 }));
    setFormVideos(reformatted);
  };

  const handleAddQuizField = () => {
    setFormQuiz([...formQuiz, { question: '', options: ['', '', '', ''], answer: 0 }]);
  };

  const handleRemoveQuizField = (idx: number) => {
    if (formQuiz.length <= 1) return;
    const copy = [...formQuiz];
    copy.splice(idx, 1);
    setFormQuiz(copy);
  };

  // Submit Course Creator / Editor Form
  const handleSubmitCourseForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (soundEnabled) sounds.playClick();
    
    const coursePayload = {
      title: courseTitle,
      description: courseDesc,
      thumbnail: courseThumbnail,
      youtubeURL: courseIntroUrl,
      category: courseCategory
    };

    try {
      // Clean up the videos for DB save by removing state-only fields
      const dbVideos = formVideos.map(({ title, youtubeURL, order }) => ({ title, youtubeURL, order }));

      if (editingCourseId) {
        await updateCourse(editingCourseId, coursePayload, dbVideos, formQuiz);
        triggerNotification(`Course "${courseTitle}" updated successfully!`);
      } else {
        await addCourse(coursePayload, dbVideos, formQuiz);
        triggerNotification(`New course "${courseTitle}" published successfully!`);
      }
      
      setIsFormOpen(false);
      await loadDashboardData();
      if (soundEnabled) sounds.playSuccess();
    } catch (err: any) {
      triggerNotification(`Error saving course: ${err.message}`);
    }
  };

  // Delete Course
  const handleDeleteCourse = (courseId: string) => {
    openConfirm(
      "Confirm Course Deletion",
      "Are you absolutely sure you want to delete this course, including all associated videos and quizzes? This cannot be undone.",
      async () => {
        try {
          await deleteCourse(courseId);
          triggerNotification("Course deleted successfully.");
          await loadDashboardData();
        } catch (err: any) {
          triggerNotification(`Deletion failed: ${err.message}`);
        }
      },
      true,
      "Delete Course"
    );
  };

  // Revoke / Delete Certificate
  const handleDeleteCert = (certId: string) => {
    openConfirm(
      "Confirm Certificate Revocation",
      "Are you sure you want to revoke and delete this completion certificate?",
      async () => {
        try {
          await deleteCertificate(certId);
          triggerNotification("Certificate revoked.");
          await loadDashboardData();
        } catch (err: any) {
          triggerNotification(`Failed to revoke certificate: ${err.message}`);
        }
      },
      true,
      "Revoke Certificate"
    );
  };

  // Super Admin: Update Global Website Settings
  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (soundEnabled) sounds.playClick();

    try {
      await updateWebsiteSettings({
        bannerMessage: settingsBanner,
        welcomeTitle: settingsWelcome
      });
      triggerNotification("Global website settings applied!");
      if (soundEnabled) sounds.playSuccess();
    } catch (err: any) {
      triggerNotification(`Settings update failed: ${err.message}`);
    }
  };

  // Super Admin: Manage User Roles (Students <=> Admins)
  const handleChangeRole = async (uid: string, newRole: 'student' | 'admin' | 'superadmin') => {
    if (soundEnabled) sounds.playClick();
    try {
      await updateUserProfile(uid, { role: newRole });
      triggerNotification("User role updated successfully.");
      await loadDashboardData();
      if (soundEnabled) sounds.playSuccess();
    } catch (err: any) {
      triggerNotification(`Role change failed: ${err.message}`);
    }
  };

  // Super Admin: Database full JSON backup
  const handleBackupDb = async () => {
    if (soundEnabled) sounds.playClick();
    try {
      const dataStr = await exportFullDatabase();
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `coursemint_backup_${new Date().toISOString().slice(0,10)}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      triggerNotification("Database backup file compiled!");
    } catch (e: any) {
      triggerNotification(`Backup failed: ${e.message}`);
    }
  };

  // Super Admin: Database Overwrite Restore
  const handleRestoreDb = () => {
    if (!settingsBackupFile) {
      openAlert(
        "Backup File Required",
        "Please paste the JSON backup contents inside the text area first!"
      );
      return;
    }
    openConfirm(
      "CRITICAL: Overwrite Database",
      "CRITICAL WARNING: This will completely wipe and overwrite your existing database with the backup data. This is IRREVERSIBLE! Proceed?",
      async () => {
        try {
          await restoreDatabase(settingsBackupFile);
          triggerNotification("Database restored successfully!");
          setSettingsBackupFile('');
          await loadDashboardData();
          if (soundEnabled) sounds.playSuccess();
        } catch (e: any) {
          openAlert("Restore Failed", `Restore failed: ${e.message}`);
        }
      },
      true,
      "Overwrite Database"
    );
  };

  // Super Admin: Wipe Database & Re-seed
  const handleResetToFactorySeeds = () => {
    openConfirm(
      "Confirm System Reseed",
      "This will clear out the database setting and reseed the default curriculum and quizzes. Proceed?",
      async () => {
        try {
          await seedInitialData();
          triggerNotification("System reseeded successfully!");
          await loadDashboardData();
        } catch (e: any) {
          triggerNotification(`Reseed failed: ${e.message}`);
        }
      },
      true,
      "Reseed System"
    );
  };

  // Calculation counts for dashboard analytics
  const totalStudents = users.filter(u => u.role === 'student').length;
  const totalAdmins = users.filter(u => u.role === 'admin' || u.role === 'superadmin').length;
  const totalCertificates = certificates.length;
  
  // Extract all video counts across courses
  const totalVideosCount = courses.reduce((acc, curr) => acc + (curr.videos?.length || 0), 0);
  const totalQuizzesCount = courses.length; // 1 quiz per course

  return (
    <div className="min-h-[calc(100vh-73px)] bg-transparent text-slate-800 dark:text-gray-200 transition-colors duration-300 flex relative z-10">
      
      {/* 1. Left Sidebar console navigation */}
      <div className="w-64 border-r border-gray-200/50 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-xl flex flex-col justify-between hidden md:flex transition-colors duration-300 shrink-0">
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2 px-2">
            <span className="inline-block h-2 w-2 rounded-full bg-cyan-500 animate-ping" />
            <span className="text-[11px] font-mono font-bold uppercase text-gray-400 tracking-wider">CONSOLE CONTEXT</span>
          </div>

          <div className="space-y-1">
            <button
              onClick={() => { if (soundEnabled) sounds.playClick(); setActiveTab('analytics'); }}
              className={`w-full py-3 px-4 rounded-xl text-left text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800/40'
              }`}
            >
              <BarChart3 className="h-4.5 w-4.5" />
              Metrics & Analytics
            </button>

            <button
              onClick={() => { if (soundEnabled) sounds.playClick(); setActiveTab('courses'); }}
              className={`w-full py-3 px-4 rounded-xl text-left text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${
                activeTab === 'courses'
                  ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800/40'
              }`}
            >
              <BookOpen className="h-4.5 w-4.5" />
              Manage Courses
            </button>

            <button
              onClick={() => { if (soundEnabled) sounds.playClick(); setActiveTab('students'); }}
              className={`w-full py-3 px-4 rounded-xl text-left text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${
                activeTab === 'students'
                  ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800/40'
              }`}
            >
              <Users className="h-4.5 w-4.5" />
              All Students
            </button>

            <button
              onClick={() => { if (soundEnabled) sounds.playClick(); setActiveTab('certificates'); }}
              className={`w-full py-3 px-4 rounded-xl text-left text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${
                activeTab === 'certificates'
                  ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800/40'
              }`}
            >
              <Award className="h-4.5 w-4.5" />
              Manage Certificates
            </button>

            {userProfile?.role === 'superadmin' && (
              <button
                onClick={() => { if (soundEnabled) sounds.playClick(); setActiveTab('settings'); }}
                className={`w-full py-3 px-4 rounded-xl text-left text-sm font-semibold transition-all flex items-center gap-3 cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400'
                    : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800/40'
                }`}
              >
                <Settings className="h-4.5 w-4.5" />
                Super Settings
              </button>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 dark:border-slate-800/60 text-center">
          <button
            onClick={() => setView('student-dashboard')}
            className="w-full py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 text-xs font-bold font-sans uppercase tracking-wider hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer text-gray-500"
          >
            Student Dashboard
          </button>
        </div>
      </div>

      {/* 2. Main content area */}
      <div className="flex-grow p-6 md:p-10 max-w-7xl mx-auto overflow-y-auto">
        
        {/* Mobile quick-nav selector */}
        <div className="md:hidden flex flex-wrap gap-2 mb-6 bg-white/70 dark:bg-white/5 p-2 rounded-2xl border border-gray-200/50 dark:border-white/10 backdrop-blur-xl">
          {(['analytics', 'courses', 'students', 'certificates', 'settings'] as const).map((tab) => {
            if (tab === 'settings' && userProfile?.role !== 'superadmin') return null;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider ${
                  activeTab === tab
                    ? 'bg-cyan-500 text-white'
                    : 'text-gray-500'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* --- SECTION A: Metrics & Analytics Overview --- */}
        {activeTab === 'analytics' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold font-sans tracking-tight">Metrics Dashboard</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Real-time statistics synchronized with your Cloud Firestore database.</p>
              </div>
              <button 
                onClick={loadDashboardData}
                disabled={loadingDb}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 hover:bg-gray-200 cursor-pointer"
              >
                {loadingDb ? 'Querying...' : 'Sync Datasets'}
              </button>
            </div>

            {/* Counter Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
              <div className="p-6 rounded-3xl bg-white/70 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 backdrop-blur-xl shadow-sm">
                <span className="text-[10px] font-mono font-bold tracking-widest text-gray-400 block uppercase">Total Students</span>
                <span className="text-3xl font-extrabold block mt-2 font-sans text-slate-900 dark:text-white">{totalStudents}</span>
              </div>

              <div className="p-6 rounded-3xl bg-white/70 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 backdrop-blur-xl shadow-sm">
                <span className="text-[10px] font-mono font-bold tracking-widest text-gray-400 block uppercase">Active Courses</span>
                <span className="text-3xl font-extrabold block mt-2 font-sans text-slate-900 dark:text-white">{courses.length}</span>
              </div>

              <div className="p-6 rounded-3xl bg-white/70 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 backdrop-blur-xl shadow-sm">
                <span className="text-[10px] font-mono font-bold tracking-widest text-gray-400 block uppercase">Total Lectures</span>
                <span className="text-3xl font-extrabold block mt-2 font-sans text-slate-900 dark:text-white">{totalVideosCount}</span>
              </div>

              <div className="p-6 rounded-3xl bg-white/70 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 backdrop-blur-xl shadow-sm">
                <span className="text-[10px] font-mono font-bold tracking-widest text-gray-400 block uppercase">Exam Quizzes</span>
                <span className="text-3xl font-extrabold block mt-2 font-sans text-slate-900 dark:text-white">{totalQuizzesCount}</span>
              </div>

              <div className="p-6 rounded-3xl bg-white/70 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 backdrop-blur-xl shadow-sm col-span-2 lg:col-span-1">
                <span className="text-[10px] font-mono font-bold tracking-widest text-gray-400 block uppercase">Certs Issued</span>
                <span className="text-3xl font-extrabold block mt-2 font-sans text-slate-900 dark:text-white">{totalCertificates}</span>
              </div>
            </div>

            {/* Bottom widgets list */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Recent Students */}
              <div className="lg:col-span-2 bg-white/70 dark:bg-white/5 rounded-3xl border border-gray-200/50 dark:border-white/10 backdrop-blur-xl p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-sm font-sans tracking-wide uppercase text-gray-400 flex items-center gap-2">
                  <Users className="h-4.5 w-4.5 text-cyan-500" />
                  RECENT REGISTERED STUDENTS
                </h3>
                <div className="divide-y divide-gray-100 dark:divide-slate-800/60 max-h-[350px] overflow-y-auto">
                  {users.filter(u => u.role === 'student').slice(0, 5).map((student) => (
                    <div key={student.uid} className="py-3 flex items-center justify-between">
                      <div className="min-w-0 flex-grow">
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{student.name}</h4>
                        <span className="text-xs text-gray-500 truncate block mt-0.5">{student.email}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-mono text-gray-400">REGISTERED</span>
                        <span className="text-xs text-slate-500 font-medium block mt-0.5">
                          {student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    </div>
                  ))}
                  {users.filter(u => u.role === 'student').length === 0 && (
                    <p className="text-xs text-gray-400 py-6 text-center">No students registered yet.</p>
                  )}
                </div>
              </div>

              {/* Quick Admin Actions Panel */}
              <div className="bg-white/70 dark:bg-white/5 rounded-3xl border border-gray-200/50 dark:border-white/10 backdrop-blur-xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
                <div className="space-y-4">
                  <h3 className="font-bold text-sm font-sans tracking-wide uppercase text-gray-400 flex items-center gap-2">
                    <Plus className="h-4.5 w-4.5 text-cyan-500" />
                    CONVENIENT COMMANDS
                  </h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Instantly build custom lectures with playlists, and publish to students instantly.
                  </p>
                </div>
                <div className="space-y-2 pt-4 border-t border-gray-100 dark:border-slate-800/50">
                  <button
                    onClick={handleOpenCreateForm}
                    className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-semibold text-xs font-sans uppercase tracking-wider shadow-md shadow-cyan-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    Upload New Course
                  </button>
                  <button
                    onClick={() => setActiveTab('courses')}
                    className="w-full py-3 rounded-xl border border-gray-200 dark:border-slate-800 text-slate-700 dark:text-white font-semibold text-xs font-sans uppercase tracking-wider hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Modify syllabus
                  </button>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* --- SECTION B: Full Course Management Grid --- */}
        {activeTab === 'courses' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold font-sans tracking-tight text-slate-900 dark:text-white">Course Management</h1>
                <p className="text-sm text-gray-500 mt-1">Construct, update or delete custom curriculum and quizzes dynamically.</p>
              </div>
              <button
                onClick={handleOpenCreateForm}
                className="px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-semibold text-xs font-sans uppercase tracking-wider shadow-md shadow-cyan-500/10 cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Upload New Course
              </button>
            </div>

            {/* Courses Table/Grid */}
            <div className="bg-white/70 dark:bg-white/5 rounded-3xl border border-gray-200/50 dark:border-white/10 backdrop-blur-xl overflow-hidden shadow-sm">
              <div className="divide-y divide-gray-150 dark:divide-slate-800">
                {courses.map((course) => (
                  <div key={course.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="h-16 w-16 rounded-2xl overflow-hidden bg-slate-950 shrink-0">
                        <img 
                          src={course.thumbnail} 
                          className="h-full w-full object-cover" 
                          alt="" 
                          referrerPolicy="no-referrer" 
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/images/placeholder.png";
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{course.title}</h4>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-1 font-light max-w-lg">{course.description}</p>
                        <div className="flex flex-wrap gap-3 mt-2 text-[10px] font-mono text-gray-400">
                          <span>Videos: {course.videos?.length || 0}</span>
                          <span>•</span>
                          <span>Quiz Questions: {course.quiz?.questions?.length || 0}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 lg:self-center">
                      <button
                        onClick={() => handleOpenEditForm(course)}
                        className="p-2 rounded-xl border border-gray-200 dark:border-slate-800 text-slate-600 dark:text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-500 transition-all cursor-pointer"
                        title="Edit Course syllabus and quiz"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(course.id)}
                        className="p-2 rounded-xl border border-gray-200 dark:border-slate-800 text-red-500 hover:bg-red-500/10 transition-all cursor-pointer"
                        title="Delete Course Completely"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {courses.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-10">No courses uploaded yet. Click Upload New Course above!</p>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* --- SECTION C: View All Students Progress & Super Admin Roles --- */}
        {activeTab === 'students' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold font-sans tracking-tight text-slate-900 dark:text-white">Active Student Registry</h1>
              <p className="text-sm text-gray-500 mt-1">Audit student portfolios, course progress indexes, and manage permissions.</p>
            </div>

            <div className="relative max-w-md">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <Search className="h-4.5 w-4.5" />
              </span>
              <input
                type="text"
                placeholder="Search students by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/70 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 backdrop-blur-md"
              />
            </div>

            {/* Students Table */}
            <div className="bg-white/70 dark:bg-white/5 rounded-3xl border border-gray-200/50 dark:border-white/10 backdrop-blur-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gray-150 dark:border-slate-800 text-[11px] font-mono font-bold uppercase text-gray-400">
                      <th className="py-4.5 px-6">Name / Email</th>
                      <th className="py-4.5 px-6">System Role</th>
                      <th className="py-4.5 px-6">Curriculum Progress</th>
                      <th className="py-4.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150 dark:divide-slate-800">
                    {users
                      .filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()))
                      .map((user) => (
                        <tr key={user.uid} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/10">
                          <td className="py-4.5 px-6">
                            <h4 className="font-bold text-slate-900 dark:text-white">{user.name}</h4>
                            <span className="text-xs text-gray-400 block mt-0.5">{user.email}</span>
                          </td>
                          <td className="py-4.5 px-6">
                            {userProfile?.role === 'superadmin' ? (
                              <select
                                value={user.role}
                                onChange={(e) => handleChangeRole(user.uid, e.target.value as any)}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-950 border border-gray-200 dark:border-slate-800 text-cyan-600 dark:text-cyan-400 cursor-pointer"
                              >
                                <option value="student">🎓 student</option>
                                <option value="admin">🛡️ admin</option>
                                <option value="superadmin">👑 super admin</option>
                              </select>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-850 text-xs font-mono font-bold uppercase tracking-wider text-gray-500">
                                {user.role}
                              </span>
                            )}
                          </td>
                          <td className="py-4.5 px-6">
                            <div className="space-y-1 max-w-xs">
                              {Object.keys(user.progress || {}).length > 0 ? (
                                Object.keys(user.progress).map(courseId => {
                                  const c = courses.find(cr => cr.id === courseId);
                                  if (!c) return null;
                                  const prog = user.progress[courseId];
                                  return (
                                    <div key={courseId} className="flex justify-between items-center text-xs font-mono">
                                      <span className="truncate max-w-[120px] text-gray-500">{c.title}</span>
                                      <span className="text-emerald-500 font-bold ml-2">
                                        {prog.completedVideos?.length || 0} vids {prog.quizPassed ? '🏆' : '⏳'}
                                      </span>
                                    </div>
                                  );
                                })
                              ) : (
                                <span className="text-xs text-gray-400">No course activity logged.</span>
                              )}
                            </div>
                          </td>
                          <td className="py-4.5 px-6 text-right">
                            {userProfile?.role === 'superadmin' && user.uid !== userProfile.uid ? (
                              <button
                                onClick={async () => {
                                  if (!window.confirm(`Delete ${user.name} completely from CourseMint registry?`)) return;
                                  // In a real application, you might delete from DB
                                  triggerNotification("Delete command triggered. Simulated database cleanup.");
                                }}
                                className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                                title="Delete student user account"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            ) : (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* --- SECTION D: Manage Issued Certificates --- */}
        {activeTab === 'certificates' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold font-sans tracking-tight text-slate-900 dark:text-white">Revoke & Manage Certificates</h1>
              <p className="text-sm text-gray-500 mt-1">Review active graduate licenses, audit completion IDs, and revoke credentials if required.</p>
            </div>

            {/* Certificates Table */}
            <div className="bg-white/70 dark:bg-white/5 rounded-3xl border border-gray-200/50 dark:border-white/10 backdrop-blur-xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-gray-150 dark:border-slate-800 text-[11px] font-mono font-bold uppercase text-gray-400">
                      <th className="py-4.5 px-6">Student Name</th>
                      <th className="py-4.5 px-6">Completed Curriculum</th>
                      <th className="py-4.5 px-6">Credential Hash ID</th>
                      <th className="py-4.5 px-6">Issue Date</th>
                      <th className="py-4.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150 dark:divide-slate-800">
                    {certificates.map((cert) => (
                      <tr key={cert.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/10">
                        <td className="py-4.5 px-6">
                          <span className="font-bold text-slate-950 dark:text-white">{cert.studentName}</span>
                        </td>
                        <td className="py-4.5 px-6">
                          <span className="font-medium text-slate-700 dark:text-gray-300">{cert.courseName}</span>
                        </td>
                        <td className="py-4.5 px-6">
                          <code className="text-xs font-mono text-cyan-600 dark:text-cyan-400 bg-cyan-500/5 px-2.5 py-1 rounded-md">{cert.id}</code>
                        </td>
                        <td className="py-4.5 px-6 text-gray-500">
                          {cert.completedDate}
                        </td>
                        <td className="py-4.5 px-6 text-right">
                          <button
                            onClick={() => handleDeleteCert(cert.id)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 cursor-pointer"
                            title="Revoke Certificate"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {certificates.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-xs text-gray-400">No completion credentials issued yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* --- SECTION E: Website Settings & DB Backup Panel (Super Admin Only) --- */}
        {activeTab === 'settings' && userProfile?.role === 'superadmin' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 max-w-3xl">
            
            {/* Website Settings Form */}
            <div className="bg-white/70 dark:bg-white/5 rounded-3xl border border-gray-200/50 dark:border-white/10 backdrop-blur-xl p-8 shadow-sm space-y-6">
              <h2 className="text-lg font-bold font-sans text-slate-900 dark:text-white flex items-center gap-2">
                <Settings className="h-5 w-5 text-amber-500" />
                Customize Website Interface Settings
              </h2>
              
              <form onSubmit={handleUpdateSettings} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Global Notice Banner Message</label>
                  <input
                    type="text"
                    required
                    value={settingsBanner}
                    onChange={(e) => setSettingsBanner(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800 text-sm focus:border-cyan-500 focus:outline-none transition-colors"
                  />
                  <span className="text-[10px] text-gray-400">Visible at the very top of the landing home screen.</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Landing Welcome Title Headline</label>
                  <input
                    type="text"
                    required
                    value={settingsWelcome}
                    onChange={(e) => setSettingsWelcome(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800 text-sm focus:border-cyan-500 focus:outline-none transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-semibold text-xs font-sans uppercase tracking-wider shadow-md cursor-pointer transition-all"
                >
                  Apply Settings
                </button>
              </form>
            </div>

            {/* Cloud Firestore DB Management (Backup & Restore) */}
            <div className="bg-white/70 dark:bg-white/5 rounded-3xl border border-red-500/20 dark:border-red-500/10 backdrop-blur-xl p-8 shadow-sm space-y-6">
              <h2 className="text-lg font-bold font-sans text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-500" />
                Cloud Firestore Core Administration Panel
              </h2>
              <p className="text-xs text-gray-500 leading-relaxed">
                Backup full collections (users, courses, videos, quizzes, certificates) inside a structured JSON. Overwrite the database with a previously generated backup, or reset collections to factory seeded content.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                
                {/* Export Column */}
                <div className="space-y-3.5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/30 border border-gray-200/50 dark:border-slate-800">
                  <h4 className="font-bold text-xs font-mono text-gray-400 uppercase">1. SECURE DATABASE BACKUP</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">Export all collections dynamically as a clean downloadable JSON file directly.</p>
                  <button
                    onClick={handleBackupDb}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/20 text-xs font-bold font-sans uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all w-full justify-center"
                  >
                    <Download className="h-4 w-4" />
                    Compile & Export DB
                  </button>
                </div>

                {/* Overwrite Column */}
                <div className="space-y-3.5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/30 border border-gray-200/50 dark:border-slate-800">
                  <h4 className="font-bold text-xs font-mono text-red-400 uppercase">2. RE-SEED SEEDED LECTURES</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">Overwrite existing courses & website parameters with seeded default lessons.</p>
                  <button
                    onClick={handleResetToFactorySeeds}
                    className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-bold font-sans uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all w-full justify-center"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Reset to Factory Defaults
                  </button>
                </div>
              </div>

              {/* Paste JSON Import Area */}
              <div className="space-y-3 p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/30 border border-gray-200/50 dark:border-slate-800/60">
                <h4 className="font-bold text-xs font-mono text-gray-400 uppercase">3. RESTORE / OVERWRITE FROM PASTE JSON BACKUP</h4>
                <textarea
                  placeholder="Paste the raw contents of your JSON backup file here..."
                  value={settingsBackupFile}
                  onChange={(e) => setSettingsBackupFile(e.target.value)}
                  className="w-full h-32 px-3 py-2 text-xs font-mono border border-gray-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 text-slate-800 dark:text-white focus:outline-none focus:border-red-500"
                />
                <button
                  onClick={handleRestoreDb}
                  className="px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold font-sans uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Upload className="h-4 w-4" />
                  Restore & Overwrite Database
                </button>
              </div>

            </div>
          </motion.div>
        )}

      </div>

      {/* --- MODAL DIALOG: COURSE CREATOR & SYLLABUS WRITER FORM --- */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-3xl p-6 md:p-8 border border-gray-200 dark:border-slate-800 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto text-slate-800 dark:text-gray-200"
            >
              <div className="flex justify-between items-center border-b border-gray-150 dark:border-slate-800 pb-4">
                <div>
                  <h3 className="font-bold text-xl font-sans text-slate-900 dark:text-white">
                    {editingCourseId ? 'Edit Course Syllabus' : 'Publish New Course'}
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">Author lesson sequences and multiple-choice quizzes dynamically.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

               <form onSubmit={handleSubmitCourseForm} className="space-y-6 text-slate-800 dark:text-slate-100">
                
                {/* 1. General Course Details */}
                <div className="space-y-4">
                  <h4 className="text-xs font-mono font-bold tracking-wider text-cyan-500 uppercase border-b border-gray-100 dark:border-slate-850 pb-1.5 flex items-center gap-1.5">
                    <BookMarked className="h-4 w-4" />
                    1. General Curriculum Parameters
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-400">Course Title Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Intro to Web3 Architecture"
                        value={courseTitle}
                        onChange={(e) => setCourseTitle(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-white"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-400">Course Category</label>
                      <select
                        value={courseCategory}
                        onChange={(e) => setCourseCategory(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-white"
                      >
                        <option value="Development" className="bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100">Development</option>
                        <option value="Graphics" className="bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100">3D Graphics</option>
                        <option value="Animations" className="bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100">Advanced Animations</option>
                        <option value="Architecture" className="bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100">Architecture</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-400">Description Summary</label>
                      <input
                        type="text"
                        required
                        placeholder="Brief pitch of curriculum..."
                        value={courseDesc}
                        onChange={(e) => setCourseDesc(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/20 border border-gray-200/50 dark:border-slate-800/50">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Thumbnail Image</label>
                      <input
                        type="url"
                        required
                        placeholder="e.g., https://unsplash.com/photos/..."
                        value={courseThumbnail}
                        onChange={(e) => setCourseThumbnail(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-white mb-2"
                      />
                      <div className="flex items-center gap-3">
                        <label className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1">
                          <Upload className="h-3 w-3" />
                          Upload File
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleThumbnailUpload}
                            className="hidden"
                          />
                        </label>
                        {isUploadingThumbnail && (
                          <div className="flex-grow flex items-center gap-2">
                            <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full flex-grow overflow-hidden">
                              <div className="h-full bg-cyan-500 transition-all duration-300" style={{ width: `${thumbnailProgress}%` }}></div>
                            </div>
                            <span className="text-[10px] font-mono text-gray-400">{thumbnailProgress}%</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/20 border border-gray-200/50 dark:border-slate-800/50">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Main Intro Video (URL or File)</label>
                      <input
                        type="url"
                        required
                        placeholder="e.g., https://www.youtube.com/watch?v=..."
                        value={courseIntroUrl}
                        onChange={(e) => setCourseIntroUrl(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 focus:outline-none focus:border-cyan-500 text-slate-800 dark:text-white mb-2"
                      />
                      <div className="flex items-center gap-3">
                        <label className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white text-[11px] font-bold cursor-pointer transition-all inline-flex items-center gap-1">
                          <Upload className="h-3 w-3" />
                          Upload MP4 File
                          <input
                            type="file"
                            accept="video/*"
                            onChange={handleIntroUpload}
                            className="hidden"
                          />
                        </label>
                        {isUploadingIntro && (
                          <div className="flex-grow flex items-center gap-2">
                            <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full flex-grow overflow-hidden">
                              <div className="h-full bg-cyan-500 transition-all duration-300" style={{ width: `${introProgress}%` }}></div>
                            </div>
                            <span className="text-[10px] font-mono text-gray-400">{introProgress}%</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Playlist Syllabus editor */}
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-850 pb-1.5">
                    <h4 className="text-xs font-mono font-bold tracking-wider text-cyan-500 uppercase flex items-center gap-1.5">
                      <Layers className="h-4 w-4" />
                      2. Author Lesson Playlist Videos
                    </h4>
                    <button
                      type="button"
                      onClick={handleAddVideoField}
                      className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 cursor-pointer flex items-center gap-1"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      Add video
                    </button>
                  </div>

                  <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                    {formVideos.map((v, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800/60 flex items-start gap-4">
                        <div className="h-7 w-7 rounded-lg bg-cyan-500/10 text-cyan-500 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-grow text-slate-800 dark:text-white">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Video Title</label>
                            <input
                              type="text"
                              required
                              placeholder="Video Lecture Title"
                              value={v.title}
                              onChange={(e) => {
                                const copy = [...formVideos];
                                copy[idx].title = e.target.value;
                                setFormVideos(copy);
                              }}
                              className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Video Stream URL</label>
                            <input
                              type="url"
                              required
                              placeholder="YouTube Link or Uploaded file URL"
                              value={v.youtubeURL}
                              onChange={(e) => {
                                const copy = [...formVideos];
                                copy[idx].youtubeURL = e.target.value;
                                setFormVideos(copy);
                              }}
                              className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-slate-800 dark:text-white focus:outline-none focus:border-cyan-500 mb-1.5"
                            />
                            
                            <div className="flex items-center gap-3">
                              <label className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-semibold cursor-pointer transition-all inline-flex items-center gap-1 shrink-0">
                                <Upload className="h-3 w-3" />
                                Upload MP4 File
                                <input
                                  type="file"
                                  accept="video/*"
                                  onChange={(e) => handleLessonVideoUpload(idx, e)}
                                  className="hidden"
                                />
                              </label>
                              {v.isUploading && (
                                <div className="flex-grow flex items-center gap-1.5">
                                  <div className="h-1 bg-slate-200 dark:bg-slate-800 rounded-full flex-grow overflow-hidden">
                                    <div className="h-full bg-cyan-500 transition-all duration-300" style={{ width: `${v.progress || 0}%` }}></div>
                                  </div>
                                  <span className="text-[9px] font-mono text-gray-400 shrink-0">{v.progress || 0}%</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={formVideos.length <= 1}
                          onClick={() => handleRemoveVideoField(idx)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 disabled:opacity-30 cursor-pointer self-center"
                        >
                          <MinusCircle className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Quiz assessment creator */}
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-850 pb-1.5">
                    <h4 className="text-xs font-mono font-bold tracking-wider text-cyan-500 uppercase flex items-center gap-1.5">
                      <HelpCircle className="h-4 w-4" />
                      3. Create Module Examination Quiz
                    </h4>
                    <button
                      type="button"
                      onClick={handleAddQuizField}
                      className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 cursor-pointer flex items-center gap-1"
                    >
                      <PlusCircle className="h-3.5 w-3.5" />
                      Add question
                    </button>
                  </div>

                  <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                    {formQuiz.map((q, qIdx) => (
                      <div key={qIdx} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800/60 space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-mono font-bold text-gray-400">QUESTION {qIdx + 1}</span>
                          <button
                            type="button"
                            disabled={formQuiz.length <= 1}
                            onClick={() => handleRemoveQuizField(qIdx)}
                            className="p-1 rounded text-red-500 hover:bg-red-500/10 disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Question Text</label>
                          <input
                            type="text"
                            required
                            placeholder="Type evaluation question here..."
                            value={q.question}
                            onChange={(e) => {
                              const copy = [...formQuiz];
                              copy[qIdx].question = e.target.value;
                              setFormQuiz(copy);
                            }}
                            className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-white focus:outline-none"
                          />
                        </div>

                        {/* Options inputs */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="space-y-1">
                              <label className="text-[9px] font-mono font-bold text-gray-400">OPTION {String.fromCharCode(65 + oIdx)}</label>
                              <input
                                type="text"
                                required
                                value={opt}
                                onChange={(e) => {
                                  const copy = [...formQuiz];
                                  copy[qIdx].options[oIdx] = e.target.value;
                                  setFormQuiz(copy);
                                }}
                                className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-white focus:outline-none"
                              />
                            </div>
                          ))}
                        </div>

                        {/* Correct answer index selection */}
                        <div className="space-y-1.5 pt-1">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Correct Answer Designation</label>
                          <div className="flex flex-wrap gap-2">
                            {[0, 1, 2, 3].map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() => {
                                  const copy = [...formQuiz];
                                  copy[qIdx].answer = num;
                                  setFormQuiz(copy);
                                }}
                                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                                  q.answer === num
                                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 border'
                                    : 'bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 text-gray-400 hover:text-white'
                                }`}
                              >
                                Option {String.fromCharCode(65 + num)}
                              </button>
                            ))}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-150 dark:border-slate-800 pt-5 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-5 py-2.5 text-xs font-bold uppercase rounded-xl border border-gray-200 dark:border-slate-800 text-gray-400 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs uppercase tracking-wider shadow-md cursor-pointer flex items-center gap-1"
                  >
                    <Save className="h-4 w-4" />
                    Save & Publish Curriculum
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Confirmation Modal */}
      <AnimatePresence>
        {confirmState.isOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md overflow-hidden bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-2xl relative z-10 text-left"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-2xl ${confirmState.isDanger ? 'bg-red-500/10 text-red-500' : 'bg-cyan-500/10 text-cyan-500'}`}>
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans tracking-tight">
                    {confirmState.title}
                  </h3>
                </div>
                
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-sans">
                  {confirmState.message}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/50 px-6 py-4 flex justify-end gap-3 border-t border-gray-150 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) sounds.playClick();
                    setConfirmState(prev => ({ ...prev, isOpen: false }));
                  }}
                  className="px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border border-gray-200 dark:border-slate-800 text-gray-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer transition-all"
                >
                  {confirmState.cancelText || 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (soundEnabled) sounds.playClick();
                    setConfirmState(prev => ({ ...prev, isOpen: false }));
                    await confirmState.onConfirm();
                  }}
                  className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white cursor-pointer transition-all shadow-md ${
                    confirmState.isDanger 
                      ? 'bg-red-500 hover:bg-red-600 shadow-red-500/10' 
                      : 'bg-cyan-500 hover:bg-cyan-600 shadow-cyan-500/10'
                  }`}
                >
                  {confirmState.confirmText || 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Custom Alert Modal */}
      <AnimatePresence>
        {alertState.isOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md overflow-hidden bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl shadow-2xl relative z-10 text-left"
            >
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-500">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white font-sans tracking-tight">
                    {alertState.title}
                  </h3>
                </div>
                
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-sans">
                  {alertState.message}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/50 px-6 py-4 flex justify-end border-t border-gray-150 dark:border-slate-850">
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) sounds.playClick();
                    setAlertState(prev => ({ ...prev, isOpen: false }));
                  }}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer transition-all shadow-md"
                >
                  OK
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
