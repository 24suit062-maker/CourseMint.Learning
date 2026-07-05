import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { updateUserProfile, issueCertificate } from '../firebase/dbHelpers';
import { motion, AnimatePresence } from 'motion/react';
import QuizPieChart from '../components/QuizPieChart';
import { 
  ArrowLeft, 
  HelpCircle, 
  Award, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  ChevronRight, 
  ShieldAlert,
  Trophy,
  Download
} from 'lucide-react';
import { sounds } from '../lib/sounds';
import { jsPDF } from 'jspdf';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring', stiffness: 100, damping: 14 }
  }
};

interface QuizProps {
  courseId: string;
  setView: (view: string, params?: any) => void;
}

export default function Quiz({ courseId, setView }: QuizProps) {
  const { userProfile, courses, soundEnabled, triggerNotification, refreshProfile } = useApp();
  
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizState, setQuizState] = useState<'intro' | 'active' | 'completed'>('intro');

  const course = courses.find(c => c.id === courseId);

  useEffect(() => {
    if (course) {
      if (course.quiz && course.quiz.questions) {
        setQuestions(course.quiz.questions);
      } else {
        // Fallback default questions in case seeding is delayed or empty
        setQuestions([
          {
            question: "Which of the following is a key feature of CourseMint?",
            options: ["Real-time 3D elements", "Accredited PDF certificates", "Sequential video progress trackers", "All of the above"],
            answer: 3
          }
        ]);
      }
      setLoading(false);
    }
  }, [course]);

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center text-white">
        <ShieldAlert className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold">Curriculum Evaluation Locked</h2>
        <button 
          onClick={() => setView('student-dashboard')}
          className="mt-4 px-4 py-2 bg-slate-800 text-white rounded-lg cursor-pointer"
        >
          Back to Console
        </button>
      </div>
    );
  }

  const handleStartQuiz = () => {
    if (soundEnabled) sounds.playClick();
    setQuizState('active');
    setCurrentQuestionIdx(0);
    setSelectedAnswer(null);
    setHasAnswered(false);
    setScore(0);
  };

  const handleAnswerSelect = (optionIdx: number) => {
    if (hasAnswered) return;
    
    setSelectedAnswer(optionIdx);
    setHasAnswered(true);

    const isCorrect = optionIdx === questions[currentQuestionIdx].answer;
    if (isCorrect) {
      setScore(prev => prev + 1);
      if (soundEnabled) sounds.playQuizCorrect();
    } else {
      if (soundEnabled) sounds.playQuizWrong();
    }
  };

  const handleNext = async () => {
    if (soundEnabled) sounds.playClick();
    
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setHasAnswered(false);
    } else {
      // Completed!
      setQuizState('completed');
      const passMark = score + (selectedAnswer === questions[currentQuestionIdx].answer ? 1 : 0);
      const isPass = passMark === questions.length; // Need 100% to pass

      if (isPass && userProfile) {
        if (soundEnabled) sounds.playCertificateUnlock();
        triggerNotification(`🏆 Brilliant! You scored 100% and unlocked your course certificate!`);
        
        // Save progress to Firestore
        try {
          const progressCopy = { ...(userProfile.progress || {}) };
          progressCopy[courseId] = {
            completedVideos: progressCopy[courseId]?.completedVideos || [],
            quizPassed: true,
            completedAt: new Date().toLocaleDateString('en-US')
          };

          await updateUserProfile(userProfile.uid, {
            progress: progressCopy
          });

          await refreshProfile();
        } catch (e) {
          console.error(e);
        }
      } else {
        if (soundEnabled) sounds.playQuizWrong();
      }
    }
  };

  // Immediate PDF Certificate compile (duplicate of StudentDashboard PDF generator for ultra convenience!)
  const downloadCertificatePDFImmediate = async () => {
    if (!userProfile) return;
    if (soundEnabled) sounds.playClick();

    triggerNotification("Compiling accredited certificate...");
    
    // Auto-issue cert in DB
    const cert = await issueCertificate(userProfile.uid, userProfile.name, course.id, course.title);

    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const width = doc.internal.pageSize.getWidth();
      const height = doc.internal.pageSize.getHeight();

      doc.setFillColor(252, 252, 250);
      doc.rect(0, 0, width, height, 'F');

      doc.setDrawColor(16, 185, 129);
      doc.setLineWidth(1.5);
      doc.rect(10, 10, width - 20, height - 20);

      doc.setDrawColor(6, 182, 212);
      doc.setLineWidth(0.5);
      doc.rect(12, 12, width - 24, height - 24);

      doc.setFillColor(16, 185, 129);
      doc.rect(9, 9, 8, 8, 'F');
      doc.rect(width - 17, 9, 8, 8, 'F');
      doc.rect(9, height - 17, 8, 8, 'F');
      doc.rect(width - 17, height - 17, 8, 8, 'F');

      doc.setFillColor(245, 158, 11);
      doc.circle(width / 2, 42, 12, 'F');
      doc.setFillColor(252, 252, 250);
      doc.circle(width / 2, 42, 10.5, 'F');
      
      doc.setTextColor(245, 158, 11);
      doc.setFont('times', 'bold');
      doc.setFontSize(16);
      doc.text("CM", width / 2, 45, { align: 'center' });

      doc.setTextColor(15, 23, 42);
      doc.setFont('times', 'bold');
      doc.setFontSize(28);
      doc.text("CERTIFICATE OF MASTER COMPLIANCE", width / 2, 75, { align: 'center' });

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);
      doc.text("THIS CERTIFICATE IS PROUDLY GRANTED TO", width / 2, 90, { align: 'center' });

      doc.setTextColor(16, 185, 129);
      doc.setFont('times', 'bolditalic');
      doc.setFontSize(32);
      doc.text(userProfile.name.toUpperCase(), width / 2, 108, { align: 'center' });

      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(width / 2 - 60, 115, width / 2 + 60, 115);

      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const desc = `for successfully satisfying all course prerequisites, completing 100% of the structured lesson videos, and demonstrating mastery by securing a perfect evaluation score on the final exam of`;
      
      const splitDesc = doc.splitTextToSize(desc, 190);
      doc.text(splitDesc, width / 2, 126, { align: 'center' });

      doc.setTextColor(6, 182, 212);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(`"${course.title}"`, width / 2, 148, { align: 'center' });

      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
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

      doc.save(`CourseMint_Certificate_${cert.id}.pdf`);
      triggerNotification("Certificate downloaded!");
    } catch (e) {
      console.error(e);
      triggerNotification("PDF compilation error, please claim on your dashboard!");
    }
  };

  const activeQuestion = questions[currentQuestionIdx];
  const isPass = score === questions.length;

  return (
    <div className="min-h-[calc(100vh-73px)] w-full flex items-center justify-center bg-transparent px-6 py-12 relative overflow-hidden text-white z-10">
      
      {/* Visual background lights */}
      <div className="absolute top-1/3 left-1/3 w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/3 w-80 h-80 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-2xl bg-white/5 border border-white/10 p-8 rounded-3xl shadow-2xl backdrop-blur-xl relative z-10 shadow-[0_0_20px_rgba(34,211,238,0.15)]">
        
        {/* State 1: Intro Card */}
        {quizState === 'intro' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6"
          >
            <div className="h-14 w-14 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto shadow-md">
              <Trophy className="h-7 w-7 animate-pulse" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-amber-500 tracking-widest uppercase">KNOWLEDGE ASSESSMENT</span>
              <h1 className="text-2xl font-bold font-sans tracking-tight">
                {course.title} Final Exam
              </h1>
              <p className="text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
                Test your mastery of this module. In order to unlock and download your accredited completion certificate, you must achieve a score of <strong className="text-emerald-400">100% (All questions correct)</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/50 border border-white/5 text-left text-xs text-gray-400 space-y-2 max-w-md mx-auto font-mono">
              <div className="flex items-center gap-2">
                <span className="text-emerald-400">✔</span>
                <span>Total Questions: {questions.length}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400">✔</span>
                <span>Passing Grade: 100% perfect score</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-emerald-400">✔</span>
                <span>Attempts: Unlimited</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 pt-4">
              <button
                onClick={() => {
                  if (soundEnabled) sounds.playClick();
                  setView('course-player', { courseId });
                }}
                className="px-5 py-3 rounded-xl border border-gray-800 text-xs font-bold font-sans uppercase tracking-wider text-gray-400 hover:text-white hover:bg-white/5 cursor-pointer transition-all"
              >
                Return to Player
              </button>
              <button
                onClick={handleStartQuiz}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs font-sans uppercase tracking-wider shadow-lg shadow-amber-500/15 cursor-pointer transition-all transform active:scale-95"
              >
                Begin Assessment
              </button>
            </div>
          </motion.div>
        )}

        {/* State 2: Active Question card */}
        {quizState === 'active' && activeQuestion && (
          <div className="space-y-6">
            
            {/* Header progress info */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
                <HelpCircle className="h-4 w-4 text-emerald-400 animate-spin" />
                <span>QUESTION {currentQuestionIdx + 1} OF {questions.length}</span>
              </div>
              <div className="px-2.5 py-1 rounded-full bg-slate-950 text-[10px] font-mono text-gray-400">
                SCORE: {score}
              </div>
            </div>

            {/* Question Text */}
            <h2 className="text-lg md:text-xl font-bold font-sans tracking-tight leading-snug">
              {activeQuestion.question}
            </h2>

            {/* Answer Options */}
            <div className="space-y-3 pt-2">
              {activeQuestion.options.map((option: string, optionIdx: number) => {
                const isSelected = selectedAnswer === optionIdx;
                const isCorrect = optionIdx === activeQuestion.answer;
                
                // Style variables
                let borderStyle = 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 backdrop-blur-md transition-all duration-300';
                let icon = null;

                if (hasAnswered) {
                  if (isCorrect) {
                    borderStyle = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';
                    icon = <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0" />;
                  } else if (isSelected) {
                    borderStyle = 'border-red-500/50 bg-red-500/10 text-red-400';
                    icon = <XCircle className="h-4.5 w-4.5 text-red-400 shrink-0" />;
                  } else {
                    borderStyle = 'border-white/5 bg-slate-950/10 opacity-40';
                  }
                }

                return (
                  <button
                    key={optionIdx}
                    disabled={hasAnswered}
                    onClick={() => handleAnswerSelect(optionIdx)}
                    className={`w-full p-4.5 rounded-2xl border text-left text-sm font-medium transition-all flex items-center justify-between gap-4 cursor-pointer ${borderStyle}`}
                  >
                    <span>{option}</span>
                    {icon}
                  </button>
                );
              })}
            </div>

            {/* Action panel */}
            {hasAnswered && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-end pt-4"
              >
                <button
                  onClick={handleNext}
                  className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs font-sans uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
                >
                  {currentQuestionIdx === questions.length - 1 ? 'Finish Assessment' : 'Next Question'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}

          </div>
        )}

        {/* State 3: Completed Score Panel */}
        {quizState === 'completed' && (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="text-center space-y-6 flex flex-col items-center"
          >
            {isPass ? (
              <div className="space-y-6 flex flex-col items-center w-full">
                {/* Master Celebration Unlock */}
                <motion.div 
                  variants={itemVariants}
                  className="h-16 w-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10 shrink-0"
                >
                  <Award className="h-9 w-9 text-emerald-400 animate-bounce" />
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-2">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase">EXAMINATION PASSED</span>
                  <h1 className="text-2xl md:text-3xl font-extrabold font-sans tracking-tight bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                    100% PERFECT EVALUATION!
                  </h1>
                  <p className="text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
                    Unbelievable! You answered all {questions.length} questions correctly. You have earned accredited credentials in <strong className="text-white">"{course.title}"</strong>.
                  </p>
                </motion.div>

                <motion.div variants={itemVariants} className="w-full">
                  <QuizPieChart correct={score} total={questions.length} />
                </motion.div>

                {/* Instant Claim certificate box */}
                <motion.div variants={itemVariants} className="p-6 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 max-w-md mx-auto space-y-4 w-full">
                  <h4 className="font-bold text-sm text-white">Your Certificate is Ready!</h4>
                  <p className="text-xs text-gray-400">Download the signature-stamped vector PDF certificate directly to your desktop.</p>
                  
                  <button
                    onClick={downloadCertificatePDFImmediate}
                    className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs font-sans uppercase tracking-wider shadow-lg shadow-emerald-500/15 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Download className="h-4.5 w-4.5" />
                    Download PDF Certificate
                  </button>
                </motion.div>

                <motion.div variants={itemVariants} className="pt-4 flex items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      if (soundEnabled) sounds.playClick();
                      setView('student-dashboard');
                    }}
                    className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold font-sans uppercase tracking-wider text-gray-300 border border-white/5 cursor-pointer transition-all"
                  >
                    Return to Dashboard
                  </button>
                </motion.div>
              </div>
            ) : (
              <div className="space-y-6 flex flex-col items-center w-full">
                {/* Try Again Error state */}
                <motion.div 
                  variants={itemVariants}
                  className="h-16 w-16 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center mx-auto shrink-0"
                >
                  <XCircle className="h-9 w-9 text-red-400" />
                </motion.div>

                <motion.div variants={itemVariants} className="space-y-2">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-red-400 uppercase">EVALUATION INCOMPLETE</span>
                  <h1 className="text-2xl font-bold font-sans tracking-tight text-white">
                    Your Score: {score} / {questions.length}
                  </h1>
                  <p className="text-sm text-gray-400 max-w-sm mx-auto leading-relaxed">
                    Ah! Prerequisite criteria require a <strong className="text-amber-400">100% perfect score</strong> to release the completion certificate. Review the lesson material and try again!
                  </p>
                </motion.div>

                <motion.div variants={itemVariants} className="w-full">
                  <QuizPieChart correct={score} total={questions.length} />
                </motion.div>

                <motion.div variants={itemVariants} className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      if (soundEnabled) sounds.playClick();
                      setView('course-player', { courseId });
                    }}
                    className="px-5 py-3 rounded-xl border border-gray-800 text-xs font-bold font-sans uppercase tracking-wider text-gray-400 hover:text-white hover:bg-white/5 cursor-pointer transition-all"
                  >
                    Review Lectures
                  </button>
                  <button
                    onClick={handleStartQuiz}
                    className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs font-sans uppercase tracking-wider shadow-lg shadow-amber-500/15 cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <RefreshCw className="h-4 w-4" />
                    Retry Examination
                  </button>
                </motion.div>
              </div>
            )}

          </motion.div>
        )}

      </div>
    </div>
  );
}
