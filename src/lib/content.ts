import { resolveCategoryMeta } from '../data/categories';
import type { CategoryWithLessons, Lesson, LessonHeading } from '../types/content';
import { createHeadingSlugger } from './slugify';

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  'src',
  'public',
  '.github',
  '.git',
  'scripts',
]);

// Automatically discovers every numbered markdown lesson in any top-level category folder!
// Adding e.g. `typescript/01-generics.md` or `react/05-use-effect.md` auto-registers it at build/dev time.
const rawLessonFiles = import.meta.glob<string>('/*/[0-9][0-9]-*.md', {
  query: '?raw',
  eager: true,
  import: 'default',
});

function stripMarkdownSyntax(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\$[^$]+\$/g, (m) => m.slice(1, -1))
    .trim();
}

function cleanDisplayTitle(fullTitle: string): string {
  return fullTitle
    .replace(/\s*\([^)]*\)\s*$/u, '')
    .replace(/\s+في\s+(React|Three\.js|JavaScript)\s*$/i, '')
    .trim();
}

function parseMarkdownLesson(filePath: string, rawMarkdown: string): Lesson | null {
  const normalizedPath = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const parts = normalizedPath.split('/');
  if (parts.length !== 2) return null;

  const [categoryId, filename] = parts;
  if (IGNORED_DIRS.has(categoryId.toLowerCase())) return null;

  const slug = filename.replace(/\.md$/i, '');
  const orderMatch = slug.match(/^(\d+)-/);
  const number = orderMatch ? orderMatch[1] : '00';
  const order = parseInt(number, 10) || 0;

  const lines = rawMarkdown.replace(/\r\n/g, '\n').split('\n');

  let fullTitle = slug;
  let titleLineIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^#\s+(.+)$/);
    if (match) {
      fullTitle = stripMarkdownSyntax(match[1]);
      titleLineIndex = i;
      break;
    }
  }

  const bodyLines =
    titleLineIndex >= 0
      ? [...lines.slice(0, titleLineIndex), ...lines.slice(titleLineIndex + 1)]
      : lines;
  const bodyMarkdown = bodyLines.join('\n').trim();

  // Extract first substantial paragraph as excerpt
  let excerpt = '';
  const paragraphLines: string[] = [];
  let inCodeBlock = false;
  for (const line of bodyLines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;
    if (!trimmed || trimmed === '---') {
      if (paragraphLines.length > 0) break;
      continue;
    }
    if (trimmed.startsWith('#') || trimmed.startsWith('>') || trimmed.startsWith('|')) {
      if (paragraphLines.length > 0) break;
      continue;
    }
    paragraphLines.push(trimmed);
  }
  excerpt = stripMarkdownSyntax(paragraphLines.join(' '));
  if (excerpt.length > 210) {
    excerpt = excerpt.slice(0, 207).trimEnd() + '…';
  }

  // Extract headings (H2 & H3) ignoring fenced code blocks
  const slugger = createHeadingSlugger();
  const headings: LessonHeading[] = [];
  inCodeBlock = false;
  for (const line of bodyLines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;
    const hMatch = trimmed.match(/^(#{2,3})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length as 2 | 3;
      const text = stripMarkdownSyntax(hMatch[2]);
      headings.push({
        id: slugger(text),
        text,
        level,
      });
    }
  }

  const keyTopics = headings
    .filter((h) => h.level === 2 && !h.text.includes('ملخص') && !h.text.includes('Cheat Sheet'))
    .slice(0, 4)
    .map((h) =>
      h.text
        .replace(/^\d+\.\s*/, '')
        .replace(/^الدهليز\s+\S+:\s*/u, '')
        .split('(')[0]
        .trim()
    );

  const wordCount = rawMarkdown
    .replace(/```[\s\S]*?```/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(4, Math.ceil(wordCount / 180));

  return {
    id: `${categoryId.toLowerCase()}/${slug}`,
    categoryId: categoryId.toLowerCase(),
    slug,
    number,
    order,
    title: cleanDisplayTitle(fullTitle) || fullTitle,
    fullTitle,
    excerpt,
    rawMarkdown,
    bodyMarkdown,
    headings,
    keyTopics,
    readingMinutes,
    wordCount,
  };
}

function buildCatalog(): {
  categories: CategoryWithLessons[];
  allLessons: Lesson[];
  lessonMap: Map<string, Lesson>;
} {
  const byCategory = new Map<string, Lesson[]>();

  for (const [path, raw] of Object.entries(rawLessonFiles)) {
    const lesson = parseMarkdownLesson(path, raw);
    if (!lesson) continue;
    const list = byCategory.get(lesson.categoryId) ?? [];
    list.push(lesson);
    byCategory.set(lesson.categoryId, list);
  }

  const categories: CategoryWithLessons[] = [];
  for (const [categoryId, lessons] of byCategory.entries()) {
    lessons.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
    categories.push({
      meta: resolveCategoryMeta(categoryId),
      lessons,
    });
  }

  categories.sort(
    (a, b) => a.meta.sortOrder - b.meta.sortOrder || a.meta.name.localeCompare(b.meta.name)
  );

  const allLessons = categories.flatMap((c) => c.lessons);
  const lessonMap = new Map(allLessons.map((l) => [l.id, l]));

  return { categories, allLessons, lessonMap };
}

export const catalog = buildCatalog();

export function getLessonByParams(categoryId?: string, slug?: string): Lesson | undefined {
  if (!categoryId || !slug) return undefined;
  return catalog.lessonMap.get(`${categoryId.toLowerCase()}/${slug}`);
}

export function getAdjacentLessons(lessonId: string): {
  prev?: Lesson;
  next?: Lesson;
} {
  const current = catalog.lessonMap.get(lessonId);
  if (!current) return {};
  const category = catalog.categories.find((c) => c.meta.id === current.categoryId);
  if (!category) return {};

  const index = category.lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) return {};
  return {
    prev: index > 0 ? category.lessons[index - 1] : undefined,
    next: index < category.lessons.length - 1 ? category.lessons[index + 1] : undefined,
  };
}
