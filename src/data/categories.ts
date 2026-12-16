import type { CategoryIconKey, CategoryMeta } from '../types/content';

const KNOWN_CATEGORIES: Record<string, CategoryMeta> = {
  react: {
    id: 'react',
    name: 'React',
    subtitle: 'الـ Fiber والـ Reconciliation والـ State والـ Routing',
    description:
      'فهم عميق لمحرك React الداخلي: دورة الـ Render والـ Commit، حفظ وتصفير الـ State، الـ Snapshots، الـ Diffing، وإدارة المسارات في التطبيقات الحديثة.',
    accent: '#38BDF8',
    accentSoft: 'rgba(56, 189, 248, 0.12)',
    icon: 'react',
    sortOrder: 1,
  },
  javascript: {
    id: 'javascript',
    name: 'JavaScript',
    subtitle: 'أساسيات المتصفح والـ DOM والـ Engine تحت الكبوت',
    description:
      'غوص هندسي في سلوك JavaScript وواجهات المتصفح: انتشار الأحداث، الـ Closures، الـ Event Loop، وإدارة الذاكرة والأداء.',
    accent: '#EAB308',
    accentSoft: 'rgba(234, 179, 8, 0.12)',
    icon: 'javascript',
    sortOrder: 2,
  },
  threejs: {
    id: 'threejs',
    name: 'Three.js',
    subtitle: 'الـ WebGL والـ GPU Pipeline والـ PBR والـ Profiling',
    description:
      'بناء مشاهد 3D احترافية بـ 60 FPS: ذاكرة الـ VRAM، مصفوفات الكاميرا والـ Z-Buffer، فيزياء الـ PBR والـ Textures، وتشخيص الأداء والـ Shaders.',
    accent: '#34D399',
    accentSoft: 'rgba(52, 211, 153, 0.12)',
    icon: 'threejs',
    sortOrder: 3,
  },
  typescript: {
    id: 'typescript',
    name: 'TypeScript',
    subtitle: 'نظام الأنواع المتقدم والـ Type Safety',
    description: 'Generics، Conditional Types، Inference، وهندسة الكود الآمن.',
    accent: '#60A5FA',
    accentSoft: 'rgba(96, 165, 250, 0.12)',
    icon: 'typescript',
    sortOrder: 4,
  },
  nextjs: {
    id: 'nextjs',
    name: 'Next.js',
    subtitle: 'Server Components والـ Caching والـ App Router',
    description: 'بناء تطبيقات Full-Stack سريعة باستخدام React Server Components و Streaming.',
    accent: '#A1A1AA',
    accentSoft: 'rgba(161, 161, 170, 0.14)',
    icon: 'nextjs',
    sortOrder: 5,
  },
};

const FALLBACK_PALETTE = [
  { accent: '#F59E0B', soft: 'rgba(245, 158, 11, 0.12)', icon: 'code' as CategoryIconKey },
  { accent: '#FB7185', soft: 'rgba(251, 113, 133, 0.12)', icon: 'layers' as CategoryIconKey },
  { accent: '#2DD4BF', soft: 'rgba(45, 212, 191, 0.12)', icon: 'terminal' as CategoryIconKey },
  { accent: '#A78BFA', soft: 'rgba(167, 139, 250, 0.12)', icon: 'code' as CategoryIconKey },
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

  const pick = FALLBACK_PALETTE[hashString(normalized) % FALLBACK_PALETTE.length];
  const displayName = formatFolderName(categoryId);

  return {
    id: normalized,
    name: displayName,
    subtitle: `ملاحظات وشروحات عميقة في ${displayName}`,
    description: `قسم ${displayName} — تمت إضافته تلقائياً من مجلد الدروس.`,
    accent: pick.accent,
    accentSoft: pick.soft,
    icon: pick.icon,
    sortOrder: 50,
  };
}
