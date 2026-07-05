import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc,
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, auth, storage } from './config';
import { Course, Video, Quiz, UserProfile, Certificate, WebsiteSettings } from '../types';

export function getEmbedUrl(url: string): string {
  if (!url) return '';
  const id = url.match(/(?:youtu\.be\/|v=|embed\/)([^&?/]+)/)?.[1];
  return id ? `https://www.youtube.com/embed/${id}` : url;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function removeUndefinedFields(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(removeUndefinedFields);
  }

  const cleaned: any = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (val !== undefined) {
      cleaned[key] = removeUndefinedFields(val);
    }
  }
  return cleaned;
}

// ---------------- OFFLINE LOCALSTORAGE FALLBACK ENGINE ----------------

export let useLocalFallback = false;

const LOCAL_STORAGE_KEYS = {
  USERS: 'coursemint_fallback_users',
  COURSES: 'coursemint_fallback_courses',
  SETTINGS: 'coursemint_fallback_settings',
  CERTIFICATES: 'coursemint_fallback_certificates'
};

const DEFAULT_COURSES: Course[] = [];

const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 'global',
  bannerMessage: "🚀 Welcome to CourseMint — Learn 3D Graphics, Advanced Animations, and Full-Stack Development!",
  welcomeTitle: "Unleash Your Full Creative Developer Potential",
  allowSelfRegistration: true,
  maintenanceMode: false
};

function getLocalData<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

function setLocalData<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Error saving to localStorage for key ${key}:`, e);
  }
}

export function initFallbackData() {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.COURSES)) {
    setLocalData(LOCAL_STORAGE_KEYS.COURSES, DEFAULT_COURSES);
  }
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.SETTINGS)) {
    setLocalData(LOCAL_STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.USERS)) {
    setLocalData(LOCAL_STORAGE_KEYS.USERS, []);
  }
  if (!localStorage.getItem(LOCAL_STORAGE_KEYS.CERTIFICATES)) {
    setLocalData(LOCAL_STORAGE_KEYS.CERTIFICATES, []);
  }
}

function withLocalTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
  ]);
}

async function runWithFallback<T>(
  firestoreFn: () => Promise<T>,
  localFallbackFn: () => T | Promise<T>,
  operationType: OperationType,
  path: string | null
): Promise<T> {
  if (useLocalFallback) {
    console.log(`[Offline Fallback] Already in offline mode. Running fallback for ${operationType} on ${path}`);
    return await localFallbackFn();
  }
  
  try {
    // Attempt Firestore request with an 8 second safety timeout
    return await withLocalTimeout(firestoreFn(), 8000);
  } catch (error) {
    console.error(`[Offline Fallback] Firestore failed/timed out for ${operationType} on ${path}. Switching to local fallback database!`, error);
    useLocalFallback = true;
    initFallbackData();
    return await localFallbackFn();
  }
}

// Seed Initial Data if Collections are Empty
export async function seedInitialData() {
  return runWithFallback(
    async () => {
      if (typeof window !== 'undefined' && localStorage.getItem('coursemint_seeded') === 'true') {
        return;
      }
      
      const coursesCol = collection(db, 'courses');
      const coursesSnap = await getDocs(coursesCol);
      
      if (coursesSnap.empty) {
        console.log('Seeding initial courses and quizzes to Firestore...');
        
        for (const c of DEFAULT_COURSES) {
          const { videos, quiz, id, ...courseData } = c;
          const docRef = await addDoc(collection(db, 'courses'), courseData);
          const courseId = docRef.id;

          if (videos) {
            for (const vid of videos) {
              const { id: _, ...vidData } = vid;
              await addDoc(collection(db, 'videos'), {
                ...vidData,
                courseId
              });
            }
          }

          if (quiz) {
            await setDoc(doc(db, 'quiz', courseId), {
              courseId,
              questions: quiz.questions
            });
          }
        }
        
        console.log('Seeding Firestore completed successfully!');
      }

      // Seed website settings if empty
      const settingsDoc = doc(db, 'settings', 'global');
      const settingsSnap = await getDoc(settingsDoc);
      if (!settingsSnap.exists()) {
        await setDoc(settingsDoc, DEFAULT_SETTINGS);
      }

      if (typeof window !== 'undefined') {
        localStorage.setItem('coursemint_seeded', 'true');
      }
    },
    () => {
      initFallbackData();
      if (typeof window !== 'undefined') {
        localStorage.setItem('coursemint_seeded', 'true');
      }
    },
    OperationType.WRITE,
    'seed'
  );
}

// ---------------- USER PROFILE HELPERS ----------------

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  return runWithFallback(
    async () => {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        const data = userDoc.data() as UserProfile;
        if (data && data.email && data.email.toLowerCase() === 'prem123fast@gmail.com' && data.role !== 'admin') {
          console.log("[getUserProfile] Found prem123fast@gmail.com without admin role. Correcting role to admin in Firestore.");
          const updated = { ...data, role: 'admin' as const };
          await setDoc(doc(db, 'users', uid), { role: 'admin' }, { merge: true });
          return updated;
        }
        return data;
      }
      return null;
    },
    () => {
      initFallbackData();
      const users = getLocalData<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
      const user = users.find(u => u.uid === uid);
      if (user) {
        if (user.email && user.email.toLowerCase() === 'prem123fast@gmail.com' && user.role !== 'admin') {
          user.role = 'admin';
          setLocalData(LOCAL_STORAGE_KEYS.USERS, users);
        }
        return user;
      }
      
      // Auto-create local user profile matching current user session if it is the current user logged in
      if (auth.currentUser && auth.currentUser.uid === uid) {
        const email = auth.currentUser.email || '';
        const isDefaultAdmin = email.toLowerCase().includes('admin') || email.toLowerCase() === 'god142940@gmail.com';
        const isAdminEmail = email.toLowerCase() === 'prem123fast@gmail.com';
        const role = isAdminEmail ? 'admin' : (isDefaultAdmin ? 'superadmin' : 'student');
        
        const fallbackUser: UserProfile = {
          uid,
          name: auth.currentUser.displayName || email.split('@')[0] || 'User',
          email,
          role,
          progress: {},
          createdAt: new Date().toISOString()
        };
        users.push(fallbackUser);
        setLocalData(LOCAL_STORAGE_KEYS.USERS, users);
        return fallbackUser;
      }
      return null;
    },
    OperationType.GET,
    `users/${uid}`
  );
}

export async function createUserProfile(uid: string, name: string, email: string, role: 'student' | 'admin' | 'superadmin' = 'student'): Promise<UserProfile> {
  const actualRole = email.toLowerCase() === 'prem123fast@gmail.com' ? 'admin' : role;
  const newUser: UserProfile = {
    uid,
    name,
    email,
    role: actualRole,
    progress: {},
    createdAt: new Date().toISOString()
  };
  return runWithFallback(
    async () => {
      await setDoc(doc(db, 'users', uid), newUser);
      return newUser;
    },
    () => {
      initFallbackData();
      const users = getLocalData<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
      const idx = users.findIndex(u => u.uid === uid);
      if (idx >= 0) {
        users[idx] = newUser;
      } else {
        users.push(newUser);
      }
      setLocalData(LOCAL_STORAGE_KEYS.USERS, users);
      return newUser;
    },
    OperationType.CREATE,
    `users/${uid}`
  );
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  const cleanedData = removeUndefinedFields(data);
  return runWithFallback(
    async () => {
      await updateDoc(doc(db, 'users', uid), cleanedData);
    },
    () => {
      initFallbackData();
      const users = getLocalData<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
      const idx = users.findIndex(u => u.uid === uid);
      if (idx >= 0) {
        users[idx] = { ...users[idx], ...cleanedData };
        setLocalData(LOCAL_STORAGE_KEYS.USERS, users);
      }
    },
    OperationType.UPDATE,
    `users/${uid}`
  );
}

export async function getAllUsers(): Promise<UserProfile[]> {
  return runWithFallback(
    async () => {
      const usersCol = collection(db, 'users');
      const snap = await getDocs(usersCol);
      return snap.docs.map(d => d.data() as UserProfile);
    },
    () => {
      initFallbackData();
      return getLocalData<UserProfile[]>(LOCAL_STORAGE_KEYS.USERS, []);
    },
    OperationType.LIST,
    'users'
  );
}

// ---------------- COURSE & VIDEO HELPERS ----------------

export async function getCourses(): Promise<Course[]> {
  return runWithFallback(
    async () => {
      const coursesCol = collection(db, 'courses');
      const snap = await getDocs(coursesCol);
      const list: Course[] = [];
      
      for (const d of snap.docs) {
        const data = d.data();
        const course = { 
          id: d.id, 
          ...data,
          youtubeURL: data.videoURL || data.youtubeURL || '',
          thumbnail: data.thumbnailURL || data.thumbnail || '',
          category: data.category || '',
          videoURL: data.videoURL || '',
          thumbnailURL: data.thumbnailURL || '',
          uploadedBy: data.uploadedBy || ''
        } as Course;
        
        // Fetch videos
        const vidsQuery = query(collection(db, 'videos'), where('courseId', '==', d.id));
        const vidsSnap = await getDocs(vidsQuery);
        course.videos = vidsSnap.docs
          .map(vd => ({ id: vd.id, ...vd.data() } as Video))
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        
        // Fetch quiz
        const quizDoc = await getDoc(doc(db, 'quiz', d.id));
        if (quizDoc.exists()) {
          course.quiz = quizDoc.data() as Quiz;
        }
        
        list.push(course);
      }
      return list;
    },
    () => {
      initFallbackData();
      return getLocalData<Course[]>(LOCAL_STORAGE_KEYS.COURSES, DEFAULT_COURSES);
    },
    OperationType.LIST,
    'courses'
  );
}

export async function addCourse(
  courseData: Omit<Course, 'id' | 'videos' | 'quiz' | 'createdAt'>, 
  videos: Omit<Video, 'id' | 'courseId'>[], 
  quizQuestions: Quiz['questions']
): Promise<string> {
  const generatedId = `course_${Math.random().toString(36).substring(2, 11)}`;
  return runWithFallback(
    async () => {
      const courseRef = await addDoc(collection(db, 'courses'), {
        title: courseData.title,
        description: courseData.description,
        thumbnail: courseData.thumbnail || '',
        youtubeUrl: courseData.youtubeURL || '',
        category: courseData.category || '',
        createdAt: serverTimestamp()
      });
      const realId = courseRef.id;
      
      for (const v of videos) {
        await addDoc(collection(db, 'videos'), {
          ...v,
          courseId: realId
        });
      }
      
      await setDoc(doc(db, 'quiz', realId), {
        courseId: realId,
        questions: quizQuestions
      });
      
      return realId;
    },
    () => {
      initFallbackData();
      const courses = getLocalData<Course[]>(LOCAL_STORAGE_KEYS.COURSES, DEFAULT_COURSES);
      const formattedVideos: Video[] = videos.map((v, i) => ({
        id: `vid_${generatedId}_${i}`,
        title: v.title,
        youtubeURL: v.youtubeURL,
        order: v.order,
        courseId: generatedId
      }));
      const newCourse: Course = {
        ...courseData,
        id: generatedId,
        youtubeUrl: courseData.youtubeURL || '',
        createdAt: new Date().toISOString(),
        videos: formattedVideos,
        quiz: {
          id: generatedId,
          courseId: generatedId,
          questions: quizQuestions
        }
      };
      courses.push(newCourse);
      setLocalData(LOCAL_STORAGE_KEYS.COURSES, courses);
      return generatedId;
    },
    OperationType.CREATE,
    'courses'
  );
}

export async function updateCourse(
  courseId: string, 
  courseData: Partial<Course>, 
  videos: (Omit<Video, 'id' | 'courseId'> & { id?: string })[], 
  quizQuestions: Quiz['questions']
): Promise<void> {
  return runWithFallback(
    async () => {
      const courseRef = doc(db, 'courses', courseId);
      const updatedPayload = {
        title: courseData.title,
        description: courseData.description,
        thumbnail: courseData.thumbnail,
        youtubeUrl: courseData.youtubeURL || courseData.youtubeUrl,
        category: courseData.category,
      };
      
      Object.keys(updatedPayload).forEach(key => {
        if ((updatedPayload as any)[key] === undefined) {
          delete (updatedPayload as any)[key];
        }
      });

      await updateDoc(courseRef, updatedPayload);

      await setDoc(doc(db, 'quiz', courseId), {
        courseId,
        questions: quizQuestions
      });

      const vidsQuery = query(collection(db, 'videos'), where('courseId', '==', courseId));
      const vidsSnap = await getDocs(vidsQuery);
      for (const d of vidsSnap.docs) {
        await deleteDoc(doc(db, 'videos', d.id));
      }

      for (const v of videos) {
        await addDoc(collection(db, 'videos'), {
          title: v.title,
          youtubeURL: v.youtubeURL,
          order: v.order,
          courseId
        });
      }
    },
    () => {
      initFallbackData();
      const courses = getLocalData<Course[]>(LOCAL_STORAGE_KEYS.COURSES, DEFAULT_COURSES);
      const idx = courses.findIndex(c => c.id === courseId);
      if (idx >= 0) {
        const formattedVideos: Video[] = videos.map((v, i) => ({
          id: v.id || `vid_${courseId}_${i}`,
          title: v.title,
          youtubeURL: v.youtubeURL,
          order: v.order,
          courseId
        }));
        courses[idx] = {
          ...courses[idx],
          ...courseData,
          youtubeUrl: courseData.youtubeURL || courseData.youtubeUrl || courses[idx].youtubeUrl || '',
          videos: formattedVideos,
          quiz: {
            id: courseId,
            courseId,
            questions: quizQuestions
          }
        };
        setLocalData(LOCAL_STORAGE_KEYS.COURSES, courses);
      }
    },
    OperationType.UPDATE,
    `courses/${courseId}`
  );
}

export async function deleteCourse(courseId: string): Promise<void> {
  return runWithFallback(
    async () => {
      // Find course to delete any related files in Firebase Storage
      const courseRef = doc(db, 'courses', courseId);
      const courseSnap = await getDoc(courseRef);
      if (courseSnap.exists()) {
        const data = courseSnap.data();
        if (data.videoURL) await deleteFileFromStorage(data.videoURL);
        if (data.thumbnailURL) await deleteFileFromStorage(data.thumbnailURL);
      }

      // Find and delete course playlist videos
      const vidsQuery = query(collection(db, 'videos'), where('courseId', '==', courseId));
      const vidsSnap = await getDocs(vidsQuery);
      for (const d of vidsSnap.docs) {
        const vData = d.data();
        if (vData.youtubeURL && !vData.youtubeURL.includes('youtube.com') && !vData.youtubeURL.includes('youtu.be')) {
          await deleteFileFromStorage(vData.youtubeURL);
        }
        await deleteDoc(doc(db, 'videos', d.id));
      }

      await deleteDoc(doc(db, 'quiz', courseId));
      await deleteDoc(courseRef);
    },
    () => {
      initFallbackData();
      let courses = getLocalData<Course[]>(LOCAL_STORAGE_KEYS.COURSES, DEFAULT_COURSES);
      courses = courses.filter(c => c.id !== courseId);
      setLocalData(LOCAL_STORAGE_KEYS.COURSES, courses);
    },
    OperationType.DELETE,
    `courses/${courseId}`
  );
}

/**
 * Uploads a file permanently to Firebase Storage.
 */
export function uploadFile(
  file: File,
  folder: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    const timestamp = Date.now();
    const uniqueName = `${timestamp}_${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const fileRef = ref(storage, `${folder}/${uniqueName}`);
    const uploadTask = uploadBytesResumable(fileRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) {
          onProgress(Math.round(progress));
        }
      },
      (error) => {
        console.error("[Storage Upload Error]", error);
        reject(error);
      },
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        } catch (urlErr) {
          reject(urlErr);
        }
      }
    );
  });
}

/**
 * Deletes a file from Firebase Storage.
 */
export async function deleteFileFromStorage(url: string): Promise<void> {
  if (!url || !url.includes("firebasestorage")) return;
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
    console.log("[Storage Delete] Successfully deleted", url);
  } catch (err) {
    console.warn("[Storage Delete Warning] Failed to delete file", url, err);
  }
}

// ---------------- CERTIFICATE HELPERS ----------------

export async function getCertificates(): Promise<Certificate[]> {
  return runWithFallback(
    async () => {
      const snap = await getDocs(collection(db, 'certificates'));
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Certificate));
    },
    () => {
      initFallbackData();
      return getLocalData<Certificate[]>(LOCAL_STORAGE_KEYS.CERTIFICATES, []);
    },
    OperationType.LIST,
    'certificates'
  );
}

export async function getUserCertificates(uid: string): Promise<Certificate[]> {
  return runWithFallback(
    async () => {
      const q = query(collection(db, 'certificates'), where('studentUid', '==', uid));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() } as Certificate));
    },
    () => {
      initFallbackData();
      const certificates = getLocalData<Certificate[]>(LOCAL_STORAGE_KEYS.CERTIFICATES, []);
      return certificates.filter(c => c.studentUid === uid);
    },
    OperationType.LIST,
    'certificates'
  );
}

export async function issueCertificate(studentUid: string, studentName: string, courseId: string, courseName: string): Promise<Certificate> {
  const generatedCertId = `CERT-${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
  const newCert: Certificate = {
    id: generatedCertId,
    studentUid,
    studentName,
    courseId,
    courseName,
    completedDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  };
  return runWithFallback(
    async () => {
      const q = query(
        collection(db, 'certificates'), 
        where('studentUid', '==', studentUid), 
        where('courseId', '==', courseId)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        return { id: snap.docs[0].id, ...snap.docs[0].data() } as Certificate;
      }

      await setDoc(doc(db, 'certificates', generatedCertId), newCert);
      return newCert;
    },
    () => {
      initFallbackData();
      const certificates = getLocalData<Certificate[]>(LOCAL_STORAGE_KEYS.CERTIFICATES, []);
      const existing = certificates.find(c => c.studentUid === studentUid && c.courseId === courseId);
      if (existing) return existing;
      certificates.push(newCert);
      setLocalData(LOCAL_STORAGE_KEYS.CERTIFICATES, certificates);
      return newCert;
    },
    OperationType.CREATE,
    'certificates'
  );
}

export async function deleteCertificate(certId: string): Promise<void> {
  return runWithFallback(
    async () => {
      await deleteDoc(doc(db, 'certificates', certId));
    },
    () => {
      initFallbackData();
      let certificates = getLocalData<Certificate[]>(LOCAL_STORAGE_KEYS.CERTIFICATES, []);
      certificates = certificates.filter(c => c.id !== certId);
      setLocalData(LOCAL_STORAGE_KEYS.CERTIFICATES, certificates);
    },
    OperationType.DELETE,
    `certificates/${certId}`
  );
}

// ---------------- SETTINGS & BACKUP HELPERS ----------------

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  return runWithFallback(
    async () => {
      const settingsDoc = doc(db, 'settings', 'global');
      const snap = await getDoc(settingsDoc);
      if (snap.exists()) {
        return { id: 'global', ...snap.data() } as WebsiteSettings;
      }
      return DEFAULT_SETTINGS;
    },
    () => {
      initFallbackData();
      return getLocalData<WebsiteSettings>(LOCAL_STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    },
    OperationType.GET,
    'settings/global'
  );
}

export async function updateWebsiteSettings(settings: Partial<WebsiteSettings>): Promise<void> {
  return runWithFallback(
    async () => {
      await setDoc(doc(db, 'settings', 'global'), settings, { merge: true });
    },
    () => {
      initFallbackData();
      const curr = getLocalData<WebsiteSettings>(LOCAL_STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
      const updated = { ...curr, ...settings };
      setLocalData(LOCAL_STORAGE_KEYS.SETTINGS, updated);
    },
    OperationType.UPDATE,
    'settings/global'
  );
}

// Full database backup export
export async function exportFullDatabase(): Promise<string> {
  return runWithFallback(
    async () => {
      const backup: { [key: string]: any[] } = {
        users: [],
        courses: [],
        videos: [],
        quiz: [],
        certificates: [],
        settings: []
      };

      const collections = ['users', 'courses', 'videos', 'quiz', 'certificates', 'settings'];
      for (const colName of collections) {
        const snap = await getDocs(collection(db, colName));
        backup[colName] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      }

      return JSON.stringify(backup, null, 2);
    },
    () => {
      initFallbackData();
      const backup = {
        users: getLocalData(LOCAL_STORAGE_KEYS.USERS, []),
        courses: getLocalData(LOCAL_STORAGE_KEYS.COURSES, DEFAULT_COURSES),
        certificates: getLocalData(LOCAL_STORAGE_KEYS.CERTIFICATES, []),
        settings: [getLocalData(LOCAL_STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)]
      };
      return JSON.stringify(backup, null, 2);
    },
    OperationType.LIST,
    'export'
  );
}

// Restore / overwrite database with backed up data
export async function restoreDatabase(backupJson: string): Promise<void> {
  return runWithFallback(
    async () => {
      const backup = JSON.parse(backupJson);
      const collections = ['users', 'courses', 'videos', 'quiz', 'certificates', 'settings'];
      
      for (const colName of collections) {
        if (!backup[colName]) continue;
        
        // Delete existing
        const existingSnap = await getDocs(collection(db, colName));
        for (const d of existingSnap.docs) {
          await deleteDoc(doc(db, colName, d.id));
        }

        // Set new documents
        for (const item of backup[colName]) {
          const { id, ...data } = item;
          if (id) {
            await setDoc(doc(db, colName, id), data);
          } else {
            await addDoc(collection(db, colName), data);
          }
        }
      }
    },
    () => {
      initFallbackData();
      try {
        const backup = JSON.parse(backupJson);
        if (backup.users) setLocalData(LOCAL_STORAGE_KEYS.USERS, backup.users);
        if (backup.courses) setLocalData(LOCAL_STORAGE_KEYS.COURSES, backup.courses);
        if (backup.certificates) setLocalData(LOCAL_STORAGE_KEYS.CERTIFICATES, backup.certificates);
        if (backup.settings && backup.settings[0]) setLocalData(LOCAL_STORAGE_KEYS.SETTINGS, backup.settings[0]);
      } catch (err) {
        console.error("Error restoring local backup:", err);
      }
    },
    OperationType.WRITE,
    'restore'
  );
}
