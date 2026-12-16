import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { QuizResult } from '../types/content';

export type Theme = 'dark' | 'light';

interface StoredProgress {
  readLessons: Record<string, boolean>;
  quizResults: Record<string, QuizResult>;
}

const PROGRESS_KEY = 'handbook-progress-v1';
const THEME_KEY = 'handbook-theme';

function loadProgress(): StoredProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { readLessons: {}, quizResults: {} };
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      readLessons: parsed.readLessons ?? {},
      quizResults: parsed.quizResults ?? {},
    };
  } catch {
    return { readLessons: {}, quizResults: {} };
  }
}

function loadTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

interface AppStateContextValue {
  theme: Theme;
  toggleTheme: () => void;
  readLessons: Record<string, boolean>;
  quizResults: Record<string, QuizResult>;
  toggleLessonRead: (lessonId: string) => void;
  markLessonRead: (lessonId: string) => void;
  recordQuizResult: (lessonId: string, score: number, total: number) => void;
  resetAllProgress: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [progress, setProgress] = useState<StoredProgress>(loadProgress);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleLessonRead = useCallback((lessonId: string) => {
    setProgress((prev) => ({
      ...prev,
      readLessons: {
        ...prev.readLessons,
        [lessonId]: !prev.readLessons[lessonId],
      },
    }));
  }, []);

  const markLessonRead = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.readLessons[lessonId]) return prev;
      return {
        ...prev,
        readLessons: {
          ...prev.readLessons,
          [lessonId]: true,
        },
      };
    });
  }, []);

  const recordQuizResult = useCallback((lessonId: string, score: number, total: number) => {
    setProgress((prev) => {
      const existing = prev.quizResults[lessonId];
      const nextBest = existing ? Math.max(existing.bestScore, score) : score;
      const passed = score / total >= 0.7;
      return {
        readLessons: passed
          ? { ...prev.readLessons, [lessonId]: true }
          : prev.readLessons,
        quizResults: {
          ...prev.quizResults,
          [lessonId]: {
            bestScore: nextBest,
            total,
            attempts: (existing?.attempts ?? 0) + 1,
            lastAttemptAt: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress({ readLessons: {}, quizResults: {} });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      readLessons: progress.readLessons,
      quizResults: progress.quizResults,
      toggleLessonRead,
      markLessonRead,
      recordQuizResult,
      resetAllProgress,
    }),
    [
      theme,
      toggleTheme,
      progress,
      toggleLessonRead,
      markLessonRead,
      recordQuizResult,
      resetAllProgress,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
