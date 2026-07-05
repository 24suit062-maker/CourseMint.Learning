import React from 'react';
import { useApp } from '../context/AppContext';
import Hero3D from '../components/Hero3D';
import { motion } from 'motion/react';
import { 
  GraduationCap, 
  Zap, 
  Trophy, 
  BookOpen, 
  Sparkles, 
  ChevronRight,
  Shield,
  Eye,
  Settings,
  Code,
  ShieldAlert,
  Globe,
  Linkedin,
  Github,
  Twitter
} from 'lucide-react';
import { sounds } from '../lib/sounds';

// Import custom generated anime avatars for the creators
// @ts-ignore
const premAvatar = '/images/developer.jpg';
// @ts-ignore
const sugadevAvatar = '/images/admin.jpg';

interface HomeProps {
  setView: (view: string, params?: any) => void;
}

export default function Home({ setView }: HomeProps) {
  const { 
    userProfile, 
    courses, 
    settings, 
    soundEnabled,
    themeColor,
    setThemeColor,
    glassUI,
    setGlassUI,
    neonButtons,
    setNeonButtons,
    animatedBackground,
    setAnimatedBackground,
    particleEffects,
    setParticleEffects,
    threeDScroll,
    setThreeDScroll,
    floatingObjects,
    setFloatingObjects,
    blurEffects,
    setBlurEffects,
    gradientAnimations,
    setGradientAnimations
  } = useApp();

  const handleCTA = () => {
    if (soundEnabled) sounds.playClick();
    if (userProfile) {
      if (userProfile.role === 'student') {
        setView('student-dashboard');
      } else {
        setView('admin-dashboard');
      }
    } else {
      setView('register');
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  // Neon text colors mapped to selected theme
  const accentTextClass = themeColor === 'purple' 
    ? 'text-purple-400' 
    : themeColor === 'white' 
    ? 'text-sky-600' 
    : themeColor === 'black' 
    ? 'text-rose-400' 
    : 'text-cyan-400';

  return (
    <div className={`relative min-h-[calc(100vh-73px)] w-full flex flex-col items-center justify-between overflow-hidden bg-transparent z-10 ${
      themeColor === 'white' ? 'text-slate-800' : 'text-white'
    }`}>
      {/* Dynamic 3D WebGL Backdrop */}
      <Hero3D />

      {/* Floating Glowing Aura Orbs (Dynamic to theme) */}
      <div className={`absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-[100px] pointer-events-none transition-all duration-700 ${
        themeColor === 'purple' ? 'bg-purple-500/10' : themeColor === 'white' ? 'bg-sky-400/15' : themeColor === 'black' ? 'bg-rose-500/10' : 'bg-cyan-500/10'
      }`} />
      <div className={`absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-[100px] pointer-events-none transition-all duration-700 ${
        themeColor === 'purple' ? 'bg-fuchsia-500/10' : themeColor === 'white' ? 'bg-indigo-400/15' : themeColor === 'black' ? 'bg-violet-500/10' : 'bg-purple-500/10'
      }`} />

      {/* Hero Content Area */}
      <div className="relative z-10 w-full max-w-7xl px-6 md:px-12 py-16 flex flex-col items-center flex-grow justify-center text-center">
        


        {/* Hero Headlines */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="max-w-4xl"
        >
          <motion.h1 
            variants={itemVariants}
            className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight font-sans leading-none"
          >
            {settings?.welcomeTitle || "Unleash Your Full Creative Developer Potential"}
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className={`mt-6 text-base sm:text-xl font-sans max-w-2xl mx-auto font-light ${
              themeColor === 'white' ? 'text-slate-600' : 'text-gray-400'
            }`}
          >
            Learn immersive 3D graphics, high-fidelity UI animations, and full-stack architecture with our clean, unified learning platform.
          </motion.p>

          {/* Call to Actions */}
          <motion.div 
            variants={itemVariants}
            className="mt-10 flex flex-wrap gap-4 items-center justify-center"
          >
            {/* Dynamic CTA button with neon shadow class if enabled */}
            <button
              onClick={handleCTA}
              className={`px-8 py-4 rounded-2xl font-semibold flex items-center gap-2 group transform hover:-translate-y-0.5 transition-all duration-300 cursor-pointer text-lg ${
                neonButtons 
                  ? themeColor === 'purple' 
                    ? 'bg-purple-600 text-white neon-glow-purple shadow-lg shadow-purple-500/20' 
                    : themeColor === 'white' 
                    ? 'bg-sky-500 text-white neon-glow-white shadow-lg shadow-sky-500/20' 
                    : themeColor === 'black' 
                    ? 'bg-rose-600 text-white neon-glow-black shadow-lg shadow-rose-500/20' 
                    : 'bg-cyan-500 text-white neon-glow-blue shadow-lg shadow-cyan-500/20'
                  : 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white hover:from-emerald-400 hover:to-cyan-400 shadow-xl shadow-emerald-500/15'
              }`}
            >
              Get Started Free
              <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
            
            {!userProfile && (
              <button
                onClick={() => {
                  if (soundEnabled) sounds.playClick();
                  setView('login');
                }}
                className={`px-8 py-4 rounded-2xl border backdrop-blur-md font-semibold transition-all cursor-pointer text-lg ${
                  themeColor === 'white' 
                    ? 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700' 
                    : 'border-gray-700/50 bg-slate-900/30 text-gray-300 hover:bg-white/5'
                }`}
              >
                Admin Panel
              </button>
            )}
          </motion.div>
        </motion.div>

        {/* Dynamic Interactive Visual FX Studio & Aesthetic Suite */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, type: 'spring' }}
          className={`w-full max-w-5xl mt-16 p-8 rounded-3xl border border-white/10 backdrop-blur-xl transition-all duration-500 text-left relative overflow-hidden ${
            glassUI ? 'bg-white/5 shadow-2xl' : 'bg-slate-900 border-white/20'
          } ${
            themeColor === 'white' ? 'bg-white/70 text-slate-800 border-slate-200 shadow-xl' : ''
          } ${
            themeColor === 'black' ? 'bg-black/40 border-white/5 shadow-2xl' : ''
          }`}
        >
          {/* Subtle neon glowing border around visual panel if enabled */}
          {neonButtons && (
            <div className={`absolute inset-0 border pointer-events-none rounded-3xl opacity-30 animate-pulse ${
              themeColor === 'purple' ? 'border-purple-500' : themeColor === 'white' ? 'border-sky-400' : themeColor === 'black' ? 'border-rose-500' : 'border-cyan-400'
            }`} />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
            
            {/* Column 1: Color Presets Selection */}
            <div className="space-y-4">
              <h3 className={`text-xs font-mono font-bold uppercase tracking-widest ${accentTextClass}`}>
                Color Palette Selection
              </h3>
              <p className={`text-xs ${themeColor === 'white' ? 'text-slate-600' : 'text-gray-400'} leading-relaxed`}>
                Shift the core color schemes of ambient lighting, vector particles, and interactive panels instantly.
              </p>
              
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[
                  { id: 'blue', label: 'Blue Theme', desc: 'Cosmic Cyan Glow', colorClass: 'bg-cyan-500', borderClass: 'border-cyan-500/30' },
                  { id: 'purple', label: 'Purple Theme', desc: 'Fuchsia Neon Void', colorClass: 'bg-purple-500', borderClass: 'border-purple-500/30' },
                  { id: 'white', label: 'White Theme', desc: 'Elegant Light Glass', colorClass: 'bg-white text-slate-900 border border-slate-300', borderClass: 'border-slate-300' },
                  { id: 'black', label: 'Black Theme', desc: 'Midnight Obsidian', colorClass: 'bg-[#050505] border border-white/15', borderClass: 'border-white/10' }
                ].map((col) => {
                  const isActive = themeColor === col.id;
                  return (
                    <button
                      key={col.id}
                      onClick={() => {
                        if (soundEnabled) sounds.playClick();
                        setThemeColor(col.id as any);
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden group cursor-pointer ${
                        isActive 
                          ? themeColor === 'white'
                            ? 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-500/20'
                            : 'border-white/50 bg-white/10 ring-2 ring-cyan-500/40 shadow-lg' 
                          : 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/15'
                      } ${themeColor === 'white' && !isActive ? 'bg-slate-100 border-slate-200 text-slate-800' : ''}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`h-3 w-3 rounded-full ${col.colorClass} shrink-0`} />
                        <span className="text-xs font-bold font-sans tracking-tight">{col.label}</span>
                      </div>
                      <span className="text-[10px] text-gray-400 block mt-1 font-light truncate">{col.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 2 & 3: Visual Effects Toggles */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className={`text-xs font-mono font-bold uppercase tracking-widest ${accentTextClass}`}>
                Visual FX Engine Controls
              </h3>
              <p className={`text-xs ${themeColor === 'white' ? 'text-slate-600' : 'text-gray-400'} leading-relaxed`}>
                Activate, refine, and customize responsive interactive elements, physics properties, and shader effects.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                {[
                  { id: 'glassUI', label: 'Glass UI', val: glassUI, set: setGlassUI, desc: 'High blur back' },
                  { id: 'neonButtons', label: 'Neon Buttons', val: neonButtons, set: setNeonButtons, desc: 'Glow border' },
                  { id: 'animatedBackground', label: 'Animated BG', val: animatedBackground, set: setAnimatedBackground, desc: 'Breathing glow' },
                  { id: 'particleEffects', label: 'Particles', val: particleEffects, set: setParticleEffects, desc: 'WebGL stars' },
                  { id: 'threeDScroll', label: '3D Scroll', val: threeDScroll, set: setThreeDScroll, desc: 'Linked spin' },
                  { id: 'floatingObjects', label: 'Floating Obs', val: floatingObjects, set: setFloatingObjects, desc: '3D book mesh' },
                  { id: 'blurEffects', label: 'Blur Effects', val: blurEffects, set: setBlurEffects, desc: 'Depth filter' },
                  { id: 'gradientAnimations', label: 'Gradients', val: gradientAnimations, set: setGradientAnimations, desc: 'Color cycle' },
                ].map((fx) => (
                  <button
                    key={fx.id}
                    onClick={() => {
                      if (soundEnabled) sounds.playClick();
                      fx.set(!fx.val);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all duration-300 cursor-pointer flex flex-col justify-between group h-full ${
                      fx.val 
                        ? 'border-cyan-500/40 bg-cyan-500/10 text-white' 
                        : 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/15 text-gray-300'
                    } ${themeColor === 'white' ? (fx.val ? 'bg-sky-100 border-sky-300 text-sky-900' : 'bg-slate-100 border-slate-200 text-slate-700') : ''}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold font-sans tracking-tight">{fx.label}</span>
                      <span className={`h-2 w-2 rounded-full transition-colors duration-300 ${fx.val ? 'bg-cyan-400 animate-pulse' : 'bg-gray-600'}`} />
                    </div>
                    <span className="text-[9px] text-gray-400 block mt-1 font-light leading-tight">{fx.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature Highlights bento-style */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, type: 'spring' }}
          className="mt-20 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left"
        >
          <div className={`p-6 rounded-3xl border backdrop-blur-xl transition-all group duration-300 ${
            glassUI ? 'bg-white/5' : 'bg-slate-900'
          } ${
            themeColor === 'white' ? 'bg-white/70 border-slate-200 hover:shadow-sky-500/5' : 'border-white/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.1)]'
          } ${
            themeColor === 'purple' ? 'hover:border-purple-500/30' : themeColor === 'white' ? 'hover:border-sky-500/30' : themeColor === 'black' ? 'hover:border-rose-500/30' : 'hover:border-cyan-500/30'
          }`}>
            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform ${
              themeColor === 'white' ? 'bg-sky-500/10' : 'bg-cyan-500/10'
            }`}>
              <Zap className={`h-6 w-6 ${themeColor === 'white' ? 'text-sky-600' : 'text-cyan-400'}`} />
            </div>
            <h3 className="text-lg font-bold font-sans">Interactive 3D Stage</h3>
            <p className={`mt-2 text-sm font-light ${themeColor === 'white' ? 'text-slate-600' : 'text-gray-400'}`}>
              Experience learning spaces built with WebGL. Responsive particle dynamics react dynamically to mouse coordinates.
            </p>
          </div>

          <div className={`p-6 rounded-3xl border backdrop-blur-xl transition-all group duration-300 ${
            glassUI ? 'bg-white/5' : 'bg-slate-900'
          } ${
            themeColor === 'white' ? 'bg-white/70 border-slate-200 hover:shadow-sky-500/5' : 'border-white/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.1)]'
          } ${
            themeColor === 'purple' ? 'hover:border-purple-500/30' : themeColor === 'white' ? 'hover:border-sky-500/30' : themeColor === 'black' ? 'hover:border-rose-500/30' : 'hover:border-cyan-500/30'
          }`}>
            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform ${
              themeColor === 'white' ? 'bg-indigo-500/10' : 'bg-purple-500/10'
            }`}>
              <BookOpen className={`h-6 w-6 ${themeColor === 'white' ? 'text-indigo-600' : 'text-purple-400'}`} />
            </div>
            <h3 className="text-lg font-bold font-sans">Structured Curriculum</h3>
            <p className={`mt-2 text-sm font-light ${themeColor === 'white' ? 'text-slate-600' : 'text-gray-400'}`}>
              Study multi-part courses sequentially. Watch embedded YouTube videos, track progress automatically.
            </p>
          </div>

          <div className={`p-6 rounded-3xl border backdrop-blur-xl transition-all group duration-300 ${
            glassUI ? 'bg-white/5' : 'bg-slate-900'
          } ${
            themeColor === 'white' ? 'bg-white/70 border-slate-200 hover:shadow-sky-500/5' : 'border-white/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.1)]'
          } ${
            themeColor === 'purple' ? 'hover:border-purple-500/30' : themeColor === 'white' ? 'hover:border-sky-500/30' : themeColor === 'black' ? 'hover:border-rose-500/30' : 'hover:border-cyan-500/30'
          }`}>
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <Trophy className="h-6 w-6 text-amber-400" />
            </div>
            <h3 className="text-lg font-bold font-sans">Rigorous Quizzing</h3>
            <p className={`mt-2 text-sm font-light ${themeColor === 'white' ? 'text-slate-600' : 'text-gray-400'}`}>
              Demonstrate understanding. Complete comprehensive multiple-choice evaluations at the end of each module.
            </p>
          </div>

          <div className={`p-6 rounded-3xl border backdrop-blur-xl transition-all group duration-300 ${
            glassUI ? 'bg-white/5' : 'bg-slate-900'
          } ${
            themeColor === 'white' ? 'bg-white/70 border-slate-200 hover:shadow-sky-500/5' : 'border-white/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.1)]'
          } ${
            themeColor === 'purple' ? 'hover:border-purple-500/30' : themeColor === 'white' ? 'hover:border-sky-500/30' : themeColor === 'black' ? 'hover:border-rose-500/30' : 'hover:border-cyan-500/30'
          }`}>
            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform ${
              themeColor === 'white' ? 'bg-emerald-500/10' : 'bg-emerald-500/15'
            }`}>
              <GraduationCap className={`h-6 w-6 ${themeColor === 'white' ? 'text-emerald-600' : 'text-emerald-400'}`} />
            </div>
            <h3 className="text-lg font-bold font-sans">PDF Certification</h3>
            <p className={`mt-2 text-sm font-light ${themeColor === 'white' ? 'text-slate-600' : 'text-gray-400'}`}>
              Unlock elegant, secure, and fully customized certificates of completion. Generate and download directly in PDF format.
            </p>
          </div>
        </motion.div>

        {/* Meet Our Team Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, type: 'spring' }}
          className="mt-28 w-full text-center"
        >
          <div className="mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-sans text-sky-400">
              Meet Our Team
            </h2>
            <p className={`mt-3 text-sm sm:text-base font-light max-w-xl mx-auto ${
              themeColor === 'white' ? 'text-slate-600' : 'text-gray-400'
            }`}>
              The visionary development and administrative minds behind CourseMint's interactive systems.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto text-center md:text-left justify-items-center">
            {/* Card 1: S. PremKumar */}
            <motion.div
              whileHover={{ y: -10, boxShadow: "0 0 25px #38bdf8" }}
              transition={{ duration: 0.4 }}
              className={`p-6 rounded-2xl border backdrop-blur-md relative overflow-hidden flex flex-col items-center gap-6 w-full max-w-[340px] md:max-w-none md:flex-row group ${
                glassUI ? 'bg-white/10' : 'bg-slate-900'
              } ${
                themeColor === 'white' ? 'bg-white border-slate-200 shadow-xl text-slate-800' : 'border-white/20 text-white'
              }`}
            >
              {/* Image Container with Circle Custom Stylings */}
              <div className="relative w-36 h-36 shrink-0 rounded-full overflow-hidden shadow-lg border-5 border-[#38bdf8] bg-slate-950">
                <img
                  src="/images/developer.jpg"
                  alt="S.PremKumar"
                  className="team-image w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/placeholder.png";
                  }}
                />
              </div>

              {/* Text Information */}
              <div className="space-y-3 text-center md:text-left flex-grow">
                <div>
                  <h3 className="text-2xl font-bold font-sans tracking-tight">S. PremKumar</h3>
                  <p className="text-[#00e5ff] font-bold mt-1 text-sm flex items-center justify-center md:justify-start gap-1">
                    <span>💻 Developer & Creator</span>
                  </p>
                  <div className="flex items-center justify-center md:justify-start gap-3 mt-2">
                    <a
                      href="https://linkedin.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-1.5 rounded-full transition-all cursor-pointer border ${
                        themeColor === 'white'
                          ? 'bg-slate-100 hover:bg-[#0077b5]/10 text-slate-600 hover:text-[#0077b5] border-slate-200'
                          : 'bg-slate-800/80 hover:bg-[#0077b5]/20 text-gray-400 hover:text-[#0077b5] border-white/5 hover:border-[#0077b5]/30'
                      }`}
                      title="Connect on LinkedIn"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-1.5 rounded-full transition-all cursor-pointer border ${
                        themeColor === 'white'
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border-slate-200'
                          : 'bg-slate-800/80 hover:bg-white/10 text-gray-400 hover:text-white border-white/5 hover:border-white/20'
                      }`}
                      title="Connect on GitHub"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                    <a
                      href="https://twitter.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-1.5 rounded-full transition-all cursor-pointer border ${
                        themeColor === 'white'
                          ? 'bg-slate-100 hover:bg-[#1da1f2]/10 text-slate-600 hover:text-[#1da1f2] border-slate-200'
                          : 'bg-slate-800/80 hover:bg-[#1da1f2]/20 text-gray-400 hover:text-[#1da1f2] border-white/5 hover:border-[#1da1f2]/30'
                      }`}
                      title="Connect on Twitter"
                    >
                      <Twitter className="h-4 w-4" />
                    </a>
                  </div>
                </div>
                <p className={`text-xs sm:text-sm font-light leading-relaxed ${
                  themeColor === 'white' ? 'text-slate-600' : 'text-gray-300'
                }`}>
                  S.PremKumar is the Creator and Developer of the CourseMint platform. He designed and developed the website with a modern UI, responsive design, secure authentication, fast performance, and a better learning experience.
                </p>
                
                {/* Visual Technology Badges & Website Link */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                    {['React', 'TypeScript', 'Tailwind', 'Firebase'].map((tech) => (
                      <span key={tech} className={`text-[9px] font-mono px-2 py-0.5 rounded-md ${
                        themeColor === 'white' ? 'bg-slate-100 text-slate-600' : 'bg-slate-800/60 text-gray-400 border border-white/5'
                      }`}>
                        {tech}
                      </span>
                    ))}
                  </div>
                  <a
                    href="https://coursemint-portfolio.web.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 text-[11px] font-sans font-bold hover:underline cursor-pointer transition-all ${
                      themeColor === 'white' 
                        ? 'text-sky-600 hover:text-sky-700' 
                        : 'text-cyan-400 hover:text-cyan-300'
                    }`}
                  >
                    <Globe className="h-3 w-3" />
                    <span>Website</span>
                    <ChevronRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </motion.div>

            {/* Card 2: L. Sugadev */}
            <motion.div
              whileHover={{ y: -10, boxShadow: "0 0 25px #38bdf8" }}
              transition={{ duration: 0.4 }}
              className={`p-6 rounded-2xl border backdrop-blur-md relative overflow-hidden flex flex-col items-center gap-6 w-full max-w-[340px] md:max-w-none md:flex-row group ${
                glassUI ? 'bg-white/10' : 'bg-slate-900'
              } ${
                themeColor === 'white' ? 'bg-white border-slate-200 shadow-xl text-slate-800' : 'border-white/20 text-white'
              }`}
            >
              {/* Image Container with Circle Custom Stylings */}
              <div className="relative w-36 h-36 shrink-0 rounded-full overflow-hidden shadow-lg border-5 border-[#38bdf8] bg-slate-950">
                <img
                  src="/images/admin.jpg"
                  alt="L.Sugadev"
                  className="team-image w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/placeholder.png";
                  }}
                />
              </div>

              {/* Text Information */}
              <div className="space-y-3 text-center md:text-left flex-grow">
                <div>
                  <h3 className="text-2xl font-bold font-sans tracking-tight">L. Sugadev</h3>
                  <p className="text-[#00e5ff] font-bold mt-1 text-sm flex items-center justify-center md:justify-start gap-1">
                    <span>🛡️ Admin & Management</span>
                  </p>
                  <div className="flex items-center justify-center md:justify-start gap-3 mt-2">
                    <a
                      href="https://linkedin.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-1.5 rounded-full transition-all cursor-pointer border ${
                        themeColor === 'white'
                          ? 'bg-slate-100 hover:bg-[#0077b5]/10 text-slate-600 hover:text-[#0077b5] border-slate-200'
                          : 'bg-slate-800/80 hover:bg-[#0077b5]/20 text-gray-400 hover:text-[#0077b5] border-white/5 hover:border-[#0077b5]/30'
                      }`}
                      title="Connect on LinkedIn"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-1.5 rounded-full transition-all cursor-pointer border ${
                        themeColor === 'white'
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border-slate-200'
                          : 'bg-slate-800/80 hover:bg-white/10 text-gray-400 hover:text-white border-white/5 hover:border-white/20'
                      }`}
                      title="Connect on GitHub"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                    <a
                      href="https://twitter.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`p-1.5 rounded-full transition-all cursor-pointer border ${
                        themeColor === 'white'
                          ? 'bg-slate-100 hover:bg-[#1da1f2]/10 text-slate-600 hover:text-[#1da1f2] border-slate-200'
                          : 'bg-slate-800/80 hover:bg-[#1da1f2]/20 text-gray-400 hover:text-[#1da1f2] border-white/5 hover:border-[#1da1f2]/30'
                      }`}
                      title="Connect on Twitter"
                    >
                      <Twitter className="h-4 w-4" />
                    </a>
                  </div>
                </div>
                <p className={`text-xs sm:text-sm font-light leading-relaxed ${
                  themeColor === 'white' ? 'text-slate-600' : 'text-gray-300'
                }`}>
                  L.Sugadev manages CourseMint administration, student support, course management, content updates, website monitoring, and overall platform operations.
                </p>

                {/* Visual Management Badges & Website Link */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                    {['Management', 'Curriculum', 'Console', 'Operations'].map((tech) => (
                      <span key={tech} className={`text-[9px] font-mono px-2 py-0.5 rounded-md ${
                        themeColor === 'white' ? 'bg-slate-100 text-slate-600' : 'bg-slate-800/60 text-gray-400 border border-white/5'
                      }`}>
                        {tech}
                      </span>
                    ))}
                  </div>
                  <a
                    href="https://coursemint-portfolio.web.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 text-[11px] font-sans font-bold hover:underline cursor-pointer transition-all ${
                      themeColor === 'white' 
                        ? 'text-purple-600 hover:text-purple-700' 
                        : 'text-[#00e5ff] hover:text-cyan-300'
                    }`}
                  >
                    <Globe className="h-3 w-3" />
                    <span>Website</span>
                    <ChevronRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* 24×7 Contact Support */}
        <motion.section 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, type: 'spring' }}
          className="contact-support rounded-3xl overflow-hidden mt-20 max-w-7xl mx-auto shadow-2xl relative z-10"
        >
          <h2>📞 24×7 Contact Support</h2>
          <p className="text-gray-300 max-w-lg mx-auto">Need help? Our support team is available 24 hours a day, 7 days a week.</p>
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
        </motion.section>
      </div>

      {/* Footer Details with Custom Requested Credits */}
      <div className={`relative z-10 w-full py-10 border-t bg-white/5 backdrop-blur-md px-6 text-center text-xs font-mono flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto gap-6 rounded-t-3xl mt-16 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] ${
        themeColor === 'white' 
          ? 'border-slate-300 text-slate-700 bg-white/40 shadow-[0_-10px_30px_rgba(15,23,42,0.05)]' 
          : 'border-white/10 text-gray-400 bg-white/5'
      }`}>
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 text-left w-full md:w-auto">
          <div className="font-sans font-extrabold text-lg tracking-wider flex items-center gap-2">
            <Sparkles className={`h-5 w-5 animate-spin ${themeColor === 'white' ? 'text-sky-600' : 'text-cyan-400'}`} />
            <span className={themeColor === 'white' ? 'text-slate-900' : 'text-white'}>
              CourseMint Learning Platform
            </span>
          </div>
          <span className="hidden md:inline text-gray-600">|</span>
          <div className="flex items-center gap-6">
            <div>
              <strong className={`uppercase tracking-widest font-bold text-[10px] block font-mono ${
                themeColor === 'white' ? 'text-sky-600' : 'text-cyan-400'
              }`}>Developer</strong>
              <span className={`text-sm font-semibold ${themeColor === 'white' ? 'text-slate-800' : 'text-white'}`}>
                S.PremKumar
              </span>
            </div>
            <span className="text-gray-600 text-lg font-light">•</span>
            <div>
              <strong className={`uppercase tracking-widest font-bold text-[10px] block font-mono ${
                themeColor === 'white' ? 'text-indigo-600' : 'text-purple-400'
              }`}>Creator</strong>
              <span className={`text-sm font-semibold ${themeColor === 'white' ? 'text-slate-800' : 'text-white'}`}>
                L.Sugadev
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[11px] self-center md:self-auto">
          <span>Active Courses: {courses.length}</span>
          <span>•</span>
          <span className={`${themeColor === 'white' ? 'text-emerald-600' : 'text-emerald-400'} flex items-center gap-1.5 font-bold`}>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            Core Node: Online
          </span>
        </div>
      </div>
    </div>
  );
}
