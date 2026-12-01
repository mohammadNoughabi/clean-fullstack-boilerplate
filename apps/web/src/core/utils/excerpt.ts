/** Collapses whitespace and cuts at a word boundary, for meta descriptions and previews. */
export function excerpt(text: string, maxLength: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).replace(/\s+\S*$/, '')}…`;
}
