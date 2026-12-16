/**
 * Accurate Arabic pluralization helpers so counts read naturally across 0, 1, 2, 3–10, and 11+.
 */
export function formatLessons(count: number): string {
  if (count === 0) return 'لا دروس';
  if (count === 1) return 'درس واحد';
  if (count === 2) return 'درسان';
  if (count >= 3 && count <= 10) return `${count} دروس`;
  return `${count} درساً`;
}

export function formatQuestions(count: number): string {
  if (count === 0) return 'لا أسئلة';
  if (count === 1) return 'سؤال واحد';
  if (count === 2) return 'سؤالان';
  if (count >= 3 && count <= 10) return `${count} أسئلة`;
  return `${count} سؤالاً`;
}

export function formatLabs(count: number): string {
  if (count === 0) return 'لا معامل';
  if (count === 1) return 'معمل عملي';
  if (count === 2) return 'معملان عمليان';
  if (count >= 3 && count <= 10) return `${count} معامل عملية`;
  return `${count} معملاً عملياً`;
}

export function formatMinutes(count: number): string {
  if (count === 1) return 'دقيقة واحدة';
  if (count === 2) return 'دقيقتان';
  if (count >= 3 && count <= 10) return `${count} دقائق`;
  return `${count} دقيقة`;
}

export function formatSubjects(count: number): string {
  if (count === 1) return 'مادة واحدة';
  if (count === 2) return 'مادتان';
  if (count >= 3 && count <= 10) return `${count} مواد`;
  return `${count} مادة`;
}
