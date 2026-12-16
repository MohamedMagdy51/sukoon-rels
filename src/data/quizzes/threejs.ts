import type { QuizQuestion } from '../../types/content';
import { threejsPart1Quizzes } from './threejs-part1';
import { threejsPart2Quizzes } from './threejs-part2';

export const threejsQuizzes: Record<string, QuizQuestion[]> = {
  ...threejsPart1Quizzes,
  ...threejsPart2Quizzes,
};
