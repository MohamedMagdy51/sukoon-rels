import type { CategoryIconKey, CategoryMeta } from '../types/content';

const KNOWN_CATEGORIES: Record<string, CategoryMeta> = {
  react: {
    id: 'react',
    name: 'React',
    subtitle: 'الـ Fiber والـ Reconciliation والـ State والـ Routing',
    description:
      'تشريح محرك React من الداخل: دورة الـ Render والـ Commit، حفظ وتصفير الـ State، الـ Snapshots، الـ Diffing، وهندسة المسارات.',
    accent: 'var(--token-cat-react)',
    accentSoft: 'var(--token-cat-react-soft)',
    icon: 'react',
    sortOrder: 1,
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    subtitle: 'المتصفح والـ DOM والمحرك تحت السطح',
    description:
      'آليات JavaScript وواجهات المتصفح الحقيقية: مراحل انتشار الأحداث، الـ Closures، الـ Event Loop، وإدارة الذاكرة.',
    accent: 'var(--token-cat-js)',
    accentSoft: 'var(--token-cat-js-soft)',
    icon: 'javascript',
    sortOrder: 2,
  },
  threejs: {
    id: 'threejs',
    name: 'Three.js',
    subtitle: 'الـ WebGL والـ GPU Pipeline والـ PBR والـ Profiling',
    description:
      'بناء مشاهد ثلاثية الأبعاد بـ 60 FPS: ذاكرة الـ VRAM، مصفوفات الكاميرا والـ Z-Buffer، فيزياء الـ PBR، وتشخيص الأداء.',
    accent: 'var(--token-cat-three)',
    accentSoft: 'var(--token-cat-three-soft)',
    icon: 'threejs',
    sortOrder: 3,
  },
  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    subtitle: 'نظام الأنواع المتقدم والـ Type Safety',
    description: 'الـ Generics، والأنواع الشرطية، والاستنتاج الآلي، وهندسة الكود الآمن.',
    accent: 'var(--token-cat-ts)',
    accentSoft: 'var(--token-cat-ts-soft)',
    icon: 'typescript',
    sortOrder: 4,
  },
  nextjs: {
    id: 'nextjs',
    name: 'Next.js',
    subtitle: 'Server Components والـ Caching والـ App Router',
    description: 'بناء تطبيقات متكاملة باستخدام React Server Components والـ Streaming.',
    accent: 'var(--token-cat-next)',
    accentSoft: 'var(--token-cat-next-soft)',
    icon: 'nextjs',
    sortOrder: 5,
  },
};

const FALLBACK_TOKENS: { accent: string; soft: string; icon: CategoryIconKey }[] = [
  { accent: 'var(--token-cat-alt-1)', soft: 'var(--token-cat-alt-1-soft)', icon: 'code' },
  { accent: 'var(--token-cat-alt-2)', soft: 'var(--token-cat-alt-2-soft)', icon: 'layers' },
  { accent: 'var(--token-cat-alt-3)', soft: 'var(--token-cat-alt-3-soft)', icon: 'terminal' },
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function formatFolderName(folderId: string): string {
  return folderId
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function resolveCategoryMeta(categoryId: string): CategoryMeta {
  const normalized = categoryId.toLowerCase();
  if (KNOWN_CATEGORIES[normalized]) {
    return KNOWN_CATEGORIES[normalized];
  }

  const pick = FALLBACK_TOKENS[hashString(normalized) % FALLBACK_TOKENS.length];
  const displayName = formatFolderName(categoryId);

  return {
    id: normalized,
    name: displayName,
    subtitle: `شروحات هندسية معمّقة في ${displayName}`,
    description: `مسار دراسي متكامل لشرح مفاهيم ${displayName} وتطبيقاتها العملية.`,
    accent: pick.accent,
    accentSoft: pick.soft,
    icon: pick.icon,
    sortOrder: 50,
  };
}
