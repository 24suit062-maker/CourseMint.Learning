export type UserRole = 'student' | 'admin' | 'superadmin';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  progress: {
    [courseId: string]: {
      completedVideos: string[]; // List of video IDs completed
      quizPassed: boolean;
      completedAt?: string;
    };
  };
  createdAt: string;
  photo?: string;
}

export interface Video {
  id: string;
  courseId: string;
  title: string;
  youtubeURL: string;
  order: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number; // Index of the correct option (0-3)
}

export interface Quiz {
  id: string; // matches courseId
  courseId: string;
  questions: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  youtubeURL: string; // URL for intro or main video
  youtubeUrl?: string; // Standardized lowercase 'l' for firebase matching
  thumbnail: string;
  createdAt: string;
  videos?: Video[];
  quiz?: Quiz;
  category?: string;
  uploadedBy?: string;
  videoURL?: string;
  thumbnailURL?: string;
}

export interface Certificate {
  id: string;
  studentUid: string;
  studentName: string;
  courseId: string;
  courseName: string;
  completedDate: string;
}

export interface WebsiteSettings {
  id: string;
  bannerMessage: string;
  welcomeTitle: string;
  allowSelfRegistration: boolean;
  maintenanceMode: boolean;
}
