import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase/config';
import { createUserProfile } from '../firebase/dbHelpers';
import { motion } from 'motion/react';
import { User, Mail, Lock, Shield, GraduationCap, Sparkles, AlertCircle } from 'lucide-react';
import { sounds } from '../lib/sounds';
import { useNavigate } from 'react-router-dom';
// @ts-ignore
const coursemintLogo = '/images/logo.png';

interface RegisterProps {
  setView?: (view: string, params?: any) => void;
}

export default function Register({ setView }: RegisterProps) {
  const navigate = useNavigate();
  const { soundEnabled, triggerNotification, setUserProfile, setLoading: setGlobalLoading } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'admin' | 'superadmin'>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setGlobalLoading(true);

    if (soundEnabled) sounds.playClick();

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      setLoading(false);
      setGlobalLoading(false);
      if (soundEnabled) sounds.playQuizWrong();
      return;
    }

    try {
      console.log("[Register] Initiating Firebase email registration for email:", email);
      // 1. Create firebase user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      console.log("[Register] Auth success. UID:", firebaseUser.uid);

      // 2. Set profile in Firestore with role: "student" as required (overridden to admin if prem123fast@gmail.com)
      console.log("[Register] Creating Firestore user document under users/{" + firebaseUser.uid + "} with role 'student'...");
      const userProfile = await createUserProfile(firebaseUser.uid, name, email, 'student');
      console.log("[Register] Firestore user document created successfully with role:", userProfile.role);
      
      setUserProfile(userProfile);

      if (soundEnabled) sounds.playSuccess();
      
      const isAdmin = email.toLowerCase() === 'prem123fast@gmail.com';
      if (isAdmin) {
        triggerNotification(`Welcome back, Admin ${name}! Your Console Panel is ready.`);
      } else {
        triggerNotification(`Welcome to CourseMint, ${name}! Your student profile has been initialized.`);
      }

      // 3. Routing to admin or dashboard as required
      const destination = isAdmin ? '/admin' : '/dashboard';
      console.log("[Register] Redirect destination:", destination);
      navigate(destination);

    } catch (err: any) {
      if (soundEnabled) sounds.playQuizWrong();
      console.error("[Register] Registration or Firestore operation failed:", err);
      if (err.code === 'auth/email-already-in-use') {
        setError('This email address is already in use. Try signing in!');
      } else {
        setError(err.message || 'An error occurred during registration.');
      }
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] w-full flex items-center justify-center bg-transparent px-6 py-12 relative overflow-hidden z-10">
      {/* Background Lights */}
      <div className="absolute top-1/3 left-1/3 w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/3 w-80 h-80 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg bg-white/5 border border-white/10 p-8 rounded-3xl shadow-2xl backdrop-blur-xl relative z-10 shadow-[0_0_20px_rgba(34,211,238,0.15)]"
      >
        {/* Title */}
        <div className="text-center mb-6">
          <div className="h-12 w-12 rounded-2xl overflow-hidden shadow-lg shadow-emerald-500/20 mx-auto mb-4 bg-slate-950">
            <img 
              src={coursemintLogo} 
              alt="CourseMint Logo" 
              className="h-full w-full object-cover" 
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/images/placeholder.png";
              }}
            />
          </div>
          <h2 className="text-2xl font-bold text-white font-sans">Create Your Account</h2>
          <p className="text-sm text-gray-400 mt-1">Get instant access to course contents, quizzes, & certificates</p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>{error}</div>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleRegister} className="space-y-5">
          {/* Role selector layout */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Select Your Account Role</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) sounds.playClick();
                  setRole('student');
                }}
                className={`py-3 px-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold cursor-pointer ${
                  role === 'student'
                    ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/5'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-gray-300 backdrop-blur-md'
                }`}
              >
                <GraduationCap className="h-5 w-5" />
                Student
              </button>
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) sounds.playClick();
                  setRole('admin');
                }}
                className={`py-3 px-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold cursor-pointer ${
                  role === 'admin'
                    ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-md shadow-cyan-500/5'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-gray-300 backdrop-blur-md'
                }`}
              >
                <Shield className="h-5 w-5" />
                Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) sounds.playClick();
                  setRole('superadmin');
                }}
                className={`py-3 px-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold cursor-pointer ${
                  role === 'superadmin'
                    ? 'bg-amber-500/10 border-amber-500 text-amber-400 shadow-md shadow-amber-500/5'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:text-gray-300 backdrop-blur-md'
                }`}
              >
                <Sparkles className="h-5 w-5" />
                Super Admin
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                  <User className="h-4.5 w-4.5" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-cyan-500/50 text-white text-sm focus:outline-none transition-colors placeholder:text-gray-500 backdrop-blur-md"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-cyan-500/50 text-white text-sm focus:outline-none transition-colors placeholder:text-gray-500 backdrop-blur-md"
                />
              </div>
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <input
                type="password"
                required
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-cyan-500/50 text-white text-sm focus:outline-none transition-colors placeholder:text-gray-500 backdrop-blur-md"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white font-semibold text-sm transition-all shadow-lg shadow-emerald-500/10 cursor-pointer flex items-center justify-center"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{' '}
          <button
            onClick={() => {
              if (soundEnabled) sounds.playClick();
              navigate('/login');
            }}
            className="text-emerald-400 font-semibold hover:underline"
          >
            Log In
          </button>
        </div>
      </motion.div>
    </div>
  );
}
