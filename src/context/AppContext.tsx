import { createContext, useContext, useState, useEffect, ReactNode, Dispatch, SetStateAction } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  User 
} from 'firebase/auth';
import { auth, db } from '../firebase/config';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { 
  getUserProfile, 
  createUserProfile, 
  seedInitialData, 
  getCourses, 
  getWebsiteSettings,
  getEmbedUrl
} from '../firebase/dbHelpers';
import { UserProfile, Course, WebsiteSettings } from '../types';
import { sounds } from '../lib/sounds';

interface AppContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  setUserProfile: Dispatch<SetStateAction<UserProfile | null>>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  courses: Course[];
  settings: WebsiteSettings | null;
  darkMode: boolean;
  soundEnabled: boolean;
  refreshCourses: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  toggleDarkMode: () => void;
  toggleSound: () => void;
  logoutUser: () => Promise<void>;
  triggerNotification: (msg: string) => void;
  notification: string | null;
  
  // Custom Aesthetics and FX States
  themeColor: 'blue' | 'purple' | 'white' | 'black';
  setThemeColor: (color: 'blue' | 'purple' | 'white' | 'black') => void;
  glassUI: boolean;
  setGlassUI: (val: boolean) => void;
  neonButtons: boolean;
  setNeonButtons: (val: boolean) => void;
  animatedBackground: boolean;
  setAnimatedBackground: (val: boolean) => void;
  particleEffects: boolean;
  setParticleEffects: (val: boolean) => void;
  threeDScroll: boolean;
  setThreeDScroll: (val: boolean) => void;
  floatingObjects: boolean;
  setFloatingObjects: (val: boolean) => void;
  blurEffects: boolean;
  setBlurEffects: (val: boolean) => void;
  gradientAnimations: boolean;
  setGradientAnimations: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
  ]);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Custom Aesthetics & FX States with default enabled settings
  const [themeColor, setThemeColor] = useState<'blue' | 'purple' | 'white' | 'black'>(() => {
    const saved = localStorage.getItem('coursemint_theme_color');
    return (saved as 'blue' | 'purple' | 'white' | 'black') || 'blue';
  });
  const [glassUI, setGlassUI] = useState<boolean>(() => {
    const saved = localStorage.getItem('coursemint_glass_ui');
    return saved !== null ? saved === 'true' : true;
  });
  const [neonButtons, setNeonButtons] = useState<boolean>(() => {
    const saved = localStorage.getItem('coursemint_neon_buttons');
    return saved !== null ? saved === 'true' : true;
  });
  const [animatedBackground, setAnimatedBackground] = useState<boolean>(() => {
    const saved = localStorage.getItem('coursemint_anim_bg');
    return saved !== null ? saved === 'true' : true;
  });
  const [particleEffects, setParticleEffects] = useState<boolean>(() => {
    const saved = localStorage.getItem('coursemint_particle_fx');
    return saved !== null ? saved === 'true' : true;
  });
  const [threeDScroll, setThreeDScroll] = useState<boolean>(() => {
    const saved = localStorage.getItem('coursemint_3d_scroll');
    return saved !== null ? saved === 'true' : true;
  });
  const [floatingObjects, setFloatingObjects] = useState<boolean>(() => {
    const saved = localStorage.getItem('coursemint_floating_objects');
    return saved !== null ? saved === 'true' : true;
  });
  const [blurEffects, setBlurEffects] = useState<boolean>(() => {
    const saved = localStorage.getItem('coursemint_blur_effects');
    return saved !== null ? saved === 'true' : true;
  });
  const [gradientAnimations, setGradientAnimations] = useState<boolean>(() => {
    const saved = localStorage.getItem('coursemint_gradient_anim');
    return saved !== null ? saved === 'true' : true;
  });

  // Persist local states on change
  useEffect(() => { 
    localStorage.setItem('coursemint_theme_color', themeColor); 
    setDarkMode(themeColor !== 'white');
  }, [themeColor]);
  useEffect(() => { localStorage.setItem('coursemint_glass_ui', String(glassUI)); }, [glassUI]);
  useEffect(() => { localStorage.setItem('coursemint_neon_buttons', String(neonButtons)); }, [neonButtons]);
  useEffect(() => { localStorage.setItem('coursemint_anim_bg', String(animatedBackground)); }, [animatedBackground]);
  useEffect(() => { localStorage.setItem('coursemint_particle_fx', String(particleEffects)); }, [particleEffects]);
  useEffect(() => { localStorage.setItem('coursemint_3d_scroll', String(threeDScroll)); }, [threeDScroll]);
  useEffect(() => { localStorage.setItem('coursemint_floating_objects', String(floatingObjects)); }, [floatingObjects]);
  useEffect(() => { localStorage.setItem('coursemint_blur_effects', String(blurEffects)); }, [blurEffects]);
  useEffect(() => { localStorage.setItem('coursemint_gradient_anim', String(gradientAnimations)); }, [gradientAnimations]);
  
  // Settings
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('coursemint_theme');
    return saved ? saved === 'dark' : true; // Default dark
  });
  
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('coursemint_sound');
    return saved ? saved === 'true' : true;
  });

  const [notification, setNotification] = useState<string | null>(null);

  // Load configuration and data
  const loadGlobalData = async () => {
    try {
      await seedInitialData();
      const currentCourses = await getCourses();
      setCourses(currentCourses);
      const siteSettings = await getWebsiteSettings();
      setSettings(siteSettings);
    } catch (e) {
      console.error('Error loading initial databases:', e);
      triggerNotification("Unable to connect to database. Render fallback triggered.");
    }
  };

  const refreshCourses = async () => {
    try {
      const list = await getCourses();
      setCourses(list);
    } catch (e) {
      console.error('Error refreshing courses:', e);
      triggerNotification("Unable to connect. Please try again.");
    }
  };

  const refreshProfile = async () => {
    if (currentUser) {
      try {
        const prof = await getUserProfile(currentUser.uid);
        setUserProfile(prof);
      } catch (e) {
        console.error('Error refreshing profile:', e);
        triggerNotification("Unable to connect. Please try again.");
      }
    }
  };

  const triggerNotification = (msg: string) => {
    setNotification(msg);
    if (soundEnabled) {
      sounds.playNotification();
    }
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Auth Subscription with robust error/timeout protection
  useEffect(() => {
    // 1. Safety initialization timeout (5 seconds)
    const initTimer = setTimeout(() => {
      setLoading((currLoading) => {
        if (currLoading) {
          console.warn("[AppProvider] Initialization safety timeout triggered (5s). Forcing loading state to false.");
          return false;
        }
        return currLoading;
      });
    }, 5000);

    // 2. Check Firebase Configuration and log detailed errors
    try {
      console.log("[FirebaseConfig] Active Firebase Options on boot:", {
        projectId: auth.app.options.projectId,
        authDomain: auth.app.options.authDomain,
        storageBucket: auth.app.options.storageBucket,
        apiKey: auth.app.options.apiKey ? "PRESENT" : "MISSING",
        appId: auth.app.options.appId ? "PRESENT" : "MISSING",
      });
      if (!auth.app.options.apiKey || !auth.app.options.projectId) {
        console.error("[FirebaseConfig] Firebase configuration is incomplete or missing essential fields!");
      }
    } catch (cfgErr) {
      console.error("[FirebaseConfig] Error checking Firebase config:", cfgErr);
    }

    // 3. Kick off global data load asynchronously in the background
    loadGlobalData();

    // 4. Immediately listen to Auth changes
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log("[AuthListener] Auth state changed. User:", user ? `UID: ${user.uid}, Email: ${user.email}` : "null");
      try {
        setLoading(true);
        setCurrentUser(user);
        if (user) {
          const prof = await getUserProfile(user.uid).catch((err) => {
            console.error("[AuthListener] Auth profile fetch failed:", err);
            return null;
          });

          if (prof) {
            console.log("[AuthListener] Firestore user profile found. Role:", prof.role);
            setUserProfile(prof);
          } else {
            console.log("[AuthListener] Firestore user profile not found. Creating fallback student profile...");
            const fallbackProf = await createUserProfile(
              user.uid, 
              user.displayName || user.email?.split('@')[0] || 'Student', 
              user.email || '', 
              'student'
            ).catch((err) => {
              console.error("[AuthListener] Fallback profile creation failed:", err);
              return null;
            });
            setUserProfile(fallbackProf);
            console.log("[AuthListener] Fallback student profile created:", fallbackProf ? "Success" : "Failed");
          }
        } else {
          console.log("[AuthListener] User is signed out.");
          setUserProfile(null);
        }
      } catch (profileErr) {
        console.error("[AuthListener] Error during auth listener handling:", profileErr);
        triggerNotification("Unable to connect to database. Render fallback triggered.");
      } finally {
        setLoading(false);
        clearTimeout(initTimer); // Clear the safety timer if auth listener completed successfully
      }
    }, (error) => {
      console.error("[AuthListener] Auth subscription listener error:", error);
      triggerNotification("Authentication service temporarily unavailable.");
      setLoading(false);
      clearTimeout(initTimer);
    });

    return () => {
      if (unsubscribe) unsubscribe();
      clearTimeout(initTimer);
    };
  }, []);

  // Real-time courses loader using onSnapshot (Firebase v10 modular SDK)
  useEffect(() => {
    const q = query(collection(db, 'courses'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Course[] = snapshot.docs.map(d => {
        const data = d.data();
        const mainVideoUrl = data.youtubeUrl || data.youtubeURL || data.videoURL || '';
        const embedUrl = getEmbedUrl(mainVideoUrl);
        
        const course = {
          id: d.id,
          title: data.title || '',
          description: data.description || '',
          thumbnail: data.thumbnail || data.thumbnailURL || '',
          youtubeUrl: mainVideoUrl,
          youtubeURL: mainVideoUrl, // back-compat
          category: data.category || '',
          createdAt: data.createdAt ? (typeof data.createdAt.toDate === 'function' ? data.createdAt.toDate().toISOString() : String(data.createdAt)) : new Date().toISOString()
        } as Course;
        
        // Ensure videos array is populated so the player can embed the YouTube video
        course.videos = [
          {
            id: `main_${d.id}`,
            courseId: d.id,
            title: "Main Lesson Video",
            youtubeURL: embedUrl,
            order: 1
          }
        ];
        
        return course;
      });
      console.log("[AppContext] Real-time courses synced:", list.length);
      setCourses(list);
    }, (error) => {
      console.error("[onSnapshot Courses] Error fetching courses in real time:", error);
    });

    return () => unsubscribe();
  }, []);

  // Handle Theme Side Effect
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('coursemint_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('coursemint_theme', 'light');
    }
  }, [darkMode]);

  // Handle Sound Side Effect
  useEffect(() => {
    sounds.setMute(!soundEnabled);
    localStorage.setItem('coursemint_sound', soundEnabled ? 'true' : 'false');
  }, [soundEnabled]);

  const toggleDarkMode = () => {
    if (darkMode) {
      // Toggling dark mode OFF: Set theme to Light/White
      setThemeColor('white');
    } else {
      // Toggling dark mode ON: Set theme to Dark/Blue
      setThemeColor('blue');
    }
    if (soundEnabled) sounds.playClick();
  };

  const toggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    sounds.setMute(!nextState);
    if (nextState) {
      setTimeout(() => sounds.playClick(), 100);
    }
  };

  const logoutUser = async () => {
    if (soundEnabled) sounds.playClick();
    await signOut(auth);
    setCurrentUser(null);
    setUserProfile(null);
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      userProfile,
      loading,
      setUserProfile,
      setLoading,
      courses,
      settings,
      darkMode,
      soundEnabled,
      refreshCourses,
      refreshProfile,
      toggleDarkMode,
      toggleSound,
      logoutUser,
      triggerNotification,
      notification,
      
      // Visual Customizer states & setters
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
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
