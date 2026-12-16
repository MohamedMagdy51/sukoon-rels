export type CategoryIconKey =
  | 'react'
  | 'javascript'
  | 'threejs'
  | 'typescript'
  | 'nextjs'
  | 'code'
  | 'layers'
  | 'terminal';

export interface CategoryMeta {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  accent: string;
  accentSoft: string;
  icon: CategoryIconKey;
  sortOrder: number;
}

export interface LessonHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface Lesson {
  id: string; // e.g., "react/01-conditional-rendering"
  categoryId: string;
  slug: string; // e.g., "01-conditional-rendering"
  number: string; // e.g., "01"
  order: number;
  title: string;
  fullTitle: string;
  excerpt: string;
  rawMarkdown: string;
  bodyMarkdown: string;
  headings: LessonHeading[];
  keyTopics: string[];
  readingMinutes: number;
  wordCount: number;
}

export interface CategoryWithLessons {
  meta: CategoryMeta;
  lessons: Lesson[];
}

export type QuizDifficulty = 'تتبع كود' | 'تحت الكبوت' | 'فخ شائع' | 'معماري';

export interface QuizQuestion {
  id: string;
  difficulty: QuizDifficulty;
  prompt: string;
  code?: string;
  codeLang?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizResult {
  bestScore: number;
  total: number;
  attempts: number;
  lastAttemptAt: string;
}
