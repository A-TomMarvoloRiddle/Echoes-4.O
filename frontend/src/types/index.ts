// User and Authentication Types
export interface User {
  id: string;
  username: string;
  email?: string;
  isAnonymous: boolean;
  createdAt: Date;
  lastActiveAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Journal Entry Types
export interface JournalEntry {
  id: string;
  userId: string;
  type: 'voice' | 'text' | 'doodle';
  content: string;
  transcription?: string;
  mood: MoodType;
  sentiment: SentimentData;
  generatedNarrative?: string;
  generatedArt?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type MoodType = 'happy' | 'sad' | 'anxious' | 'calm' | 'hopeful' | 'frustrated' | 'excited' | 'overwhelmed';

export interface SentimentData {
  score: number; // -1 to 1
  magnitude: number; // 0 to 1
  emotions: {
    joy: number;
    sadness: number;
    anger: number;
    fear: number;
    surprise: number;
  };
}

// Roleplay Types
export interface RoleplaySession {
  id: string;
  userId: string;
  scenario: RoleplayScenario;
  messages: RoleplayMessage[];
  feedback?: RoleplayFeedback;
  confidenceScore: number;
  createdAt: Date;
  completedAt?: Date;
}

export interface RoleplayScenario {
  id: string;
  title: string;
  description: string;
  persona: PersonaType;
  context: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export type PersonaType = 'parent' | 'friend' | 'teacher' | 'counselor' | 'sibling' | 'custom';

export interface RoleplayMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
  tone?: string;
}

export interface RoleplayFeedback {
  overallScore: number;
  toneAnalysis: {
    confidence: number;
    empathy: number;
    directness: number;
  };
  suggestions: string[];
  strengths: string[];
  improvements: string[];
}

// Growth Dashboard Types
export interface GrowthInsights {
  userId: string;
  period: 'week' | 'month' | 'quarter';
  moodTrend: MoodDataPoint[];
  confidenceTrend: ConfidenceDataPoint[];
  growthStory: string;
  milestones: Milestone[];
  insights: string[];
}

export interface MoodDataPoint {
  date: string;
  mood: MoodType;
  score: number;
  entryCount: number;
}

export interface ConfidenceDataPoint {
  date: string;
  score: number;
  sessionCount: number;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  achievedAt: Date;
  type: 'mood' | 'confidence' | 'consistency' | 'growth';
}

// Crisis and Safety Types
export interface CrisisDetection {
  isCrisis: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  triggers: string[];
  suggestedActions: string[];
}

export interface CrisisResources {
  hotline: string;
  textLine: string;
  website: string;
  localResources: string[];
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// UI State Types
export interface RecordingState {
  isRecording: boolean;
  duration: number;
  audioBlob?: Blob;
  waveform: number[];
}

export interface DrawingState {
  isDrawing: boolean;
  canvasData?: string;
  strokes: any[];
}

// Theme Types
export interface ThemeState {
  isDark: boolean;
  primaryColor: string;
  accentColor: string;
}

// Navigation Types
export type NavigationItem = {
  id: string;
  label: string;
  path: string;
  icon: string;
  badge?: number;
};
