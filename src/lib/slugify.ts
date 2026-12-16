/**
 * Generates deterministic, URL-safe anchors for both Arabic and English headings.
 */
export function slugifyHeading(rawText: string): string {
  const cleaned = rawText
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_~]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-');

  return cleaned || 'section';
}

export function createHeadingSlugger() {
  const counts = new Map<string, number>();

  return (text: string): string => {
    const base = slugifyHeading(text);
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen}`;
  };
}
