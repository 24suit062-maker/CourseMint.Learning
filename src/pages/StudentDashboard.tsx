import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  updateUserProfile, 
  getUserCertificates, 
  issueCertificate 
} from '../firebase/dbHelpers';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  Trophy, 
  User, 
  Compass, 
  Clock, 
  Award, 
  Download, 
  CheckCircle2, 
  Play, 
  ArrowRight,
  Sparkles,
  RefreshCw,
  Camera
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { sounds } from '../lib/sounds';

interface StudentDashboardProps {
  setView: (view: string, params?: any) => void;
  initialTab?: string;
}

export default function StudentDashboard({ setView, initialTab = 'courses' }: StudentDashboardProps) {
  const { userProfile, courses, soundEnabled, triggerNotification, refreshProfile, refreshCourses } = useApp();
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loadingCerts, setLoadingCerts] = useState(false);
  const [editingName, setEditingName] = useState('');
  const [profileAvatar, setProfileAvatar] = useState(0);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [streak, setStreak] = useState(3);
  const [dailyGoalCount, setDailyGoalCount] = useState(1);

  // Cool cartoon developer avatars
  const avatars = [
    "👩‍💻", "👨‍💻", "🤖", "🚀", "🌟", "🔥", "🦄", "🎯"
  ];

  useEffect(() => {
    if (userProfile) {
      // Load streak from localStorage or calculate based on profile
      const storedStreak = localStorage.getItem(`coursemint_streak_${userProfile.uid}`);
      if (storedStreak) {
        setStreak(parseInt(storedStreak, 10));
      } else {
        const initial = 3; // default initial streak
        setStreak(initial);
        localStorage.setItem(`coursemint_streak_${userProfile.uid}`, initial.toString());
      }

      const storedGoal = localStorage.getItem(`coursemint_goal_${userProfile.uid}`);
      if (storedGoal) {
        setDailyGoalCount(parseInt(storedGoal, 10));
      } else {
        const initialGoal = 1;
        setDailyGoalCount(initialGoal);
        localStorage.setItem(`coursemint_goal_${userProfile.uid}`, initialGoal.toString());
      }
    }
  }, [userProfile]);

  const handleClaimStreakCheckIn = () => {
    if (!userProfile) return;
    if (soundEnabled) sounds.playSuccess();
    const newStreak = streak + 1;
    setStreak(newStreak);
    localStorage.setItem(`coursemint_streak_${userProfile.uid}`, newStreak.toString());
    triggerNotification(`Day ${newStreak} check-in claimed! Your learning momentum is off the charts! 🚀`);
  };

  useEffect(() => {
    if (userProfile) {
      setEditingName(userProfile.name);
      // Select avatar index if cached in user profile photo property, otherwise fallback to index 0
      const savedAvatarIdx = parseInt(userProfile.photo || '0');
      setProfileAvatar(isNaN(savedAvatarIdx) ? 0 : savedAvatarIdx);
    }
  }, [userProfile]);

  const loadCertificates = async () => {
    if (!userProfile) return;
    setLoadingCerts(true);
    try {
      const certs = await getUserCertificates(userProfile.uid);
      setCertificates(certs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingCerts(false);
    }
  };

  useEffect(() => {
    loadCertificates();
    refreshCourses();
  }, [userProfile]);

  // Helper to calculate course progress
  const getCourseProgress = (courseId: string) => {
    if (!userProfile || !userProfile.progress || !userProfile.progress[courseId]) {
      return { percentage: 0, completedCount: 0, totalCount: 0, quizPassed: false };
    }

    const course = courses.find(c => c.id === courseId);
    if (!course) return { percentage: 0, completedCount: 0, totalCount: 0, quizPassed: false };

    const totalVideos = course.videos?.length || 0;
    const completedVideos = userProfile.progress[courseId].completedVideos?.length || 0;
    const quizPassed = userProfile.progress[courseId].quizPassed || false;

    const percentage = totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;
    return {
      percentage,
      completedCount: completedVideos,
      totalCount: totalVideos,
      quizPassed
    };
  };

  const getContinueWatchingCourse = () => {
    if (!userProfile || courses.length === 0) return null;
    
    let bestCourse = null;
    let maxPercent = -1;

    for (const course of courses) {
      const { percentage } = getCourseProgress(course.id);
      if (percentage > 0 && percentage < 100) {
        if (percentage > maxPercent) {
          maxPercent = percentage;
          bestCourse = course;
        }
      }
    }

    // Fallback to the first course if no course has active progress
    return bestCourse || courses[0];
  };

  const continueCourse = getContinueWatchingCourse();

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setUpdatingProfile(true);
    if (soundEnabled) sounds.playClick();

    try {
      await updateUserProfile(userProfile.uid, {
        name: editingName,
        photo: profileAvatar.toString()
      });
      await refreshProfile();
      if (soundEnabled) sounds.playSuccess();
      triggerNotification('Profile settings updated successfully!');
    } catch (err: any) {
      triggerNotification(`Error updating profile: ${err.message}`);
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Generate and download elegant PDF certificate
  const downloadPDFCertificate = (cert: any) => {
    if (soundEnabled) sounds.playClick();
    triggerNotification(`Compiling certificate for ${cert.courseName}...`);

    try {
      // Create landscape PDF
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const width = doc.internal.pageSize.getWidth(); // 297mm
      const height = doc.internal.pageSize.getHeight(); // 210mm

      // Background styling (Very light off-white/cream canvas)
      doc.setFillColor(252, 252, 250);
      doc.rect(0, 0, width, height, 'F');

      // Outer border (emerald/cyan gradient feeling)
      doc.setDrawColor(16, 185, 129); // Emerald
      doc.setLineWidth(1.5);
      doc.rect(10, 10, width - 20, height - 20);

      // Inner elegant thin border
      doc.setDrawColor(6, 182, 212); // Cyan
      doc.setLineWidth(0.5);
      doc.rect(12, 12, width - 24, height - 24);

      // Decorative corners
      doc.setFillColor(16, 185, 129);
      doc.rect(9, 9, 8, 8, 'F');
      doc.rect(width - 17, 9, 8, 8, 'F');
      doc.rect(9, height - 17, 8, 8, 'F');
      doc.rect(width - 17, height - 17, 8, 8, 'F');

      // Golden center emblem representation
      doc.setFillColor(245, 158, 11); // Amber
      doc.circle(width / 2, 42, 12, 'F');
      doc.setFillColor(252, 252, 250);
      doc.circle(width / 2, 42, 10.5, 'F');
      
      doc.setTextColor(245, 158, 11);
      doc.setFont('times', 'bold');
      doc.setFontSize(16);
      doc.text("CM", width / 2, 45, { align: 'center' });

      // Title
      doc.setTextColor(15, 23, 42); // slate-900
      doc.setFont('times', 'bold');
      doc.setFontSize(28);
      doc.text("CERTIFICATE OF MASTER COMPLIANCE", width / 2, 75, { align: 'center' });

      doc.setTextColor(100, 116, 139); // slate-500
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);
      doc.text("THIS CERTIFICATE IS PROUDLY GRANTED TO", width / 2, 90, { align: 'center' });

      // Student Name (Big, bold, italic/serif)
      doc.setTextColor(16, 185, 129); // emerald-500
      doc.setFont('times', 'bolditalic');
      doc.setFontSize(32);
      doc.text(cert.studentName.toUpperCase(), width / 2, 108, { align: 'center' });

      // Line decoration
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.setLineWidth(0.5);
      doc.line(width / 2 - 60, 115, width / 2 + 60, 115);

      // Description text
      doc.setTextColor(71, 85, 105); // slate-600
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const desc = `for successfully satisfying all course prerequisites, completing 100% of the structured lesson videos, and demonstrating mastery by securing a perfect evaluation score on the final exam of`;
      
      const splitDesc = doc.splitTextToSize(desc, 190);
      doc.text(splitDesc, width / 2, 126, { align: 'center' });

      // Course Name
      doc.setTextColor(6, 182, 212); // cyan-500
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(`"${cert.courseName}"`, width / 2, 148, { align: 'center' });

      // Footer Info
      doc.setTextColor(148, 163, 184); // slate-400
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      
      // Date and Verification ID
      doc.text(`Completed Date: ${cert.completedDate}`, 25, 178);
      doc.text(`Certificate ID: ${cert.id}`, 25, 184);

      // --- SIGNATURE 1: DEVELOPER & CREATOR (S. PremKumar) ---
      // Signature cursive/handwriting representation in elegant pen blue ink
      doc.setFont('times', 'italic');
      doc.setFontSize(15);
      doc.setTextColor(26, 54, 131); // Ink blue
      doc.text("S. PremKumar", 125, 171, { align: 'center' });

      // Handwriting signature flourishes (loops, swoops, lines matching the style of genuine cursive)
      doc.setDrawColor(26, 54, 131);
      doc.setLineWidth(0.45);
      doc.ellipse(112, 169, 3.5, 5, 'S'); // Left start-loop flourish
      doc.line(107, 174, 143, 174); // Smooth underline sweep
      doc.line(108, 174.5, 146, 173.5); // Elegant double-sweep
      doc.line(141, 168, 144, 175); // Sharp cross-loop
      doc.line(144, 175, 140, 176); // Loop back

      // Printed label and title
      doc.setDrawColor(191, 219, 254); // Soft blue divider line
      doc.setLineWidth(0.5);
      doc.line(95, 178, 155, 178); // Solid divider line

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("S. PremKumar", 125, 183, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text("Developer & Creator", 125, 188, { align: 'center' });


      // --- SIGNATURE 2: ADMIN & MANAGEMENT (L. Sugadev) ---
      // Signature cursive/handwriting representation in elegant pen blue ink
      doc.setFont('times', 'italic');
      doc.setFontSize(15);
      doc.setTextColor(26, 54, 131); // Ink blue
      doc.text("L. Sugadev", 215, 171, { align: 'center' });

      // Handwriting signature flourishes (looping L and sharp administrative cross-strokes)
      doc.setDrawColor(26, 54, 131);
      doc.setLineWidth(0.45);
      doc.ellipse(203, 169, 4.2, 5.8, 'S'); // High L-loop swirl
      doc.line(197, 175, 233, 166); // Fast sharp stroke
      doc.line(199, 175.5, 236, 174); // Underline swash
      doc.ellipse(230, 171, 2.2, 4.2, 'S'); // Ending flourish loop

      // Printed label and title
      doc.setDrawColor(191, 219, 254); // Soft blue divider line
      doc.setLineWidth(0.5);
      doc.line(185, 178, 245, 178); // Solid divider line

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text("L. Sugadev", 215, 183, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text("Admin & Management", 215, 188, { align: 'center' });

      // Save PDF
      doc.save(`CourseMint_Certificate_${cert.id}.pdf`);
      triggerNotification("Certificate downloaded successfully!");
    } catch (e) {
      console.error(e);
      triggerNotification("Failed to compile certificate PDF. Try again.");
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] bg-transparent text-slate-800 dark:text-gray-200 transition-colors duration-300 relative z-10">
      
      {/* Upper Dashboard Welcome Area */}
      <div className="bg-white/70 dark:bg-white/5 border-b border-gray-200/50 dark:border-white/10 px-6 py-8 md:px-12 transition-colors duration-300 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="text-5xl md:text-6xl p-3 bg-gray-100 dark:bg-white/10 border border-transparent dark:border-white/10 rounded-3xl shadow-inner select-none leading-none flex items-center justify-center">
              {avatars[profileAvatar]}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold font-sans tracking-tight">
                Welcome back, {userProfile?.name}!
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                Track your active lecture progress, complete quizzes, and claim your accredited completion credentials.
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="px-5 py-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-3">
              <Trophy className="h-5 w-5 shrink-0" />
              <div>
                <span className="text-xs font-mono block leading-3 text-gray-400">PASSED QUIZZES</span>
                <span className="text-lg font-bold">
                  {Object.values(userProfile?.progress || {}).filter((p: any) => p.quizPassed).length}
                </span>
              </div>
            </div>

            <div className="px-5 py-3 rounded-2xl bg-cyan-500/5 border border-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center gap-3">
              <Award className="h-5 w-5 shrink-0" />
              <div>
                <span className="text-xs font-mono block leading-3 text-gray-400">CERTIFICATES</span>
                <span className="text-lg font-bold">{certificates.length}</span>
              </div>
            </div>

            {/* Learning Streak */}
            <div className="px-5 py-3 rounded-2xl bg-amber-500/5 border border-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center gap-3">
              <span className="text-2xl animate-pulse select-none shrink-0">🔥</span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono block leading-3 text-gray-400">DAILY STREAK</span>
                  <button 
                    onClick={handleClaimStreakCheckIn}
                    className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-500 text-amber-500 hover:text-slate-900 font-bold transition-all cursor-pointer scale-90"
                    title="Check in for today!"
                  >
                    Check In
                  </button>
                </div>
                <span className="text-lg font-bold">{streak} Days</span>
              </div>
            </div>

            {/* Daily Goal Tracker */}
            <div className="px-5 py-3 rounded-2xl bg-purple-500/5 border border-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center gap-3 shrink-0">
              <span className="text-2xl shrink-0">🎯</span>
              <div>
                <span className="text-xs font-mono block leading-3 text-gray-400">DAILY GOAL</span>
                <span className="text-lg font-bold">{dailyGoalCount}/2 Lectures</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sections */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10">
        
        {/* Secondary Navigation (Tabs) */}
        <div className="flex gap-2 border-b border-gray-200 dark:border-white/10 mb-8 pb-px">
          <button
            onClick={() => {
              if (soundEnabled) sounds.playClick();
              setActiveTab('courses');
            }}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'courses'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <BookOpen className="h-4.5 w-4.5" />
            My Courses
          </button>

          <button
            onClick={() => {
              if (soundEnabled) sounds.playClick();
              setActiveTab('certificates');
              loadCertificates();
            }}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'certificates'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <Award className="h-4.5 w-4.5" />
            My Certificates
          </button>

          <button
            onClick={() => {
              if (soundEnabled) sounds.playClick();
              setActiveTab('profile');
            }}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'profile'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            <User className="h-4.5 w-4.5" />
            Profile Settings
          </button>
        </div>

        {/* Tab 1: Courses Catalog and Active Courses */}
        {activeTab === 'courses' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-10"
          >
            {/* Continue Watching section */}
            {continueCourse && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-sans flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                  </span>
                  🎥 Continue Watching
                </h2>
                
                <motion.div 
                  whileHover={{ y: -3 }}
                  className="w-full rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-white/10 overflow-hidden shadow-2xl relative"
                >
                  {/* Decorative ambient lights */}
                  <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-cyan-500/10 blur-[60px] pointer-events-none" />
                  <div className="absolute -left-16 -bottom-16 w-48 h-48 rounded-full bg-purple-500/10 blur-[60px] pointer-events-none" />
                  
                  <div className="flex flex-col lg:flex-row">
                    {/* Course info */}
                    <div className="p-8 lg:p-10 flex-1 flex flex-col justify-between z-10">
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 text-[10px] font-mono font-bold tracking-widest uppercase">
                            ACTIVE CURRICULUM
                          </span>
                          <span className="text-xs text-gray-400 font-mono">
                            {getCourseProgress(continueCourse.id).percentage}% Completed
                          </span>
                        </div>
                        <h3 className="text-2xl font-black text-white font-sans tracking-tight leading-tight">
                          {continueCourse.title}
                        </h3>
                        <p className="text-gray-400 text-sm mt-3 font-light leading-relaxed max-w-xl">
                          {continueCourse.description}
                        </p>
                      </div>

                      <div className="mt-8 space-y-4">
                        {/* Animated progress bar */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-mono font-bold">
                            <span className="text-gray-500">COURSE PLAYBACK STATUS</span>
                            <span className="text-cyan-400">{getCourseProgress(continueCourse.id).percentage}%</span>
                          </div>
                          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${getCourseProgress(continueCourse.id).percentage}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className="h-full bg-gradient-to-r from-cyan-500 to-violet-500 rounded-full"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <button
                            onClick={() => {
                              if (soundEnabled) sounds.playClick();
                              setView('course-player', { courseId: continueCourse.id });
                            }}
                            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/10 cursor-pointer flex items-center gap-2 transform active:scale-95 transition-all"
                          >
                            <Play className="h-4 w-4 fill-current text-white" />
                            Resume Lecture Playback
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Image / Thumbnail side */}
                    <div className="lg:w-96 h-56 lg:h-auto relative overflow-hidden bg-slate-950 shrink-0">
                      <img 
                        src={continueCourse.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"}
                        alt={continueCourse.title}
                        className="w-full h-full object-cover opacity-80"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/images/placeholder.png";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-transparent to-slate-900" />
                      
                      {/* Floating play bubble */}
                      <button 
                        onClick={() => {
                          if (soundEnabled) sounds.playClick();
                          setView('course-player', { courseId: continueCourse.id });
                        }}
                        className="absolute inset-0 flex items-center justify-center group cursor-pointer"
                      >
                        <div className="h-16 w-16 rounded-full bg-white/10 border border-white/25 backdrop-blur-md flex items-center justify-center text-white shadow-2xl group-hover:scale-110 group-hover:bg-cyan-500 group-hover:border-cyan-400 transition-all duration-300">
                          <Play className="h-6 w-6 fill-current text-white translate-x-0.5" />
                        </div>
                      </button>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <h2 className="text-xl font-bold font-sans">Available Curriculum</h2>
              <button 
                onClick={refreshCourses}
                className="p-2 text-xs font-mono rounded-lg border border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-900 cursor-pointer flex items-center gap-1.5 text-gray-500"
              >
                <RefreshCw className="h-3 w-3 animate-spin" />
                Refresh courses
              </button>
            </div>

            {courses.length === 0 ? (
              <div className="text-center py-20 rounded-3xl bg-white/70 dark:bg-white/5 border border-gray-100 dark:border-white/10 backdrop-blur-xl">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-bold">No Courses Seeded Yet</h3>
                <p className="text-sm text-gray-500 mt-1">Check back later or use an admin account to upload custom lessons!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => {
                  const { percentage, completedCount, totalCount, quizPassed } = getCourseProgress(course.id);
                  const isCompleted = percentage === 100 && quizPassed;

                  return (
                    <motion.div
                      key={course.id}
                      whileHover={{ y: -5 }}
                      transition={{ type: "spring", stiffness: 150 }}
                      className="rounded-3xl bg-white/70 dark:bg-white/5 border border-gray-200/50 dark:border-white/10 backdrop-blur-xl overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
                    >
                      {/* Thumbnail */}
                      <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                        <img 
                          src={course.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"} 
                          alt={course.title}
                          className="h-full w-full object-cover opacity-90 hover:scale-105 transition-transform duration-500"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/images/placeholder.png";
                          }}
                        />
                        
                        {/* Course metadata tag */}
                        <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase">
                          {totalCount} videos
                        </div>
                      </div>

                      {/* Details */}
                      <div className="p-6 flex-grow flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-lg font-sans leading-snug text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors">
                            {course.title}
                          </h3>
                          <p className="text-gray-500 dark:text-gray-400 text-xs mt-2 line-clamp-2 font-light leading-relaxed">
                            {course.description}
                          </p>
                        </div>

                        {/* Progress Bar container */}
                        <div className="mt-6 pt-5 border-t border-gray-100 dark:border-slate-800/60">
                          <div className="flex justify-between text-xs font-mono font-bold mb-1.5">
                            <span className="text-gray-400">PROGRESS</span>
                            <span className="text-emerald-500">{percentage}%</span>
                          </div>
                          
                          <div className="h-2 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full transition-all duration-500" 
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          {/* Quick indicators */}
                          <div className="mt-3.5 flex items-center justify-between">
                            <span className="text-[11px] font-mono text-gray-500 flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {completedCount}/{totalCount} lectures
                            </span>

                            {quizPassed ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-mono font-bold uppercase">
                                <CheckCircle2 className="h-3 w-3" />
                                Exam Passed
                              </span>
                            ) : percentage === 100 ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-mono font-bold uppercase animate-pulse">
                                Quiz Required
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {/* Action trigger button */}
                      <div className="px-6 pb-6 pt-2">
                        {isCompleted ? (
                          <button
                            onClick={async () => {
                              // Ensure certificate is issued, then download
                              const match = certificates.find(ct => ct.courseId === course.id);
                              if (match) {
                                downloadPDFCertificate(match);
                              } else {
                                // Issue certificate first
                                if (soundEnabled) sounds.playClick();
                                triggerNotification("Issuing your certificate credentials...");
                                const newCert = await issueCertificate(userProfile.uid, userProfile.name, course.id, course.title);
                                await loadCertificates();
                                downloadPDFCertificate(newCert);
                              }
                            }}
                            className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs font-sans uppercase tracking-wider shadow-lg shadow-emerald-500/15 cursor-pointer flex items-center justify-center gap-1.5 transform active:scale-95 transition-all"
                          >
                            <Download className="h-4 w-4" />
                            Download Certificate
                          </button>
                        ) : percentage === 100 && !quizPassed ? (
                          <button
                            onClick={() => {
                              if (soundEnabled) sounds.playClick();
                              setView('quiz', { courseId: course.id });
                            }}
                            className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-extrabold text-xs font-sans uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 transform active:scale-95 transition-all"
                          >
                            <Trophy className="h-4 w-4" />
                            Start Course Quiz
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              if (soundEnabled) sounds.playClick();
                              setView('course-player', { courseId: course.id });
                            }}
                            className="w-full py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-xs font-sans uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Play className="h-3.5 w-3.5 fill-current text-slate-800 dark:text-white" />
                            {percentage > 0 ? 'Resume Course' : 'Start Course'}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 2: Certificate Vault */}
        {activeTab === 'certificates' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <h2 className="text-xl font-bold font-sans">Accredited Credentials</h2>

            {loadingCerts ? (
              <div className="text-center py-10 font-mono text-xs">Retrieving secure key hashes...</div>
            ) : certificates.length === 0 ? (
              <div className="text-center py-16 rounded-3xl bg-white/70 dark:bg-white/5 border border-gray-150 dark:border-white/10 backdrop-blur-xl max-w-2xl mx-auto">
                <Award className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold">No Certificates Unlocked Yet</h3>
                <p className="text-sm text-gray-400 mt-1">Complete 100% of any course playlist and score perfectly on the module quiz to instantly unlock elegant PDF certificates!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                {certificates.map((cert) => (
                  <div 
                    key={cert.id}
                    className="p-6 rounded-3xl bg-white/70 dark:bg-white/5 border border-emerald-500/20 dark:border-white/10 backdrop-blur-xl flex items-start gap-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full translate-x-8 -translate-y-8" />
                    
                    <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                      <Award className="h-6 w-6" />
                    </div>

                    <div className="flex-grow min-w-0">
                      <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-500 block">SECURE CREDENTIAL</span>
                      <h3 className="font-bold text-base text-slate-900 dark:text-white truncate mt-1">
                        {cert.courseName}
                      </h3>
                      <p className="text-[11px] font-mono text-gray-400 mt-1">ID: {cert.id}</p>
                      <p className="text-xs text-gray-500 mt-2">Issued on {cert.completedDate}</p>

                      <button
                        onClick={() => downloadPDFCertificate(cert)}
                        className="mt-4 px-4 py-2 text-xs font-bold font-sans uppercase tracking-wider rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-500/10 hover:text-emerald-500 text-slate-800 dark:text-white transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download PDF Document
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Tab 3: Profile Settings */}
        {activeTab === 'profile' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-2xl bg-white/70 dark:bg-white/5 rounded-3xl border border-gray-150 dark:border-white/10 backdrop-blur-xl p-8 shadow-sm"
          >
            <h2 className="text-xl font-bold font-sans mb-6">Profile Settings</h2>

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              {/* Avatar Picker */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Choose Avatar</label>
                <div className="flex flex-wrap gap-3">
                  {avatars.map((avatar, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (soundEnabled) sounds.playClick();
                        setProfileAvatar(idx);
                      }}
                      className={`h-14 w-14 text-3xl rounded-2xl flex items-center justify-center transition-all cursor-pointer select-none ${
                        profileAvatar === idx
                          ? 'bg-emerald-500/10 ring-2 ring-emerald-500 text-emerald-400 scale-105'
                          : 'bg-gray-100 dark:bg-slate-800 border border-transparent hover:border-slate-500/20'
                      }`}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>

              {/* Display name field */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Full Legal Name</label>
                <input
                  type="text"
                  required
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-slate-950/40 border border-gray-200 dark:border-slate-800 text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                />
                <span className="text-[11px] text-gray-500">Note: Please enter your correct name as it will be printed on your unlocked completion certificates.</span>
              </div>

              {/* Email Address Read-Only */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Email Address (Registered)</label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={userProfile?.email || ''}
                  className="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-slate-800 border border-gray-200/50 dark:border-slate-800 text-sm text-gray-500 cursor-not-allowed"
                />
              </div>

              <button
                type="submit"
                disabled={updatingProfile}
                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs font-sans uppercase tracking-wider shadow-md shadow-emerald-500/10 cursor-pointer flex items-center gap-1.5 transition-all"
              >
                {updatingProfile ? 'Saving...' : 'Save Profile Details'}
              </button>
            </form>
          </motion.div>
        )}

      </div>
    </div>
  );
}
