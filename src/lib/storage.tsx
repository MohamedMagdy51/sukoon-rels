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
  completedLessons: Record<string, boolean>;
  quizResults: Record<string, QuizResult>;
  lastVisitedByCategory: Record<string, string>;
}

const PROGRESS_KEY = 'handbook-progress-v1';
const THEME_KEY = 'handbook-theme';

function loadProgress(): StoredProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) {
      return { completedLessons: {}, quizResults: {}, lastVisitedByCategory: {} };
    }
    const parsed = JSON.parse(raw) as Partial<StoredProgress> & {
      readLessons?: Record<string, boolean>;
    };
    return {
      completedLessons: parsed.completedLessons ?? parsed.readLessons ?? {},
      quizResults: parsed.quizResults ?? {},
      lastVisitedByCategory: parsed.lastVisitedByCategory ?? {},
    };
  } catch {
    return { completedLessons: {}, quizResults: {}, lastVisitedByCategory: {} };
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
  completedLessons: Record<string, boolean>;
  quizResults: Record<string, QuizResult>;
  lastVisitedByCategory: Record<string, string>;
  isLessonCompleted: (lessonId: string) => boolean;
  setLessonCompleted: (lessonId: string, done: boolean) => void;
  toggleLessonCompleted: (lessonId: string) => boolean;
  recordLessonVisit: (categoryId: string, lessonId: string) => void;
  recordQuizResult: (lessonId: string, score: number, total: number) => boolean;
  resetCategoryProgress: (categoryId: string, lessonIds: string[]) => void;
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

  // Single canonical source of truth for lesson completion across all views.
  const isLessonCompleted = useCallback(
    (lessonId: string) => Boolean(progress.completedLessons[lessonId]),
    [progress.completedLessons]
  );

  const setLessonCompleted = useCallback((lessonId: string, done: boolean) => {
    setProgress((prev) => ({
      ...prev,
      completedLessons: {
        ...prev.completedLessons,
        [lessonId]: done,
      },
    }));
  }, []);

  const toggleLessonCompleted = useCallback(
    (lessonId: string): boolean => {
      const nextValue = !progress.completedLessons[lessonId];
      setProgress((prev) => ({
        ...prev,
        completedLessons: {
          ...prev.completedLessons,
          [lessonId]: nextValue,
        },
      }));
      return nextValue;
    },
    [progress.completedLessons]
  );

  const recordLessonVisit = useCallback((categoryId: string, lessonId: string) => {
    setProgress((prev) => {
      if (prev.lastVisitedByCategory[categoryId] === lessonId) return prev;
      return {
        ...prev,
        lastVisitedByCategory: {
          ...prev.lastVisitedByCategory,
          [categoryId]: lessonId,
        },
      };
    });
  }, []);

  const recordQuizResult = useCallback(
    (lessonId: string, score: number, total: number): boolean => {
      const passed = total > 0 && score / total >= 0.7;
      setProgress((prev) => {
        const existing = prev.quizResults[lessonId];
        const nextBest = existing ? Math.max(existing.bestScore, score) : score;
        return {
          ...prev,
          completedLessons: passed
            ? { ...prev.completedLessons, [lessonId]: true }
            : prev.completedLessons,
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
      return passed;
    },
    []
  );

  const resetCategoryProgress = useCallback((categoryId: string, lessonIds: string[]) => {
    setProgress((prev) => {
      const nextCompleted = { ...prev.completedLessons };
      const nextQuizzes = { ...prev.quizResults };
      const nextVisited = { ...prev.lastVisitedByCategory };
      for (const id of lessonIds) {
        delete nextCompleted[id];
        delete nextQuizzes[id];
      }
      delete nextVisited[categoryId];
      return {
        completedLessons: nextCompleted,
        quizResults: nextQuizzes,
        lastVisitedByCategory: nextVisited,
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress({ completedLessons: {}, quizResults: {}, lastVisitedByCategory: {} });
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      completedLessons: progress.completedLessons,
      quizResults: progress.quizResults,
      lastVisitedByCategory: progress.lastVisitedByCategory,
      isLessonCompleted,
      setLessonCompleted,
      toggleLessonCompleted,
      recordLessonVisit,
      recordQuizResult,
      resetCategoryProgress,
      resetAllProgress,
    }),
    [
      theme,
      toggleTheme,
      progress,
      isLessonCompleted,
      setLessonCompleted,
      toggleLessonCompleted,
      recordLessonVisit,
      recordQuizResult,
      resetCategoryProgress,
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
