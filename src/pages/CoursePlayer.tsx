import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { updateUserProfile } from '../firebase/dbHelpers';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  CheckCircle, 
  Play, 
  Lock, 
  Award, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import { sounds } from '../lib/sounds';

interface CoursePlayerProps {
  courseId: string;
  setView: (view: string, params?: any) => void;
}

export default function CoursePlayer({ courseId, setView }: CoursePlayerProps) {
  const { userProfile, courses, soundEnabled, triggerNotification, refreshProfile } = useApp();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [savingProgress, setSavingProgress] = useState(false);

  const course = courses.find(c => c.id === courseId);
  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold">Course Not Found</h2>
        <button 
          onClick={() => setView('student-dashboard')}
          className="mt-4 px-4 py-2 bg-slate-800 text-white rounded-lg cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const videos = course.videos || [];
  const activeVideo = videos[activeVideoIndex];

  // Get list of completed video IDs from user profile
  const completedVideoIds = userProfile?.progress?.[courseId]?.completedVideos || [];

  // Enforce unlock policy: a video index is unlocked if it's the first video (0), 
  // or if the previous video is in the completed list.
  const isVideoUnlocked = (idx: number) => {
    if (idx === 0) return true;
    const prevVideo = videos[idx - 1];
    return completedVideoIds.includes(prevVideo.id);
  };

  // Safe helper to extract youtube video ID
  const getYoutubeEmbedId = (url: string) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : '';
  };

  const handleMarkComplete = async () => {
    if (!userProfile || !activeVideo) return;
    setSavingProgress(true);
    if (soundEnabled) sounds.playClick();

    try {
      const alreadyCompleted = completedVideoIds.includes(activeVideo.id);
      let updatedList = [...completedVideoIds];
      
      if (!alreadyCompleted) {
        updatedList.push(activeVideo.id);
      }

      // Update Firestore progress
      const progressCopy = { ...(userProfile.progress || {}) };
      const newCourseProgress: any = {
        completedVideos: updatedList,
        quizPassed: progressCopy[courseId]?.quizPassed || false,
      };

      if (progressCopy[courseId]?.completedAt) {
        newCourseProgress.completedAt = progressCopy[courseId].completedAt;
      }

      progressCopy[courseId] = newCourseProgress;

      await updateUserProfile(userProfile.uid, {
        progress: progressCopy
      });

      await refreshProfile();
      if (soundEnabled) sounds.playSuccess();
      triggerNotification(`Lesson "${activeVideo.title}" completed!`);

      // Automatically advance to the next video if available
      if (activeVideoIndex < videos.length - 1) {
        setActiveVideoIndex(activeVideoIndex + 1);
      }
    } catch (e: any) {
      triggerNotification(`Error marking completion: ${e.message}`);
    } finally {
      setSavingProgress(false);
    }
  };

  const totalVideos = videos.length;
  const completedCount = completedVideoIds.length;
  const percentComplete = totalVideos > 0 ? Math.round((completedCount / totalVideos) * 100) : 0;
  const allVideosDone = completedCount === totalVideos && totalVideos > 0;

  return (
    <div className="min-h-[calc(100vh-73px)] bg-transparent text-white relative z-10">
      
      {/* Header bar */}
      <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              if (soundEnabled) sounds.playClick();
              setView('student-dashboard');
            }}
            className="p-2.5 rounded-xl border border-gray-800 hover:bg-white/5 transition-all text-gray-400 hover:text-white cursor-pointer"
            title="Back to Learning Console"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </button>
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-400 block">STUDENT ENVIRONMENT</span>
            <h2 className="text-base font-bold font-sans tracking-tight max-w-[280px] sm:max-w-md truncate">
              {course.title}
            </h2>
          </div>
        </div>

        {/* Progress header tracker */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <span className="text-xs text-gray-400 block leading-3">COURSE PROGRESS</span>
            <span className="text-sm font-mono font-bold text-emerald-400">{percentComplete}%</span>
          </div>
          <div className="h-9 w-9 rounded-full border-2 border-emerald-500/20 flex items-center justify-center font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10">
            {completedCount}/{totalVideos}
          </div>
        </div>
      </div>

      {/* Main player workspace */}
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Video player + description */}
        <div className="lg:col-span-2 space-y-6">
          {activeVideo ? (
            <div className="space-y-4">
              {/* Aspect-video responsive YouTube Wrapper */}
              <div className="relative aspect-video w-full rounded-3xl bg-black border border-white/5 overflow-hidden shadow-2xl">
                {activeVideo.youtubeURL ? (
                  activeVideo.youtubeURL.includes('youtube.com') || activeVideo.youtubeURL.includes('youtu.be') ? (
                    <iframe
                      src={activeVideo.youtubeURL.includes('/embed/') ? `${activeVideo.youtubeURL}?rel=0&autoplay=1` : `https://www.youtube.com/embed/${getYoutubeEmbedId(activeVideo.youtubeURL)}?rel=0&autoplay=1`}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={activeVideo.title}
                    />
                  ) : (
                    <video
                      src={activeVideo.youtubeURL}
                      controls
                      autoPlay
                      className="absolute inset-0 w-full h-full object-contain"
                    />
                  )
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-gray-500">No stream link configured</div>
                )}
              </div>

              {/* Video Title and Navigation actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
                <div className="flex-grow min-w-0">
                  <span className="text-[10px] font-mono text-emerald-400 font-semibold tracking-wider uppercase block">Active Lecture</span>
                  <h1 className="text-lg font-bold font-sans leading-snug mt-1 text-white truncate">
                    {activeVideoIndex + 1}. {activeVideo.title}
                  </h1>
                </div>

                {/* Mark as Complete trigger */}
                <button
                  onClick={handleMarkComplete}
                  disabled={savingProgress || completedVideoIds.includes(activeVideo.id)}
                  className={`px-5 py-3 rounded-2xl font-bold font-sans text-xs uppercase tracking-wider transition-all transform active:scale-95 cursor-pointer flex items-center gap-1.5 ${
                    completedVideoIds.includes(activeVideo.id)
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/10'
                  }`}
                >
                  <CheckCircle className="h-4.5 w-4.5" />
                  {completedVideoIds.includes(activeVideo.id) ? 'Completed' : 'Mark Completed'}
                </button>
              </div>
            </div>
          ) : (
            <div className="aspect-video w-full rounded-3xl bg-slate-900 flex items-center justify-center font-mono text-sm text-gray-500">
              No videos uploaded for this course yet.
            </div>
          )}

          {/* Description Card */}
          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl space-y-4">
            <h3 className="text-sm font-mono font-bold text-gray-400 flex items-center gap-2">
              <BookOpen className="h-4.5 w-4.5" />
              ABOUT THIS CURRICULUM
            </h3>
            <p className="text-sm text-gray-300 font-light leading-relaxed">
              {course.description}
            </p>
          </div>
        </div>

        {/* Right column: Sequential Course Playlist Panel */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl space-y-5">
            <div className="border-b border-white/5 pb-4">
              <h3 className="font-bold text-base font-sans">Lecture Syllabus</h3>
              <p className="text-[11px] text-gray-400 mt-1">Videos must be completed sequentially to unlock the final evaluation.</p>
            </div>

            {/* Video Checklist scroll */}
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {videos.map((vid, idx) => {
                const isCompleted = completedVideoIds.includes(vid.id);
                const isUnlocked = isVideoUnlocked(idx);
                const isActive = activeVideoIndex === idx;

                return (
                  <button
                    key={vid.id}
                    disabled={!isUnlocked}
                    onClick={() => {
                      if (soundEnabled) sounds.playClick();
                      setActiveVideoIndex(idx);
                    }}
                    className={`w-full p-4 rounded-2xl flex items-center gap-3 text-left transition-all relative overflow-hidden group border cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/10 border-emerald-500/30'
                        : isUnlocked
                        ? 'bg-slate-900/30 border-white/5 hover:bg-slate-900/50 hover:border-white/10'
                        : 'bg-slate-950/20 border-white/5 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    {/* Status icons */}
                    <div className="shrink-0">
                      {isCompleted ? (
                        <div className="h-6 w-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      ) : isUnlocked ? (
                        <div className={`h-6 w-6 rounded-full flex items-center justify-center font-mono text-xs font-bold ${
                          isActive 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-slate-800 text-gray-400'
                        }`}>
                          {idx + 1}
                        </div>
                      ) : (
                        <div className="h-6 w-6 rounded-full bg-slate-900 flex items-center justify-center text-gray-500">
                          <Lock className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>

                    {/* Text Details */}
                    <div className="flex-grow min-w-0">
                      <span className={`text-[11px] font-mono block ${isActive ? 'text-emerald-400' : 'text-gray-400'}`}>
                        {isCompleted ? 'Completed' : isUnlocked ? 'Unlocked' : 'Locked'}
                      </span>
                      <h4 className="font-semibold text-xs text-white truncate mt-0.5 font-sans">
                        {vid.title}
                      </h4>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Final Exam Unlock card */}
            <div className="pt-4 border-t border-white/5 space-y-4">
              {allVideosDone ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center space-y-3">
                  <div className="flex justify-center">
                    <Award className="h-10 w-10 text-amber-400 animate-bounce" />
                  </div>
                  <h4 className="font-bold text-sm text-amber-400 font-sans">EXAM PREPARED!</h4>
                  <p className="text-[11px] text-gray-300">You have completed all lesson materials! Secure 100% on the quiz to claim your certificate.</p>
                  <button
                    onClick={() => {
                      if (soundEnabled) sounds.playClick();
                      setView('quiz', { courseId });
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs font-sans uppercase tracking-wider shadow-lg shadow-amber-500/10 cursor-pointer flex items-center justify-center gap-1"
                  >
                    Start Final Exam Quiz
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-950/40 border border-white/5 flex items-start gap-2.5">
                  <HelpCircle className="h-4.5 w-4.5 text-gray-500 mt-0.5 shrink-0" />
                  <div>
                    <h5 className="text-xs font-bold text-gray-400">Exam locked</h5>
                    <p className="text-[10px] text-gray-500 mt-0.5">Please complete all playlist lessons sequentially to authorize the final quiz.</p>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
