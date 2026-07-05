import { useApp } from '../context/AppContext';
import { Sun, Moon, Volume2, VolumeX, LogOut, User, GraduationCap, ShieldCheck } from 'lucide-react';
// @ts-ignore
const coursemintLogo = '/images/logo.png';

interface NavbarProps {
  currentView: string;
  setView: (view: string, params?: any) => void;
}

export default function Navbar({ currentView, setView }: NavbarProps) {
  const { 
    userProfile, 
    logoutUser, 
    darkMode, 
    toggleDarkMode, 
    soundEnabled, 
    toggleSound 
  } = useApp();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200/50 dark:border-white/10 bg-white/70 dark:bg-[#020617]/40 backdrop-blur-xl px-6 py-4 flex items-center justify-between transition-colors duration-300">
      {/* Brand Logo */}
      <div 
        onClick={() => setView('home')} 
        className="flex items-center gap-3 cursor-pointer select-none"
      >
        <div className="h-10 w-10 rounded-xl overflow-hidden shadow-[0_0_20px_rgba(34,211,238,0.4)] flex items-center justify-center bg-slate-950">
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
        <div>
          <span className="font-sans font-bold text-xl tracking-tight bg-gradient-to-r from-slate-900 to-slate-500 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
            CourseMint
          </span>
          <span className="text-[10px] font-mono block text-slate-500 dark:text-slate-400 leading-3 uppercase tracking-wider">LMS PLATFORM</span>
        </div>
      </div>

      {/* Navigation actions */}
      <div className="flex items-center gap-4">
        {userProfile && (
          <div className="hidden md:flex items-center gap-3 mr-4">
            {userProfile.role === 'student' && (
              <button 
                onClick={() => setView('student-dashboard')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  currentView === 'student-dashboard' || currentView === 'course-player'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <GraduationCap className="h-4 w-4" />
                My Learning
              </button>
            )}

            {(userProfile.role === 'admin' || userProfile.role === 'superadmin') && (
              <button 
                onClick={() => setView('admin-dashboard')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  currentView === 'admin-dashboard'
                    ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20' 
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                Console Panel
              </button>
            )}
          </div>
        )}

        {/* Mute/Unmute audio synthesis */}
        <button
          onClick={toggleSound}
          title={soundEnabled ? "Mute audio synthesis" : "Unmute audio synthesis"}
          className="p-2 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="h-4 w-4 text-emerald-500 animate-pulse" />
          ) : (
            <VolumeX className="h-4 w-4 text-gray-400" />
          )}
        </button>

        {/* Theme Toggler */}
        <button
          onClick={toggleDarkMode}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="p-2 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
        >
          {darkMode ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-slate-700" />
          )}
        </button>

        {/* User Status / Login / Sign Out */}
        {userProfile ? (
          <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-slate-800">
            <div className="flex flex-col text-right hidden sm:block">
              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 block max-w-[120px] truncate">
                {userProfile.name}
              </span>
              <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-widest font-bold">
                {userProfile.role}
              </span>
            </div>
            <button
              onClick={() => {
                if (userProfile.role === 'student') {
                  setView('student-dashboard', { tab: 'profile' });
                } else {
                  setView('admin-dashboard');
                }
              }}
              className="h-9 w-9 rounded-xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:ring-2 hover:ring-emerald-500/50 transition-all cursor-pointer"
              title="View Profile Settings"
            >
              <User className="h-4 w-4" />
            </button>
            <button
              onClick={async () => {
                await logoutUser();
                setView('home');
              }}
              title="Sign Out"
              className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 pl-3 border-l border-gray-200 dark:border-slate-800">
            <button
              onClick={() => setView('login')}
              className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              Log In
            </button>
            <button
              onClick={() => setView('register')}
              className="px-4 py-1.5 rounded-lg text-sm font-medium bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/10 transition-all cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
