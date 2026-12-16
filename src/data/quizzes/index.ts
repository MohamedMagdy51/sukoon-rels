import type { QuizQuestion } from '../../types/content';
import { javascriptQuizzes } from './javascript';
import { reactQuizzes } from './react';
import { threejsQuizzes } from './threejs';

export const QUIZ_REGISTRY: Record<string, QuizQuestion[]> = {
  ...reactQuizzes,
  ...javascriptQuizzes,
  ...threejsQuizzes,
};

export function getQuizForLesson(lessonId: string): QuizQuestion[] | undefined {
  return QUIZ_REGISTRY[lessonId];
}
