import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase/config';
import { getUserProfile, createUserProfile } from '../firebase/dbHelpers';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, Eye, EyeOff, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { sounds } from '../lib/sounds';
import { useNavigate } from 'react-router-dom';
// @ts-ignore
const coursemintLogo = '/images/logo.png';

interface LoginProps {
  setView?: (view: string, params?: any) => void;
}

export default function Login({ setView }: LoginProps) {
  const navigate = useNavigate();
  const { soundEnabled, triggerNotification, refreshProfile, setUserProfile, setLoading: setGlobalLoading } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setError(null);
    setLoading(true);
    setGlobalLoading(true);
    setShake(false);
    
    if (soundEnabled) sounds.playClick();

    const cleanEmail = email.trim().toLowerCase();
    const isAdminEmail = cleanEmail === 'prem123fast@gmail.com';

    try {
      console.log("[Login] Initiating Firebase email sign in with email:", cleanEmail);
      let userCredential;
      try {
        userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      } catch (signInErr: any) {
        // If it's the admin email and it doesn't exist, create it once as requested
        if (isAdminEmail && (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential')) {
          console.log("[Login] Admin account not found. Attempting once-off admin creation...");
          const adminPassword = password === 'demigod707' ? password : 'demigod707';
          userCredential = await createUserWithEmailAndPassword(auth, 'prem123fast@gmail.com', adminPassword);
          try {
            alert("Admin account created successfully!");
          } catch (alertErr) {
            console.warn("alert blocked or failed:", alertErr);
          }
          triggerNotification("Admin account created successfully!");
        } else {
          throw signInErr;
        }
      }

      const user = userCredential.user;
      console.log("[Login] Auth success. UID:", user.uid);
      
      // Load user profile
      console.log("[Login] Checking if Firestore users/{" + user.uid + "} document exists...");
      const profile = await getUserProfile(user.uid);
      
      let finalProfile = profile;
      if (profile) {
        console.log("[Login] Firestore document found. Role:", profile.role);
        if (isAdminEmail && profile.role !== 'admin') {
          profile.role = 'admin';
        }
        setUserProfile(profile);
      } else {
        console.log("[Login] Firestore document does not exist. Creating automatically...");
        const role = isAdminEmail ? 'admin' : 'student';
        finalProfile = await createUserProfile(user.uid, isAdminEmail ? 'Admin' : (user.email?.split('@')[0] || 'User'), user.email || '', role);
        console.log("[Login] Firestore document created successfully with role:", finalProfile.role);
        setUserProfile(finalProfile);
      }

      if (soundEnabled) sounds.playSuccess();
      triggerNotification(`Welcome back, ${finalProfile ? finalProfile.name : 'User'}!`);
      
      // Redirect based on role
      const destination = isAdminEmail ? '/admin' : '/dashboard';
      console.log("[Login] Redirect destination:", destination);
      navigate(destination);

    } catch (err: any) {
      if (soundEnabled) sounds.playQuizWrong();
      console.error("[Login] Authentication or Firestore operation failed:", err);
      setShake(true);
      
      // Reset shake state after animation ends
      setTimeout(() => setShake(false), 500);

      let message = "Login failed.";
      switch (err.code) {
        case "auth/user-not-found":
          message = "No account found with this email.";
          break;
        case "auth/wrong-password":
          message = "Incorrect password.";
          break;
        case "auth/invalid-credential":
          message = "Invalid email or password.";
          break;
        case "auth/invalid-email":
          message = "Invalid email format.";
          break;
        default:
          message = err.message || "Login failed.";
      }

      setError(message);
      triggerNotification(message);
      try {
        alert(message);
      } catch (alertErr) {
        console.warn("alert blocked or failed:", alertErr);
      }
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-73px)] w-full flex items-center justify-center bg-gradient-to-tr from-[#0F172A] via-[#1E1B4B] to-[#0F172A] animate-gradient-bg px-6 py-12 relative overflow-hidden z-10">
      {/* Floating particles background */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-cyan-500/10 blur-[120px] animate-pulse-glow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-500/10 blur-[120px] animate-pulse-glow pointer-events-none" />
      <div className="absolute top-12 left-10 w-2 h-2 rounded-full bg-cyan-400 opacity-20 animate-float-slow" />
      <div className="absolute bottom-24 right-16 w-3.5 h-3.5 rounded-full bg-purple-400 opacity-25 animate-float-fast" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0, x: shake ? [-10, 10, -10, 10, -5, 5, 0] : 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-ui-blur glass-ui-card p-8 rounded-3xl relative z-10 shadow-[0_0_30px_rgba(6,182,212,0.15)] overflow-hidden"
      >
        {/* Title & Floating Logo */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="h-14 w-14 rounded-2xl overflow-hidden shadow-lg shadow-cyan-500/20 mx-auto mb-4 cursor-pointer bg-slate-950"
          >
            <img 
              src={coursemintLogo} 
              alt="CourseMint Logo" 
              className="h-full w-full object-cover" 
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/images/placeholder.png";
              }}
            />
          </motion.div>
          <h2 className="text-2xl font-black text-white font-sans tracking-tight">CourseMint</h2>
          <p className="text-sm text-gray-400 mt-1.5 font-light">Sign in to your private developer console</p>
        </div>

        {/* Error alert banner */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
            <div>{error}</div>
          </motion.div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          {/* Email input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <Mail className="h-4.5 w-4.5" />
              </span>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-cyan-500/50 text-white text-sm focus:outline-none transition-colors placeholder:text-gray-500 backdrop-blur-md"
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <Lock className="h-4.5 w-4.5" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-11 py-3 rounded-xl bg-white/5 border border-white/10 focus:border-cyan-500/50 text-white text-sm focus:outline-none transition-colors placeholder:text-gray-500 backdrop-blur-md"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-500 hover:text-gray-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-bold text-sm transition-all shadow-lg shadow-cyan-500/10 cursor-pointer flex items-center justify-center h-12"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin text-white" />
                Validating Hash...
              </span>
            ) : (
              'Decrypt Profile Access'
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400 font-light">
          New to CourseMint?{' '}
          <button
            onClick={() => {
              if (soundEnabled) sounds.playClick();
              navigate('/register');
            }}
            className="text-cyan-400 font-semibold hover:underline"
          >
            Create an account
          </button>
        </div>

      </motion.div>
    </div>
  );
}
